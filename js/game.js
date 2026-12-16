import { ExecutorCutscene } from './cutscenes.js';
import { salvarSave } from './storage.js';

const DIRECOES = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };

export class Jogo {
  constructor(canvas, ui, dados, save, audio, sprites, fundos, aoConcluir) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.ui = ui; this.dados = dados;
    this.save = save; this.audio = audio; this.sprites = sprites; this.fundos = fundos; this.aoConcluir = aoConcluir;
    this.zoomBase = 1.8; this.camera = { x: 480, y: 288 }; this.teclas = new Set();
    const modoDebug = new URLSearchParams(location.search).get('debug');
    this.estado = 'jogando'; this.debugSprites = modoDebug === 'sprites'; this.cutsceneAtiva = false; this.dialogoAtivo = false; this.bloqueado = false; this.bloqueadoEntrada = false; this.debug = modoDebug === '1'; this.barrasCinema = false; this.recAtivo = false;
    this.emCutscene = false;
    this.textoCinema = ''; this.tremerAte = 0; this.aguardarAvanco = null; this.historia = [];
    this.pistasIgnoradas = new Set(); this.totalPistasIgnoradas = Object.values(dados.cenas).flatMap(c => [...c.mapa.props, ...c.mapa.npcs]).filter(p => p.pista).length;
    this.cafeinado = false; this.textoFlutuante = null;
    this.ultimoTempo = 0; this.ultimoPasso = 0; this.ultimoRegistro = 0; this.segundoCenario = false;
    this.cutscene = new ExecutorCutscene(this);
    this.controlesToque = document.querySelector('#touch-controls'); this.ouvintesToque = [];
    if (this.controlesToque) this.controlesToque.hidden = this.debugSprites;
    this.aoRedimensionar = () => this.redimensionar(); this.redimensionar(); window.addEventListener('resize', this.aoRedimensionar);
    this.onKeyDown = e => this.teclaBaixa(e); this.onKeyUp = e => this.teclas.delete(e.key);
    window.addEventListener('keydown', this.onKeyDown); window.addEventListener('keyup', this.onKeyUp); this.ligarControlesToque();
    this.hud = document.querySelector('#game-hud'); this.frame = this.frame.bind(this);
    if (!this.debugSprites) this.trocarCena('casa');
    requestAnimationFrame(this.frame);
  }

  redimensionar() {
    this.canvas.width = Math.max(1, window.innerWidth); this.canvas.height = Math.max(1, window.innerHeight);
    this.ctx.imageSmoothingEnabled = false;
    if (this.controlesToque) this.controlesToque.hidden = this.debugSprites || !(matchMedia('(pointer: coarse)').matches || window.innerWidth < 900);
  }
  trocarCena(id) {
    const cena = this.dados.cenas[id]; if (!cena) return;
    this.cenaId = id; this.cena = cena; this.mapa = cena.mapa;
    const fundo = this.fundos[id]; this.worldW = 960; this.worldH = fundo ? this.worldW * fundo.height / fundo.width : this.worldW * .6;
    this.jogador = { ...this.dados.personagens.rodrigo, id: 'rodrigo', ...this.mapa.playerStart, direcao: { x: 0, y: -1 }, animacao: 'parado' };
    this.npcs = this.mapa.npcs.map(n => ({ ...this.dados.personagens[n.id], ...n, palette: n.dialogoId || n.id, animacao: 'parado' }));
    this.props = this.mapa.props.map(p => ({ ...p, prop: true, palette: p.dialogoId || 'narrador' }));
    this.historia = [{ t: performance.now(), x: this.jogador.x, y: this.jogador.y }];
    this.teclas.clear(); this.ui.limpar(); this.audio?.setCena(cena.musica);
    this.camera.x = this.jogador.x * this.worldW; this.camera.y = this.jogador.y * this.worldH;
    this.atualizarHUD();
    this.cutscene.executar(this.mapa.cutscene);
  }
  get emCutscene() { return this.cutsceneAtiva; }
  set emCutscene(valor) { this.cutsceneAtiva = !!valor; this.bloqueadoEntrada = !!valor || this.dialogoAtivo; this.bloqueado = this.bloqueadoEntrada; }
  atualizarHUD() {
    if (!this.hud) return;
    this.hud.innerHTML = `<div class="hud-title">${escaparHtml(this.cena.titulo)}</div><div class="hud-objective">${this.cenaId === 'casa' ? 'Tome seu café e vá à consulta.' : 'Explore a clínica e encontre a saída.'}</div><div class="hud-status"><span>Percepção: -10</span><span>Pistas Ignoradas: ${this.pistasIgnoradas.size} / ${this.totalPistasIgnoradas}</span></div>${this.cafeinado ? '<div class="hud-buff">☕ Cafeinado (Percepção continua -10)</div>' : ''}<div class="hud-controls">WASD / SETAS: andar &nbsp; E / ESPAÇO: interagir</div>`;
  }
  encontrarPersonagem(id) { return [this.jogador, ...this.npcs].find(p => p.id === id); }
  ligarControlesToque() {
    if (!this.controlesToque) return;
    for (const botao of this.controlesToque.querySelectorAll('[data-key], [data-action]')) {
      const pressionar = e => {
        e.preventDefault(); botao.setPointerCapture?.(e.pointerId);
        if (botao.dataset.key) this.teclas.add(botao.dataset.key);
        if (botao.dataset.action === 'interagir' && this.estado === 'jogando') {
          if (this.aguardarAvanco) { const fn = this.aguardarAvanco; this.aguardarAvanco = null; fn(); }
          else if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado) this.interagir();
        }
      };
      const soltar = e => { e.preventDefault(); if (botao.dataset.key) this.teclas.delete(botao.dataset.key); };
      botao.addEventListener('pointerdown', pressionar); botao.addEventListener('pointerup', soltar); botao.addEventListener('pointercancel', soltar);
      this.ouvintesToque.push([botao, 'pointerdown', pressionar], [botao, 'pointerup', soltar], [botao, 'pointercancel', soltar]);
    }
  }
  teclaBaixa(e) {
    if (this.debugSprites) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key === 'Escape' && this.cutsceneAtiva) { this.cutscene.pular(); return; }
    if (this.aguardarAvanco && ['e', 'E', ' ', 'Enter'].includes(e.key)) { const fn = this.aguardarAvanco; this.aguardarAvanco = null; fn(); return; }
    if (['e', 'E', ' '].includes(e.key)) { if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado && this.estado === 'jogando') this.interagir(); return; }
    this.teclas.add(e.key);
  }
  frame(agora) {
    if (this.estado === 'encerrado') return;
    if (this.debugSprites) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.sprites.desenharDebug(this.ctx, this.canvas.width, this.canvas.height);
      requestAnimationFrame(this.frame); return;
    }
    const dt = this.ultimoTempo ? Math.min(.05, (agora - this.ultimoTempo) / 1000) : 1 / 60;
    this.ultimoTempo = agora; this.atualizar(agora, dt); this.desenhar(agora, dt); requestAnimationFrame(this.frame);
  }
  atualizar(agora, dt) {
    if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado && this.estado === 'jogando') this.moverJogador(agora, dt);
    for (const pessoa of [this.jogador, ...this.npcs]) if (pessoa.destino) this.moverParaDestino(pessoa, dt);
    if (!this.emCutscene) this.atualizarSeguidor(agora, dt);
    this.atualizarEmotes(agora);
    const door = this.mapa.door;
    if (!this.cutsceneAtiva && this.jogador.x >= door.x && this.jogador.x < door.x + door.w && this.jogador.y >= door.y - .015) {
      if (door.proximaCena && !this.segundoCenario) { this.segundoCenario = true; this.trocarCena(door.proximaCena); }
      else if (!door.proximaCena) this.concluir();
    }
    this.atualizarCamera(dt);
  }
  moverJogador(agora, dt) {
    let dx = 0, dy = 0;
    for (const tecla of this.teclas) { const d = DIRECOES[tecla]; if (d) { dx += d[0]; dy += d[1]; } }
    if (!dx && !dy) return;
    const modulo = Math.hypot(dx, dy); dx /= modulo; dy /= modulo; this.jogador.direcao = { x: dx, y: dy };
    const passo = 4.1 * 48 * dt, px = dx * this.worldW, py = dy * this.worldH, moduloPx = Math.hypot(px, py), sx = (px / moduloPx) * passo / this.worldW, sy = (py / moduloPx) * passo / this.worldH;
    // Teste de colisão por eixo para deslizar suavemente ao longo das quinas.
    if (!this.colisaoBloqueia(this.jogador.x + sx, this.jogador.y)) this.jogador.x += sx;
    if (!this.colisaoBloqueia(this.jogador.x, this.jogador.y + sy)) this.jogador.y += sy;
    if (agora - this.ultimoPasso > 190) { this.audio?.passoSom(); this.ultimoPasso = agora; }
    if (agora - this.ultimoRegistro > 40) {
      this.historia.push({ t: agora, x: this.jogador.x, y: this.jogador.y }); this.ultimoRegistro = agora;
      while (this.historia.length > 2 && this.historia[1].t < agora - 2200) this.historia.shift();
    }
  }
  moverParaDestino(pessoa, dt) {
    const dx = (pessoa.destino.x - pessoa.x) * this.worldW, dy = (pessoa.destino.y - pessoa.y) * this.worldH, dist = Math.hypot(dx, dy), passo = 4.1 * 48 * dt;
    if (dist <= passo + .025) {
      pessoa.x = pessoa.destino.x; pessoa.y = pessoa.destino.y; pessoa.destino = null; pessoa.aoChegar?.(); pessoa.aoChegar = null; return;
    }
    pessoa.direcao = { x: dx / dist, y: dy / dist };
    pessoa.x += dx / dist * passo / this.worldW; pessoa.y += dy / dist * passo / this.worldH;
  }
  colisaoBloqueia(x, y) {
    const anterior = this.jogador ? { x: this.jogador.x, y: this.jogador.y } : { x, y }, rx = .012, ry = .016;
    const b = this.mapa.bounds || { x: 0, y: 0, w: 1, h: 1 };
    const regs = this.mapa.walkableRegions || [b];
    const distanciaRegiao = p => Math.min(...regs.map(a => {
      const dx = Math.max(a.x - (p.x + rx), p.x - rx - a.x - a.w, 0) * this.worldW;
      const dy = Math.max(a.y - (p.y + ry), p.y - ry - a.y - a.h, 0) * this.worldH;
      return Math.hypot(dx, dy);
    }));
    if (distanciaRegiao({ x, y }) > distanciaRegiao(anterior) + .01) return true;
    const fora = p => Math.max((b.x - p.x) * this.worldW, (p.x - b.x - b.w) * this.worldW, (b.y - p.y) * this.worldH, (p.y - b.y - b.h) * this.worldH, 0);
    if (fora({ x, y }) > fora(anterior) + .01) return true;
    for (const a of this.mapa.colliders || []) {
      const pen = p => {
        const dx = Math.max(a.x - (p.x + rx), p.x - rx - a.x - a.w, 0) * this.worldW;
        const dy = Math.max(a.y - (p.y + ry), p.y - ry - a.y - a.h, 0) * this.worldH;
        if (dx || dy) return 0;
        return Math.min((p.x + rx - a.x) * this.worldW, (a.x + a.w - (p.x - rx)) * this.worldW, (p.y + ry - a.y) * this.worldH, (a.y + a.h - (p.y - ry)) * this.worldH);
      };
      const novo = pen({ x, y }), velho = pen(anterior); if (novo > 0 && novo > velho + .01) return true;
    }
    return this.npcs.some(n => { if (n.follower) return false; const novo = Math.hypot((n.x - x) * this.worldW, (n.y - y) * this.worldH), velho = Math.hypot((n.x - anterior.x) * this.worldW, (n.y - anterior.y) * this.worldH); return novo < 24 && novo < velho - .01; });
  }
  atualizarSeguidor(agora, dt) {
    const cine = this.npcs.find(n => n.follower); if (!cine || this.emCutscene || !this.historia.length) return;
    const alvo = this.amostrarHistorico(agora - 560), alpha = 1 - Math.exp(-dt / .16);
    const dx = (alvo.x - cine.x) * this.worldW, dy = (alvo.y - cine.y) * this.worldH;
    if (Math.hypot(dx, dy) > 4) cine.direcao = { x: dx, y: dy };
    cine.x += dx * alpha / this.worldW; cine.y += dy * alpha / this.worldH;
  }
  amostrarHistorico(t) {
    if (t <= this.historia[0].t) return this.historia[0];
    for (let i = 1; i < this.historia.length; i++) if (this.historia[i].t >= t) {
      const a = this.historia[i - 1], b = this.historia[i], p = (t - a.t) / Math.max(1, b.t - a.t);
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
    }
    return this.historia[this.historia.length - 1];
  }
  interagir() {
    const pessoa = this.alvoProximo(); if (!pessoa) return;
    const speakerId = pessoa.dialogueSpeaker || pessoa.palette;
    const ator = this.encontrarPersonagem(speakerId) || this.dados.personagens[speakerId] || pessoa;
    if (pessoa.pista) {
      const chavePista = `${this.cenaId}:${pessoa.id}`;
      if (!this.pistasIgnoradas.has(chavePista)) {
        this.pistasIgnoradas.add(chavePista); this.audio?.pistaIgnorada();
        this.textoFlutuante = { texto: '+10 PISTA IGNORADA!', inicio: performance.now() };
        this.atualizarHUD();
      }
    }
    const paleta = ator.palette || speakerId, expressao = pessoa.expressao || this.sprites.expressao(ator, pessoa.dialogue, pessoa.animacao);
    const fechar = () => { this.ui.limpar(); this.aguardarAvanco = null; this.dialogoAtivo = false; this.bloqueadoEntrada = this.cutsceneAtiva; this.bloqueado = this.bloqueadoEntrada; ator.expressaoAtual = ''; };
    const retrato = this.ui.mostrarDialogo(pessoa.dialogueName || ator.name || pessoa.name, pessoa.dialogue, fechar, this.dados.dialogoPaleta[paleta]);
    ator.expressaoAtual = expressao; this.sprites.retrato(retrato, ator, expressao);
    this.definirEmote(ator, pessoa.emote || emoteDaExpressao(expressao), performance.now(), 1450);
    this.audio?.voz(paleta); this.dialogoAtivo = true; this.bloqueadoEntrada = true; this.bloqueado = true; this.aguardarAvanco = fechar;
  }
  alvoProximo() {
    return [...this.props, ...this.npcs].filter(p => p.interactable)
      .map(p => ({ p, d: Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) }))
      .filter(o => o.d < 70).sort((a, b) => a.d - b.d)[0]?.p || null;
  }
  definirEmote(pessoa, icone, agora = performance.now(), duracao = 1500) {
    if (!pessoa || !icone) return;
    pessoa.emote = icone; pessoa.emoteAte = agora + duracao;
  }
  atualizarEmotes(agora) { for (const p of [this.jogador, ...this.npcs]) if (p.emote && agora > p.emoteAte) p.emote = ''; }
  atualizarCamera(dt) {
    const alvoX = this.jogador.x * this.worldW, alvoY = this.jogador.y * this.worldH;
    const largura = this.worldW, altura = this.worldH;
    const zoom = Math.max(this.zoomBase, this.canvas.width / largura, this.canvas.height / altura);
    const vw = this.canvas.width / zoom, vh = this.canvas.height / zoom;
    const cx = vw >= largura ? largura / 2 : Math.max(vw / 2, Math.min(largura - vw / 2, alvoX));
    const cy = vh >= altura ? altura / 2 : Math.max(vh / 2, Math.min(altura - vh / 2, alvoY));
    const alpha = 1 - Math.exp(-dt / .13); this.camera.x += (cx - this.camera.x) * alpha; this.camera.y += (cy - this.camera.y) * alpha;
    this.zoomAtual = zoom;
  }
  concluir() {
    if (this.estado !== 'jogando') return;
    this.estado = 'concluido'; this.ui.limpar(); if (this.controlesToque) this.controlesToque.hidden = true;
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, 1])]; this.save.ultimaCena = 'concluido'; salvarSave(this.save);
    if (this.hud) this.hud.innerHTML = '';
    window.removeEventListener('keydown', this.onKeyDown); window.removeEventListener('keyup', this.onKeyUp); window.removeEventListener('resize', this.aoRedimensionar);
    for (const [alvo, tipo, fn] of this.ouvintesToque) alvo.removeEventListener(tipo, fn);
    this.aoConcluir({ pistasIgnoradas: this.pistasIgnoradas.size, totalPistas: this.totalPistasIgnoradas });
  }
  desenhar(agora) {
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height, m = this.mapa;
    c.clearRect(0, 0, W, H); c.fillStyle = '#1a1c2c'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.scale(this.zoomAtual || this.zoomBase, this.zoomAtual || this.zoomBase);
    if (agora < this.tremerAte) c.translate(Math.random() * 4 - 2, Math.random() * 4 - 2);
    c.translate(-this.camera.x, -this.camera.y);
    const fundo = this.fundos[this.cenaId];
    if (fundo) { c.imageSmoothingEnabled = false; c.drawImage(fundo, 0, 0, this.worldW, this.worldH); }
    else { c.fillStyle = m.floorColor || '#c8c4b5'; c.fillRect(0, 0, this.worldW, this.worldH); }
    if (this.debug) this.desenharDebugMundo();
    for (const n of this.npcs) this.desenharPessoa(n, agora);
    this.desenharPessoa(this.jogador, agora);
    this.desenharPromptInteracao(); this.desenharTextoFlutuante(agora);
    c.restore();
    if (this.hud) this.hud.hidden = this.barrasCinema;
    if (this.barrasCinema) this.desenharCinema(agora);
  }
  desenharPessoa(p, agora) {
    const c = this.ctx, andando = (!!p.destino || (p === this.jogador && [...this.teclas].some(k => DIRECOES[k]) && !this.emCutscene && !this.aguardarAvanco) || (p.follower && Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) > 4));
    const x = p.x * this.worldW, y = p.y * this.worldH, v = p.direcao || { x: 0, y: -1 };
    c.fillStyle = '#0004'; c.beginPath(); c.ellipse(x, y + 18, p.faceId === 'rodrigo' ? 18 : 15, 5, 0, 0, Math.PI * 2); c.fill();
    const direcao = Math.abs(v.x) > Math.abs(v.y) ? (v.x < 0 ? 'esquerda' : 'direita') : (v.y < 0 ? 'cima' : 'baixo');
    const posesEspeciais = ['tomar_cafe', 'coçar_bumbum', 'coçar_cabeca', 'levantar'];
    const pose = posesEspeciais.includes(p.animacao) ? p.animacao : (andando ? 'andar' : 'parado');
    const quadro = andando ? Math.floor(agora / 135) % 4 : 0;
    this.sprites.desenhar(c, p, x, y + 18, pose, direcao, quadro);
    this.rotulo(p.name, x, y - 30, '#fff');
    if (p.emote) this.desenharEmote(p.emote, x, y - 50);
  }
  desenharEmote(icone, x, y) {
    const c = this.ctx; c.fillStyle = '#111827'; c.fillRect(x - 13, y - 12, 26, 22); c.fillStyle = '#fff'; c.fillRect(x - 10, y - 9, 20, 16);
    c.fillStyle = '#111827'; c.fillRect(x - 4, y + 10, 5, 4); c.font = icone.length > 1 ? '12px system-ui' : 'bold 14px monospace'; c.textAlign = 'center'; c.fillText(icone, x, y + 4); c.textAlign = 'left';
  }
  rotulo(texto, x, y, cor) {
    const c = this.ctx; c.font = 'bold 10px system-ui'; const w = c.measureText(texto || '').width + 12; c.fillStyle = '#101722ed'; c.fillRect(x - w / 2, y - 13, w, 16); c.strokeStyle = '#ffffff30'; c.strokeRect(x - w / 2, y - 13, w, 16); c.fillStyle = cor; c.textAlign = 'center'; c.fillText(texto || '', x, y - 2); c.textAlign = 'left';
  }
  desenharPromptInteracao() {
    const alvo = this.alvoProximo(); if (!alvo || this.dialogoAtivo || this.cutsceneAtiva) return;
    const x = alvo.x * this.worldW, y = alvo.y * this.worldH - 72, c = this.ctx;
    const texto = `[E] ${alvo.prop ? 'Examinar' : 'Falar'}`; c.font = 'bold 12px monospace';
    const largura = c.measureText(texto).width + 16; c.fillStyle = '#111827ed'; c.fillRect(x - largura / 2, y - 13, largura, 22);
    c.strokeStyle = '#f6c75b'; c.lineWidth = 2 / (this.zoomAtual || this.zoomBase); c.strokeRect(x - largura / 2, y - 13, largura, 22);
    c.fillStyle = '#fff0bd'; c.textAlign = 'center'; c.fillText(texto, x, y + 2); c.textAlign = 'left';
  }
  desenharTextoFlutuante(agora) {
    if (!this.textoFlutuante) return;
    const decorrido = agora - this.textoFlutuante.inicio, duracao = 1700;
    if (decorrido >= duracao) { this.textoFlutuante = null; return; }
    const c = this.ctx, alpha = 1 - decorrido / duracao, sobe = decorrido * .025;
    const x = this.jogador.x * this.worldW, y = this.jogador.y * this.worldH - 48 - sobe;
    c.save(); c.globalAlpha = alpha; c.font = 'bold 14px monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#301f04'; c.strokeText(this.textoFlutuante.texto, x, y); c.fillStyle = '#ffd84a'; c.fillText(this.textoFlutuante.texto, x, y); c.restore();
  }
  desenharDebugMundo() {
    const c = this.ctx;
    c.lineWidth = 2 / (this.zoomAtual || this.zoomBase);
    for (const a of this.mapa.colliders || []) { c.strokeStyle = '#ff3344'; c.fillStyle = '#ff334426'; c.fillRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH); c.strokeRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH); }
    for (const p of [...this.props, ...this.npcs].filter(p => p.interactable)) { c.strokeStyle = '#3cff7a'; c.beginPath(); c.arc(p.x * this.worldW, p.y * this.worldH, 70, 0, Math.PI * 2); c.stroke(); }
    const porta = this.mapa.door; c.strokeStyle = '#3cff7a'; c.strokeRect(porta.x * this.worldW, porta.y * this.worldH, porta.w * this.worldW, porta.h * this.worldH);
  }
  desenharCinema(agora) {
    const c = this.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, this.canvas.width, 54); c.fillRect(0, this.canvas.height - 54, this.canvas.width, 54);
    if (this.recAtivo && Math.floor(agora / 500) % 2 === 0) { c.fillStyle = '#f04444'; c.font = 'bold 18px monospace'; c.fillText('REC ●', this.canvas.width - 104, 34); }
    if (this.textoCinema) { c.fillStyle = '#fff'; c.font = 'bold 18px monospace'; c.textAlign = 'center'; c.fillText(this.textoCinema, this.canvas.width / 2, 87); c.textAlign = 'left'; }
  }
}
function escaparHtml(texto) { return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function emoteDaExpressao(expressao) {
  if (['confuso', 'medico_panico'].includes(expressao)) return '?';
  if (['bravo'].includes(expressao)) return '💢';
  if (['arrepio', 'medico_peruca', 'medico_triste'].includes(expressao)) return '💧';
  if (['esposa_rindo', 'enfermeira_segurando', 'medico_rindo', 'camera_rindo'].includes(expressao)) return '😂';
  if (expressao === 'convencido') return '!';
  return '...';
}
