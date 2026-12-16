import { ExecutorCutscene } from './cutscenes.js?v=12';
import { salvarSave } from './storage.js?v=12';
import { CombateRua } from './battle.js?v=12';

const DIRECOES = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0]
};

// Área de colisão: só os pés. `base` é a distância de (x, y) do personagem até a sola do sprite.
const PES = { meiaLargura: 12, altura: 10, base: 14 };

export class Jogo {
  constructor(canvas, ui, dados, save, audio, sprites, fundos, aoConcluir) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;
    this.dados = dados;
    this.save = save;
    this.audio = audio;
    this.sprites = sprites;
    this.fundos = fundos;
    this.aoConcluir = aoConcluir;

    this.zoomBase = 1.65;
    this.camera = { x: 480, y: 288 };
    this.teclas = new Set();

    const modoDebug = new URLSearchParams(location.search).get('debug');
    this.estado = 'jogando';
    this.debugSprites = modoDebug === 'sprites';
    this.debug = modoDebug === '1';

    this.cutsceneAtiva = false;
    this.dialogoAtivo = false;
    this.bloqueado = false;
    this.bloqueadoEntrada = false;
    this.barrasCinema = false;
    this.recAtivo = false;
    this.textoCinema = '';
    this.tremerAte = 0;
    this.aguardarAvanco = null;
    this.trilhaSeguidor = [];
    this.flags = {};
    this.miniObjetivoDisparado = false;

    this.pistasIgnoradas = new Set();
    this.pontos = 0;
    this.nargasMinigame = null;
    this.fumacas = [];
    this.totalPistasIgnoradas = Object.values(dados.cenas)
      .flatMap(c => [...(c.mapa.props || []), ...(c.mapa.npcs || [])])
      .filter(p => p.pista).length;
    this.cafeinado = false;
    this.textoFlutuante = null;

    this.ultimoTempo = 0;
    this.ultimoPasso = 0;
    this.segundoCenario = false;

    this.cutscene = new ExecutorCutscene(this);
    this.combate = new CombateRua(this);
    this.controlesToque = document.querySelector('#touch-controls');
    this.ouvintesToque = [];
    if (this.controlesToque) this.controlesToque.hidden = this.debugSprites;

    this.aoRedimensionar = () => this.redimensionar();
    this.redimensionar();
    window.addEventListener('resize', this.aoRedimensionar);

    this.onKeyDown = e => this.teclaBaixa(e);
    this.onKeyUp = e => this.teclas.delete(e.key.toLowerCase());
    this.onBlur = () => this.teclas.clear();
    this.onCanvasPointer = e => this.cliqueMapa(e);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onCanvasPointer);
    this.ligarControlesToque();

    this.hud = document.querySelector('#game-hud');
    this.frame = this.frame.bind(this);
    if (!this.debugSprites) this.trocarCena(dados.initialScene || 'casa');
    this.rafId = requestAnimationFrame(this.frame);
  }

  get emCutscene() { return this.cutsceneAtiva; }
  set emCutscene(valor) {
    this.cutsceneAtiva = !!valor;
    this.bloqueadoEntrada = !!valor || this.dialogoAtivo;
    this.bloqueado = this.bloqueadoEntrada;
  }

  destruir() {
    this.estado = 'encerrado';
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.teclas.clear();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onCanvasPointer);
    window.removeEventListener('resize', this.aoRedimensionar);
    for (const [alvo, tipo, fn] of this.ouvintesToque) alvo.removeEventListener(tipo, fn);
  }

  redimensionar() {
    this.canvas.width = Math.max(1, window.innerWidth);
    this.canvas.height = Math.max(1, window.innerHeight);
    this.ctx.imageSmoothingEnabled = false;
    if (this.controlesToque) {
      this.controlesToque.hidden = this.debugSprites || !(matchMedia('(pointer: coarse)').matches || window.innerWidth < 900);
    }
  }

  trocarCena(id) {
    const cena = this.dados.cenas[id];
    if (!cena) return;
    this.cenaId = id;
    this.cena = cena;
    this.mapa = cena.mapa;
    this.canvas.style.cursor = this.mapa.modo === 'overworld' ? 'pointer' : 'default';

    const fundo = this.fundos[id];
    this.worldW = 960;
    this.worldH = fundo ? Math.round(this.worldW * (fundo.height / fundo.width)) : 540;
    this.zoomBase = cena.fitMap ? 1 : 1.65;

    this.jogador = {
      ...this.dados.personagens.rodrigo,
      id: 'rodrigo',
      ...this.mapa.playerStart,
      prevX: this.mapa.playerStart.x,
      prevY: this.mapa.playerStart.y,
      andandoAgora: false,
      direcao: { x: 0, y: 1 },
      direcaoCardeal: 'baixo',
      animacao: 'parado'
    };

    this.npcs = (this.mapa.npcs || []).map(n => ({
      ...this.dados.personagens[n.id],
      ...n,
      prevX: n.x,
      prevY: n.y,
      andandoAgora: false,
      direcaoCardeal: 'baixo',
      palette: n.dialogoId || n.id,
      animacao: 'parado'
    }));

    this.props = (this.mapa.props || []).map(p => ({
      ...p,
      prop: true,
      palette: p.dialogoId || 'narrador'
    }));

    this.reiniciarTrilha();
    this.teclas.clear();
    this.ui.limpar();
    this.audio?.setCena(cena.musica);
    this.camera.x = cena.fitMap ? this.worldW / 2 : this.jogador.x * this.worldW;
    this.camera.y = cena.fitMap ? this.worldH / 2 : this.jogador.y * this.worldH;
    this.atualizarHUD();
    if (this.mapa.cutscene?.length) this.cutscene.executar(this.mapa.cutscene);
  }

  atualizarHUD() {
    if (!this.hud) return;
    let objetivo = this.cena.objetivo || (this.mapa.modo === 'overworld' ? 'Escolha um lugar no mapa para procurar pistas.' : 'Explore o local e siga em frente.');
    if (this.mapa.miniObjetivo && !this.miniObjetivoDisparado) {
      objetivo = this.flags.nargasFeito ? 'Agora vá até a porta do banheiro.' : 'Mini-objetivo: use a maleta do narguilé e depois vá ao banheiro.';
    } else if (this.mapa.miniObjetivo && this.miniObjetivoDisparado) {
      objetivo = 'Octaviano chegou. Saia pela porta da frente para procurar os amigos.';
    }
    this.hud.innerHTML = `
      <div class="hud-title">${escaparHtml(this.cena.titulo)}</div>
      <div class="hud-objective">${escaparHtml(objetivo)}</div>
      <div class="hud-status"><span>Percepção: -10</span><span>Pistas Ignoradas: ${this.pistasIgnoradas.size} / ${this.totalPistasIgnoradas}</span></div>
      ${this.dados.capitulo === 2 ? `<div class="hud-points">Pontos: ${this.pontos}</div>` : ''}
      ${this.cafeinado ? '<div class="hud-buff">☕ Cafeinado (Percepção continua -10)</div>' : ''}
      <div class="hud-controls">WASD / SETAS: andar &nbsp;•&nbsp; E / ESPAÇO: interagir</div>
    `;
  }

  // A trilha nasce passando pelos seguidores, do último ao primeiro, para ninguém cortar por dentro de um prédio.
  reiniciarTrilha() {
    const fila = this.npcs.filter(n => n.follower && n.visible !== false).sort((a, b) => (b.followerOrder || 1) - (a.followerOrder || 1));
    this.trilhaSeguidor = [...(fila.length > 1 ? fila : []), this.jogador].map(p => ({ x: p.x, y: p.y }));
  }

  // Derrota na rua: o grupo volta ao começo da cena e o ambulante continua no ponto dele.
  recuarGrupo() {
    for (const p of [this.jogador, ...this.npcs.filter(n => n.follower)]) {
      const inicio = p === this.jogador ? this.mapa.playerStart : this.mapa.npcs.find(n => n.id === p.id);
      p.x = inicio.x; p.y = inicio.y; p.destino = null;
    }
    this.reiniciarTrilha();
  }

  encontrarPersonagem(id) {
    return [this.jogador, ...this.npcs].find(p => p.id === id);
  }

  ligarControlesToque() {
    if (!this.controlesToque) return;
    for (const botao of this.controlesToque.querySelectorAll('[data-key], [data-action]')) {
      const pressionar = e => {
        e.preventDefault();
        botao.setPointerCapture?.(e.pointerId);
        if (botao.dataset.key) this.teclas.add(botao.dataset.key.toLowerCase());
        if (botao.dataset.action === 'interagir' && this.estado === 'jogando') {
          if (this.combate?.ativo) { this.combate.toque(); return; }
          if (this.nargasMinigame) { this.acaoNargas(); return; }
          if (this.aguardarAvanco) {
            const fn = this.aguardarAvanco;
            this.aguardarAvanco = null;
            fn();
          } else if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado) {
            this.interagir();
          }
        }
      };
      const soltar = e => {
        e.preventDefault();
        if (botao.dataset.key) this.teclas.delete(botao.dataset.key.toLowerCase());
      };
      botao.addEventListener('pointerdown', pressionar);
      botao.addEventListener('pointerup', soltar);
      botao.addEventListener('pointercancel', soltar);
      this.ouvintesToque.push([botao, 'pointerdown', pressionar], [botao, 'pointerup', soltar], [botao, 'pointercancel', soltar]);
    }
  }

  teclaBaixa(e) {
    if (this.debugSprites || this.estado !== 'jogando') return;
    const tecla = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(tecla)) e.preventDefault();
    // Segurar a tecla não pode travar golpe, esquivar nem pular falas sozinho.
    if (e.repeat && !DIRECOES[tecla]) return;
    if (this.nargasMinigame) {
      if (tecla === 'escape') this.fecharMinigameNargas();
      else if (['e', ' ', 'enter'].includes(tecla)) this.acaoNargas();
      return;
    }
    if (this.combate?.tecla(tecla)) return;
    if (tecla === 'escape' && this.cutsceneAtiva) {
      this.cutscene.pular();
      return;
    }
    if (this.aguardarAvanco && ['e', ' ', 'enter'].includes(tecla)) {
      const fn = this.aguardarAvanco;
      this.aguardarAvanco = null;
      fn();
      return;
    }
    if (['e', ' '].includes(tecla)) {
      if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado) {
        this.interagir();
      }
      return;
    }
    if (DIRECOES[tecla]) this.teclas.add(tecla);
  }

  frame(agora) {
    if (this.estado === 'encerrado') return;
    if (this.debugSprites) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.sprites.desenharDebug(this.ctx, this.canvas.width, this.canvas.height);
      this.rafId = requestAnimationFrame(this.frame);
      return;
    }
    const dt = this.ultimoTempo ? Math.min(0.05, (agora - this.ultimoTempo) / 1000) : 1 / 60;
    this.ultimoTempo = agora;
    this.atualizar(agora, dt);
    this.desenhar(agora);
    this.rafId = requestAnimationFrame(this.frame);
  }

  atualizar(agora, dt) {
    for (const pessoa of [this.jogador, ...this.npcs]) {
      pessoa.prevX = pessoa.x;
      pessoa.prevY = pessoa.y;
    }

    if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado && !this.combate.ativo && !this.combate.emEspera && this.estado === 'jogando') {
      this.moverJogador(agora, dt);
    }

    for (const pessoa of [this.jogador, ...this.npcs]) {
      if (pessoa.destino) this.moverParaDestino(pessoa, dt);
    }

    if (!this.emCutscene) this.atualizarSeguidor(dt);

    for (const pessoa of [this.jogador, ...this.npcs]) {
      const deslocamento = Math.hypot((pessoa.x - pessoa.prevX) * this.worldW, (pessoa.y - pessoa.prevY) * this.worldH);
      if (deslocamento > 0.25) pessoa.ultimoMovimento = agora;
      // O seguidor anda em pequenos arranques; a tolerância evita piscar entre parado e andando.
      const tolerancia = pessoa.follower ? 150 : 0;
      pessoa.andandoAgora = agora - (pessoa.ultimoMovimento ?? -Infinity) <= tolerancia;
    }

    this.atualizarEmotes(agora);
    this.atualizarMinigameNargas(dt);
    this.fumacas = this.fumacas.filter(f => agora - f.inicio < f.duracao);
    this.combate.atualizar();

    const portas = this.mapa.doors || (this.mapa.door ? [this.mapa.door] : []);
    const porta = portas.find(d => (d.requerFlags || []).every(flag => this.flags[flag]) && this.jogador.x >= d.x && this.jogador.x <= d.x + d.w && this.jogador.y >= d.y && this.jogador.y <= d.y + d.h);
    if (porta && !this.cutsceneAtiva && !this.dialogoAtivo && !this.combate.ativo && !this.combate.emEspera) {
      if (porta.proximaCena) this.trocarCena(porta.proximaCena);
      else if (porta.previewTitle) this.mostrarTransicao(porta.previewTitle, porta.previewText || '');
      else if (porta.concluir) this.concluir();
    }

    this.atualizarCamera(dt);
  }

  moverJogador(agora, dt) {
    let dx = 0, dy = 0;
    for (const tecla of this.teclas) {
      const d = DIRECOES[tecla];
      if (d) { dx += d[0]; dy += d[1]; }
    }
    dx = Math.sign(dx);
    dy = Math.sign(dy);
    if (!dx && !dy) return;

    const modulo = Math.hypot(dx, dy);
    dx /= modulo;
    dy /= modulo;
    this.jogador.direcao = { x: dx, y: dy };

    const velocidadePx = 190 * dt;
    const moveu = this.deslocar(this.jogador, dx * velocidadePx, dy * velocidadePx);
    if (!moveu && (!dx || !dy)) this.contornarQuina(dx, dy, velocidadePx);

    if (agora - this.ultimoPasso > 210) {
      this.audio?.passoSom();
      this.ultimoPasso = agora;
    }

    const ultimo = this.trilhaSeguidor[this.trilhaSeguidor.length - 1];
    if (!ultimo || Math.hypot((this.jogador.x - ultimo.x) * this.worldW, (this.jogador.y - ultimo.y) * this.worldH) >= 8) {
      this.trilhaSeguidor.push({ x: this.jogador.x, y: this.jogador.y });
      if (this.trilhaSeguidor.length > 40) this.trilhaSeguidor.shift();
    }
  }

  moverParaDestino(pessoa, dt) {
    const dx = (pessoa.destino.x - pessoa.x) * this.worldW;
    const dy = (pessoa.destino.y - pessoa.y) * this.worldH;
    const dist = Math.hypot(dx, dy);
    const passo = 175 * dt;

    if (dist <= passo + 1.5) {
      pessoa.x = pessoa.destino.x;
      pessoa.y = pessoa.destino.y;
      pessoa.destino = null;
      pessoa.aoChegar?.();
      pessoa.aoChegar = null;
      return;
    }
    pessoa.direcao = { x: dx / dist, y: dy / dist };
    pessoa.x += (dx / dist) * passo / this.worldW;
    pessoa.y += (dy / dist) * passo / this.worldH;
  }

  // Retângulo que os pés ocupam no chão, em pixels do mundo.
  caixaPes(x, y) {
    const pes = { ...PES, ...this.mapa.pes }; // mapas apertados podem usar pés menores
    const cx = x * this.worldW, base = y * this.worldH + pes.base;
    return { x0: cx - pes.meiaLargura, x1: cx + pes.meiaLargura, y0: base - pes.altura, y1: base };
  }

  // Quanto os pés estão fora do piso: 0 quando os quatro cantos estão em alguma região.
  foraDoPiso(c) {
    const regs = this.mapa.walkableRegions || [this.mapa.bounds || { x: 0.04, y: 0.12, w: 0.92, h: 0.76 }];
    let total = 0;
    for (const [px, py] of [[c.x0, c.y0], [c.x1, c.y0], [c.x0, c.y1], [c.x1, c.y1]]) {
      total += Math.min(...regs.map(r => Math.hypot(
        Math.max(r.x * this.worldW - px, px - (r.x + r.w) * this.worldW, 0),
        Math.max(r.y * this.worldH - py, py - (r.y + r.h) * this.worldH, 0)
      )));
    }
    return total;
  }

  // Quanto os pés invadem um objeto: 0 quando não encostam.
  penetracao(c, a) {
    if (a.pontos) return this.penetracaoPoligono(c, a);
    return Math.max(0, Math.min(
      c.x1 - a.x * this.worldW,
      (a.x + a.w) * this.worldW - c.x0,
      c.y1 - a.y * this.worldH,
      (a.y + a.h) * this.worldH - c.y0
    ));
  }

  // Objetos com `pontos` ([x, y] em fração do cenário) são polígonos: servem para paredes na diagonal.
  penetracaoPoligono(c, a) {
    const pts = a.pontos.map(([x, y]) => [x * this.worldW, y * this.worldH]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    if (c.x1 <= Math.min(...xs) || c.x0 >= Math.max(...xs) || c.y1 <= Math.min(...ys) || c.y0 >= Math.max(...ys)) return 0;
    const mx = (c.x0 + c.x1) / 2, my = (c.y0 + c.y1) / 2;
    let maior = 0;
    for (const [x, y] of [[c.x0, c.y0], [mx, c.y0], [c.x1, c.y0], [c.x0, my], [mx, my], [c.x1, my], [c.x0, c.y1], [mx, c.y1], [c.x1, c.y1]]) {
      let dentro = false, perto = Infinity;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay;
        if ((ay > y) !== (by > y) && x < dx * (y - ay) / dy + ax) dentro = !dentro;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        perto = Math.min(perto, Math.hypot(x - ax - t * dx, y - ay - t * dy));
      }
      if (dentro) maior = Math.max(maior, perto);
    }
    // Quina do polígono entrando pela lateral dos pés.
    for (const [x, y] of pts) maior = Math.max(maior, Math.min(x - c.x0, c.x1 - x, y - c.y0, c.y1 - y));
    return maior;
  }

  // Só bloqueia o que piora a situação, para ninguém ficar preso se começar dentro de algo.
  colisaoBloqueia(x, y, pessoa = this.jogador) {
    const nova = this.caixaPes(x, y), atual = this.caixaPes(pessoa.x, pessoa.y);

    const fora = this.foraDoPiso(nova);
    if (fora > 0.01 && fora > this.foraDoPiso(atual) + 0.01) return true;

    for (const a of this.mapa.colliders || []) {
      const invade = this.penetracao(nova, a);
      if (invade > 0.01 && invade > this.penetracao(atual, a) + 0.01) return true;
    }

    return this.npcs.some(n => {
      if (n.follower || n === pessoa || n.visible === false) return false;
      const novo = Math.hypot((n.x - x) * this.worldW, (n.y - y) * this.worldH);
      const velho = Math.hypot((n.x - pessoa.x) * this.worldW, (n.y - pessoa.y) * this.worldH);
      return novo < 26 && novo < velho - 0.01;
    });
  }

  // Move em passos de até 1px, um eixo por vez: encosta no objeto e desliza por ele.
  deslocar(pessoa, dxPx, dyPx) {
    const passos = Math.max(1, Math.ceil(Math.max(Math.abs(dxPx), Math.abs(dyPx))));
    const sx = dxPx / passos / this.worldW, sy = dyPx / passos / this.worldH;
    let moveu = false;
    for (let i = 0; i < passos; i++) {
      let andou = false;
      if (sx && !this.colisaoBloqueia(pessoa.x + sx, pessoa.y, pessoa)) { pessoa.x += sx; andou = true; }
      if (sy && !this.colisaoBloqueia(pessoa.x, pessoa.y + sy, pessoa)) { pessoa.y += sy; andou = true; }
      // Parede na diagonal: acompanha a inclinação em vez de travar.
      if (!andou && !sx !== !sy) {
        for (const lado of [-1, 1]) {
          const nx = pessoa.x + (sx || lado / this.worldW), ny = pessoa.y + (sy || lado / this.worldH);
          if (!this.colisaoBloqueia(nx, ny, pessoa)) { pessoa.x = nx; pessoa.y = ny; andou = true; break; }
        }
      }
      moveu ||= andou;
    }
    return moveu;
  }

  // Se o jogador raspou numa quina por poucos pixels, desvia para o lado livre.
  contornarQuina(dx, dy, distanciaPx) {
    const px = 1 / this.worldW, py = 1 / this.worldH;
    const p = this.jogador;
    for (let s = 1; s <= 8; s++) {
      for (const lado of [-1, 1]) {
        const x = p.x + (dy ? lado * s * px : 0);
        const y = p.y + (dx ? lado * s * py : 0);
        if (this.colisaoBloqueia(x, y) || this.colisaoBloqueia(x + dx * px, y + dy * py)) continue;
        const desvio = lado * Math.min(distanciaPx, s);
        this.deslocar(p, dy ? desvio : 0, dx ? desvio : 0);
        return;
      }
    }
  }

  // Dá para ir em linha reta de a até b sem pisar em nenhum objeto?
  caminhoLivre(a, b) {
    const dx = (b.x - a.x) * this.worldW, dy = (b.y - a.y) * this.worldH;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let i = 1; i <= n; i++) {
      const c = this.caixaPes(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n);
      if (this.foraDoPiso(c) > 1 || (this.mapa.colliders || []).some(o => this.penetracao(c, o) > 1)) return false;
    }
    return true;
  }

  atualizarSeguidor(dt) {
    const seguidores = this.npcs.filter(n => n.follower && n.visible !== false).sort((a, b) => (a.followerOrder || 1) - (b.followerOrder || 1));
    if (!seguidores.length || this.emCutscene || this.combate?.emEspera || this.combate?.ativo) return;
    if (seguidores.length > 1) {
      for (const [i, seguidor] of seguidores.entries()) {
        const alvo = this.pontoAtrasNaTrilha((i + 1) * 58);
        const dx = (alvo.x - seguidor.x) * this.worldW, dy = (alvo.y - seguidor.y) * this.worldH, dist = Math.hypot(dx, dy);
        if (dist > 2) {
          const passo = Math.min(205 * dt, dist), nx = seguidor.x + dx / dist * passo / this.worldW, ny = seguidor.y + dy / dist * passo / this.worldH;
          const anterior = i ? seguidores[i - 1] : this.jogador;
          const gapAtual = Math.hypot((seguidor.x - anterior.x) * this.worldW, (seguidor.y - anterior.y) * this.worldH);
          const gapNovo = Math.hypot((nx - anterior.x) * this.worldW, (ny - anterior.y) * this.worldH);
          if (gapNovo >= 52 || gapNovo >= gapAtual) {
            seguidor.direcao = { x: dx, y: dy };
            // Contorna a parede; só corta caminho se ficar muito para trás.
            const antes = { x: seguidor.x, y: seguidor.y };
            this.deslocar(seguidor, (nx - seguidor.x) * this.worldW, (ny - seguidor.y) * this.worldH);
            if (seguidor.x === antes.x && seguidor.y === antes.y && dist > 40) { seguidor.x = nx; seguidor.y = ny; }
          }
        }
      }
      return;
    }
    const cine = seguidores[0];

    const dxJog = (this.jogador.x - cine.x) * this.worldW;
    const dyJog = (this.jogador.y - cine.y) * this.worldH;
    const distJog = Math.hypot(dxJog, dyJog);

    if (distJog < 52 && distJog > 0.1) {
      const recuo = Math.min(140 * dt, 60 - distJog);
      this.deslocar(cine, -(dxJog / distJog) * recuo, -(dyJog / distJog) * recuo);
      cine.direcao = { x: dxJog, y: dyJog };
      return;
    }

    if (distJog <= 66) {
      if (distJog > 2) cine.direcao = { x: dxJog, y: dyJog };
      return;
    }

    // Ponto mais recente da trilha que ele alcança em linha reta, sem atravessar móveis.
    let alvo = null;
    for (let i = this.trilhaSeguidor.length - 1; i >= 0; i--) {
      const pt = this.trilhaSeguidor[i];
      const d = Math.hypot((this.jogador.x - pt.x) * this.worldW, (this.jogador.y - pt.y) * this.worldH);
      if (d < 64) continue;
      alvo ??= pt;
      if (this.caminhoLivre(cine, pt)) {
        // Já está nele e o resto está atrás de uma quina: segue para o ponto seguinte da trilha.
        const chegou = Math.hypot((pt.x - cine.x) * this.worldW, (pt.y - cine.y) * this.worldH) <= 3;
        alvo = (chegou && this.trilhaSeguidor[i + 1]) || pt;
        break;
      }
    }
    alvo ??= this.trilhaSeguidor[0] || { x: this.jogador.x, y: this.jogador.y };

    const dx = (alvo.x - cine.x) * this.worldW;
    const dy = (alvo.y - cine.y) * this.worldH;
    const distAlvo = Math.hypot(dx, dy);
    if (distAlvo > 3) {
      const vel = Math.min(175 * dt, distAlvo);
      cine.direcao = { x: dx, y: dy };
      cine.x += (dx / distAlvo) * vel / this.worldW;
      cine.y += (dy / distAlvo) * vel / this.worldH;
    }
  }

  pontoAtrasNaTrilha(distanciaPx) {
    let restante = distanciaPx;
    for (let i = this.trilhaSeguidor.length - 1; i > 0; i--) {
      const atual = this.trilhaSeguidor[i], anterior = this.trilhaSeguidor[i - 1];
      const dx = (anterior.x - atual.x) * this.worldW, dy = (anterior.y - atual.y) * this.worldH;
      const trecho = Math.hypot(dx, dy);
      if (trecho >= restante && trecho > 0) {
        const t = restante / trecho;
        return { x: atual.x + (anterior.x - atual.x) * t, y: atual.y + (anterior.y - atual.y) * t };
      }
      restante -= trecho;
    }
    const direcao = this.jogador.direcao || { x: 0, y: 1 };
    const norma = Math.max(1, Math.hypot(direcao.x, direcao.y));
    return { x: this.jogador.x - direcao.x / norma * restante / this.worldW, y: this.jogador.y - direcao.y / norma * restante / this.worldH };
  }

  interagir() {
    this.interagirCom(this.alvoProximo());
  }

  interagirCom(pessoa) {
    if (!pessoa) return;
    if (pessoa.adversario && this.combate) { this.combate.abordar(pessoa); return; }
    if (pessoa.acaoCutscene) { this.cutscene.executar(pessoa.acaoCutscene); return; }
    if (pessoa.id === 'maleta_narguile' && !this.flags.nargasFeito) { this.abrirMinigameNargas(); return; }
    if (pessoa.id === 'porta_banheiro' && !(pessoa.requerFlags || []).some(flag => !this.flags[flag])) this.audio?.descarga();
    const speakerId = pessoa.dialogueSpeaker || pessoa.palette;
    const ator = this.encontrarPersonagem(speakerId) || this.dados.personagens[speakerId] || pessoa;

    this.registrarPista(pessoa);

    const paleta = ator.palette || speakerId;
    const faltaFlag = (pessoa.requerFlags || []).find(flag => !this.flags[flag]);
    const textoDialogo = faltaFlag ? (pessoa.dialogueBloqueado || pessoa.dialogue || '') : (pessoa.dialogue || '');
    const expressao = faltaFlag ? (pessoa.expressaoBloqueada || pessoa.expressao) : pessoa.expressao;
    const emocao = expressao || this.sprites.expressao(ator, textoDialogo);
    const fechar = () => {
      this.ui.limpar();
      this.aguardarAvanco = null;
      this.dialogoAtivo = false;
      this.bloqueadoEntrada = this.cutsceneAtiva;
      this.bloqueado = this.bloqueadoEntrada;
      ator.expressaoAtual = '';
      if (!faltaFlag && pessoa.objetivoFlag) {
        this.flags[pessoa.objetivoFlag] = true;
        if (pessoa.id === 'maleta_narguile') this.definirEmote(this.jogador, '☁', performance.now(), 1800);
        this.atualizarHUD();
        this.checarMiniObjetivo();
      }
    };

    const retrato = this.ui.mostrarDialogo(
      pessoa.dialogueName || ator.name || pessoa.name,
      textoDialogo,
      fechar,
      this.dados.dialogoPaleta[paleta]
    );
    ator.expressaoAtual = emocao;
    this.sprites.retrato(retrato, ator, emocao);
    this.definirEmote(ator, pessoa.emote || emoteDaExpressao(emocao), performance.now(), 1450);
    this.audio?.voz(paleta);
    this.teclas.clear();
    this.dialogoAtivo = true;
    this.bloqueadoEntrada = true;
    this.bloqueado = true;
    this.aguardarAvanco = fechar;
  }

  abrirMinigameNargas() {
    if (this.nargasMinigame) return;
    this.audio?.nargas();
    this.teclas.clear();
    this.dialogoAtivo = this.bloqueado = this.bloqueadoEntrada = true;
    this.nargasMinigame = { rodada: 1, pontos: this.pontos, posicao: 0.08, fase: 0, velocidade: 0.82, concluido: false, mensagem: 'Trave o marcador dentro da zona dourada: Carvão no Ponto.' };
    this.ui.mostrarMinigameNargas(this.nargasMinigame, () => this.travarPuxada(), () => this.fecharMinigameNargas());
  }

  atualizarMinigameNargas(dt) {
    const jogo = this.nargasMinigame;
    if (!jogo || jogo.concluido) return;
    jogo.fase = (jogo.fase + dt * jogo.velocidade) % 2;
    jogo.posicao = jogo.fase <= 1 ? 0.05 + jogo.fase * 0.9 : 0.95 - (jogo.fase - 1) * 0.9;
    this.ui.atualizarMinigameNargas(jogo);
  }

  acaoNargas() {
    if (this.nargasMinigame?.concluido) this.fecharMinigameNargas();
    else this.travarPuxada();
  }

  travarPuxada() {
    const jogo = this.nargasMinigame;
    if (!jogo || jogo.concluido) return;
    const p = jogo.posicao;
    let pontos, mensagem, tamanho;
    if (p >= 0.43 && p <= 0.57) { pontos = 100; mensagem = 'Puxada Perfeita! Carvão no Ponto.'; tamanho = 94; }
    else if ((p >= 0.25 && p < 0.43) || (p > 0.57 && p <= 0.75)) { pontos = 50; mensagem = 'Boa puxada! A fumaça veio bonita.'; tamanho = 68; }
    else { pontos = 10; mensagem = 'Cof, cof! Queimou o rosh, mermão!'; tamanho = 42; }
    this.pontos += pontos; jogo.pontos = this.pontos; jogo.mensagem = mensagem;
    this.fumacas.push({ x: this.jogador.x, y: this.jogador.y, inicio: performance.now(), duracao: 1350, tamanho });
    this.audio?.puxadaNargas();
    if (jogo.rodada >= 3) {
      jogo.concluido = true;
      jogo.mensagem += ` Placar final: ${this.pontos} pontos.`;
    } else {
      jogo.rodada++; jogo.velocidade += 0.2; jogo.fase = 0;
    }
    this.atualizarHUD();
    this.ui.atualizarMinigameNargas(jogo);
  }

  fecharMinigameNargas() {
    if (!this.nargasMinigame) return;
    this.fumacas.push({ x: this.jogador.x, y: this.jogador.y, inicio: performance.now(), duracao: 1600, tamanho: 86 });
    this.audio?.puxadaNargas();
    this.flags.nargasFeito = true;
    this.nargasMinigame = null;
    this.ui.limpar();
    this.dialogoAtivo = this.bloqueado = this.bloqueadoEntrada = false;
    this.atualizarHUD();
    this.checarMiniObjetivo();
  }

  alvoProximo() {
    return [...this.props, ...this.npcs]
      .filter(p => p.interactable && p.visible !== false)
      .map(p => ({ p, d: Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) }))
      .filter(o => o.d < (o.p.alcance || 78))
      .sort((a, b) => a.d - b.d)[0]?.p || null;
  }

  registrarPista(pessoa) {
    if (!pessoa?.pista) return;
    const chave = `${this.cenaId}:${pessoa.id}`;
    if (this.pistasIgnoradas.has(chave)) return;
    this.pistasIgnoradas.add(chave); this.audio?.pistaIgnorada();
    this.textoFlutuante = { texto: '+10 PISTA IGNORADA!', inicio: performance.now() };
    this.atualizarHUD();
  }

  mostrarToast(texto) {
    this.definirEmote(this.jogador, '!', performance.now(), 1200);
    this.textoFlutuante = { texto: String(texto).slice(0, 56), inicio: performance.now() };
  }

  checarMiniObjetivo() {
    const meta = this.mapa.miniObjetivo;
    if (!meta || this.miniObjetivoDisparado || !meta.requer.every(flag => this.flags[flag])) return;
    this.miniObjetivoDisparado = true;
    this.atualizarHUD();
    this.cutscene.executar(meta.aoCompletar || []);
  }

  cliqueMapa(evento) {
    if (this.estado !== 'jogando' || this.debugSprites || this.dialogoAtivo || this.cutsceneAtiva || this.mapa.modo !== 'overworld') return;
    const zoom = this.zoomAtual || this.zoomBase;
    const wx = (evento.offsetX - this.canvas.width / 2) / zoom + this.camera.x;
    const wy = (evento.offsetY - this.canvas.height / 2) / zoom + this.camera.y;
    const no = this.props.filter(p => p.node && p.interactable)
      .map(p => ({ p, d: Math.hypot(p.x * this.worldW - wx, p.y * this.worldH - wy) }))
      .filter(a => a.d < (a.p.radius || 42)).sort((a, b) => a.d - b.d)[0]?.p;
    if (!no) return;
    evento.preventDefault();
    // Só segue pelo clique se der para ir reto; senão o grupo atravessaria prédio ou canal.
    const destino = no.acaoCutscene?.find(a => a.acao === 'mover_personagem');
    if (destino && !this.caminhoLivre(this.jogador, destino)) { this.mostrarToast('Vá andando até lá, mermão!'); return; }
    this.interagirCom(no);
  }

  mostrarTransicao(titulo, texto) {
    if (this.estado !== 'jogando') return;
    this.destruir();
    if (this.hud) this.hud.innerHTML = '';
    if (this.controlesToque) this.controlesToque.hidden = true;
    this.aoConcluir({ tipo: 'preview', titulo, texto });
  }

  definirEmote(pessoa, icone, agora = performance.now(), duracao = 1500) {
    if (!pessoa || !icone) return;
    pessoa.emote = icone;
    pessoa.emoteAte = agora + duracao;
  }

  atualizarEmotes(agora) {
    for (const p of [this.jogador, ...this.npcs]) {
      if (p.emote && agora > p.emoteAte) p.emote = '';
    }
  }

  atualizarCamera(dt) {
    const alvoX = this.jogador.x * this.worldW;
    const alvoY = this.jogador.y * this.worldH;
    const escalaX = this.canvas.width / this.worldW, escalaY = this.canvas.height / this.worldH;
    const zoom = this.cena.fitMap ? Math.min(escalaX, escalaY) : Math.max(this.zoomBase, escalaX, escalaY);
    const vw = this.canvas.width / zoom;
    const vh = this.canvas.height / zoom;
    const cx = vw >= this.worldW ? this.worldW / 2 : Math.max(vw / 2, Math.min(this.worldW - vw / 2, alvoX));
    const cy = vh >= this.worldH ? this.worldH / 2 : Math.max(vh / 2, Math.min(this.worldH - vh / 2, alvoY));
    const alpha = 1 - Math.exp(-dt / 0.12);
    this.camera.x += (cx - this.camera.x) * alpha;
    this.camera.y += (cy - this.camera.y) * alpha;
    this.zoomAtual = zoom;
  }

  concluir() {
    if (this.estado !== 'jogando') return;
    this.ui.limpar();
    if (this.controlesToque) this.controlesToque.hidden = true;
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, this.dados.capitulo || 1])];
    this.save.ultimaCena = 'concluido';
    salvarSave(this.save);
    if (this.hud) this.hud.innerHTML = '';
    const resumo = { capitulo: this.dados.capitulo || 1, pistasIgnoradas: this.pistasIgnoradas.size, totalPistas: this.totalPistasIgnoradas };
    this.destruir();
    this.aoConcluir(resumo);
  }

  desenhar(agora) {
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height, m = this.mapa;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#1a1c2c';
    c.fillRect(0, 0, W, H);

    c.save();
    c.translate(W / 2, H / 2);
    c.scale(this.zoomAtual || this.zoomBase, this.zoomAtual || this.zoomBase);
    if (agora < this.tremerAte) c.translate(Math.random() * 4 - 2, Math.random() * 4 - 2);
    c.translate(-this.camera.x, -this.camera.y);

    const fundo = this.fundos[this.cenaId];
    if (fundo) {
      c.imageSmoothingEnabled = false;
      c.drawImage(fundo, 0, 0, this.worldW, this.worldH);
    } else {
      c.fillStyle = m.floorColor || '#c8c4b5';
      c.fillRect(0, 0, this.worldW, this.worldH);
    }

    if (this.debug) this.desenharDebugMundo();

    if (this.mapa.modo === 'overworld') this.desenharNosMapa();

    // Personagens e objetos altos (`frente`) em ordem de profundidade: quem está mais embaixo cobre.
    const camadas = [
      ...[...this.npcs.filter(p => p.visible !== false), this.jogador].map(p => ({ base: p.y * this.worldH + PES.base, pintar: () => this.desenharPessoa(p, agora) })),
      ...(fundo ? (m.frente || []).filter(o => this.cobreAlguem(o)) : []).map(o => ({ base: o.base * this.worldH, pintar: () => this.desenharFrente(o, fundo) }))
    ].sort((a, b) => a.base - b.base);
    for (const camada of camadas) camada.pintar();
    this.desenharFumacas(agora);

    if (this.debug) this.desenharDebugPes();

    this.desenharPromptInteracao();
    this.desenharTextoFlutuante(agora);
    c.restore();

    if (this.hud) this.hud.hidden = this.barrasCinema;
    if (this.barrasCinema || this.textoCinema) this.desenharCinema(agora);
  }

  // Só redesenha o objeto quando há alguém atrás dele; assim ele não tapa as placas do mapa à toa.
  cobreAlguem(o) {
    const xs = o.pontos ? o.pontos.map(p => p[0]) : [o.x, o.x + o.w], ys = o.pontos ? o.pontos.map(p => p[1]) : [o.y, o.y + o.h];
    const x0 = Math.min(...xs) * this.worldW, x1 = Math.max(...xs) * this.worldW, y0 = Math.min(...ys) * this.worldH;
    return [this.jogador, ...this.npcs].some(p => {
      if (p.visible === false) return false;
      const x = p.x * this.worldW, pe = p.y * this.worldH + PES.base;
      return x + 30 > x0 && x - 30 < x1 && pe > y0 && pe < o.base * this.worldH;
    });
  }

  tracarPoligono(pontos) {
    this.ctx.beginPath();
    pontos.forEach(([x, y], i) => this.ctx[i ? 'lineTo' : 'moveTo'](x * this.worldW, y * this.worldH));
    this.ctx.closePath();
  }

  desenharFrente(o, fundo) {
    if (o.pontos) {
      this.ctx.save();
      this.tracarPoligono(o.pontos);
      this.ctx.clip();
      this.ctx.drawImage(fundo, 0, 0, this.worldW, this.worldH);
      this.ctx.restore();
      return;
    }
    this.ctx.drawImage(fundo, o.x * fundo.width, o.y * fundo.height, o.w * fundo.width, o.h * fundo.height,
      o.x * this.worldW, o.y * this.worldH, o.w * this.worldW, o.h * this.worldH);
  }

  resolverDirecao(p) {
    const v = p.direcao || { x: 0, y: 1 };
    const ax = Math.abs(v.x), ay = Math.abs(v.y);
    const atual = p.direcaoCardeal || 'baixo';
    const eraHorizontal = atual === 'esquerda' || atual === 'direita';

    if (eraHorizontal ? ax >= ay * 0.85 : ax > ay * 1.15) {
      p.direcaoCardeal = v.x < 0 ? 'esquerda' : 'direita';
    } else {
      p.direcaoCardeal = v.y < 0 ? 'cima' : 'baixo';
    }
    return p.direcaoCardeal;
  }

  desenharPessoa(p, agora) {
    if (p.visible === false) return;
    const c = this.ctx;
    const x = p.x * this.worldW + (p.id === 'bebado' ? Math.sin(agora / 230) * 2.5 : 0);
    const y = p.y * this.worldH + (p.id === 'bebado' ? Math.cos(agora / 290) * 1.5 : 0);

    c.fillStyle = '#0004';
    c.beginPath();
    c.ellipse(x, y + PES.base, p.id === 'rodrigo' ? 16 : 13, 4.5, 0, 0, Math.PI * 2);
    c.fill();

    const direcao = this.resolverDirecao(p);
    const posesEspeciais = ['tomar_cafe', 'coçar_bumbum', 'coçar_cabeca', 'ajustar_peruca'];
    const andando = !!p.andandoAgora;
    const pose = posesEspeciais.includes(p.animacao) ? p.animacao : (andando ? 'andar' : 'parado');
    const quadro = andando ? Math.floor(agora / 135) % 4 : 0;

    this.sprites.desenhar(c, p, x, y + PES.base, pose, direcao, quadro);
    this.rotulo(p.name, x, y - 46, '#fff');
    if (p.emote) this.desenharEmote(p.emote, x, y - 66);
  }

  desenharFumacas(agora) {
    for (const fumaca of this.fumacas) {
      const progresso = Math.max(0, Math.min(0.999, (agora - fumaca.inicio) / fumaca.duracao));
      const quadro = Math.min(7, Math.floor(progresso * 8));
      const tamanho = fumaca.tamanho * (0.72 + progresso * 0.42);
      const x = fumaca.x * this.worldW;
      const y = fumaca.y * this.worldH - 42 - progresso * 28;
      this.sprites.desenharFumaca(this.ctx, x, y, tamanho, quadro);
    }
  }

  desenharEmote(icone, x, y) {
    const c = this.ctx;
    c.fillStyle = '#111827';
    c.fillRect(x - 13, y - 12, 26, 22);
    c.fillStyle = '#fff';
    c.fillRect(x - 10, y - 9, 20, 16);
    c.fillStyle = '#111827';
    c.fillRect(x - 4, y + 10, 5, 4);
    c.font = icone.length > 1 ? '12px system-ui' : 'bold 14px monospace';
    c.textAlign = 'center';
    c.fillText(icone, x, y + 4);
    c.textAlign = 'left';
  }

  rotulo(texto, x, y, cor) {
    const c = this.ctx;
    c.font = 'bold 10px system-ui';
    const w = c.measureText(texto || '').width + 12;
    c.fillStyle = '#101722eb';
    c.fillRect(x - w / 2, y - 13, w, 16);
    c.strokeStyle = '#ffffff30';
    c.strokeRect(x - w / 2, y - 13, w, 16);
    c.fillStyle = cor;
    c.textAlign = 'center';
    c.fillText(texto || '', x, y - 2);
    c.textAlign = 'left';
  }

  desenharPromptInteracao() {
    const alvo = this.alvoProximo();
    if (!alvo || this.dialogoAtivo || this.cutsceneAtiva) return;
    const x = alvo.x * this.worldW;
    const y = alvo.y * this.worldH - 62;
    const c = this.ctx;
    const texto = `[E] ${alvo.label || (alvo.prop ? 'Examinar' : 'Falar')}`;
    c.font = 'bold 11px monospace';
    const largura = c.measureText(texto).width + 14;
    c.fillStyle = '#111827f2';
    c.fillRect(x - largura / 2, y - 12, largura, 20);
    c.strokeStyle = '#f6c75b';
    c.lineWidth = 1.5;
    c.strokeRect(x - largura / 2, y - 12, largura, 20);
    c.fillStyle = '#fff0bd';
    c.textAlign = 'center';
    c.fillText(texto, x, y + 2);
    c.textAlign = 'left';
  }

  desenharNosMapa() {
    const c = this.ctx;
    for (const no of this.props.filter(p => p.node)) {
      const x = no.x * this.worldW, y = no.y * this.worldH;
      const liberado = no.status === 'liberado' || no.status === 'concluido';
      c.save();
      c.fillStyle = liberado ? '#f2c45e' : '#7f8998'; c.strokeStyle = '#121b28'; c.lineWidth = 5;
      c.beginPath(); c.arc(x, y, no.radius || 17, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#14202e'; c.font = 'bold 17px system-ui'; c.textAlign = 'center';
      c.fillText(no.status === 'concluido' ? '✓' : liberado ? '★' : '🔒', x, y + 6);
      const status = no.statusLabel || '';
      c.font = 'bold 12px system-ui';
      const w = Math.max(c.measureText(no.name).width, c.measureText(status).width) + 18;
      c.fillStyle = '#101722ed'; c.fillRect(x - w / 2, y + 23, w, status ? 34 : 21);
      c.strokeStyle = liberado ? '#f6c75b' : '#aab4c1'; c.lineWidth = 1; c.strokeRect(x - w / 2, y + 23, w, status ? 34 : 21);
      c.fillStyle = liberado ? '#fff0bd' : '#c8d0dc'; c.fillText(no.name, x, y + 38);
      if (status) { c.font = 'bold 9px monospace'; c.fillStyle = liberado ? '#a7efc0' : '#9ca8b8'; c.fillText(status.toUpperCase(), x, y + 51); }
      c.restore();
    }
  }

  desenharTextoFlutuante(agora) {
    if (!this.textoFlutuante) return;
    const decorrido = agora - this.textoFlutuante.inicio;
    const duracao = 1700;
    if (decorrido >= duracao) {
      this.textoFlutuante = null;
      return;
    }
    const c = this.ctx;
    const alpha = 1 - decorrido / duracao;
    const sobe = decorrido * 0.025;
    const x = this.jogador.x * this.worldW;
    const y = this.jogador.y * this.worldH - 54 - sobe;
    c.save();
    c.globalAlpha = alpha;
    c.font = 'bold 13px monospace';
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = '#301f04';
    c.strokeText(this.textoFlutuante.texto, x, y);
    c.fillStyle = '#ffd84a';
    c.fillText(this.textoFlutuante.texto, x, y);
    c.restore();
  }

  desenharDebugMundo() {
    const c = this.ctx;
    c.lineWidth = 1.5;
    for (const r of this.mapa.walkableRegions || []) {
      c.strokeStyle = '#38bdf8';
      c.strokeRect(r.x * this.worldW, r.y * this.worldH, r.w * this.worldW, r.h * this.worldH);
    }
    for (const a of this.mapa.colliders || []) {
      c.strokeStyle = '#ff3344';
      c.fillStyle = '#ff334426';
      if (a.pontos) { this.tracarPoligono(a.pontos); c.fill(); c.stroke(); continue; }
      c.fillRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
      c.strokeRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
      if (a.id) {
        c.font = '8px monospace';
        c.fillStyle = '#fff';
        c.fillText(a.id, a.x * this.worldW + 2, a.y * this.worldH + 9);
      }
    }
    for (const p of [...this.props, ...this.npcs].filter(p => p.interactable)) {
      c.strokeStyle = '#3cff7a';
      c.beginPath();
      c.arc(p.x * this.worldW, p.y * this.worldH, 78, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = '#7c8cff';
    for (const o of (this.mapa.frente || []).filter(o => !o.pontos)) c.strokeRect(o.x * this.worldW, o.y * this.worldH, o.w * this.worldW, o.h * this.worldH);
    c.strokeStyle = '#ff9f1c';
    for (const n of this.npcs.filter(n => n.adversario && !n.derrotado && n.raioVisao)) {
      c.beginPath(); c.arc(n.x * this.worldW, n.y * this.worldH, n.raioVisao, 0, Math.PI * 2); c.stroke();
    }
    const porta = this.mapa.door;
    c.strokeStyle = '#facc15';
    c.strokeRect(porta.x * this.worldW, porta.y * this.worldH, porta.w * this.worldW, porta.h * this.worldH);
  }

  desenharDebugPes() {
    this.ctx.lineWidth = 1;
    this.ctx.strokeStyle = '#ff5cf4';
    for (const p of [this.jogador, ...this.npcs]) {
      const b = this.caixaPes(p.x, p.y);
      this.ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    }
  }

  desenharCinema(agora) {
    const c = this.ctx;
    c.fillStyle = '#000';
    if (this.barrasCinema) {
      c.fillRect(0, 0, this.canvas.width, 54);
      c.fillRect(0, this.canvas.height - 54, this.canvas.width, 54);
    }
    if (this.recAtivo && Math.floor(agora / 500) % 2 === 0) {
      c.fillStyle = '#f04444';
      c.font = 'bold 18px monospace';
      c.fillText('REC ●', this.canvas.width - 104, 34);
    }
    if (this.textoCinema) {
      c.fillStyle = '#fff';
      c.font = 'bold 18px monospace';
      c.textAlign = 'center';
      const y = this.barrasCinema ? 87 : this.canvas.height * 0.42;
      if (!this.barrasCinema) { c.fillStyle = '#0b1018e0'; c.fillRect(0, y - 34, this.canvas.width, 56); c.fillStyle = '#ffe6a8'; }
      c.fillText(this.textoCinema, this.canvas.width / 2, y);
      c.textAlign = 'left';
    }
  }
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function emoteDaExpressao(expressao) {
  if (['confuso', 'medico_panico'].includes(expressao)) return '?';
  if (['bravo'].includes(expressao)) return '💢';
  if (['arrepio', 'medico_peruca', 'medico_triste'].includes(expressao)) return '💧';
  if (['esposa_rindo', 'enfermeira_segurando', 'medico_rindo', 'camera_rindo'].includes(expressao)) return '😂';
  if (expressao === 'convencido') return '!';
  return '...';
}
