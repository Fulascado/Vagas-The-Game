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
  penalidadeDesvio: 15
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
  }

  atualizar() {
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
    this.alvo = alvo; this.emEspera = true;
    this.jogo.teclas.clear(); this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    this.jogo.registrarPista(alvo); this.jogo.definirEmote(alvo, '!', performance.now(), 2200);
    const dx = (alvo.x - this.jogo.jogador.x) * this.jogo.worldW, dy = (alvo.y - this.jogo.jogador.y) * this.jogo.worldH;
    const d = Math.max(1, Math.hypot(dx, dy));
    alvo.destino = { x: this.jogo.jogador.x + dx / d * 34 / this.jogo.worldW, y: this.jogo.jogador.y + dy / d * 34 / this.jogo.worldH };
    const concluir = () => {
      if (!this.emEspera || this.alvo !== alvo) return;
      clearTimeout(this.timer); alvo.destino = null; alvo.aoChegar = null;
      this.emEspera = false; this.mostrarEscolha(alvo);
    };
    alvo.aoChegar = concluir; this.timer = setTimeout(concluir, 1800);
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
    this.jogo.dialogoAtivo = false; this.ativo = true;
    const cfg = alvo.encontro || {};
    this.estado = {
      titulo: debate ? 'Duelo de Argumentos' : 'Despistar Abordagem',
      nomeInimigo: alvo.name, rotuloInimigo: debate ? 'Convicção' : 'Insistência',
      maxPaciencia: REGRAS.paciencia, paciencia: REGRAS.paciencia,
      maxInsistencia: cfg.insistencia || 100, insistencia: cfg.insistencia || 100,
      abertura: 1, guarda: 1, irrita: 1, recargaOctaviano: 0, cafes: REGRAS.cafe.usos, furia: false,
      turno: 'rodrigo', fase: 'jogador', zoom: 0, ouvirTurnos: 0, zona: 0.5, faixas: REGRAS.faixas,
      mensagem: debate ? 'O filósofo aceita um duelo rápido de argumentos.' : 'A dupla tenta encerrar a abordagem com dignidade.',
      nomesGolpes: debate ? ['Argumento Circular', 'Já Tenho, Valeu Mermão!', 'Assistência do Octaviano', 'Tomar Café'] : (cfg.acoes || ['Cara de Paisagem', 'Já Tenho, Valeu Mermão!', 'Assistência do Octaviano', 'Puxar Nargas / Tomar Café'])
    };
    this.impacto = null; this.animacao = null; this.flashAte = 0;
    this.jogo.audio?.setCena('batalha'); this.atualizarTela(); this.loopPalco();
  }

  listarGolpes() {
    const s = this.estado;
    if (s.modoHumilde) return [];
    const dicas = [
      `${REGRAS.cara.dano} de dano • enfraquece o próximo ataque`,
      `${REGRAS.direto.dano} de dano • mas deixa o outro irritado`,
      s.recargaOctaviano > 0 ? `recarregando: ${s.recargaOctaviano} turno(s)` : `${REGRAS.octaviano.dano} de dano • seus golpes passam a doer mais`,
      `+${REGRAS.cafe.cura} de paciência • restam ${s.cafes}`
    ];
    return s.nomesGolpes.map((nome, i) => ({ nome, dica: dicas[i], indisponivel: !this.podeUsar(i + 1) }));
  }

  podeUsar(indice) {
    const s = this.estado;
    if (indice === 3) return s.recargaOctaviano <= 0;
    if (indice === 4) return s.cafes > 0 && s.paciencia < s.maxPaciencia;
    return true;
  }

  atualizarTela() {
    this.estado.golpes = this.listarGolpes();
    const canvases = this.jogo.ui.mostrarBatalha(this.estado, {
      jogada: indice => this.jogada(indice),
      timing: () => this.resolverTiming(),
      esquiva: () => this.tentarEsquiva(),
      ouvir: () => this.ouvirComHumildade()
    });
    this.palcoCanvas = canvases.palco;
    this.jogo.sprites.retrato(canvases.rodrigo, this.jogo.jogador, 'bravo');
    this.jogo.sprites.retrato(canvases.octaviano, this.jogo.encontrarPersonagem('octaviano') || { id: 'octaviano' }, 'octaviano_manipulador');
    this.jogo.sprites.retrato(canvases.inimigo, this.alvo, 'neutro');
    this.jogo.sprites.retrato(canvases.cine, this.jogo.encontrarPersonagem('cinegrafista'), 'camera_focado');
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
    const draw = (p, x, y, direction, frame, size = 88, offsetX = 0, targetKey = '') => {
      if (!p) return;
      const isHit = hit && hit.target === targetKey && hitAge < 220;
      if (isHit && Math.floor(hitAge / 45) % 2 === 0) return;
      const shake = isHit ? Math.sin(hitAge * 0.12) * 8 : 0;
      this.jogo.sprites.desenhar(c, p, x + offsetX + shake, y, 'andar', direction, frame, size);
    };
    c.fillStyle = '#0007';
    for (const [x, y] of [[0.22 * w, 0.68 * h], [0.14 * w, 0.62 * h], [0.08 * w, 0.68 * h], [0.78 * w, 0.68 * h]]) {
      c.beginPath(); c.ellipse(x, y + 5, 34, 9, 0, 0, Math.PI * 2); c.fill();
    }
    const rodrigo = this.jogo.jogador, oct = this.jogo.encontrarPersonagem('octaviano'), cine = this.jogo.encontrarPersonagem('cinegrafista');
    const atacante = this.animacao?.attacker;
    draw(oct, 0.14 * w, 0.62 * h, 'direita', Math.floor(agora / 170) % 4, 78);
    draw(cine, 0.075 * w, 0.68 * h, 'direita', Math.floor(agora / 150) % 4, 70);
    draw(rodrigo, 0.22 * w, 0.68 * h, 'direita', Math.floor(agora / 125) % 4, 92, atacante === 'rodrigo' ? lunge : 0, 'rodrigo');
    draw(this.alvo, 0.78 * w, 0.68 * h, 'esquerda', Math.floor(agora / 160) % 4, 92, atacante === 'inimigo' ? -lunge : 0, 'inimigo');

    c.save(); c.font = 'bold 15px monospace'; c.textAlign = 'left';
    c.fillStyle = '#ffe28a'; c.font = 'bold 12px monospace'; c.fillText('🎥 CINEGRAFISTA', 18, h - 15);
    c.restore();
    if (hit && hitAge < 760) {
      const x = hit.target === 'inimigo' ? 0.78 * w : 0.22 * w, y = 0.51 * h - Math.max(0, hitAge) * 0.045;
      c.save(); c.globalAlpha = Math.max(0, 1 - hitAge / 760); c.textAlign = 'center'; c.font = `900 ${hit.crit ? 26 : 22}px monospace`;
      c.lineWidth = 4; c.strokeStyle = '#101722'; c.strokeText(hit.label, x, y); c.fillStyle = hit.crit ? '#ffe05a' : '#fff'; c.fillText(hit.label, x, y); c.restore();
      if (hitAge < 780) { c.save(); c.fillStyle = '#101722e8'; c.strokeStyle = '#ffffff55'; c.fillRect(x - 110, y - 72, 220, 28); c.strokeRect(x - 110, y - 72, 220, 28); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 12px monospace'; c.fillText(hit.balao, x, y - 53); c.restore(); }
    }
    if (agora < this.flashAte) { c.fillStyle = '#fff3a5aa'; c.fillRect(0, 0, w, h); }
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
    if (indice === 4) {
      s.cafes--; s.paciencia = Math.min(s.maxPaciencia, s.paciencia + REGRAS.cafe.cura);
      s.mensagem = 'Rodrigo recupera a calma com um gole/uma puxada.';
      this.jogo.audio?.goleCafe();
    } else {
      const golpe = indice === 1 ? REGRAS.cara : indice === 2 ? REGRAS.direto : REGRAS.octaviano;
      const dano = Math.max(1, Math.round(golpe.dano * s.abertura * REGRAS.multiplicador[qualidade]));
      if (indice === 1) { s.guarda = golpe.guarda; s.mensagem = 'Rodrigo faz uma cara de paisagem impecável. O próximo ataque vem mais fraco.'; }
      else if (indice === 2) { s.irrita = golpe.irrita; s.mensagem = '“Já tenho, valeu mermão!” — direto ao ponto. Ele não gostou nada.'; }
      else {
        s.abertura = Math.min(golpe.maxAbertura, s.abertura + golpe.abertura); s.recargaOctaviano = golpe.recarga;
        s.mensagem = 'Octaviano inventa que a dupla está gravando um documentário sobre silêncio. Seus golpes vão doer mais!';
      }
      if (critico) s.mensagem = `CRÍTICO! ${s.mensagem}`;
      if (qualidade === 'fraco') s.mensagem = `Saiu sem convicção... ${s.mensagem}`;
      this.ferirInimigo(dano, critico, indice === 3 ? '“Essa história não fecha...”' : '“Valeu, mermão!”');
      if (critico) this.flashAte = performance.now() + 260;
      this.somarZoom(REGRAS.zoom[qualidade]);
    }
    this.atualizarTela();
    clearTimeout(this.timer);
    if (s.insistencia <= 0) { this.timer = setTimeout(() => this.finalizar(true), 700); return; }
    if (s.zoom >= 100) { this.timer = setTimeout(() => this.dispararFlash(), 750); return; }
    this.timer = setTimeout(() => this.comecarTurnoInimigo(), 800);
  }

  ferirInimigo(dano, critico, balao, label) {
    const s = this.estado;
    s.insistencia = Math.max(0, s.insistencia - dano);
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
    this.ferirInimigo(dano, true, '“Minha vista!”', `FLASH! -${dano}`);
    this.atualizarTela();
    this.timer = setTimeout(() => s.insistencia <= 0 ? this.finalizar(true) : this.voltarTurnoJogador(), 900);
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
    const entrouEmFuria = !s.furia && s.insistencia <= s.maxInsistencia * REGRAS.furia.limite;
    if (entrouEmFuria) s.furia = true;
    s.ataquesRestantes = cfg.ataques || 1;
    this.prepararAtaque(entrouEmFuria ? `🔥 ${this.alvo.name} perdeu a compostura! Ataques mais fortes e mais rápidos.` : '');
  }

  // Aviso de duração imprevisível; só depois abre a janela de esquiva. Apertar antes conta como erro.
  prepararAtaque(aviso = '') {
    const s = this.estado, [min, max] = this.alvo.encontro?.aviso || [550, 1400];
    s.fase = 'aviso'; s.turno = 'inimigo'; s.ataquesRestantes--;
    s.mensagem = aviso || `${this.alvo.name} toma fôlego... espere o sinal verde para desviar o olhar!`;
    this.atualizarTela();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.abrirJanela(), (aviso ? 500 : 0) + min + Math.random() * (max - min));
  }

  abrirJanela() {
    if (!this.ativo || this.estado.fase !== 'aviso') return;
    const s = this.estado;
    s.fase = 'dodge'; s.mensagem = 'AGORA! Desvie o olhar!';
    this.janela = (this.alvo.encontro?.janela || 540) * (s.furia ? REGRAS.furia.janela : 1);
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
    const s = this.estado, cfg = this.alvo.encontro || {}, golpes = cfg.golpes || ['“Só um minutinho, chefia!”'];
    const golpe = golpes[Math.floor(Math.random() * golpes.length)];
    const bruto = (cfg.dano || 16) * (0.85 + Math.random() * 0.3) * s.guarda * s.irrita * (s.furia ? REGRAS.furia.dano : 1);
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
      : s.ataquesRestantes > 0 ? () => this.prepararAtaque(`${this.alvo.name} emenda outra oferta!`)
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
    else if (/^[1-4]$/.test(tecla)) this.jogada(Number(tecla));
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
    const pontos = !vitoria ? 0 : this.estado.modoHumilde ? 30 : 50 + Math.round(this.estado.paciencia / 2);
    this.jogo.pontos += pontos;
    const titulo = vitoria ? 'Abordagem despistada!' : 'Rodrigo perdeu a paciência!';
    const fala = filosofo ? 'O filósofo entrega uma pista em troca de uma escuta respeitosa.' : (cfg.derrota || 'Beleza então, patrão, fica com Deus!');
    const texto = vitoria ? `${fala} +${pontos} pontos.`
      : filosofo ? 'O filósofo venceu o debate. Respire e tente de novo quando quiser.'
      : `Octaviano cria uma distração e o grupo recua até a esquina. ${alvo.name} continua no ponto dele: passe longe ou tente de novo.`;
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

  entregarDica(alvo) {
    alvo.dialogue = alvo.dica || 'Vi um dos seus amigos entrando na Oz Cervejaria Nota Mil mais cedo.';
    alvo.dialogueSpeaker = 'morador_rua'; alvo.derrotado = true; alvo.adversario = false; alvo.interactable = true;
    alvo.dicaEntregue = true; this.alvo = null; this.estado = null; this.ativo = false; this.emEspera = false;
    this.jogo.ui.limpar(); this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = false;
    this.jogo.interagirCom(alvo);
  }

  encerrarEncontro(alvo, afastar, texto = '') {
    // Despistado, ele volta para o ponto dele e não aborda mais. Antes sumia da rua.
    if (afastar) { alvo.derrotado = true; alvo.interactable = false; }
    const ponto = this.jogo.mapa.npcs.find(n => n.id === alvo.id);
    if (ponto) alvo.destino = { x: ponto.x, y: ponto.y };
    this.jogo.ui.limpar(); this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = false;
    this.jogo.teclas.clear(); if (texto) this.jogo.mostrarToast(texto);
    this.alvo = null; this.estado = null; this.emEspera = false; this.jogo.audio?.setCena(this.jogo.cena.musica); this.jogo.atualizarHUD();
  }
}
