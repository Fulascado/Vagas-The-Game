import { ExecutorCutscene } from './cutscenes.js?v=3';
import { salvarSave } from './storage.js?v=3';

const DIRECOES = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0]
};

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

    this.pistasIgnoradas = new Set();
    this.totalPistasIgnoradas = Object.values(dados.cenas)
      .flatMap(c => [...c.mapa.props, ...c.mapa.npcs])
      .filter(p => p.pista).length;
    this.cafeinado = false;
    this.textoFlutuante = null;

    this.ultimoTempo = 0;
    this.ultimoPasso = 0;
    this.segundoCenario = false;

    this.cutscene = new ExecutorCutscene(this);
    this.controlesToque = document.querySelector('#touch-controls');
    this.ouvintesToque = [];
    if (this.controlesToque) this.controlesToque.hidden = this.debugSprites;

    this.aoRedimensionar = () => this.redimensionar();
    this.redimensionar();
    window.addEventListener('resize', this.aoRedimensionar);

    this.onKeyDown = e => this.teclaBaixa(e);
    this.onKeyUp = e => this.teclas.delete(e.key.toLowerCase());
    this.onBlur = () => this.teclas.clear();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.ligarControlesToque();

    this.hud = document.querySelector('#game-hud');
    this.frame = this.frame.bind(this);
    if (!this.debugSprites) this.trocarCena('casa');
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

    const fundo = this.fundos[id];
    this.worldW = 960;
    this.worldH = fundo ? Math.round(this.worldW * (fundo.height / fundo.width)) : 540;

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

    this.npcs = this.mapa.npcs.map(n => ({
      ...this.dados.personagens[n.id],
      ...n,
      prevX: n.x,
      prevY: n.y,
      andandoAgora: false,
      direcaoCardeal: 'baixo',
      palette: n.dialogoId || n.id,
      animacao: 'parado'
    }));

    this.props = this.mapa.props.map(p => ({
      ...p,
      prop: true,
      palette: p.dialogoId || 'narrador'
    }));

    this.trilhaSeguidor = [{ x: this.jogador.x, y: this.jogador.y }];
    this.teclas.clear();
    this.ui.limpar();
    this.audio?.setCena(cena.musica);
    this.camera.x = this.jogador.x * this.worldW;
    this.camera.y = this.jogador.y * this.worldH;
    this.atualizarHUD();
    this.cutscene.executar(this.mapa.cutscene);
  }

  atualizarHUD() {
    if (!this.hud) return;
    this.hud.innerHTML = `
      <div class="hud-title">${escaparHtml(this.cena.titulo)}</div>
      <div class="hud-objective">${this.cenaId === 'casa' ? 'Explore a casa ou saia pela porta da frente para ir à consulta.' : 'Fale com a equipe e encontre a saída da clínica.'}</div>
      <div class="hud-status"><span>Percepção: -10</span><span>Pistas Ignoradas: ${this.pistasIgnoradas.size} / ${this.totalPistasIgnoradas}</span></div>
      ${this.cafeinado ? '<div class="hud-buff">☕ Cafeinado (Percepção continua -10)</div>' : ''}
      <div class="hud-controls">WASD / SETAS: andar &nbsp;•&nbsp; E / ESPAÇO: interagir</div>
    `;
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

    if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado && this.estado === 'jogando') {
      this.moverJogador(agora, dt);
    }

    for (const pessoa of [this.jogador, ...this.npcs]) {
      if (pessoa.destino) this.moverParaDestino(pessoa, dt);
    }

    if (!this.emCutscene) this.atualizarSeguidor(dt);

    for (const pessoa of [this.jogador, ...this.npcs]) {
      const deslocamento = Math.hypot((pessoa.x - pessoa.prevX) * this.worldW, (pessoa.y - pessoa.prevY) * this.worldH);
      pessoa.andandoAgora = deslocamento > 0.25;
    }

    this.atualizarEmotes(agora);

    const door = this.mapa.door;
    if (!this.cutsceneAtiva && !this.dialogoAtivo &&
      this.jogador.x >= door.x && this.jogador.x <= door.x + door.w &&
      this.jogador.y >= door.y && this.jogador.y <= door.y + door.h) {
      if (door.proximaCena && !this.segundoCenario) {
        this.segundoCenario = true;
        this.trocarCena(door.proximaCena);
      } else if (!door.proximaCena) {
        this.concluir();
      }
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
    const sx = (dx * velocidadePx) / this.worldW;
    const sy = (dy * velocidadePx) / this.worldH;

    if (!this.colisaoBloqueia(this.jogador.x + sx, this.jogador.y)) this.jogador.x += sx;
    if (!this.colisaoBloqueia(this.jogador.x, this.jogador.y + sy)) this.jogador.y += sy;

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

  colisaoBloqueia(x, y) {
    const anterior = this.jogador ? { x: this.jogador.x, y: this.jogador.y } : { x, y };
    const rx = 0.011, ry = 0.014;
    const b = this.mapa.bounds || { x: 0.04, y: 0.12, w: 0.92, h: 0.76 };
    const regs = this.mapa.walkableRegions || [b];

    const distanciaRegiao = p => Math.min(...regs.map(a => {
      const dx = Math.max(a.x - (p.x + rx), p.x - rx - a.x - a.w, 0) * this.worldW;
      const dy = Math.max(a.y - (p.y + ry), p.y - ry - a.y - a.h, 0) * this.worldH;
      return Math.hypot(dx, dy);
    }));

    if (distanciaRegiao({ x, y }) > distanciaRegiao(anterior) + 0.01) return true;

    for (const a of this.mapa.colliders || []) {
      const pen = p => {
        const dx = Math.max(a.x - (p.x + rx), p.x - rx - a.x - a.w, 0) * this.worldW;
        const dy = Math.max(a.y - (p.y + ry), p.y - ry - a.y - a.h, 0) * this.worldH;
        if (dx || dy) return 0;
        return Math.min(
          (p.x + rx - a.x) * this.worldW,
          (a.x + a.w - (p.x - rx)) * this.worldW,
          (p.y + ry - a.y) * this.worldH,
          (a.y + a.h - (p.y - ry)) * this.worldH
        );
      };
      const novo = pen({ x, y });
      const velho = pen(anterior);
      if (novo > 0 && novo > velho + 0.01) return true;
    }

    return this.npcs.some(n => {
      if (n.follower) return false;
      const novo = Math.hypot((n.x - x) * this.worldW, (n.y - y) * this.worldH);
      const velho = Math.hypot((n.x - anterior.x) * this.worldW, (n.y - anterior.y) * this.worldH);
      return novo < 26 && novo < velho - 0.01;
    });
  }

  atualizarSeguidor(dt) {
    const cine = this.npcs.find(n => n.follower);
    if (!cine || this.emCutscene) return;

    const dxJog = (this.jogador.x - cine.x) * this.worldW;
    const dyJog = (this.jogador.y - cine.y) * this.worldH;
    const distJog = Math.hypot(dxJog, dyJog);

    if (distJog < 52 && distJog > 0.1) {
      const recuo = Math.min(140 * dt, 60 - distJog);
      cine.x -= (dxJog / distJog) * recuo / this.worldW;
      cine.y -= (dyJog / distJog) * recuo / this.worldH;
      cine.direcao = { x: dxJog, y: dyJog };
      return;
    }

    if (distJog <= 66) {
      if (distJog > 2) cine.direcao = { x: dxJog, y: dyJog };
      return;
    }

    let alvo = this.trilhaSeguidor[0] || { x: this.jogador.x, y: this.jogador.y };
    for (let i = this.trilhaSeguidor.length - 1; i >= 0; i--) {
      const pt = this.trilhaSeguidor[i];
      const d = Math.hypot((this.jogador.x - pt.x) * this.worldW, (this.jogador.y - pt.y) * this.worldH);
      if (d >= 64) {
        alvo = pt;
        break;
      }
    }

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

  interagir() {
    const pessoa = this.alvoProximo();
    if (!pessoa) return;
    const speakerId = pessoa.dialogueSpeaker || pessoa.palette;
    const ator = this.encontrarPersonagem(speakerId) || this.dados.personagens[speakerId] || pessoa;

    if (pessoa.pista) {
      const chavePista = `${this.cenaId}:${pessoa.id}`;
      if (!this.pistasIgnoradas.has(chavePista)) {
        this.pistasIgnoradas.add(chavePista);
        this.audio?.pistaIgnorada();
        this.textoFlutuante = { texto: '+10 PISTA IGNORADA!', inicio: performance.now() };
        this.atualizarHUD();
      }
    }

    const paleta = ator.palette || speakerId;
    const expressao = pessoa.expressao || this.sprites.expressao(ator, pessoa.dialogue);
    const fechar = () => {
      this.ui.limpar();
      this.aguardarAvanco = null;
      this.dialogoAtivo = false;
      this.bloqueadoEntrada = this.cutsceneAtiva;
      this.bloqueado = this.bloqueadoEntrada;
      ator.expressaoAtual = '';
    };

    const retrato = this.ui.mostrarDialogo(
      pessoa.dialogueName || ator.name || pessoa.name,
      pessoa.dialogue,
      fechar,
      this.dados.dialogoPaleta[paleta]
    );
    ator.expressaoAtual = expressao;
    this.sprites.retrato(retrato, ator, expressao);
    this.definirEmote(ator, pessoa.emote || emoteDaExpressao(expressao), performance.now(), 1450);
    this.audio?.voz(paleta);
    this.teclas.clear();
    this.dialogoAtivo = true;
    this.bloqueadoEntrada = true;
    this.bloqueado = true;
    this.aguardarAvanco = fechar;
  }

  alvoProximo() {
    return [...this.props, ...this.npcs]
      .filter(p => p.interactable)
      .map(p => ({ p, d: Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) }))
      .filter(o => o.d < 78)
      .sort((a, b) => a.d - b.d)[0]?.p || null;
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
    const zoom = Math.max(this.zoomBase, this.canvas.width / this.worldW, this.canvas.height / this.worldH);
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
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, 1])];
    this.save.ultimaCena = 'concluido';
    salvarSave(this.save);
    if (this.hud) this.hud.innerHTML = '';
    const resumo = { pistasIgnoradas: this.pistasIgnoradas.size, totalPistas: this.totalPistasIgnoradas };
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

    const atoresOrdenados = [...this.npcs, this.jogador].sort((a, b) => a.y - b.y);
    for (const ator of atoresOrdenados) this.desenharPessoa(ator, agora);

    this.desenharPromptInteracao();
    this.desenharTextoFlutuante(agora);
    c.restore();

    if (this.hud) this.hud.hidden = this.barrasCinema;
    if (this.barrasCinema) this.desenharCinema(agora);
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
    const c = this.ctx;
    const x = p.x * this.worldW;
    const y = p.y * this.worldH;

    c.fillStyle = '#0004';
    c.beginPath();
    c.ellipse(x, y + 14, p.id === 'rodrigo' ? 16 : 13, 4.5, 0, 0, Math.PI * 2);
    c.fill();

    const direcao = this.resolverDirecao(p);
    const posesEspeciais = ['tomar_cafe', 'coçar_bumbum', 'coçar_cabeca', 'ajustar_peruca'];
    const andando = !!p.andandoAgora;
    const pose = posesEspeciais.includes(p.animacao) ? p.animacao : (andando ? 'andar' : 'parado');
    const quadro = andando ? Math.floor(agora / 135) % 4 : 0;

    this.sprites.desenhar(c, p, x, y + 14, pose, direcao, quadro);
    this.rotulo(p.name, x, y - 46, '#fff');
    if (p.emote) this.desenharEmote(p.emote, x, y - 66);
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
      c.fillRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
      c.strokeRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
    }
    for (const p of [...this.props, ...this.npcs].filter(p => p.interactable)) {
      c.strokeStyle = '#3cff7a';
      c.beginPath();
      c.arc(p.x * this.worldW, p.y * this.worldH, 78, 0, Math.PI * 2);
      c.stroke();
    }
    const porta = this.mapa.door;
    c.strokeStyle = '#facc15';
    c.strokeRect(porta.x * this.worldW, porta.y * this.worldH, porta.w * this.worldW, porta.h * this.worldH);
  }

  desenharCinema(agora) {
    const c = this.ctx;
    c.fillStyle = '#000';
    c.fillRect(0, 0, this.canvas.width, 54);
    c.fillRect(0, this.canvas.height - 54, this.canvas.width, 54);
    if (this.recAtivo && Math.floor(agora / 500) % 2 === 0) {
      c.fillStyle = '#f04444';
      c.font = 'bold 18px monospace';
      c.fillText('REC ●', this.canvas.width - 104, 34);
    }
    if (this.textoCinema) {
      c.fillStyle = '#fff';
      c.font = 'bold 18px monospace';
      c.textAlign = 'center';
      c.fillText(this.textoCinema, this.canvas.width / 2, 87);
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