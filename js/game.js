import { ExecutorCutscene } from './cutscenes.js';
import { salvarSave } from './storage.js';

const TILE = 48;
const KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };

export class Jogo {
  constructor(canvas, ui, dados, save, audio, aoConcluir) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.ui = ui; this.dados = dados;
    this.save = save; this.audio = audio; this.aoConcluir = aoConcluir;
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
      else if (Math.abs(dx) > .04) pessoa.x += Math.sign(dx) * Math.min(Math.abs(dx), .12);
      else pessoa.y += Math.sign(dy) * Math.min(Math.abs(dy), .12);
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
    const pessoa = perto.p; const fechar = () => { this.ui.limpar(); this.aguardarAvanco = null; };
    this.ui.mostrarDialogo(pessoa.name, pessoa.dialogue, fechar, this.dados.dialogoPaleta[pessoa.palette]);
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
    const c = this.ctx, andando = (!!p.destino || (p === this.jogador && !![...this.teclas].find(k => KEYS[k]) && !this.emCutscene));
    const balanco = andando ? Math.sin(agora / 65) * 2 : 0, x = (p.x + .5) * TILE, y = (p.y + .5) * TILE + balanco;
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(x, y + 14, p.faceId === 'rodrigo' ? 18 : 14, 6, 0, 0, Math.PI * 2); c.fill();
    if (p.faceId === 'rodrigo') this.spriteRodrigo(p, x, y, agora);
    else if (p.faceId === 'esposa') this.spriteEsposa(p, x, y, agora);
    else if (p.faceId === 'medico') this.spriteMedico(p, x, y, agora);
    else if (p.faceId === 'cinegrafista') this.spriteCinegrafista(p, x, y, agora);
    else if (p.faceId === 'octaviano') this.spriteOctaviano(p, x, y, agora);
    this.rotulo(p.name, x, y - 37, '#fff');
    if (p.role) { c.font = 'bold 8px monospace'; const w = c.measureText(p.role).width + 8; c.fillStyle = '#f6b84b'; c.fillRect(x - w / 2, y + 21, w, 12); c.fillStyle = '#20202a'; c.textAlign = 'center'; c.fillText(p.role, x, y + 30); c.textAlign = 'left'; }
  }
  spriteRodrigo(p, x, y, agora) {
    const c = this.ctx, perna = Math.sin(agora / 65) * 3;
    c.fillStyle = '#252b33'; c.fillRect(x - 12, y + 9, 10, 10 + perna); c.fillRect(x + 2, y + 9, 10, 10 - perna);
    c.fillStyle = '#111416'; c.beginPath(); c.ellipse(x, y + 2, 19, 17, 0, 0, Math.PI * 2); c.fill();
    pele(c, x, y - 14, 13, 13);
    c.fillStyle = '#503321'; c.beginPath(); c.arc(x, y - 19, 12, Math.PI, Math.PI * 2); c.fill(); c.fillRect(x - 12, y - 21, 24, 5);
    c.fillStyle = '#68412d'; c.beginPath(); c.moveTo(x - 11, y - 12); c.lineTo(x - 9, y - 4); c.lineTo(x, y + 1); c.lineTo(x + 9, y - 4); c.lineTo(x + 11, y - 12); c.lineTo(x + 5, y - 8); c.lineTo(x, y - 10); c.lineTo(x - 5, y - 8); c.closePath(); c.fill();
    c.fillStyle = '#d8e6ec'; c.fillRect(x - 10, y - 15, 9, 6); c.fillRect(x + 1, y - 15, 9, 6); c.strokeStyle = '#b8d6e0'; c.lineWidth = 2; c.strokeRect(x - 10, y - 15, 9, 6); c.strokeRect(x + 1, y - 15, 9, 6); c.fillRect(x - 1, y - 13, 2, 2);
    if (p.seguraCaneca || p.animacao === 'tomar_cafe') { c.fillStyle = '#eee3cc'; c.fillRect(x + 15, y - 4, 10, 10); c.strokeStyle = '#eee3cc'; c.strokeRect(x + 24, y - 2, 4, 5); }
    if (p.animacao === 'coçar_bumbum') { c.strokeStyle = '#dcae8d'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 13, y + 2); c.lineTo(x + 20, y + 10); c.lineTo(x + 14 + Math.sin(agora / 35) * 3, y + 4); c.stroke(); }
  }
  spriteEsposa(p, x, y, agora) {
    const c = this.ctx, enfermeira = p.look === 'enfermeira';
    c.fillStyle = '#343944'; c.fillRect(x - 8, y + 8, 6, 12); c.fillRect(x + 3, y + 8, 6, 12);
    c.fillStyle = enfermeira ? '#f7f8f3' : '#cc7184'; c.beginPath(); c.roundRect(x - 14, y - 9, 28, 23, 6); c.fill();
    if (enfermeira) { c.fillStyle = '#a6c7d5'; c.fillRect(x - 2, y - 7, 4, 19); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - 15, 13, 12, 0, Math.PI, 0); c.fill(); c.fillRect(x - 14, y - 17, 28, 4); c.fillStyle = '#eaa6bd'; c.fillRect(x - 4, y - 30, 8, 5); }
    pele(c, x, y - 17, 11, 11); c.fillStyle = '#502b26'; c.beginPath(); c.arc(x, y - 19, 12, Math.PI, Math.PI * 2); c.fill(); c.fillRect(x - 12, y - 20, 5, 16); c.fillRect(x + 7, y - 20, 5, 16);
    c.fillStyle = '#39291f'; c.fillRect(x - 5, y - 18, 2, 2); c.fillRect(x + 4, y - 18, 2, 2); c.strokeStyle = '#9b514e'; c.beginPath(); c.arc(x, y - 12, 4, 0, Math.PI); c.stroke();
  }
  spriteMedico(p, x, y, agora) {
    const c = this.ctx; c.fillStyle = '#31404a'; c.fillRect(x - 11, y + 8, 8, 12); c.fillRect(x + 3, y + 8, 8, 12);
    c.fillStyle = '#f4f4ee'; c.beginPath(); c.roundRect(x - 15, y - 11, 30, 26, 5); c.fill(); c.fillStyle = '#91b7c6'; c.fillRect(x - 2, y - 7, 4, 18); c.fillStyle = '#5d6d75'; c.fillRect(x - 1, y - 4, 2, 2); c.fillRect(x - 1, y + 2, 2, 2);
    pele(c, x, y - 17, 11, 11); c.fillStyle = '#4d3025'; c.fillRect(x - 9, y - 9, 18, 7);
    c.save(); c.translate(x + 1, y - 27); c.rotate(-.28); c.fillStyle = '#8d5935'; c.beginPath(); c.ellipse(0, 0, 14, 8, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-14, -1, 28, 5); c.fillStyle = '#b9824e'; c.fillRect(-9, -8, 8, 4); c.restore();
    c.fillStyle = '#3c2a24'; c.fillRect(x - 5, y - 18, 2, 2); c.fillRect(x + 4, y - 18, 2, 2); c.fillStyle = '#7b403b'; c.fillRect(x - 4, y - 12, 8, 2);
  }
  spriteCinegrafista(p, x, y, agora) {
    const c = this.ctx; c.fillStyle = '#25364a'; c.fillRect(x - 12, y - 8, 24, 24); c.fillStyle = '#bc8c6a'; c.beginPath(); c.arc(x, y - 13, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#344960'; c.beginPath(); c.arc(x, y - 17, 11, Math.PI, Math.PI * 2); c.fill(); c.fillRect(x - 11, y - 20, 19, 4); c.fillRect(x + 7, y - 17, 9, 3); c.fillStyle = '#d1aa84'; c.fillRect(x - 10, y - 8, 20, 5);
    c.fillStyle = '#252a31'; c.fillRect(x + 6, y - 10, 19, 12); c.fillStyle = '#414952'; c.fillRect(x + 14, y - 14, 9, 5); c.fillStyle = '#13171b'; c.beginPath(); c.arc(x + 23, y - 4, 5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#272b31'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 2, y - 8); c.lineTo(x + 18, y - 34); c.stroke(); c.fillStyle = '#252a31'; c.fillRect(x + 14, y - 38, 12, 4); c.fillStyle = '#d4a84d'; c.fillRect(x + 17, y - 37, 6, 2);
    c.fillStyle = '#eee'; c.fillRect(x - 4, y - 14, 2, 2); c.fillRect(x + 3, y - 14, 2, 2);
  }
  spriteOctaviano(p, x, y, agora) {
    const c = this.ctx; c.fillStyle = '#e9dfc7'; c.fillRect(x - 13, y - 8, 26, 23); pele(c, x, y - 16, 11, 11);
    c.fillStyle = '#b58c5d'; c.beginPath(); c.moveTo(x - 12, y - 22); c.lineTo(x - 4, y - 28); c.lineTo(x, y - 21); c.lineTo(x + 6, y - 29); c.lineTo(x + 12, y - 19); c.fill();
    c.fillStyle = '#826b59'; c.fillRect(x - 8, y - 7, 16, 5); c.fillStyle = '#241b18'; c.fillRect(x - 5, y - 18, 3, 2); c.fillRect(x + 3, y - 18, 3, 2); c.fillRect(x - 7, y - 22, 6, 2); c.fillRect(x + 1, y - 22, 6, 2); c.fillRect(x - 5, y - 12, 10, 2);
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
function pele(c, x, y, rx, ry) { c.fillStyle = '#dcae8d'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
