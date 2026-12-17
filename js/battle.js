// Combate cômico por turnos, com palco e timing sincronizados com os dados da cena.
// Números do lado do Rodrigo. Os de cada adversário ficam em `encontro`, no JSON do capítulo.
const REGRAS = {
  paciencia: 100,
  cara: { dano: 14, guarda: 0.6 },           // próximo ataque sofrido vem 40% mais fraco
  direto: { dano: 22, irrita: 1.3 },         // dói mais, mas o próximo ataque vem 30% mais forte
  octaviano: { dano: 9, abertura: 0.25, maxAbertura: 1.5, recarga: 3 }, // golpes seguintes doem mais
  cafe: { cura: 28, usos: 2 },
  faixas: { ouro: 0.05, boa: 0.16 },         // meia largura, em fração da barra
  multiplicador: { critico: 1.5, bom: 1, fraco: 0.5 },
  zoom: { critico: 22, bom: 8, fraco: 0, perfeito: 18, esquiva: 8, danoFlash: 28 },
  furia: { limite: 0.4, dano: 1.25, janela: 0.85 },
  penalidadeDesvio: 15,
  randandan: { dano: 14, recarga: 3 }        // golpe do Escapamento Cromado: em área no boss e atordoa
};

// Clube da Mobilete (pátio dos fundos). `x`, `y` e `tam` são a posição e o tamanho no palco.
const CHEFE = 'chefe_mobilete';
const GANGUE = {
  capanga_retrovisor: { vida: 70, dano: 14, x: 0.64, y: 0.64, tam: 84, golpes: ['Olha o retrovisor!', 'Troco por dois espelhos!'] },
  chefe_mobilete: { vida: 220, dano: 24, x: 0.79, y: 0.74, tam: 112, golpes: ['Oferta de troca suspeita!', 'Escapamento sem abafador!'] },
  capanga_corta_giro: { vida: 70, dano: 14, x: 0.92, y: 0.64, tam: 84, golpes: ['Corta-giro no ouvido!', 'Randandandan!'] }
};

export class CombateRua {
  constructor(jogo) {
    this.jogo = jogo;
    this.estado = null;
    this.alvo = null;
    this.ativo = false;
    this.emEspera = false;
    this.timer = null;
    this.rafPalco = null;
    this.impacto = null;
    this.animacao = null;
    this.flashAte = 0;
    this.opcoes = null;
    this.bossGrupo = null;
    this.bossHP = null;
    this.bossMaxHP = null;
  }

  // Gangue só briga depois que o dono da Oz conta a história; antes disso, só manda embora.
  aceitaAbordagem(p) {
    return !!p.adversario && !p.derrotado && (!GANGUE[p.id] || !!this.jogo.flags.ozQuestApresentada);
  }

  iniciarQuizGangue() {
    if (this.emEspera || this.ativo || this.jogo.flags.gangueDerrotada) return;
    this.jogo.teclas.clear();
    // O quiz é só na primeira vez; na revanche a briga começa direto.
    if (this.jogo.flags.quizFeito) { this.iniciarBossGrupo('“Voltou, Gordão? Corajoso. Rapaziada, aquece os motores!”'); return; }
    this.emEspera = true; this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    this.jogo.ui.mostrarQuizBiz(acertos => {
      this.emEspera = false;
      this.jogo.flags.quizFeito = true; this.jogo.salvarProgressoCap2();
      this.iniciarBossGrupo(acertos === 2 ? '“Acertou na cagada! Mesmo assim, vem pro pau!”' : '“Sabia que era tudo nutella! Pega eles, rapaziada!”');
    });
  }

  iniciarBossGrupo(mensagem) {
    const grupo = Object.keys(GANGUE).map(id => this.jogo.encontrarPersonagem(id)).filter(Boolean);
    const chefe = grupo.find(p => p.id === CHEFE);
    if (!chefe) return;
    // O boss é obrigatório: cada derrota deixa a gangue 12% mais cansada (até 3 vezes), para ninguém empacar aqui.
    const folga = 1 - 0.12 * Math.min(3, this.jogo.flags.derrotasBoss || 0);
    for (const p of grupo) {
      const g = GANGUE[p.id];
      p.derrotado = false;
      p.encontro = { insistencia: Math.round(g.vida * folga), dano: g.dano * folga, golpes: g.golpes, janela: 540, aviso: [420, 1100], ritmo: 1000 };
    }
    this.alvo = chefe; this.iniciar(chefe, false);
    this.bossGrupo = grupo;
    this.bossMaxHP = new Map(grupo.map(p => [p.id, p.encontro.insistencia]));
    this.bossHP = new Map(this.bossMaxHP);
    Object.assign(this.estado, { bossMode: true, alvoBoss: CHEFE, rodada: 0, titulo: 'CLUBE DA MOBILETE', rotuloInimigo: 'Vida do alvo', mensagem });
    this.atualizarTela(); this.jogo.audio?.setCena('boss');
  }

  selecionarAlvoBoss(id) {
    const p = this.bossGrupo?.find(n => n.id === id && !n.derrotado);
    if (!p || !this.ativo || this.estado.fase !== 'jogador') return;
    this.alvo = p; this.estado.alvoBoss = id; this.estado.nomeInimigo = p.name;
    this.estado.maxInsistencia = this.bossMaxHP.get(id); this.estado.insistencia = this.bossHP.get(id);
    this.atualizarTela();
  }

  atualizarBossStatus() {
    if (!this.estado?.bossMode) return;
    this.estado.bossTargets = this.bossGrupo.map(p => ({ id:p.id, nome:p.name, hp:this.bossHP.get(p.id), max:this.bossMaxHP.get(p.id), ativo:!p.derrotado }));
  }

  checarFuriaBoss() {
    if (this.estado?.bossMode && this.bossHP.get(CHEFE) <= this.bossMaxHP.get(CHEFE) / 2 && !this.estado.furia) {
      this.estado.furia=true;this.estado.mensagem='MODO CORTA-GIRO! Zé do Cano puxa o RANDANDAN ENSURDECEDOR!';
      this.jogo.tremerAte=performance.now()+900;this.flashAte=performance.now()+650;
    }
  }

  resolverAlvoBossDerrotado() {
    if (!this.estado?.bossMode) return false;
    if (this.bossHP.get(CHEFE) <= 0) { this.timer=setTimeout(()=>this.finalizar(true),760);return true; }
    if (this.bossHP.get(this.alvo.id) > 0) return false;
    this.alvo.derrotado = true;
    const prox = this.bossGrupo.find(p => p.id !== CHEFE && !p.derrotado) || this.bossGrupo.find(p => p.id === CHEFE);
    if (prox) {
      this.estado.mensagem = `${this.alvo.name} caiu fora da roda! Aproveita a confusão e ataca de novo.`;
      this.alvo = prox; this.estado.alvoBoss = prox.id; this.estado.nomeInimigo = prox.name;
      this.estado.maxInsistencia = this.bossMaxHP.get(prox.id); this.estado.insistencia = this.bossHP.get(prox.id);
      this.estado.fase = 'resolvendo'; this.atualizarTela(); this.timer = setTimeout(() => this.voltarTurnoJogador(), 700);
    }
    return true;
  }

  atualizar() {
    if (this.jogo.cenaId === 'fundos_oz') {
      if (this.ativo || this.emEspera || this.jogo.cutsceneAtiva || this.jogo.dialogoAtivo) return;
      if (this.jogo.npcs.some(n => GANGUE[n.id] && this.aceitaAbordagem(n) && this.distancia(n, this.jogo.jogador) < 62)) this.iniciarQuizGangue();
      return;
    }
    if (this.ativo || this.emEspera || this.jogo.cenaId !== 'avenida' || this.jogo.cutsceneAtiva || this.jogo.dialogoAtivo) return;
    const alvo = this.jogo.npcs.filter(n => n.adversario && n.visible !== false && !n.derrotado)
      .map(n => ({ n, d: this.distancia(n, this.jogo.jogador) }))
      .filter(o => o.d <= (o.n.raioVisao ?? 42))
      .sort((a, b) => a.d - b.d)[0]?.n;
    if (alvo) this.abordar(alvo);
  }

  distancia(a, b) { return Math.hypot((a.x - b.x) * this.jogo.worldW, (a.y - b.y) * this.jogo.worldH); }

  abordar(alvo) {
    if (!alvo?.adversario || this.ativo || this.emEspera || alvo.derrotado) return;
    if (GANGUE[alvo.id]) { this.iniciarQuizGangue(); return; }
    this.alvo = alvo; this.emEspera = true;
    this.jogo.teclas.clear(); this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    this.jogo.registrarPista(alvo); this.jogo.definirEmote(alvo, '!', performance.now(), 2200);
    const dx = (alvo.x - this.jogo.jogador.x) * this.jogo.worldW, dy = (alvo.y - this.jogo.jogador.y) * this.jogo.worldH;
    const d = Math.max(1, Math.hypot(dx, dy));
    // Quem está sentado não sai da cadeira para abordar.
    if (!alvo.estatico) alvo.destino = { x: this.jogo.jogador.x + dx / d * 34 / this.jogo.worldW, y: this.jogo.jogador.y + dy / d * 34 / this.jogo.worldH };
    const concluir = () => {
      if (!this.emEspera || this.alvo !== alvo) return;
      clearTimeout(this.timer); alvo.destino = null; alvo.aoChegar = null;
      this.emEspera = false; this.mostrarEscolha(alvo);
    };
    alvo.aoChegar = concluir; this.timer = setTimeout(concluir, alvo.estatico ? 350 : 1800);
  }

  mostrarEscolha(alvo) {
    const cfg = alvo.encontro || {};
    this.jogo.dialogoAtivo = true;
    const chance = Math.round((cfg.desvio ?? 0.5) * 100);
    this.opcoes = (cfg.opcoes || [
      { texto: 'Entrar em Combate para Despistar', acao: 'combater' }, { texto: 'Tentar Desviar', acao: 'desviar' }
    ]).map(op => op.acao === 'desviar' ? { ...op, texto: `${op.texto} (${chance}% de chance)` } : op);
    const retrato = this.jogo.ui.mostrarEscolhaAbordagem(alvo.name, cfg.fala || alvo.dialogue || 'Ô patrão, um minutinho!', this.opcoes, acao => this.escolher(acao));
    this.jogo.sprites.retrato(retrato, alvo, cfg.expressao || 'neutro');
    this.jogo.audio?.voz(alvo.palette || alvo.id);
  }

  escolher(acao) {
    const alvo = this.alvo;
    if (!alvo || !this.opcoes) return;
    this.opcoes = null;
    if (acao === 'debater' || acao === 'ouvir') {
      this.iniciar(alvo, acao === 'debater');
      if (acao === 'ouvir') {
        this.estado.modoHumilde = true;
        this.estado.mensagem = 'Respire fundo e escute o filósofo. Duas rodadas de atenção resolvem o encontro.';
        this.atualizarTela();
      }
      return;
    }
    if (acao === 'conversar' && alvo.id === 'morador_rua') { this.alvo = null; this.emEspera = false; this.entregarDica(alvo); return; }
    if (acao === 'desviar' && Math.random() >= (alvo.encontro?.desvio ?? 0.5)) {
      this.iniciar(alvo, false);
      this.estado.paciencia -= REGRAS.penalidadeDesvio;
      this.estado.mensagem = `Não colou! ${alvo.name} entrou na frente. Rodrigo já começa com ${REGRAS.penalidadeDesvio} de paciência a menos.`;
      this.atualizarTela();
      return;
    }
    if (acao === 'desviar' || acao === 'conversar') {
      this.jogo.ui.limpar(); this.encerrarEncontro(alvo, true, alvo.encontro?.despedida || 'Rodrigo consegue se afastar sem confusão.');
      return;
    }
    this.iniciar(alvo, false);
  }

  iniciar(alvo, debate) {
    this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true; this.ativo = true;
    this.bossGrupo = this.bossHP = this.bossMaxHP = null;
    const cfg = alvo.encontro || {};
    this.estado = {
      titulo: debate ? 'Duelo de Argumentos' : 'Despistar Abordagem',
      nomeInimigo: alvo.name, rotuloInimigo: debate ? 'Convicção' : 'Insistência',
      maxPaciencia: REGRAS.paciencia, paciencia: REGRAS.paciencia,
      maxInsistencia: cfg.insistencia || 100, insistencia: cfg.insistencia || 100,
      abertura: 1, guarda: 1, irrita: 1, recargaOctaviano: 0, recargaRandandan: 0, cafes: REGRAS.cafe.usos, furia: false,
      turno: 'rodrigo', fase: 'jogador', zoom: 0, ouvirTurnos: 0, zona: 0.5, faixas: REGRAS.faixas,
      mensagem: debate ? 'O filósofo aceita um duelo rápido de argumentos.' : 'A dupla tenta encerrar a abordagem com dignidade.',
      nomesGolpes: debate ? ['Argumento Circular', 'Já Tenho, Valeu Mermão!', 'Assistência do Octaviano', 'Tomar Café'] : (cfg.acoes || ['Cara de Paisagem', 'Já Tenho, Valeu Mermão!', 'Assistência do Octaviano', 'Puxar Nargas / Tomar Café'])
    };
    // Cópia: sem ela, cada luta acrescentava mais um botão Randandan na lista do JSON.
    this.estado.nomesGolpes = [...this.estado.nomesGolpes, ...(this.temEscapamento() ? ['🔧 Randandan!'] : [])];
    this.impacto = null; this.animacao = null; this.flashAte = 0;
    this.jogo.audio?.setCena('batalha'); this.atualizarTela(); this.loopPalco();
  }

  temEscapamento() { return ['escapamento_cromado', 'Escapamento Cromado 2T'].includes(this.jogo.save.equipado); }

  listarGolpes() {
    const s = this.estado, bonus = this.temEscapamento() ? 15 : 0;
    if (s.modoHumilde) return [];
    const dicas = [
      `${REGRAS.cara.dano + bonus} de dano • enfraquece o próximo ataque`,
      `${REGRAS.direto.dano + bonus} de dano • mas deixa o outro irritado`,
      s.recargaOctaviano > 0 ? `recarregando: ${s.recargaOctaviano} turno(s)` : `${REGRAS.octaviano.dano + bonus} de dano • seus golpes passam a doer mais`,
      `+${REGRAS.cafe.cura} de paciência • restam ${s.cafes}`
    ];
    dicas.push(s.recargaRandandan > 0 ? `esfriando o motor: ${s.recargaRandandan} turno(s)` : `${REGRAS.randandan.dano + bonus} de dano • atordoa por 1 turno`);
    return s.nomesGolpes.map((nome, i) => ({ nome, dica: dicas[i] || 'Golpe especial', indisponivel: !this.podeUsar(i + 1) }));
  }

  podeUsar(indice) {
    const s = this.estado;
    if (indice === 3) return s.recargaOctaviano <= 0;
    if (indice === 4) return s.cafes > 0 && s.paciencia < s.maxPaciencia;
    if (indice === 5) return this.temEscapamento() && s.recargaRandandan <= 0;
    return true;
  }

  atualizarTela() {
    this.atualizarBossStatus();
    this.estado.golpes = this.listarGolpes();
    const canvases = this.jogo.ui.mostrarBatalha(this.estado, {
      jogada: indice => this.jogada(indice),
      timing: () => this.resolverTiming(),
      esquiva: () => this.tentarEsquiva(),
      ouvir: () => this.ouvirComHumildade(),
      selecionarAlvo: id => this.selecionarAlvoBoss(id)
    });
    this.palcoCanvas = canvases.palco;
    this.jogo.sprites.retrato(canvases.rodrigo, this.jogo.jogador, 'bravo');
    this.jogo.sprites.retrato(canvases.octaviano, this.jogo.encontrarPersonagem('octaviano') || { id: 'octaviano' }, 'octaviano_manipulador');
    this.jogo.sprites.retrato(canvases.inimigo, this.alvo, 'neutro');
    this.jogo.sprites.retrato(canvases.cine, this.jogo.encontrarPersonagem('cinegrafista'), 'camera_focado');
    for (const p of this.bossGrupo || []) this.jogo.sprites.retrato(canvases[`boss_${p.id}`], p, 'neutro');
  }

  loopPalco() {
    if (!this.ativo) return;
    const agora = performance.now();
    this.atualizarTiming(agora);
    this.desenharPalco(agora);
    this.rafPalco = requestAnimationFrame(() => this.loopPalco());
  }

  atualizarTiming(agora) {
    const s = this.estado;
    if (s.fase === 'timing') {
      const decorrido = agora - s.timingInicio, fracao = Math.min(1, decorrido / s.ritmo);
      s.timingPos = 0.04 + 0.92 * (fracao <= 0.5 ? fracao * 2 : (1 - fracao) * 2);
      this.jogo.ui.atualizarTiming(s);
      if (decorrido >= s.ritmo) this.resolverTiming(true);
    }
  }

  desenharPalco(agora) {
    const canvas = this.palcoCanvas;
    if (!canvas?.isConnected || !this.ativo) return;
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false;
    c.save();
    if (this.estado.furia) c.translate((Math.random()-.5)*7,(Math.random()-.5)*5);
    const fundo = this.jogo.fundos[`palcoBatalha:${this.jogo.cenaId}`];
    if (fundo) {
      const escala = Math.max(w / fundo.width, h / fundo.height), dw = fundo.width * escala, dh = fundo.height * escala;
      c.drawImage(fundo, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      const grad = c.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, '#40566b'); grad.addColorStop(1, '#16212d');
      c.fillStyle = grad; c.fillRect(0, 0, w, h);
    }
    c.fillStyle = '#070b16a8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#11182766'; c.fillRect(0, h * 0.72, w, h * 0.28);

    const hit = this.impacto, hitAge = hit ? agora - hit.inicio : Infinity;
    const animAge = this.animacao ? agora - this.animacao.inicio : Infinity;
    const lunge = this.animacao && animAge < 420 ? Math.sin(Math.min(1, animAge / 420) * Math.PI) * 74 : 0;
    const draw = (p, x, y, direction, frame, size = 88, offsetX = 0, targetKey = '', pose = 'andar') => {
      if (!p) return;
      const isHit = hit && hit.target === targetKey && hitAge < 220;
      if (isHit && Math.floor(hitAge / 45) % 2 === 0) return;
      const shake = isHit ? Math.sin(hitAge * 0.12) * 8 : 0;
      this.jogo.sprites.desenhar(c, p, x + offsetX + shake, y, pose, direction, frame, size);
    };
    c.fillStyle = '#0007';
    for (const [x, y] of [[0.22 * w, 0.68 * h], [0.14 * w, 0.62 * h], [0.08 * w, 0.68 * h], ...(this.estado.bossMode ? this.bossGrupo.filter(p => !p.derrotado).map(p => [GANGUE[p.id].x * w, GANGUE[p.id].y * h]) : [[0.78 * w, 0.68 * h]])]) {
      c.beginPath(); c.ellipse(x, y + 5, 34, 9, 0, 0, Math.PI * 2); c.fill();
    }
    const rodrigo = this.jogo.jogador, oct = this.jogo.encontrarPersonagem('octaviano'), cine = this.jogo.encontrarPersonagem('cinegrafista');
    const atacante = this.animacao?.attacker;
    draw(oct, 0.14 * w, 0.62 * h, 'direita', Math.floor(agora / 170) % 4, 78);
    draw(cine, 0.075 * w, 0.68 * h, 'direita', Math.floor(agora / 150) % 4, 70);
    draw(rodrigo, 0.22 * w, 0.68 * h, 'direita', Math.floor(agora / 125) % 4, 92, atacante === 'rodrigo' ? lunge : 0, 'rodrigo');
    if (this.estado.bossMode) {
      const vivos = this.bossGrupo.filter(p => !p.derrotado).sort((a, b) => GANGUE[a.id].y - GANGUE[b.id].y);
      for (const p of vivos) {
        const g = GANGUE[p.id], x = g.x * w, y = g.y * h, selecionado = p.id === this.alvo?.id;
        const atacando = atacante === 'inimigo' && p === this.estado.atacante && animAge < 420;
        draw(p, x, y + (atacando ? 0 : Math.sin(agora / 260 + g.x * 9) * 1.5), 'esquerda', 0, g.tam, atacando ? -lunge : 0, selecionado ? 'inimigo' : p.id, atacando ? 'atacar' : 'parado');
        if (selecionado) {
          const topo = y - g.tam - 16 + Math.sin(agora / 180) * 3;
          c.fillStyle = '#ffce66'; c.strokeStyle = '#101722'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(x - 9, topo); c.lineTo(x + 9, topo); c.lineTo(x, topo + 11); c.closePath(); c.fill(); c.stroke();
        }
        if (this.estado.furia && p.id === CHEFE) this.jogo.sprites.desenharFumaca(c, x + 40, y - 54, 48, Math.floor(agora / 120) % 8);
      }
      if (this.estado.furia) { c.fillStyle = `rgba(230,35,35,${.08 + Math.sin(agora/60)*.035})`; c.fillRect(0,0,w,h); }
    } else draw(this.alvo, 0.78 * w, 0.68 * h, 'esquerda', Math.floor(agora / 160) % 4, 92, atacante === 'inimigo' ? -lunge : 0, 'inimigo');

    c.save(); c.font = 'bold 15px monospace'; c.textAlign = 'left';
    c.fillStyle = '#ffe28a'; c.font = 'bold 12px monospace'; c.fillText('🎥 CINEGRAFISTA', 18, h - 15);
    c.restore();
    if (hit && hitAge < 760) {
      const x = hit.target !== 'inimigo' ? 0.22 * w : this.estado.bossMode ? GANGUE[this.alvo.id].x * w : 0.78 * w, y = 0.51 * h - Math.max(0, hitAge) * 0.045;
      c.save(); c.globalAlpha = Math.max(0, 1 - hitAge / 760); c.textAlign = 'center'; c.font = `900 ${hit.crit ? 26 : 22}px monospace`;
      c.lineWidth = 4; c.strokeStyle = '#101722'; c.strokeText(hit.label, x, y); c.fillStyle = hit.crit ? '#ffe05a' : '#fff'; c.fillText(hit.label, x, y); c.restore();
      if (hitAge < 780) { c.save(); c.fillStyle = '#101722e8'; c.strokeStyle = '#ffffff55'; c.fillRect(x - 110, y - 72, 220, 28); c.strokeRect(x - 110, y - 72, 220, 28); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 12px monospace'; c.fillText(hit.balao, x, y - 53); c.restore(); }
    }
    if (agora < this.flashAte) { c.fillStyle = '#fff3a5aa'; c.fillRect(0, 0, w, h); }
    c.restore();
  }

  jogada(indice) {
    if (!this.ativo || this.estado.fase !== 'jogador' || this.estado.modoHumilde || !this.podeUsar(indice)) return;
    if (indice === 4) { this.executarGolpe(indice); return; }
    const s = this.estado;
    s.moveSelecionado = indice; s.fase = 'timing'; s.turno = 'comando';
    // A faixa muda de lugar a cada golpe, para não virar memória muscular.
    s.zona = 0.24 + Math.random() * 0.52; s.ritmo = this.alvo.encontro?.ritmo || 1100;
    s.timingInicio = performance.now(); s.timingPos = 0.04;
    s.mensagem = 'Dourado = CRÍTICO. Azul = golpe normal. Fora das faixas = golpe fraco.'; this.atualizarTela();
  }

  resolverTiming(automatico = false) {
    if (!this.ativo || this.estado.fase !== 'timing') return;
    const s = this.estado, erro = automatico ? 1 : Math.abs(s.timingPos - s.zona);
    this.executarGolpe(s.moveSelecionado, erro <= REGRAS.faixas.ouro ? 'critico' : erro <= REGRAS.faixas.boa ? 'bom' : 'fraco');
  }

  executarGolpe(indice, qualidade = 'bom') {
    const s = this.estado, critico = qualidade === 'critico';
    s.fase = 'resolvendo'; s.turno = 'rodrigo'; s.guarda = 1; s.irrita = 1;
    if (s.recargaOctaviano > 0) s.recargaOctaviano--;
    if (s.recargaRandandan > 0) s.recargaRandandan--;
    s.stun = false;
    if (indice === 4) {
      s.cafes--; s.paciencia = Math.min(s.maxPaciencia, s.paciencia + REGRAS.cafe.cura);
      s.mensagem = 'Rodrigo recupera a calma com um gole/uma puxada.';
      this.jogo.audio?.goleCafe();
    } else {
      const golpe = [REGRAS.cara, REGRAS.direto, REGRAS.octaviano, null, REGRAS.randandan][indice - 1];
      const bonusAtaque = this.temEscapamento() ? 15 : 0;
      const dano = Math.max(1, Math.round((golpe.dano + bonusAtaque) * s.abertura * REGRAS.multiplicador[qualidade]));
      if (indice === 1) { s.guarda = golpe.guarda; s.mensagem = 'Rodrigo faz uma cara de paisagem impecável. O próximo ataque vem mais fraco.'; }
      else if (indice === 2) { s.irrita = golpe.irrita; s.mensagem = '“Já tenho, valeu mermão!” — direto ao ponto. Ele não gostou nada.'; }
      else if (indice === 5) {
        s.stun = true; s.recargaRandandan = golpe.recarga; s.mensagem = 'RANDANDAN! O escapamento cromado estoura alto e deixa o adversário atordoado por um turno!';
      } else {
        s.abertura = Math.min(golpe.maxAbertura, s.abertura + golpe.abertura); s.recargaOctaviano = golpe.recarga;
        s.mensagem = 'Octaviano inventa que a dupla está gravando um documentário sobre silêncio. Seus golpes vão doer mais!';
      }
      if (critico) s.mensagem = `CRÍTICO! ${s.mensagem}`;
      if (qualidade === 'fraco') s.mensagem = `Saiu sem convicção... ${s.mensagem}`;
      if (indice === 5 && s.bossMode) {
        for (const p of this.bossGrupo.filter(n=>!n.derrotado)) this.bossHP.set(p.id,Math.max(0,this.bossHP.get(p.id)-dano));
        this.checarFuriaBoss();
        s.insistencia=this.bossHP.get(this.alvo.id);this.atualizarBossStatus();
        for (const p of this.bossGrupo) if (p.id!==CHEFE&&this.bossHP.get(p.id)<=0) p.derrotado=true;
        this.impacto={target:'inimigo',inicio:performance.now(),crit:critico,label:`RANDANDAN! -${dano} EM ÁREA`,balao:'O motor estourou no ouvido da gangue!'};this.animacao={attacker:'rodrigo',inicio:performance.now()};this.jogo.audio?.critico();
      } else this.ferirInimigo(dano, critico, indice === 3 ? '“Essa história não fecha...”' : '“Valeu, mermão!”');
      if (critico) this.flashAte = performance.now() + 260;
      this.somarZoom(REGRAS.zoom[qualidade]);
    }
    this.atualizarTela();
    clearTimeout(this.timer);
    if (s.bossMode && this.resolverAlvoBossDerrotado()) return;
    if (s.insistencia <= 0) { this.timer = setTimeout(() => this.finalizar(true), 700); return; }
    if (s.zoom >= 100) { this.timer = setTimeout(() => this.dispararFlash(), 750); return; }
    if (s.stun) { s.stun = false; this.timer = setTimeout(() => this.voltarTurnoJogador(), 650); return; }
    this.timer = setTimeout(() => this.comecarTurnoInimigo(), 800);
  }

  ferirInimigo(dano, critico, balao, label) {
    const s = this.estado;
    s.insistencia = Math.max(0, s.insistencia - dano);
    if (s.bossMode && this.bossHP) {
      this.bossHP.set(this.alvo.id, Math.max(0, this.bossHP.get(this.alvo.id) - dano));
      this.checarFuriaBoss();
      this.atualizarBossStatus();
    }
    this.impacto = { target: 'inimigo', inicio: performance.now(), crit: critico, label: label || (critico ? `CRÍTICO -${dano}!` : `-${dano}`), balao };
    this.animacao = { attacker: 'rodrigo', inicio: performance.now() };
    this.jogo.audio?.[critico ? 'critico' : 'ataqueHit']();
  }

  somarZoom(valor) { this.estado.zoom = Math.min(100, (this.estado.zoom || 0) + valor); }

  // Zoom cheio: dano alto e o adversário perde a vez, mas não encerra a luta sozinho.
  dispararFlash() {
    if (!this.ativo) return;
    const s = this.estado, dano = REGRAS.zoom.danoFlash;
    s.zoom = 0; s.fase = 'resolvendo'; s.turno = 'cinegrafista';
    s.mensagem = '🎬 ZOOM DRAMÁTICO! O clarão da câmera cega o adversário, que perde a vez.';
    this.flashAte = performance.now() + 450;
    if (s.bossMode) {
      for (const p of this.bossGrupo.filter(n=>!n.derrotado)) this.bossHP.set(p.id,Math.max(0,this.bossHP.get(p.id)-dano));
      this.checarFuriaBoss();
      this.estado.insistencia=this.bossHP.get(this.alvo.id); this.atualizarBossStatus();
      for (const p of this.bossGrupo) if (p.id!==CHEFE&&this.bossHP.get(p.id)<=0) p.derrotado=true;
      this.impacto={target:'inimigo',inicio:performance.now(),crit:true,label:`FLASH EM ÁREA -${dano}!`,balao:'A equipe inteira ficou cega!'};
      if (this.bossHP.get(CHEFE)<=0) { this.timer=setTimeout(()=>this.finalizar(true),760); }
      else { const prox=this.alvo.derrotado?this.bossGrupo.find(p=>!p.derrotado):this.alvo; if(prox){this.alvo=prox;this.estado.alvoBoss=prox.id;this.estado.nomeInimigo=prox.name;this.estado.maxInsistencia=this.bossMaxHP.get(prox.id);this.estado.insistencia=this.bossHP.get(prox.id);} this.timer=setTimeout(()=>this.voltarTurnoJogador(),850); }
    } else {
      this.ferirInimigo(dano, true, '“Minha vista!”', `FLASH! -${dano}`);
      this.timer = setTimeout(() => s.insistencia <= 0 ? this.finalizar(true) : this.voltarTurnoJogador(), 900);
    }
    this.atualizarTela();
  }

  comecarTurnoInimigo() {
    if (!this.ativo) return;
    const s = this.estado, cfg = this.alvo.encontro || {};
    if (s.modoHumilde) {
      s.fase = 'resolvendo'; s.turno = 'filosofo'; s.mensagem = 'O filósofo percebe que está sendo ouvido. Rodrigo mantém a calma.';
      this.atualizarTela(); this.timer = setTimeout(() => this.voltarTurnoJogador(), 550); return;
    }
    if (Math.random() < (cfg.tropeco || 0)) {
      s.fase = 'resolvendo'; s.turno = 'inimigo'; s.mensagem = `*hic!* — Onde eu tava mesmo? ${this.alvo.name} perdeu o turno.`;
      this.atualizarTela(); this.timer = setTimeout(() => this.voltarTurnoJogador(), 900); return;
    }
    // No boss, o chefe sempre ataca, e um capanga de pé emenda logo depois. Derrubar os dois alivia a pressão.
    if (s.bossMode) {
      const capangas = this.bossGrupo.filter(p => p.id !== CHEFE && !p.derrotado);
      s.fila = [this.bossGrupo.find(p => p.id === CHEFE), ...(capangas.length ? [capangas[s.rodada++ % capangas.length]] : [])];
      this.prepararAtaque(); return;
    }
    const entrouEmFuria = !s.furia && s.insistencia <= s.maxInsistencia * REGRAS.furia.limite;
    if (entrouEmFuria) s.furia = true;
    s.ataquesRestantes = cfg.ataques || 1;
    this.prepararAtaque(entrouEmFuria ? `🔥 ${this.alvo.name} perdeu a compostura! Ataques mais fortes e mais rápidos.` : '');
  }

  // Aviso de duração imprevisível; só depois abre a janela de esquiva. Apertar antes conta como erro.
  prepararAtaque(aviso = '') {
    const s = this.estado;
    if (s.bossMode) { s.atacante = s.fila.shift(); s.ataquesRestantes = s.fila.length; } else { s.atacante = this.alvo; s.ataquesRestantes--; }
    const [min, max] = s.atacante.encontro?.aviso || [550, 1400];
    s.fase = 'aviso'; s.turno = 'inimigo';
    s.mensagem = aviso || `${s.atacante.name} toma fôlego... espere o sinal verde para desviar o olhar!`;
    this.atualizarTela();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.abrirJanela(), (aviso ? 500 : 0) + min + Math.random() * (max - min));
  }

  abrirJanela() {
    if (!this.ativo || this.estado.fase !== 'aviso') return;
    const s = this.estado;
    s.fase = 'dodge'; s.mensagem = 'AGORA! Desvie o olhar!';
    this.janela = (s.atacante.encontro?.janela || 540) * (s.furia && (!s.bossMode || s.atacante.id === CHEFE) ? REGRAS.furia.janela : 1);
    this.atualizarTela(); this.dodgeInicio = performance.now();
    this.timer = setTimeout(() => this.resolverEsquiva('atrasado'), this.janela);
  }

  tentarEsquiva() {
    if (!this.ativo) return;
    if (this.estado.fase === 'aviso') this.resolverEsquiva('cedo');
    else if (this.estado.fase === 'dodge') this.resolverEsquiva(performance.now() - this.dodgeInicio <= this.janela * 0.65 ? 'perfeito' : 'bom');
  }

  resolverEsquiva(resultado) {
    if (!this.ativo || !['aviso', 'dodge'].includes(this.estado.fase)) return;
    clearTimeout(this.timer);
    const s = this.estado, atacante = s.atacante, cfg = atacante.encontro || {}, golpes = cfg.golpes || ['“Só um minutinho, chefia!”'];
    const golpe = s.furia && atacante.id === CHEFE ? 'Randandan Ensurdecedor!' : golpes[Math.floor(Math.random() * golpes.length)];
    const bruto = (cfg.dano || 16) * (0.85 + Math.random() * 0.3) * s.guarda * s.irrita * (s.furia && (!s.bossMode || atacante.id === CHEFE) ? REGRAS.furia.dano : 1);
    const dano = resultado === 'perfeito' ? 0 : Math.max(1, Math.round(bruto * (resultado === 'bom' ? 0.45 : 1)));
    s.fase = 'resolvendo'; s.paciencia = Math.max(0, s.paciencia - dano);
    s.mensagem = {
      perfeito: 'Esquiva PERFEITA! Nenhum dano, e a câmera pegou tudo.',
      bom: `Desviou em cima da hora. O impacto caiu para ${dano}.`,
      cedo: `Cedo demais! Ele percebeu a manobra: “${golpe}”`,
      atrasado: `“${golpe}”`
    }[resultado];
    this.impacto = { target: 'rodrigo', inicio: performance.now(), crit: resultado === 'perfeito', label: resultado === 'perfeito' ? 'PERFEITO!' : `-${dano}`, balao: dano && resultado !== 'bom' ? golpe : 'Olhar para o lado!' };
    this.animacao = { attacker: 'inimigo', inicio: performance.now() };
    this.jogo.audio?.[['perfeito', 'bom'].includes(resultado) ? 'esquiva' : 'ataqueHit']();
    if (resultado === 'perfeito') this.somarZoom(REGRAS.zoom.perfeito);
    if (resultado === 'bom') this.somarZoom(REGRAS.zoom.esquiva);
    this.atualizarTela();
    const proximo = s.paciencia <= 0 ? () => this.finalizar(false)
      : s.zoom >= 100 ? () => this.dispararFlash()
      : s.ataquesRestantes > 0 ? () => this.prepararAtaque(s.bossMode ? `${s.fila[0].name} vem logo atrás! Espere o sinal verde.` : `${this.alvo.name} emenda outra oferta!`)
      : () => this.voltarTurnoJogador();
    this.timer = setTimeout(proximo, 800);
  }

  voltarTurnoJogador() {
    if (!this.ativo) return;
    this.estado.fase = 'jogador'; this.estado.turno = 'rodrigo';
    if (this.estado.modoHumilde && this.estado.ouvirTurnos >= 2) { this.finalizar(true); return; }
    this.atualizarTela();
  }

  ouvirComHumildade() {
    if (!this.ativo || !this.estado.modoHumilde || this.estado.fase !== 'jogador') return;
    this.estado.ouvirTurnos++;
    this.estado.zoom = Math.min(100, (this.estado.zoom || 0) + 35);
    this.estado.mensagem = this.estado.ouvirTurnos === 1 ? 'Rodrigo escuta sem interromper. O filósofo relaxa e continua.' : 'Com paciência, Rodrigo ouviu a história inteira. A pista ficou clara.';
    if (this.estado.ouvirTurnos >= 2) { this.finalizar(true); return; }
    this.comecarTurnoInimigo();
  }

  tecla(tecla) {
    if (this.opcoes) {
      const opcao = /^[1-9]$/.test(tecla) && this.opcoes[Number(tecla) - 1];
      if (opcao) this.escolher(opcao.acao);
      return true;
    }
    if (!this.ativo) return false;
    if (['e', ' ', 'enter'].includes(tecla)) this.toque();
    else if (/^[1-5]$/.test(tecla)) this.jogada(Number(tecla));
    return true;
  }

  toque() {
    if (!this.ativo) return false;
    const s = this.estado;
    if (s.fase === 'timing') this.resolverTiming();
    else if (s.fase === 'aviso' || s.fase === 'dodge') this.tentarEsquiva();
    else if (s.fase === 'jogador' && s.modoHumilde) this.ouvirComHumildade();
    return true;
  }

  finalizar(vitoria) {
    if (!this.ativo) return;
    clearTimeout(this.timer); this.ativo = false;
    if (this.rafPalco) cancelAnimationFrame(this.rafPalco);
    const alvo = this.alvo, cfg = alvo.encontro || {}, filosofo = alvo.id === 'morador_rua';
    if (this.estado.bossMode) { this.finalizarBoss(vitoria); return; }
    const pontos = !vitoria ? 0 : this.estado.modoHumilde ? 30 : 50 + Math.round(this.estado.paciencia / 2);
    this.jogo.pontos += pontos;
    this.jogo.salvarPontos?.();
    const titulo = vitoria ? 'Abordagem despistada!' : 'Rodrigo perdeu a paciência!';
    const fala = filosofo ? 'O filósofo entrega uma pista em troca de uma escuta respeitosa.' : (cfg.derrota || 'Beleza então, patrão, fica com Deus!');
    const texto = vitoria ? `${fala} +${pontos} pontos.`
      : filosofo ? 'O filósofo venceu o debate. Respire e tente de novo quando quiser.'
      : `Octaviano cria uma distração e o grupo recua até ${cfg.recuo || 'a esquina'}. ${alvo.name} continua no ponto dele: passe longe ou tente de novo.`;
    if (vitoria) this.jogo.audio?.vitoriaBatalha();
    const continuar = () => {
      this.jogo.aguardarAvanco = null;
      this.encerrarEncontro(alvo, vitoria && !filosofo);
      if (vitoria && filosofo) this.entregarDica(alvo);
      if (!vitoria && !filosofo) this.jogo.recuarGrupo();
    };
    // Mantém o diálogo aberto: sem isso o mesmo ambulante abordava de novo por trás desta tela.
    this.jogo.dialogoAtivo = true; this.jogo.aguardarAvanco = continuar;
    this.jogo.ui.mostrarFimBatalha(titulo, texto, continuar);
  }

  finalizarBoss(vitoria) {
    const jogo = this.jogo;
    let continuar;
    if (vitoria) {
      // Salva na hora: fechar a página na tela da vitória não perde a chave.
      jogo.pontos += 50;
      jogo.flags.chaveBanheiro = true; jogo.flags.gangueDerrotada = true;
      for (const item of ['🔑 Chave do Banheiro da Oz', 'escapamento_cromado']) if (!jogo.save.inventario.includes(item)) jogo.save.inventario.push(item);
      jogo.save.equipado = 'escapamento_cromado';
      for (const p of this.bossGrupo) { p.visible = false; p.interactable = false; p.adversario = false; }
      jogo.salvarProgressoCap2(); jogo.audio?.vitoriaBatalha();
      continuar = () => {
        jogo.aguardarAvanco = null;
        jogo.ui.mostrarItemEquipavel('🔧 Escapamento Cromado 2T', '+15 de ataque • novo golpe “Randandan!”, que atordoa por um turno', () => { jogo.audio?.tocarSomEquipar(); this.sairDoBoss(); });
      };
    } else {
      jogo.flags.derrotasBoss = (jogo.flags.derrotasBoss || 0) + 1; jogo.salvarProgressoCap2();
      continuar = () => { jogo.aguardarAvanco = null; for (const p of this.bossGrupo) p.derrotado = false; this.sairDoBoss(); jogo.recuarGrupo(); };
    }
    jogo.dialogoAtivo = jogo.bloqueado = jogo.bloqueadoEntrada = true; jogo.aguardarAvanco = continuar;
    jogo.ui.mostrarFimBatalha(vitoria ? 'O Clube da Mobilete foi despistado!' : 'Rodrigo perdeu a paciência!',
      vitoria ? 'Zé do Cano Estralado largou a chave do banheiro e o próprio escapamento. +50 pontos.' : 'Octaviano cria uma distração e o grupo recua até o arco. A gangue continua no pátio: respire e volte quando quiser. Eles também ficaram cansados.', continuar);
  }

  sairDoBoss() {
    const jogo = this.jogo;
    this.alvo = this.estado = this.bossGrupo = this.bossHP = this.bossMaxHP = null;
    jogo.ui.limpar(); jogo.dialogoAtivo = jogo.bloqueado = jogo.bloqueadoEntrada = false; jogo.teclas.clear();
    jogo.audio?.setCena(jogo.cena.musica); jogo.atualizarHUD();
  }

  entregarDica(alvo) {
    alvo.dialogue = alvo.dica || 'Vi um dos seus amigos entrando na Oz Cervejaria Nota Mil mais cedo.';
    alvo.dialogueSpeaker = 'morador_rua'; alvo.derrotado = true; alvo.adversario = false; alvo.interactable = true;
    this.jogo.flags[`dica_${alvo.id}`] = true; this.jogo.salvarProgressoCap2(); this.alvo = null; this.estado = null; this.ativo = false; this.emEspera = false;
    this.jogo.ui.limpar(); this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = false;
    this.jogo.interagirCom(alvo);
  }

  encerrarEncontro(alvo, afastar, texto = '') {
    // Despistado, ele volta para o ponto dele e não aborda mais. Antes sumia da rua.
    if (afastar) {
      alvo.derrotado = true; alvo.adversario = false; alvo.interactable = !!alvo.conversas;
      this.jogo.flags[`despistado_${alvo.id}`] = true; this.jogo.salvarProgressoCap2();
    }
    const ponto = this.jogo.mapa.npcs.find(n => n.id === alvo.id);
    if (ponto && !alvo.estatico) alvo.destino = { x: ponto.x, y: ponto.y };
    this.jogo.ui.limpar(); this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = false;
    this.jogo.teclas.clear(); if (texto) this.jogo.mostrarToast(texto);
    this.alvo = null; this.estado = null; this.emEspera = false; this.jogo.audio?.setCena(this.jogo.cena.musica); this.jogo.atualizarHUD();
  }
}
