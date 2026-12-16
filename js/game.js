import { ExecutorCutscene } from './cutscenes.js';
import { salvarSave } from './storage.js';
import { CatalogoSprites } from './sprites.js';

const TILE = 48;
const KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };

export class Jogo {
  constructor(canvas, ui, dados, save, audio, aoConcluir) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.ui = ui; this.dados = dados;
    this.save = save; this.audio = audio; this.aoConcluir = aoConcluir;
    this.sprites = new CatalogoSprites(dados.personagens);
    this.estado = 'jogando'; this.emCutscene = false; this.barrasCinema = false; this.recAtivo = false;
    this.textoCinema = ''; this.tremerAte = 0; this.teclas = new Set(); this.aguardarAvanco = null;
    this.historia = []; this.ultimoMov = 0; this.tickAndar = 0; this.segundoCenario = false;
    this.cutscene = new ExecutorCutscene(this);
    this.onKeyDown = e => this.teclaBaixa(e); this.onKeyUp = e => this.teclas.delete(e.key);
    window.addEventListener('keydown', this.onKeyDown); window.addEventListener('keyup', this.onKeyUp);
    this.frame = this.frame.bind(this); this.trocarCena('casa'); requestAnimationFrame(this.frame);
  }

  trocarCena(id) {
    const cena = this.dados.cenas[id]; if (!cena) return;
    this.cenaId = id; this.cena = cena; this.mapa = cena.mapa;
    this.jogador = { ...this.dados.personagens.rodrigo, id: 'rodrigo', ...this.mapa.playerStart, color: '#151719', accent: '#dcae8d', direcao: { x: 0, y: -1 }, animacao: 'parado' };
    this.npcs = this.mapa.npcs.map(n => ({ ...this.dados.personagens[n.id], ...n, palette: n.dialogoId || n.id, homeX: n.x, homeY: n.y, animacao: 'parado' }));
    this.props = this.mapa.props.map(p => ({ ...p, prop: true, palette: p.dialogoId || 'narrador' }));
    this.historia = [{ x: this.jogador.x, y: this.jogador.y }]; this.teclas.clear(); this.ui.limpar(); this.audio?.setCena(cena.musica);
    this.cutscene.executar(this.mapa.cutscene);
  }
  encontrarPersonagem(id) { return [this.jogador, ...this.npcs].find(p => p.id === id); }
  teclaBaixa(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (this.aguardarAvanco && ['e', 'E', ' ', 'Enter'].includes(e.key)) { const fn = this.aguardarAvanco; this.aguardarAvanco = null; fn(); return; }
    if (['e', 'E', ' '].includes(e.key)) { if (!this.emCutscene && this.estado === 'jogando') this.interagir(); return; }
    this.teclas.add(e.key);
  }
  frame(agora) { if (this.estado !== 'encerrado') { this.atualizar(agora); this.desenhar(agora); requestAnimationFrame(this.frame); } }
  atualizar(agora) {
    const tecla = [...this.teclas].find(k => KEYS[k]);
    if (tecla && !this.aguardarAvanco && !this.emCutscene && agora - this.ultimoMov > 135) {
      const [dx, dy] = KEYS[tecla]; this.jogador.direcao = { x: dx, y: dy };
      const nx = this.jogador.x + dx, ny = this.jogador.y + dy;
      if (!this.bloqueado(nx, ny)) {
        this.jogador.x = nx; this.jogador.y = ny; this.historia.push({ x: nx, y: ny }); this.tickAndar++;
        this.audio?.passoSom(); this.atualizarSeguidor();
      }
      this.ultimoMov = agora;
    }
    for (const pessoa of [this.jogador, ...this.npcs]) if (pessoa.destino) {
      const dx = pessoa.destino.x - pessoa.x, dy = pessoa.destino.y - pessoa.y;
      if (Math.abs(dx) + Math.abs(dy) < .08) { pessoa.x = pessoa.destino.x; pessoa.y = pessoa.destino.y; pessoa.destino = null; pessoa.aoChegar?.(); pessoa.aoChegar = null; }
      else if (Math.abs(dx) > .04) { pessoa.direcao = { x: Math.sign(dx), y: 0 }; pessoa.x += Math.sign(dx) * Math.min(Math.abs(dx), .12); }
      else { pessoa.direcao = { x: 0, y: Math.sign(dy) }; pessoa.y += Math.sign(dy) * Math.min(Math.abs(dy), .12); }
    }
    const door = this.mapa.door;
    if (!this.emCutscene && this.jogador.x >= door.x && this.jogador.x < door.x + door.w && this.jogador.y >= door.y - .25) {
      if (door.proximaCena && !this.segundoCenario) { this.segundoCenario = true; this.trocarCena(door.proximaCena); }
      else if (!door.proximaCena) this.concluir();
    }
  }
  bloqueado(x, y) {
    if (x < 1 || y < 1 || x >= this.mapa.width - 1 || y >= this.mapa.height - 1) return true;
    if (this.mapa.walls.some(w => x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h)) return true;
    if (this.mapa.props.some(p => p.bloqueia && p.x === x && p.y === y)) return true;
    return this.npcs.some(n => !n.follower && Math.round(n.x) === x && Math.round(n.y) === y);
  }
  atualizarSeguidor() {
    const cine = this.npcs.find(n => n.follower); if (!cine) return;
    const recuo = Math.min(2, this.historia.length);
    const alvo = recuo ? this.historia[Math.max(0, this.historia.length - 1 - recuo)] : { x: this.jogador.x - this.jogador.direcao.x * 2, y: this.jogador.y - this.jogador.direcao.y * 2 };
    const x = Math.max(2, Math.min(this.mapa.width - 3, alvo.x)), y = Math.max(2, Math.min(this.mapa.height - 2, alvo.y));
    cine.destino = { x, y };
  }
  interagir() {
    const perto = [...this.props, ...this.npcs].filter(p => p.interactable).map(p => ({ p, d: Math.hypot(p.x - this.jogador.x, p.y - this.jogador.y) })).filter(o => o.d < 1.65).sort((a, b) => a.d - b.d)[0];
    if (!perto) return;
    const pessoa = perto.p; const fechar = () => { this.ui.limpar(); this.aguardarAvanco = null; pessoa.expressaoAtual = ''; };
    const retrato = this.ui.mostrarDialogo(pessoa.name, pessoa.dialogue, fechar, this.dados.dialogoPaleta[pessoa.palette]);
    const ator = pessoa.faceId ? pessoa : this.dados.personagens[pessoa.palette];
    const expressao = this.sprites.expressao(ator, pessoa.dialogue, pessoa.animacao);
    if (!pessoa.prop) pessoa.expressaoAtual = `retrato_${expressao}`;
    this.sprites.retrato(retrato, ator, expressao, pessoa.look || ator?.look);
    this.audio?.voz(pessoa.palette); this.aguardarAvanco = fechar;
  }
  concluir() {
    if (this.estado !== 'jogando') return;
    this.estado = 'concluido'; this.ui.limpar();
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, 1])]; this.save.ultimaCena = 'concluido'; salvarSave(this.save);
    window.removeEventListener('keydown', this.onKeyDown); window.removeEventListener('keyup', this.onKeyUp); this.aoConcluir();
  }
  desenhar(agora) {
    const c = this.ctx; c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const tremendo = agora < this.tremerAte; if (tremendo) { c.save(); c.translate(Math.random() * 5 - 2.5, Math.random() * 5 - 2.5); }
    const m = this.mapa; c.fillStyle = m.floorColor; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (let y = 1; y < m.height - 1; y++) for (let x = 1; x < m.width - 1; x++) { c.fillStyle = (x + y) % 2 ? m.floorColor : m.floorAlt; c.fillRect(x * TILE, y * TILE, TILE, TILE); c.strokeStyle = '#635b5022'; c.strokeRect(x * TILE, y * TILE, TILE, TILE); }
    for (const room of m.rooms) { c.fillStyle = room.color; c.globalAlpha = .34; c.fillRect(room.x * TILE, room.y * TILE, room.w * TILE, room.h * TILE); c.globalAlpha = 1; c.fillStyle = '#45515d'; c.font = 'bold 12px monospace'; c.fillText(room.name, room.x * TILE + 12, room.y * TILE + 20); }
    this.decorarCena();
    for (const wall of m.walls) { c.fillStyle = m.wallColor; c.fillRect(wall.x * TILE, wall.y * TILE, wall.w * TILE, wall.h * TILE); c.fillStyle = '#ffffff30'; c.fillRect(wall.x * TILE, wall.y * TILE, wall.w * TILE, 5); }
    c.fillStyle = this.cenaId === 'casa' ? '#a06b44' : '#61a879'; c.fillRect(m.door.x * TILE, m.door.y * TILE, m.door.w * TILE, TILE);
    c.fillStyle = '#162019'; c.font = 'bold 11px monospace'; c.textAlign = 'center'; c.fillText(m.door.label, (m.door.x + m.door.w / 2) * TILE, m.door.y * TILE + 30); c.textAlign = 'left';
    for (const p of this.props) this.desenharProp(p);
    for (const n of this.npcs) this.desenharPessoa(n, agora);
    this.desenharPessoa(this.jogador, agora);
    this.desenharHUD(); if (this.barrasCinema) this.desenharCinema(agora);
    if (tremendo) c.restore();
  }
  decorarCena() {
    const c = this.ctx;
    if (this.cenaId === 'casa') {
      c.fillStyle = '#765642'; c.fillRect(2 * TILE, 2 * TILE, 16 * TILE, 13);
      c.fillStyle = '#aa8060'; c.fillRect(2 * TILE, 2 * TILE + 13, 16 * TILE, 6);
      c.fillStyle = '#b5d9eb'; c.fillRect(2.3 * TILE, 2.2 * TILE, 2.2 * TILE, 1.25 * TILE); c.strokeStyle = '#fff2d8'; c.lineWidth = 5; c.strokeRect(2.3 * TILE, 2.2 * TILE, 2.2 * TILE, 1.25 * TILE);
      c.fillStyle = '#e8dcbf'; c.fillRect(3 * TILE, 6 * TILE, 4 * TILE, 2.5 * TILE); c.fillStyle = '#8799ac'; c.fillRect(3.2 * TILE, 6.15 * TILE, 3.6 * TILE, 1.1 * TILE);
      c.fillStyle = '#84604b'; c.fillRect(12 * TILE, 3 * TILE, 4.5 * TILE, 1.25 * TILE); c.fillStyle = '#4e4038'; c.fillRect(13 * TILE, 3.3 * TILE, 1.2 * TILE, .7 * TILE);
    } else {
      c.fillStyle = '#aab5bc'; c.fillRect(2 * TILE, 3 * TILE, 4 * TILE, 1.2 * TILE); c.fillStyle = '#e9eef0'; c.fillRect(2.2 * TILE, 3.15 * TILE, 3.6 * TILE, .9 * TILE);
      c.fillStyle = '#b9d0c0'; c.fillRect(14 * TILE, 2.4 * TILE, 2.4 * TILE, 1.3 * TILE); c.fillStyle = '#e6eee3'; c.fillRect(14.15 * TILE, 2.55 * TILE, 2.1 * TILE, .9 * TILE);
    }
  }
  desenharProp(p) {
    const c = this.ctx, x = (p.x + .5) * TILE, y = (p.y + .5) * TILE;
    if (p.id === 'cama') { c.fillStyle = '#795d52'; c.fillRect(x - 22, y - 14, 44, 29); c.fillStyle = '#d8d8ce'; c.fillRect(x - 20, y - 12, 40, 23); c.fillStyle = '#8da3b9'; c.fillRect(x - 18, y - 10, 13, 9); }
    else if (p.id === 'cafeteira') { c.fillStyle = '#493f38'; c.fillRect(x - 15, y - 15, 30, 28); c.fillStyle = '#d2c6aa'; c.fillRect(x - 9, y - 22, 18, 9); c.fillStyle = '#282521'; c.fillRect(x - 8, y - 5, 16, 13); c.fillStyle = '#b86c35'; c.fillRect(x - 6, y + 1, 12, 7); }
    else if (p.id === 'claquete') { c.save(); c.translate(x, y); c.rotate(-.15); c.fillStyle = '#252a30'; c.fillRect(-16, -8, 32, 16); c.fillStyle = '#eee'; for (let i = -13; i <= 10; i += 12) c.fillRect(i, -13, 7, 5); c.restore(); }
    else if (p.id === 'cartaz') { c.fillStyle = '#f0c66d'; c.fillRect(x - 16, y - 20, 32, 40); c.strokeStyle = '#714b37'; c.lineWidth = 3; c.strokeRect(x - 16, y - 20, 32, 40); c.fillStyle = '#762f34'; c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.fillText('FESTA!', x, y); c.textAlign = 'left'; }
    else { c.fillStyle = p.color || '#84604b'; c.fillRect(x - 13, y - 12, 26, 24); }
    this.rotulo(p.name, x, y - 20, '#fff');
  }
  desenharPessoa(p, agora) {
    const c = this.ctx, andando = (!!p.destino || (p === this.jogador && !![...this.teclas].find(k => KEYS[k]) && !this.emCutscene && !this.aguardarAvanco));
    const balanco = andando ? Math.sin(agora / 65) * 1.5 : 0, x = (p.x + .5) * TILE, y = (p.y + .5) * TILE + balanco;
    c.fillStyle = '#0004'; c.beginPath(); c.ellipse(x, y + 19, p.faceId === 'rodrigo' ? 18 : 15, 5, 0, 0, Math.PI * 2); c.fill();
    const v = p.direcao || { x: 0, y: 1 };
    const direcao = Math.abs(v.x) > Math.abs(v.y) ? (v.x < 0 ? 'esquerda' : 'direita') : (v.y < 0 ? 'cima' : 'baixo');
    const pose = ['tomar_cafe', 'coçar_bumbum', 'coçar_cabeca'].includes(p.animacao) ? p.animacao : (p.expressaoAtual || (andando ? 'andar' : 'parado'));
    const quadro = andando ? Math.floor(agora / 170) % 2 : 0;
    this.sprites.desenhar(c, p, x, y, pose, direcao, quadro, p.look);
    this.rotulo(p.name, x, y - 29, '#fff');
    if (p.role) { c.font = 'bold 8px monospace'; const w = c.measureText(p.role).width + 8; c.fillStyle = '#f6b84b'; c.fillRect(x - w / 2, y + 21, w, 12); c.fillStyle = '#20202a'; c.textAlign = 'center'; c.fillText(p.role, x, y + 30); c.textAlign = 'left'; }
  }
  rotulo(texto, x, y, cor) {
    const c = this.ctx; c.font = 'bold 10px system-ui'; const w = c.measureText(texto || '').width + 12; c.fillStyle = '#101722ed'; c.fillRect(x - w / 2, y - 13, w, 16); c.strokeStyle = '#ffffff30'; c.strokeRect(x - w / 2, y - 13, w, 16); c.fillStyle = cor; c.textAlign = 'center'; c.fillText(texto || '', x, y - 2); c.textAlign = 'left';
  }
  desenharHUD() {
    const c = this.ctx, objetivo = this.cenaId === 'casa' ? 'Tome seu café e vá à consulta.' : 'Explore a clínica e encontre a saída.';
    c.fillStyle = '#111827db'; c.fillRect(14, 12, 335, 57); c.strokeStyle = '#ffffff33'; c.strokeRect(14, 12, 335, 57); c.fillStyle = '#f6b84b'; c.font = '11px monospace'; c.fillText(this.cena.titulo.toUpperCase(), 25, 30); c.fillStyle = '#fff'; c.font = '13px system-ui'; c.fillText(objetivo, 25, 52);
    c.fillStyle = '#111827db'; c.fillRect(785, 14, 159, 36); c.fillStyle = '#71d7ff'; c.font = 'bold 13px monospace'; c.fillText('PERCEPÇÃO: -10', 796, 37);
    c.fillStyle = '#111827b5'; c.fillRect(14, 555, 294, 29); c.fillStyle = '#fff'; c.font = '12px monospace'; c.fillText('WASD / SETAS: andar    E: interagir', 23, 574);
  }
  desenharCinema(agora) {
    const c = this.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, this.canvas.width, 54); c.fillRect(0, this.canvas.height - 54, this.canvas.width, 54);
    if (this.recAtivo && Math.floor(agora / 500) % 2 === 0) { c.fillStyle = '#f04444'; c.font = 'bold 18px monospace'; c.fillText('REC ●', this.canvas.width - 104, 34); }
    if (this.textoCinema) { c.fillStyle = '#fff'; c.font = 'bold 18px monospace'; c.textAlign = 'center'; c.fillText(this.textoCinema, 480, 87); c.textAlign = 'left'; }
  }
}
