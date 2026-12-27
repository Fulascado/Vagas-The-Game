// Minigames em tela cheia. Todos devolvem { nota: 0..1, venceu, ... } e funcionam com teclado, mouse e toque.
import { ehToque, esc } from './telas.js?v=51';
import { ARTES_OPCIONAIS } from './dados.js?v=51';
import { carregarArte } from './imagens.js?v=51';

const DIR = { arrowleft: 0, a: 0, arrowdown: 1, s: 1, arrowup: 2, w: 2, arrowright: 3, d: 3 };
const CONFIRMA = ['e', ' ', 'enter'];
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
// Preenche a área sem esticar a arte, cortando a sobra.
const cobrir = (c, img, w, h) => { const k = Math.max(w / img.width, h / img.height), a = w / k, b = h / k; c.drawImage(img, (img.width - a) / 2, (img.height - b) / 2, a, b, 0, 0, w, h); };

export class Base {
  constructor(jogo, titulo, ajuda, W, H) {
    this.jogo = jogo; this.W = W; this.H = H; this.titulo = titulo; this.ajuda = ajuda; this.fim = false; this.comecou = false;
  }
  rodar() {
    const root = this.jogo.ui.root;
    root.innerHTML = `<section class="mini"><header><b>${esc(this.titulo)}</b><span data-info></span></header><div class="mini-tela"><canvas></canvas><div class="mini-inicio"><h2>${esc(this.titulo)}</h2><p>${this.ajuda}</p><button type="button" class="primary" data-comecar>Começar${ehToque() ? '' : ' <kbd>E</kbd>'}</button></div></div><div class="mini-controles" data-controles></div></section>`;
    this.el = root.querySelector('.mini'); this.canvas = root.querySelector('canvas'); this.ctx = this.canvas.getContext('2d'); this.info = root.querySelector('[data-info]'); this.controles = root.querySelector('[data-controles]');
    const caixa = root.querySelector('.mini-tela');
    const medir = () => { const r = caixa.getBoundingClientRect(); this.ajustar?.(r); const k = Math.min(2, devicePixelRatio || 1), gira = this.girado = !!this.podeGirar && r.height > r.width * 1.15, W = gira ? this.H : this.W, H = gira ? this.W : this.H, e = Math.min(r.width / W, r.height / H) || 0.1; this.canvas.style.width = `${W * e}px`; this.canvas.style.height = `${H * e}px`; this.canvas.width = Math.round(W * e * k); this.canvas.height = Math.round(H * e * k); this.k = e * k; this.e = e; };
    medir(); this.obs = new ResizeObserver(medir); this.obs.observe(caixa);
    const arte = ARTES_OPCIONAIS[this.arte]; if (arte) carregarArte(arte).then(i => { this.fundo = i; }).catch(() => {}); // sem a arte, o jogo desenha sozinho
    this.montar?.();
    root.querySelector('[data-comecar]').onclick = () => this.comecar();
    return new Promise(resolve => {
      this.resolver = resolve;
      let antes = performance.now();
      const quadro = agora => {
        if (this.acabou) return;
        const dt = limita((agora - antes) / 1000, 0, 0.05); antes = agora; // o primeiro quadro pode vir com hora anterior à de agora
        if (this.comecou && !this.fim && !this.jogo.pausado) this.passo(dt, agora);
        const c = this.ctx; if (this.girado) c.setTransform(0, this.k, -this.k, 0, this.canvas.width, 0); else c.setTransform(this.k, 0, 0, this.k, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, this.W, this.H);
        this.pintar(c, agora); this.raf = requestAnimationFrame(quadro);
      };
      this.raf = requestAnimationFrame(quadro);
    });
  }
  comecar() { if (this.comecou) return; this.comecou = true; this.el.querySelector('.mini-inicio').remove(); this.iniciar?.(); }
  ponto(e) { const r = this.canvas.getBoundingClientRect(); const x = (e.clientX - r.left) / this.e, y = (e.clientY - r.top) / this.e; return this.girado ? { x: y, y: this.H - x } : { x, y }; }
  tecla(t, baixou) { if (!this.comecou) { if (baixou && CONFIRMA.includes(t)) this.comecar(); return; } if (this.fim) { if (baixou && CONFIRMA.includes(t) && performance.now() > this.fimEm + 500) this.sair(); return; } this.entrada?.(t, baixou); }
  terminar(resultado, titulo, texto, linhas = []) {
    if (this.fim) return; this.fim = true; this.fimEm = performance.now(); this.resultado = resultado; this.aoTerminar?.();
    const d = document.createElement('div'); d.className = 'mini-inicio fim';
    d.innerHTML = `<h2>${esc(titulo)}</h2><p>${esc(texto)}</p>${linhas.length ? `<ul>${linhas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<button type="button" class="primary">Continuar</button>`;
    setTimeout(() => { if (this.acabou) return; this.el.querySelector('.mini-tela').appendChild(d); d.querySelector('button').onclick = () => this.sair(); }, 450);
  }
  sair() { if (this.acabou) return; this.acabou = true; cancelAnimationFrame(this.raf); this.obs.disconnect(); this.jogo.ui.limpar(); this.resolver(this.resultado); }
  segurar(botao, liga, desliga) {
    botao.addEventListener('pointerdown', e => { e.preventDefault(); botao.setPointerCapture?.(e.pointerId); liga(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) botao.addEventListener(ev, desliga);
  }
}

// ================= O TRONO =================
export class Trono extends Base {
  constructor(jogo) {
    super(jogo, 'Operação Trono', ehToque() ? 'Segure o botão para fazer força e solte para relaxar. Fique na faixa <b>verde</b>. Quando baterem na porta, <b>SOLTE</b>: ninguém pode ouvir!' : 'Segure <b>E</b> para fazer força e solte para relaxar. Fique na faixa <b>verde</b>. Quando baterem na porta, <b>SOLTE</b>: ninguém pode ouvir!', 480, 300);
    this.arte = 'trono';
    Object.assign(this, { forca: 0, vel: 0, zona: 0.5, obra: 0, vergonha: 0, t: 0, seg: false, proxima: 5, porta: null, puffs: [], tremor: 0, frase: 'Concentração...', noVerde: 0, total: 0, sustos: 0 });
  }
  montar() {
    this.controles.innerHTML = '<button type="button" class="mini-forca primary">FAZER FORÇA</button>';
    this.segurar(this.controles.firstChild, () => { this.seg = true; }, () => { this.seg = false; });
    this.canvas.addEventListener('pointerdown', () => { this.seg = true; }); window.addEventListener('pointerup', this.solta = () => { this.seg = false; });
  }
  entrada(t, baixou) { if (CONFIRMA.includes(t)) this.seg = baixou; }
  aoTerminar() { window.removeEventListener('pointerup', this.solta); }
  passo(dt, agora) {
    this.t += dt;
    this.vel += (this.seg ? 2.6 : -2.3) * dt; this.vel *= Math.pow(0.06, dt); this.forca = limita(this.forca + this.vel * dt * 2.1, 0, 1); if (this.forca === 0 || this.forca === 1) this.vel = 0;
    const ritmo = 0.9 + this.obra * 0.9;
    this.zona = 0.56 + Math.sin(this.t * ritmo) * 0.2 + Math.sin(this.t * ritmo * 2.3) * 0.08;
    const meia = 0.13 - this.obra * 0.035;
    this.meia = meia;
    if (this.porta) {
      this.porta.t -= dt;
      if (this.porta.fase === 'aviso' && this.porta.t <= 0) { this.porta = { ...this.porta, fase: 'silencio', t: 1.7, pego: false }; }
      else if (this.porta.fase === 'silencio') {
        if (this.forca > 0.3 && !this.porta.pego) { this.porta.pego = true; this.sustos++; this.vergonha = Math.min(1, this.vergonha + 0.24); this.frase = this.porta.flagra; this.jogo.audio?.pum?.(1); this.jogo.vibrar?.(90); this.tremor = agora + 300; }
        if (this.porta.t <= 0) { if (!this.porta.pego) this.frase = 'Ufa. Passou. (a pessoa)'; this.porta = null; this.proxima = this.t + 4.5 + Math.random() * 3; }
      }
    } else if (this.t > this.proxima && this.obra < 0.92) {
      const [quem, flagra] = [['“Amor? Vai demorar?”', '“...Amor?! Isso foi você?!”'], ['“Moço, é o gás!”', '“Deixa, acho que achei o vazamento.”'], ['“Rodrigo, cadê o controle?”', '“Esquece o controle. Abre a JANELA.”'], ['(Octaviano ri baixinho)', 'Octaviano está gravando o áudio.']][Math.floor(Math.random() * 4)];
      this.porta = { fase: 'aviso', t: 0.95, quem, flagra }; this.jogo.audio?.beep(140, 0.08, 'square', 0.16); setTimeout(() => this.jogo.audio?.beep(140, 0.08, 'square', 0.16), 170);
    }
    const dentro = Math.abs(this.forca - this.zona) <= meia && !(this.porta?.fase === 'silencio');
    if (!this.porta) { this.total += dt; if (dentro) this.noVerde += dt; }
    if (dentro) { const antes = Math.floor(this.obra * 5); this.obra = Math.min(1, this.obra + dt * 0.062); if (Math.random() < dt * 2) this.jogo.audio?.pum?.(0.35); if (Math.floor(this.obra * 5) > antes) { this.frase = ['', 'Abrindo negociações...', 'Primeira parcela paga.', 'O calçado da sogra passou.', 'Isso aqui merece CEP próprio.', 'OBRA ENTREGUE!'][Math.floor(this.obra * 5)]; this.jogo.audio?.pum?.(0.9); for (let i = 0; i < 5; i++) this.puffs.push({ x: 205 + Math.random() * 60, y: 205, vx: (Math.random() - 0.5) * 30, vida: 1 }); this.tremor = agora + 200; } }
    else if (this.forca > this.zona + meia) { this.vergonha = Math.min(1, this.vergonha + dt * 0.085); if (Math.random() < dt * 5) this.jogo.audio?.pum?.(0.7); this.tremor = agora + 60; }
    else this.obra = Math.max(0, this.obra - dt * 0.008);
    for (const p of this.puffs) { p.y -= 26 * dt; p.x += p.vx * dt; p.vida -= dt * 0.7; } this.puffs = this.puffs.filter(p => p.vida > 0);
    this.info.textContent = `Obra ${Math.round(this.obra * 100)}%`;
    if (this.obra >= 1 || this.vergonha >= 1) {
      const nota = this.vergonha >= 1 ? 0.15 : limita(1 - this.vergonha * 0.9 - this.sustos * 0.05 - Math.max(0, this.t - 24) * 0.01, 0.3, 1);
      this.jogo.audio?.descarga?.();
      if (this.vergonha >= 1) this.terminar({ nota, venceu: false }, 'A vizinhança toda ouviu', 'O serviço saiu, mas a reputação ficou. Alguém já postou no grupo do bairro.', [`Flagras na porta: ${this.sustos}`]);
      else this.terminar({ nota, venceu: true }, nota > 0.85 ? 'OBRA-PRIMA!' : nota > 0.6 ? 'Serviço honesto' : 'Saiu, com testemunhas', nota > 0.85 ? 'Silencioso, preciso, elegante. O encanador pediu autógrafo.' : nota > 0.6 ? 'Ninguém desmaiou. Vitória é vitória.' : 'A porta do banheiro agora tem trauma.', [`Tempo: ${this.t.toFixed(0)} s`, `Discrição: ${Math.round((1 - this.vergonha) * 100)}%`, `Flagras na porta: ${this.sustos}`]);
    }
  }
  pintar(c, agora) {
    c.save(); if (agora < this.tremor) c.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
    if (this.fundo) cobrir(c, this.fundo, 480, 300); else {
    c.fillStyle = '#b9d4cf'; c.fillRect(0, 0, 480, 300);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#c8e0da' : '#bcd6d0'; c.fillRect(x * 30 + 1, y * 26 + 1, 28, 24); }
    c.fillStyle = '#7d5a43'; c.fillRect(0, 206, 480, 6); for (let x = 0; x < 12; x++) for (let y = 0; y < 3; y++) { c.fillStyle = (x + y) % 2 ? '#8fa3a6' : '#a5b7b8'; c.fillRect(x * 40, 212 + y * 30, 40, 30); }
    // janela, papel e quadrinho
    c.fillStyle = '#5b3a24'; c.fillRect(28, 26, 74, 60); c.fillStyle = '#ffd98a'; c.fillRect(34, 32, 62, 48); c.fillStyle = '#5b3a24'; c.fillRect(63, 32, 4, 48);
    c.fillStyle = '#6a4a35'; c.fillRect(126, 130, 34, 8); c.fillStyle = '#fff'; c.beginPath(); c.arc(143, 146, 14, 0, 7); c.fill(); c.fillStyle = '#c9b9a4'; c.beginPath(); c.arc(143, 146, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(150, 146, 7, 20);
    }
    // porta
    const bate = this.porta ? Math.sin(agora / 28) * (this.porta.fase === 'aviso' ? 3 : 0) : 0;
    c.fillStyle = '#4d311f'; c.fillRect(352, 40, 98, 172); c.fillStyle = '#7b5133'; c.fillRect(360 + bate, 48, 82, 164); c.fillStyle = '#68432a'; c.fillRect(370 + bate, 60, 62, 56); c.fillRect(370 + bate, 128, 62, 68); c.fillStyle = '#e1b84c'; c.beginPath(); c.arc(370 + bate, 124, 5, 0, 7); c.fill();
    // vaso e Gordão
    c.fillStyle = '#dfe7ea'; c.strokeStyle = '#5a6a73'; c.lineWidth = 3; arred(c, 196, 120, 84, 66, 8); c.fill(); c.stroke();
    const treme = this.seg ? Math.sin(agora / 22) * this.forca * 2.5 : 0, sp = this.jogo.sprites.frame({ id: 'rodrigo' }, 'parado', 'baixo', 0);
    if (sp) { const h = 168, k = h / sp.altura, w = sp.largura * k, corte = 0.8; c.drawImage(sp.canvas, 0, 0, sp.largura, sp.altura * corte, 238 - w / 2 + treme, 66, w, h * corte); }
    c.fillStyle = '#c3d0d4'; c.beginPath(); c.moveTo(208, 226); c.quadraticCurveTo(214, 244, 200, 254); c.lineTo(276, 254); c.quadraticCurveTo(262, 244, 268, 226); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e6edef'; c.beginPath(); c.moveTo(182, 198); c.quadraticCurveTo(186, 238, 238, 240); c.quadraticCurveTo(290, 238, 294, 198); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f7fafa'; c.beginPath(); c.ellipse(238, 198, 60, 10, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffff90'; c.fillRect(196, 212, 5, 14);
    // rosto esquenta com a força
    if (this.forca > 0.35) { c.fillStyle = `rgba(230,50,40,${(this.forca - 0.35) * 0.42})`; c.beginPath(); c.arc(238 + treme, 92, 24, 0, 7); c.fill(); }
    if (this.forca > 0.5) { c.fillStyle = '#7fd0ff'; for (let i = 0; i < 3; i++) { const f = (agora / 500 + i / 3) % 1; c.fillRect(264 + i * 7, 74 + f * 34, 3, 5); } }
    for (const p of this.puffs) { c.globalAlpha = p.vida * 0.7; c.fillStyle = '#a8b95c'; c.beginPath(); c.arc(p.x, p.y, 12 + (1 - p.vida) * 16, 0, 7); c.fill(); } c.globalAlpha = 1;
    // medidor de força
    c.fillStyle = '#101722'; arred(c, 306, 60, 30, 170, 6); c.fill(); const y0 = 66, alt = 158, meia = this.meia || 0.13;
    c.fillStyle = '#3f2330'; c.fillRect(311, y0, 20, alt); c.fillStyle = this.porta?.fase === 'silencio' ? '#4a5560' : '#4ccf7c'; c.fillRect(311, y0 + (1 - this.zona - meia) * alt, 20, meia * 2 * alt);
    if (this.porta) { c.fillStyle = '#6dc0ff88'; c.fillRect(311, y0 + 0.7 * alt, 20, 0.3 * alt); }
    const py = y0 + (1 - this.forca) * alt; c.fillStyle = '#fff'; c.fillRect(304, py - 3, 34, 6); c.fillStyle = '#ffce66'; c.beginPath(); c.moveTo(302, py); c.lineTo(292, py - 7); c.lineTo(292, py + 7); c.fill();
    c.restore();
    barra(c, 14, 258, 218, 'OBRA', this.obra, '#e0a83e'); barra(c, 248, 258, 218, 'VERGONHA', this.vergonha, '#ef5a4c');
    if (this.porta) { const s = this.porta.fase === 'silencio'; faixa(c, s ? '#b3262b' : '#c77a1d', s ? '🤫 SOLTA! SILÊNCIO!' : `TOC TOC! ${this.porta.quem}`); } else faixa(c, '#18202de0', this.frase);
  }
}

// ================= SINUCA =================
const BOLAS = [['#e8c33a', 1], ['#d2403a', 1], ['#3c74d4', 1], ['#e8843a', 1], ['#7a4bc0', 1], ['#35a35c', 1], ['#1b1b20', 2]];
export class Sinuca extends Base {
  constructor(jogo, aposta = 0) {
    super(jogo, 'Sinuca', ehToque() ? 'Encoste na mesa e <b>arraste para trás</b>, como um estilingue. Solte para tacar. Bola vale 1, a <b>preta vale 2</b>. Quem fizer <b>4 pontos</b> primeiro leva.' : 'Arraste o mouse para trás, como um estilingue, e solte. Ou use as <b>setas</b> (← → mira, ↑ ↓ força) e <b>E</b>. Bola vale 1, a <b>preta vale 2</b>. Quem fizer <b>4 pontos</b> primeiro leva.', 640, 330); this.podeGirar = true;
    this.arte = 'sinuca'; this.aposta = aposta; this.R = 9; this.mesa = { x: 34, y: 34, w: 572, h: 262 }; const m = this.mesa;
    this.borda = ARTES_OPCIONAIS.sinuca ? 7.5 : 0; // a tabela da arte avança sobre o pano
    this.cacapas = [[m.x, m.y], [m.x + m.w / 2, m.y - 5], [m.x + m.w, m.y], [m.x, m.y + m.h], [m.x + m.w / 2, m.y + m.h + 5], [m.x + m.w, m.y + m.h]];
    this.branca = { x: m.x + 140, y: m.y + m.h / 2, vx: 0, vy: 0, branca: true };
    const bx = m.x + 400, by = m.y + m.h / 2, d = this.R * 2 + 1.5, pos = [[0, 0], [1, -1], [1, 1], [2, -2], [2, 2], [3, 0], [2, 0]];
    this.bolas = BOLAS.map(([cor, pts], i) => ({ x: bx + pos[i][0] * d * 0.9, y: by + pos[i][1] * d * 0.56, vx: 0, vy: 0, cor, pts, preta: pts === 2 }));
    this.pontos = [0, 0]; this.vez = 0; this.ang = 0; this.forca = 0.55; this.mov = false; this.fala = 'Você quebra!'; this.faltas = 0; this.tacadas = 0;
  }
  montar() {
    this.controles.innerHTML = '<div class="sinuca-painel"><b data-fala></b><i><em data-forca></em></i></div>';
    const c = this.canvas; let ativo = null;
    c.addEventListener('pointerdown', e => { if (!this.livre()) return; e.preventDefault(); c.setPointerCapture?.(e.pointerId); ativo = this.ponto(e); this.arrasto = true; this.forca = 0; });
    c.addEventListener('pointermove', e => { const p = this.ponto(e); if (ativo) { const dx = ativo.x - p.x, dy = ativo.y - p.y, d = Math.hypot(dx, dy); if (d > 4) this.ang = Math.atan2(dy, dx); this.forca = limita(d / 150, 0, 1); } else if (this.livre() && e.pointerType === 'mouse') this.ang = Math.atan2(p.y - this.branca.y, p.x - this.branca.x); });
    const solta = () => { if (!ativo) return; ativo = null; this.arrasto = false; if (this.forca > 0.06) this.tacar(); else this.forca = 0.55; };
    c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', () => { ativo = null; this.arrasto = false; this.forca = 0.55; });
  }
  livre() { return this.comecou && !this.fim && !this.mov && this.vez === 0; }
  entrada(t, baixou) { this.tec ||= new Set(); if (baixou) this.tec.add(t); else this.tec.delete(t); if (baixou && CONFIRMA.includes(t) && this.livre()) this.tacar(); }
  tacar() { const v = 150 + this.forca * 1150; this.branca.vx = Math.cos(this.ang) * v; this.branca.vy = Math.sin(this.ang) * v; this.mov = true; this.caiu = []; this.furou = false; this.tacadas++; this.jogo.audio?.beep(320, 0.05, 'triangle', 0.16); this.forca = 0.55; }
  passo(dt) {
    if (this.livre() && this.tec) { const T = this.tec, g = T.has('shift') ? 0.35 : 1; if (T.has('arrowleft') || T.has('a')) this.ang -= 1.1 * g * dt; if (T.has('arrowright') || T.has('d')) this.ang += 1.1 * g * dt; if (T.has('arrowup') || T.has('w')) this.forca = Math.min(1, this.forca + dt * 0.7); if (T.has('arrowdown') || T.has('s')) this.forca = Math.max(0.08, this.forca - dt * 0.7); }
    if (this.mov) { const n = 8; for (let i = 0; i < n; i++) this.fisica(dt / n); if (![this.branca, ...this.bolas].some(b => b.vx || b.vy)) this.parou(); }
    else if (this.vez === 1) { this.espera = (this.espera ?? 1.1) - dt; if (this.espera <= 0) { this.espera = undefined; this.jogadaDele(); } }
    this.info.textContent = `Você ${this.pontos[0]} × ${this.pontos[1]} Cliente${this.aposta ? ` • vale ${this.aposta}` : ''}`;
    const p = this.controles; p.querySelector('[data-fala]').textContent = this.fala; p.querySelector('[data-forca]').style.width = `${this.vez === 0 && !this.mov ? this.forca * 100 : 0}%`;
  }
  fisica(dt) {
    const m = this.mesa, R = this.R, B = R + this.borda, todas = [this.branca, ...this.bolas];
    for (const b of todas) {
      if (b.fora) continue; b.x += b.vx * dt; b.y += b.vy * dt;
      const v = Math.hypot(b.vx, b.vy); if (v) { const nv = Math.max(0, v - (85 + v * 0.36) * dt); b.vx *= nv / v; b.vy *= nv / v; if (nv < 4) b.vx = b.vy = 0; }
      if (this.cacapas.some(([x, y], i) => Math.hypot(b.x - x, b.y - y) < (i % 3 === 1 ? 17 : 20) + this.borda * 0.75)) { b.fora = true; b.vx = b.vy = 0; this.jogo.audio?.beep(150, 0.14, 'triangle', 0.16); if (b.branca) this.furou = true; else this.caiu.push(b); continue; }
      const perto = this.cacapas.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < 27 + this.borda);
      if (!perto) { if (b.x < m.x + B) { b.x = m.x + B; b.vx = Math.abs(b.vx) * 0.78; } if (b.x > m.x + m.w - B) { b.x = m.x + m.w - B; b.vx = -Math.abs(b.vx) * 0.78; } if (b.y < m.y + B) { b.y = m.y + B; b.vy = Math.abs(b.vy) * 0.78; } if (b.y > m.y + m.h - B) { b.y = m.y + m.h - B; b.vy = -Math.abs(b.vy) * 0.78; } }
      else { b.x = limita(b.x, m.x - 8, m.x + m.w + 8); b.y = limita(b.y, m.y - 8, m.y + m.h + 8); }
    }
    for (let i = 0; i < todas.length; i++) for (let j = i + 1; j < todas.length; j++) {
      const a = todas[i], b = todas[j]; if (a.fora || b.fora) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (!d || d >= R * 2) continue;
      const nx = dx / d, ny = dy / d, s = (R * 2 - d) / 2; a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s;
      const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (p > 0) { a.vx -= p * nx * 0.97; a.vy -= p * ny * 0.97; b.vx += p * nx * 0.97; b.vy += p * ny * 0.97; if (p > 30) this.jogo.audio?.beep(900 + Math.random() * 200, 0.025, 'triangle', Math.min(0.16, p / 2500)); }
    }
  }
  parou() {
    this.mov = false; const ganhos = this.caiu.reduce((t, b) => t + b.pts, 0), quem = this.vez; this.bolas = this.bolas.filter(b => !b.fora);
    if (!this.furou) this.pontos[quem] += ganhos;
    if (this.furou) { const m = this.mesa; Object.assign(this.branca, { fora: false, x: m.x + 140, y: m.y + m.h / 2, vx: 0, vy: 0 }); while (this.bolas.some(b => Math.hypot(b.x - this.branca.x, b.y - this.branca.y) < 22)) this.branca.y += 20; }
    this.fala = this.furou ? (quem ? 'Ele matou a branca! Vinte anos de taco...' : 'Matou a branca! Isso é talento ao contrário.') : ganhos ? (quem ? 'Olha... ele acertou uma. Está chorando.' : ganhos > 1 ? 'QUE BOLA! O bar inteiro viu!' : 'Caiu! Joga de novo.') : quem ? 'Errou bonito. Sua vez!' : 'Passou raspando. Vez dele.';
    if (this.pontos[0] >= 4 || this.pontos[1] >= 4 || !this.bolas.length) {
      const venceu = this.pontos[0] > this.pontos[1]; if (venceu) this.jogo.audio?.vitoriaBatalha();
      this.terminar({ venceu, nota: venceu ? 1 : 0.3 }, venceu ? 'VOCÊ LIMPOU A MESA!' : 'Perdeu para quem nunca ganhou', venceu ? 'O Cliente da Sinuca aperta a sua mão por tempo demais.' : 'Vinte anos esperando esse momento. Ele está ligando para a mãe.', [`Placar: ${this.pontos[0]} × ${this.pontos[1]}`, `Tacadas: ${this.tacadas}`]); return;
    }
    if (this.furou || !ganhos) this.vez = 1 - quem; this.espera = 1.1;
  }
  jogadaDele() {
    // Procura a bola com o corte mais fácil e erra um pouco, porque é o Cliente da Sinuca.
    let melhor = null; const R = this.R, B = this.branca;
    for (const b of this.bolas) for (const [cx, cy] of this.cacapas) {
      const dx = cx - b.x, dy = cy - b.y, d = Math.hypot(dx, dy), fx = b.x - dx / d * R * 2, fy = b.y - dy / d * R * 2, ax = fx - B.x, ay = fy - B.y, da = Math.hypot(ax, ay), corte = (ax * dx + ay * dy) / (da * d);
      if (corte < 0.25) continue; const livre = this.bolas.every(o => o === b || distReta(o, B, { x: fx, y: fy }) > R * 2); const nota = corte * 2 - (d + da) / 600 + (livre ? 1 : -1); if (!melhor || nota > melhor.nota) melhor = { nota, ang: Math.atan2(ay, ax), forca: limita((d + da) / 640 / corte, 0.3, 0.95) };
    }
    this.ang = (melhor ? melhor.ang : Math.random() * 6.28) + (Math.random() - 0.5) * 0.17; this.forca = (melhor?.forca ?? 0.5) * 0.8; this.tacadas--; this.tacar();
  }
  pintar(c, agora) {
    const m = this.mesa, R = this.R;
    if (this.fundo) c.drawImage(this.fundo, 0, 0, 640, 330); else {
    c.fillStyle = '#2a1a12'; c.fillRect(0, 0, 640, 330); c.fillStyle = '#6b3f22'; arred(c, 6, 6, 628, 318, 16); c.fill(); c.fillStyle = '#8a5530'; arred(c, 12, 12, 616, 306, 12); c.fill();
    c.fillStyle = '#e7c98a'; for (let i = 1; i < 8; i++) if (i !== 4) { c.fillRect(m.x + m.w * i / 8 - 2, 18, 4, 4); c.fillRect(m.x + m.w * i / 8 - 2, 308, 4, 4); }
    c.fillStyle = '#1d6b45'; c.fillRect(m.x - 8, m.y - 8, m.w + 16, m.h + 16); c.fillStyle = '#26855a'; c.fillRect(m.x, m.y, m.w, m.h); c.strokeStyle = '#ffffff22'; c.lineWidth = 1; c.beginPath(); c.moveTo(m.x + 140, m.y); c.lineTo(m.x + 140, m.y + m.h); c.stroke();
    for (const [x, y] of this.cacapas) { c.fillStyle = '#3a2113'; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.fillStyle = '#08080c'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); }
    }
    const bola = (b, cor) => { if (b.fora) return; c.fillStyle = '#0005'; c.beginPath(); c.ellipse(b.x + 2, b.y + 4, R, R * 0.8, 0, 0, 7); c.fill(); c.fillStyle = cor; c.beginPath(); c.arc(b.x, b.y, R, 0, 7); c.fill(); if (b.preta) { c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 4.4, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = 'bold 7px system-ui'; c.textAlign = 'center'; c.fillText('8', b.x, b.y + 2.6); } c.fillStyle = '#ffffffb0'; c.beginPath(); c.arc(b.x - 3, b.y - 3, 2.2, 0, 7); c.fill(); };
    for (const b of this.bolas) bola(b, b.cor); bola(this.branca, '#f5f0e4');
    if (!this.mov && !this.fim && !this.branca.fora) {
      const B = this.branca, ux = Math.cos(this.ang), uy = Math.sin(this.ang); let alcance = 700, toca = null;
      for (const b of this.bolas) { const dx = b.x - B.x, dy = b.y - B.y, p = dx * ux + dy * uy, h = dx * dx + dy * dy - p * p; if (p > 0 && h < 4 * R * R) { const t = p - Math.sqrt(4 * R * R - h); if (t < alcance) { alcance = t; toca = b; } } }
      for (const [v, o, a, z] of [[ux, B.x, m.x + R + this.borda, m.x + m.w - R - this.borda], [uy, B.y, m.y + R + this.borda, m.y + m.h - R - this.borda]]) { if (v > 0) alcance = Math.min(alcance, (z - o) / v); if (v < 0) alcance = Math.min(alcance, (a - o) / v); }
      if (this.vez === 0) { const fx = B.x + ux * alcance, fy = B.y + uy * alcance; c.strokeStyle = '#ffffffa0'; c.setLineDash([6, 5]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(B.x, B.y); c.lineTo(fx, fy); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(fx, fy, R, 0, 7); c.stroke(); if (toca && Math.hypot(fx - toca.x, fy - toca.y) < R * 2 + 1) { const nx = (toca.x - fx) / (R * 2), ny = (toca.y - fy) / (R * 2); c.strokeStyle = '#ffd84a'; c.beginPath(); c.moveTo(toca.x, toca.y); c.lineTo(toca.x + nx * 46, toca.y + ny * 46); c.stroke(); } }
      const recua = 16 + (this.vez === 0 ? this.forca * 46 : 10 + Math.sin(agora / 150) * 5); c.strokeStyle = '#d8a45c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(B.x - ux * recua, B.y - uy * recua); c.lineTo(B.x - ux * (recua + 150), B.y - uy * (recua + 150)); c.stroke(); c.strokeStyle = '#f4efe2'; c.beginPath(); c.moveTo(B.x - ux * recua, B.y - uy * recua); c.lineTo(B.x - ux * (recua + 6), B.y - uy * (recua + 6)); c.stroke(); c.lineCap = 'butt';
    }
  }
}
function distReta(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, t = limita(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t); }

// ================= DANÇA =================
const SETAS = ['◀', '▼', '▲', '▶'], CORES = ['#ff5d8f', '#4cc9ff', '#ffd23f', '#6ee07a'];
const COMENTARIOS = ['vai gordão!!', 'isso é um golpe de marketing?', 'meu tio faz igual', 'KKKKKKK', 'alguém chama um médico', 'cadê a versão estendida', 'o câmera filmou deitado??', 'contratado', 'chorei', 'dançarino do ano', 'esse é o do diagnóstico?'];
export class Danca extends Base {
  constructor(jogo) {
    super(jogo, 'Dancinha do Reels', ehToque() ? 'Toque na seta certa quando ela chegar na linha. No ritmo da batida!' : 'Aperte <b>← ↓ ↑ →</b> (ou A S W D) quando a seta chegar na linha. No ritmo da batida!', 420, 520);
    this.arte = 'danca'; const bpm = 116, b = 60000 / bpm; this.batida = b; this.notas = []; let ultima = -1;
    // 44 tempos: começa devagar e termina com colcheias.
    for (let t = 4; t < 44; t++) {
      const passos = t < 12 ? (t % 2 ? [] : [0]) : t < 22 ? [0] : t < 34 ? (t % 4 === 3 ? [0, 0.5] : [0]) : (t % 2 ? [0, 0.5] : [0]);
      for (const p of passos) { let l; do { l = Math.floor(Math.random() * 4); } while (l === ultima && Math.random() < 0.7); ultima = l; this.notas.push({ t: (t + p) * b, l }); }
    }
    this.fimMusica = 46 * b; Object.assign(this, { pts: 0, combo: 0, maior: 0, curtidas: 0, efeitos: [], pose: 0, poseEm: 0, perfeitas: 0, boas: 0, erros: 0, coment: [], apertado: [0, 0, 0, 0] });
  }
  montar() { this.controles.innerHTML = `<div class="mini-danca">${SETAS.map((s, i) => `<button type="button" style="--cor:${CORES[i]}" aria-label="seta ${i + 1}">${s}</button>`).join('')}</div>`; [...this.controles.querySelectorAll('button')].forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.bater(i); }); }); }
  iniciar() { this.inicio = performance.now() + 400; this.passoSom = 0; this.jogo.audio?.pausarMusica?.(true); }
  aoTerminar() { this.jogo.audio?.pausarMusica?.(false); }
  entrada(t, baixou) { if (baixou && DIR[t] !== undefined) this.bater(DIR[t]); }
  bater(l) {
    const t = performance.now() - this.inicio; this.apertado[l] = performance.now();
    const n = this.notas.filter(n => !n.feita && n.l === l && Math.abs(n.t - t) < 170).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
    if (!n) { this.combo = 0; return; }
    n.feita = true; const erro = Math.abs(n.t - t), perfeito = erro < 78; this.combo++; this.maior = Math.max(this.maior, this.combo);
    this.pts += perfeito ? 1 : 0.6; if (perfeito) this.perfeitas++; else this.boas++;
    this.curtidas += Math.round((perfeito ? 90 : 45) * (1 + this.combo / 10)); this.efeitos.push({ l, texto: perfeito ? 'PERFEITO' : 'BOM', cor: perfeito ? '#ffe05a' : '#bfe3ff', em: performance.now() }); this.pose = l; this.poseEm = performance.now();
    this.jogo.audio?.beep([523, 587, 659, 784][l], 0.07, 'square', 0.06); if (this.combo % 8 === 0) this.coment.push({ texto: COMENTARIOS[Math.floor(Math.random() * COMENTARIOS.length)], em: performance.now() });
  }
  passo(dt, agora) {
    const t = agora - this.inicio;
    while (this.passoSom * this.batida / 4 < t + 60) { if (this.passoSom >= 0) this.jogo.audio?.batida?.(this.passoSom); this.passoSom++; }
    for (const n of this.notas) if (!n.feita && t - n.t > 170) { n.feita = true; n.errou = true; this.erros++; this.combo = 0; this.efeitos.push({ l: n.l, texto: 'ERROU', cor: '#ff8a80', em: agora }); if (this.erros === 4) this.coment.push({ texto: 'ele está bem?', em: agora }); }
    this.info.textContent = `❤ ${this.curtidas.toLocaleString('pt-BR')} • combo ${this.combo}`;
    if (t > this.fimMusica) {
      const nota = this.pts / this.notas.length;
      this.terminar({ nota, venceu: nota >= 0.45, curtidas: this.curtidas }, nota > 0.85 ? 'VIRALIZOU!' : nota > 0.65 ? 'Rendeu engajamento' : nota >= 0.45 ? 'Deu para o gasto' : 'Virou meme', nota > 0.85 ? 'Três marcas de desodorante já ligaram.' : nota > 0.65 ? 'Sua tia compartilhou. Duas vezes.' : nota >= 0.45 ? 'A Criadora de Reels prometeu salvar na edição.' : 'O vídeo vai ser usado em palestras de segurança do trabalho.', [`Curtidas: ${this.curtidas.toLocaleString('pt-BR')}`, `Perfeitas: ${this.perfeitas} • Boas: ${this.boas} • Erros: ${this.erros}`, `Maior combo: ${this.maior}`]);
    }
  }
  pintar(c, agora) {
    const t = this.comecou ? agora - this.inicio : 0, pulso = Math.pow(1 - ((t / this.batida) % 1 + 1) % 1, 2);
    const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#0f1322'); c.fillStyle = g; c.fillRect(0, 0, 420, 520); if (this.fundo) { c.fillStyle = '#12151f'; c.fillRect(0, 0, 420, 520); c.drawImage(this.fundo, 0, -52, 420, 520); } // sobe a arte para o tablado ficar acima da pista
    for (let i = 0; i < 6; i++) { c.fillStyle = `hsla(${(i * 60 + t / 20) % 360},80%,60%,${0.07 + pulso * 0.08})`; c.beginPath(); c.moveTo(210, -20); c.lineTo(i * 84 - 20, 300); c.lineTo(i * 84 + 50, 300); c.fill(); }
    // palco e Gordão dançando
    if (!this.fundo) { c.fillStyle = '#3b2352'; c.beginPath(); c.ellipse(210, 208, 130, 20, 0, 0, 7); c.fill(); } c.fillStyle = `rgba(255,93,143,${(this.fundo ? 0.08 : 0.25) + pulso * 0.3})`; c.beginPath(); c.ellipse(210, 206, 104, 14, 0, 0, 7); c.fill();
    const quente = agora - this.poseEm < 260, dir = quente ? ['esquerda', 'baixo', 'cima', 'direita'][this.pose] : 'baixo', pose = quente ? 'andar' : 'parado';
    c.save(); c.translate(210, 208); c.rotate(quente ? [-0.13, 0, 0, 0.13][this.pose] : Math.sin(t / this.batida * Math.PI) * 0.05); c.scale(1 + pulso * 0.03, 1 - pulso * 0.05 - (quente && this.pose === 1 ? 0.12 : 0)); this.jogo.sprites.desenhar(c, { id: 'rodrigo' }, 0, quente && this.pose === 2 ? -16 : 0, pose, dir, this.perfeitas % 4, 132); c.restore();
    this.jogo.sprites.desenhar(c, { id: 'cinegrafista' }, 60, 216, 'parado', 'direita', 0, 74); this.jogo.sprites.desenhar(c, { id: 'celular_oz' }, 360, 216, 'parado', 'esquerda', 0, 70);
    // pista
    const x0 = 70, lw = 70, linha = 462; c.fillStyle = '#070a14b8'; c.fillRect(x0 - 6, 226, lw * 4 + 12, 294);
    for (let l = 0; l < 4; l++) { const x = x0 + lw * l + lw / 2, ap = Math.max(0, 1 - (agora - this.apertado[l]) / 160); c.fillStyle = CORES[l] + '22'; c.fillRect(x0 + lw * l + 2, 226, lw - 4, 294); c.strokeStyle = CORES[l]; c.lineWidth = 3 + ap * 4; c.beginPath(); c.arc(x, linha, 25 + ap * 4, 0, 7); c.stroke(); c.fillStyle = CORES[l] + '66'; c.font = 'bold 24px system-ui'; c.textAlign = 'center'; c.fillText(SETAS[l], x, linha + 9); }
    for (const n of this.notas) { if (n.feita && !n.errou) continue; const f = (n.t - t) / 1250; if (f > 1 || f < -0.14) continue; const x = x0 + lw * n.l + lw / 2, y = linha - f * 236; c.globalAlpha = n.errou ? 0.3 : 1; c.fillStyle = CORES[n.l]; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill(); c.fillStyle = '#10131f'; c.font = 'bold 24px system-ui'; c.fillText(SETAS[n.l], x, y + 9); c.globalAlpha = 1; }
    this.efeitos = this.efeitos.filter(e => agora - e.em < 520); for (const e of this.efeitos) { const q = (agora - e.em) / 520; c.globalAlpha = 1 - q; c.fillStyle = e.cor; c.font = "900 15px 'DM Mono', monospace"; c.fillText(e.texto, x0 + lw * e.l + lw / 2, linha - 36 - q * 22); } c.globalAlpha = 1;
    // interface de rede social
    this.coment = this.coment.filter(k => agora - k.em < 3200).slice(-3); c.textAlign = 'left'; this.coment.forEach((k, i) => { c.globalAlpha = Math.min(1, (3200 - (agora - k.em)) / 600); c.font = 'bold 12px system-ui'; const w = c.measureText(k.texto).width + 16; c.fillStyle = '#000a'; arred(c, 10, 14 + i * 26, w, 22, 11); c.fill(); c.fillStyle = '#fff'; c.fillText(k.texto, 18, 29 + i * 26); }); c.globalAlpha = 1;
    c.textAlign = 'right'; c.fillStyle = '#ff5d8f'; c.font = `bold ${16 + pulso * 4}px system-ui`; c.fillText(`❤ ${this.curtidas.toLocaleString('pt-BR')}`, 408, 30); if (this.combo > 2) { c.fillStyle = '#ffe05a'; c.font = "900 18px 'DM Mono', monospace"; c.fillText(`x${this.combo}`, 408, 54); }
  }
}

// ================= PESCA NO CANAL =================
export class Pesca extends Base {
  constructor(jogo) { super(jogo, 'Pesca no Canal', ehToque() ? 'Espere a boia <b>afundar de verdade</b> e toque na hora. Beliscadinha não conta.' : 'Espere a boia <b>afundar de verdade</b> e aperte <b>E</b> na hora. Beliscadinha não conta.', 480, 300); this.fase = 'espera'; this.t = 0; this.prox = 1.4 + Math.random() * 2; this.falsas = Math.floor(Math.random() * 3); this.y = 0; }
  montar() { this.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.puxar(); }); this.controles.innerHTML = '<button type="button" class="mini-forca primary">PUXAR!</button>'; this.controles.firstChild.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.puxar(); }); }
  entrada(t, baixou) { if (baixou && CONFIRMA.includes(t)) this.puxar(); }
  passo(dt) {
    this.t += dt; if (this.t < this.prox) return;
    if (this.fase === 'espera') { if (this.falsas-- > 0) { this.fase = 'belisca'; this.prox = this.t + 0.35; this.jogo.audio?.beep(420, 0.04, 'sine', 0.08); } else { this.fase = 'fisgou'; this.em = this.t; this.prox = this.t + 0.62; this.jogo.audio?.beep(240, 0.16, 'sine', 0.16); } }
    else if (this.fase === 'belisca') { this.fase = 'espera'; this.prox = this.t + 0.7 + Math.random() * 1.8; }
    else this.terminar({ venceu: false, nota: 0 }, 'Escapou!', 'Levou a isca, o anzol e um pouco da sua autoestima.');
  }
  puxar() {
    if (this.fase === 'fisgou') { const r = this.t - this.em; this.jogo.audio?.vitoriaBatalha(); this.terminar({ venceu: true, nota: r < 0.3 ? 1 : 0.6 }, 'PEGOU ALGUMA COISA!', r < 0.3 ? 'Reflexo de garça! Está pesado...' : 'No susto, mas veio. O que será?'); }
    else this.terminar({ venceu: false, nota: 0 }, 'Puxou cedo', 'Você pescou a própria linha. Tecnicamente, é reciclagem.');
  }
  pintar(c, agora) {
    c.fillStyle = '#6f7f86'; c.fillRect(0, 0, 480, 80); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#7c8b90' : '#667379'; c.fillRect(i * 40, 40, 40, 40); } c.strokeStyle = '#8a5a3c'; c.lineWidth = 4; for (let i = 0; i < 25; i++) { c.beginPath(); c.moveTo(i * 20, 18); c.lineTo(i * 20, 58); c.stroke(); } c.fillStyle = '#8a5a3c'; c.fillRect(0, 16, 480, 5);
    const g = c.createLinearGradient(0, 80, 0, 300); g.addColorStop(0, '#3f6f73'); g.addColorStop(1, '#1c3a42'); c.fillStyle = g; c.fillRect(0, 80, 480, 220); c.strokeStyle = '#8fc3bf55'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = 100 + i * 22, x = (agora / 40 + i * 70) % 520 - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46, y); c.stroke(); }
    const alvo = this.fase === 'fisgou' ? 26 : this.fase === 'belisca' ? 7 : 0; this.y += (alvo - this.y) * 0.3; const bx = 270, by = 190 + Math.sin(agora / 400) * 3 + this.y;
    c.strokeStyle = '#e9edf2'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(118, 22); c.quadraticCurveTo(220, 60, bx, by - 10); c.stroke(); c.strokeStyle = '#7b5133'; c.lineWidth = 5; c.beginPath(); c.moveTo(62, 108); c.lineTo(118, 22); c.stroke();
    this.jogo.sprites.desenhar(c, { id: 'rodrigo' }, 50, 158, 'parado', 'direita', 0, 120);
    if (this.y > 12) { c.globalAlpha = 0.5; } c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 10, 0, 7); c.fill(); c.fillStyle = '#e2463f'; c.beginPath(); c.arc(bx, by, 10, Math.PI, 0); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#d5f0ec88'; c.beginPath(); c.ellipse(bx, 200, 18 + this.y, 5 + this.y * 0.2, 0, 0, 7); c.stroke();
    if (this.fase === 'fisgou' && !this.fim) { c.fillStyle = '#ffe05a'; c.font = '900 40px system-ui'; c.textAlign = 'center'; c.fillText('!!!', bx, by - 34); } else if (this.fase === 'belisca') { c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillText('?', bx, by - 26); }
  }
}

// ================= MONTA-HAMBÚRGUER =================
// Cada peça: nome, altura da camada e como se desenha (x no centro, y na base).
const PECAS = {
  carne: { nome: 'Blend do Boi', h: 15 }, queijo: { nome: 'Queijo da Mimosa', h: 8 }, picles: { nome: 'Picles do Canal', h: 8 }, molho: { nome: 'Molho da Vó', h: 8 },
  alface: { nome: 'Alface', h: 10 }, tomate: { nome: 'Tomate', h: 9 }, bacon: { nome: 'Bacon', h: 8 }, tampa: { nome: 'Pão de 99', h: 26 }, base: { nome: 'Pão', h: 16 }
};
const ESTRAGOS = [['chinelo', 'Chinelo? Isso é da sua mãe.'], ['meia', 'Uma meia. Usada. Com gosto de rolê.'], ['peruca', 'A peruca do Dr. Octaviano caiu na chapa!'], ['peixe', 'Esse peixe não estava na receita. Nem no ponto.']];
const RECEITA = ['carne', 'queijo', 'picles', 'alface', 'carne', 'queijo', 'tomate', 'molho', 'tampa'];
export class Hamburguer extends Base {
  constructor(jogo, receita = RECEITA) {
    super(jogo, 'Contra-Hambúrguer', ehToque() ? 'Arraste o pão com o dedo e pegue os ingredientes <b>na ordem da comanda</b>. Desvie do que não é comida. Errou demais, o lanche desaba!' : 'Mova o pão com <b>← →</b> ou com o mouse e pegue os ingredientes <b>na ordem da comanda</b>. Desvie do que não é comida. Errou demais, o lanche desaba!', 420, 520);
    this.arte = 'hamburguer'; Object.assign(this, { receita, i: 0, x: 210, vx: 0, pilha: [{ tipo: 'base', dx: 0 }], caindo: [], prox: 0.4, t: 0, vidas: 3 + Math.min(2, jogo.flags?.lanchesNoChao || 0), torto: 0, frase: 'Comanda na mão. Coragem na chapa.', fraseAte: 0, sacode: 0, semCerto: 0 }); this.maxVidas = this.vidas; // quem derruba o lanche ganha uma chance a mais na próxima
  }
  montar() {
    this.controles.innerHTML = '<div class="mini-lados"><button type="button" aria-label="esquerda">◀</button><button type="button" aria-label="direita">▶</button></div>';
    const [e, d] = this.controles.querySelectorAll('button'); this.segurar(e, () => { this.lado = -1; }, () => { if (this.lado === -1) this.lado = 0; }); this.segurar(d, () => { this.lado = 1; }, () => { if (this.lado === 1) this.lado = 0; });
    const c = this.canvas; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', ev => { ev.preventDefault(); c.setPointerCapture?.(ev.pointerId); this.alvo = this.ponto(ev).x; });
    c.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) this.alvo = this.ponto(ev).x; });
  }
  entrada(t, baixou) { const l = DIR[t] === 0 ? -1 : DIR[t] === 3 ? 1 : 0; if (!l) return; if (baixou) { this.lado = l; this.alvo = null; } else if (this.lado === l) this.lado = 0; }
  get topo() { return 452 - this.pilha.reduce((s, p) => s + PECAS[p.tipo].h, 0) * this.aperto; }
  get aperto() { const h = this.pilha.reduce((s, p) => s + PECAS[p.tipo].h, 0); return h > 96 ? 96 / h : 1; }
  dizer(f, ruim) { this.frase = f; this.fraseAte = this.t + 1.9; if (ruim) { this.sacode = this.t + 0.35; this.jogo.audio?.beep(150, 0.18, 'sawtooth', 0.12); this.jogo.vibrar?.(70); } }
  passo(dt) {
    this.t += dt; const v = 330;
    if (this.lado) { this.x += this.lado * v * dt; this.alvo = null; } else if (this.alvo != null) this.x += limita(this.alvo - this.x, -620 * dt, 620 * dt);
    this.x = limita(this.x, 52, 368);
    const quer = this.receita[this.i], ritmo = 1 + this.i * 0.05;
    this.prox -= dt;
    if (this.prox <= 0) {
      // O ingrediente da vez nunca demora mais que três quedas para aparecer.
      const r = Math.random(); let tipo, lixo = null;
      if (this.semCerto >= 2 || r < 0.45) { tipo = quer; this.semCerto = 0; } else { this.semCerto++; if (r < 0.75) { lixo = ESTRAGOS[Math.floor(Math.random() * ESTRAGOS.length)]; tipo = lixo[0]; } else { const o = Object.keys(PECAS).filter(p => p !== 'base' && p !== quer); tipo = o[Math.floor(Math.random() * o.length)]; } }
      // Longe o bastante do anterior para dar para desviar, perto o bastante para dar para alcançar.
      let x; do { x = 60 + Math.random() * 300; } while (this.ultimoX !== undefined && (Math.abs(x - this.ultimoX) > 210 || Math.abs(x - this.ultimoX) < 100)); this.ultimoX = x;
      this.caindo.push({ tipo, lixo, x, y: 62, v: (112 + Math.random() * 14) * ritmo, g: Math.random() * 6 }); this.prox = (1 + Math.random() * 0.25) / ritmo;
    }
    const topo = this.topo, desl = this.pilha.at(-1).dx;
    for (const c of this.caindo) {
      const antes = c.y; c.y += c.v * dt; const d = c.x - (this.x + desl);
      if (antes < topo && c.y >= topo - 2 && Math.abs(d) < (c.tipo === quer ? 54 : 34)) { c.foi = true; this.pegar(c, d); }
    }
    this.caindo = this.caindo.filter(c => !c.foi && c.y < 540);
    this.info.textContent = `${'❤'.repeat(this.vidas)}${'🖤'.repeat(this.maxVidas - this.vidas)} • camada ${this.i}/${this.receita.length}`;
  }
  pegar(c, d) {
    const quer = this.receita[this.i];
    if (c.tipo !== quer) {
      this.vidas--; this.dizer(c.lixo ? c.lixo[1] : `Agora não é ${PECAS[c.tipo].nome}. É ${PECAS[quer].nome}!`, true);
      if (this.vidas <= 0 && this.jogo.flags) this.jogo.flags.lanchesNoChao = (this.jogo.flags.lanchesNoChao || 0) + 1;
      if (this.vidas <= 0) this.terminar({ venceu: false, nota: 0.2 }, 'O LANCHE DESABOU', 'Uma torre linda, por dois segundos. O chão provou primeiro. Dá para montar de novo!', [`Camadas: ${this.i} de ${this.receita.length}`]);
      return;
    }
    const dx = this.pilha.at(-1).dx + limita(d * 0.42, -14, 14); this.pilha.push({ tipo: c.tipo, dx: limita(dx, -26, 26) }); this.i++; const erro = Math.abs(d); this.torto += erro;
    this.jogo.audio?.beep(420 + this.i * 55, 0.08, 'square', 0.1); this.dizer(erro < 9 ? 'ENCAIXE PERFEITO!' : erro < 26 ? `${PECAS[c.tipo].nome}: no lugar.` : 'Entrou torto. Tem personalidade.');
    if (this.i >= this.receita.length) {
      const media = this.torto / this.receita.length, nota = limita(1.04 - media / 95 - (this.maxVidas - this.vidas) * 0.13, 0.35, 1); this.jogo.audio?.vitoriaBatalha?.();
      this.terminar({ venceu: true, nota }, nota > 0.85 ? 'OBRA-PRIMA DA CHAPA!' : nota > 0.6 ? 'LANCHE DE RESPEITO' : 'TORTO, MAS HONESTO', nota > 0.85 ? 'Reto, brilhante e cheiroso. Um súdito chorou molho.' : nota > 0.6 ? 'Fica em pé sozinho. Já é mais que muita gente.' : 'Parece a torre de Pisa com picles. Mas o feitiço não liga para estética.', [`Alinhamento: ${Math.round(limita(1 - media / 48, 0, 1) * 100)}%`, `Erros: ${this.maxVidas - this.vidas}`]);
    }
  }
  pintar(c, agora) {
    c.save(); if (this.t < this.sacode) c.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
    if (this.fundo) c.drawImage(this.fundo, 0, 0, 420, 520); else {
      c.fillStyle = '#cdb58c'; c.fillRect(0, 0, 420, 520);
      for (let y = 0; y < 13; y++) for (let x = 0; x < 11; x++) { c.fillStyle = (x + y) % 2 ? '#f0dfc0' : '#e9d4ae'; c.fillRect(x * 40, y * 40, 39, 39); }
      c.fillStyle = '#5d2a2c'; c.fillRect(0, 456, 420, 64); c.fillStyle = '#b63a3c'; c.fillRect(0, 456, 420, 10); for (let x = 0; x < 14; x++) { c.fillStyle = x % 2 ? '#c94d4d' : '#f3e3c8'; c.fillRect(x * 30, 472, 30, 48); }
      c.fillStyle = '#3b4350'; c.fillRect(0, 40, 420, 16); c.fillStyle = '#6c7788'; c.fillRect(0, 40, 420, 4); for (let x = 20; x < 420; x += 42) { c.fillStyle = '#272d38'; c.fillRect(x, 50, 22, 8); }
    }
    // comanda: a ordem das próximas camadas
    c.fillStyle = '#fffdf2'; c.fillRect(8, 66, 92, 148); c.fillStyle = '#d9cfae'; c.fillRect(8, 66, 92, 18); c.fillStyle = '#4a3527'; c.font = "bold 11px 'DM Mono', monospace"; c.textAlign = 'center'; c.fillText('COMANDA', 54, 79);
    this.receita.slice(this.i, this.i + 4).forEach((p, k) => { c.globalAlpha = k ? 0.5 : 1; if (!k) { c.fillStyle = '#ffe28a'; c.fillRect(11, 87, 86, 34); } peca(c, p, 54, 113 + k * 31, k ? 0.5 : 0.62); }); c.globalAlpha = 1;
    for (const k of this.caindo) { c.save(); c.translate(k.x, k.y); if (k.lixo) c.rotate(Math.sin(agora / 260 + k.g) * 0.35); peca(c, k.tipo, 0, 0, 0.95); if (!k.lixo && k.tipo === this.receita[this.i]) { c.strokeStyle = '#ffd84a'; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(0, -8, 56, 21, 0, 0, 7); c.stroke(); c.setLineDash([]); } c.restore(); }
    // prato e torre
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(this.x, 462, 70, 9, 0, 0, 7); c.fill(); c.fillStyle = '#e8edf2'; c.strokeStyle = '#69758a'; c.lineWidth = 2; c.beginPath(); c.ellipse(this.x, 455, 66, 9, 0, 0, 7); c.fill(); c.stroke();
    let y = 452; const ap = this.aperto, bal = Math.sin(agora / 240) * Math.min(3, this.i * 0.35);
    this.pilha.forEach((p, k) => { peca(c, p.tipo, this.x + p.dx + bal * k / 8, y, 1); y -= PECAS[p.tipo].h * ap; });
    const f = this.t < this.fraseAte || this.t < 2 ? this.frase : `Agora: ${PECAS[this.receita[this.i]]?.nome || 'servir!'}`; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; const w = Math.min(400, c.measureText(f).width + 26); c.fillStyle = this.t < this.sacode + 0.8 && this.sacode ? '#b3262b' : '#18202de8'; arred(c, 210 - w / 2, 8, w, 26, 8); c.fill(); c.fillStyle = '#fff'; c.fillText(f, 210, 26, w - 14);
    c.restore();
  }
}
// Desenha uma peça com a base em (x, y). Serve para a comanda, para o que cai e para a torre.
function peca(c, tipo, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 2; c.strokeStyle = '#3a1f18'; c.lineJoin = 'round';
  const cx = (a, b, w, h, cor, r = 4) => { c.fillStyle = cor; arred(c, a, b, w, h, r); c.fill(); c.stroke(); };
  if (tipo === 'base') { cx(-50, -17, 100, 17, '#d8913f', 7); c.fillStyle = '#eab566'; c.fillRect(-44, -15, 88, 4); }
  else if (tipo === 'tampa') { c.fillStyle = '#dd9844'; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-52, -32, 0, -34); c.quadraticCurveTo(52, -32, 50, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2bd6d'; c.beginPath(); c.ellipse(-12, -24, 22, 5, -0.15, 0, 7); c.fill(); c.fillStyle = '#fff2cf'; for (const [a, b] of [[-28, -16], [-10, -27], [6, -19], [20, -26], [32, -14], [-18, -10]]) { c.beginPath(); c.ellipse(a, b, 3, 1.8, 0.5, 0, 7); c.fill(); } }
  else if (tipo === 'carne') { cx(-48, -16, 96, 16, '#6d3a24', 7); c.fillStyle = '#8c5133'; for (const a of [-36, -14, 8, 26]) c.fillRect(a, -12, 12, 3); }
  else if (tipo === 'queijo') { c.fillStyle = '#ffc53a'; c.beginPath(); c.moveTo(-52, -8); c.lineTo(52, -8); c.lineTo(46, 0); c.lineTo(34, 0); c.lineTo(24, 9); c.lineTo(14, 0); c.lineTo(-20, 0); c.lineTo(-30, 8); c.lineTo(-40, 0); c.closePath(); c.fill(); c.stroke(); }
  else if (tipo === 'picles') for (const a of [-32, -10, 12, 34]) { c.fillStyle = '#7ea83a'; c.beginPath(); c.ellipse(a, -4, 13, 5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b9d86c'; c.beginPath(); c.ellipse(a, -5, 7, 2, 0, 0, 7); c.fill(); }
  else if (tipo === 'molho') { c.fillStyle = '#c9362e'; c.beginPath(); c.moveTo(-46, -8); c.lineTo(46, -8); c.quadraticCurveTo(48, 0, 36, 0); c.quadraticCurveTo(32, 12, 26, 0); c.lineTo(-8, 0); c.quadraticCurveTo(-13, 10, -18, 0); c.lineTo(-36, 0); c.quadraticCurveTo(-48, 0, -46, -8); c.fill(); c.stroke(); }
  else if (tipo === 'alface') { c.fillStyle = '#6fbf45'; c.beginPath(); c.moveTo(-54, -8); for (let i = 0; i <= 9; i++) c.quadraticCurveTo(-48 + i * 12 - 6, i % 2 ? 5 : -2, -48 + i * 12, -3); c.lineTo(54, -9); c.closePath(); c.fill(); c.stroke(); }
  else if (tipo === 'tomate') for (const a of [-24, 24]) { cx(a - 23, -9, 46, 9, '#dd4a3c', 4); c.fillStyle = '#f5907c'; c.fillRect(a - 16, -6, 32, 2); }
  else if (tipo === 'bacon') for (const a of [-26, 0, 26]) { cx(a - 13, -8, 26, 8, '#b8433a', 3); c.fillStyle = '#f3c9a6'; c.fillRect(a - 10, -5, 20, 2); }
  else if (tipo === 'chinelo') { cx(-32, -14, 64, 14, '#3f78d8', 7); c.strokeStyle = '#1c3d80'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -12); c.lineTo(8, -24); c.lineTo(24, -10); c.stroke(); }
  else if (tipo === 'meia') { c.fillStyle = '#e9e6dc'; c.beginPath(); c.moveTo(-10, -38); c.lineTo(12, -38); c.lineTo(12, -14); c.lineTo(32, -10); c.quadraticCurveTo(38, 0, 26, 0); c.lineTo(-10, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d24a4a'; c.fillRect(-8, -34, 18, 4); c.fillRect(-8, -27, 18, 4); }
  else if (tipo === 'peruca') { c.fillStyle = '#6b3f22'; c.beginPath(); c.arc(0, -10, 24, Math.PI, 0); c.lineTo(28, 0); for (let i = 0; i < 6; i++) c.lineTo(22 - i * 9, i % 2 ? 0 : -8); c.lineTo(-28, 0); c.closePath(); c.fill(); c.stroke(); }
  else if (tipo === 'peixe') { c.fillStyle = '#7fa9bf'; c.beginPath(); c.ellipse(-4, -10, 27, 11, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(20, -10); c.lineTo(38, -20); c.lineTo(38, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#101722'; c.beginPath(); c.arc(-20, -12, 2.5, 0, 7); c.fill(); }
  c.restore();
}

// ================= TOURO MECÂNICO =================
export class Touro extends Base {
  constructor(jogo, meta = 8) {
    super(jogo, 'Oito Segundos', ehToque() ? `Toque no lado <b>contrário</b> de onde o Gordão está caindo. Fique <b>${meta} segundos</b> em cima do Boi Bandido.` : `Use <b>←</b> e <b>→</b> para puxar o Gordão para o lado <b>contrário</b> da queda. Fique <b>${meta} segundos</b> em cima do Boi Bandido.`, 480, 300);
    this.arte = 'touro'; for (const n of ['boi', 'ringue']) carregarArte(`./assets/touro_${n}.png`).then(i => { this[n] = i; }).catch(() => {}); // sem elas, o touro é desenhado à mão
    Object.assign(this, { meta, t: 0, ang: 0, vel: 0, lado: 0, pulo: 1, forca: 0, alvoF: 0, soma: 0, aviso: 0, caiu: 0, tombos: jogo.flags?.tombosTouro || 0 }); // cada tombo amansa um pouco o touro
  }
  montar() {
    this.controles.innerHTML = '<div class="mini-lados"><button type="button" aria-label="puxar para a esquerda">◀</button><button type="button" aria-label="puxar para a direita">▶</button></div>';
    const [e, d] = this.controles.querySelectorAll('button'); const solta = l => () => { if (this.lado === l) this.lado = 0; };
    this.segurar(e, () => { this.lado = -1; }, solta(-1)); this.segurar(d, () => { this.lado = 1; }, solta(1));
    const c = this.canvas; c.style.touchAction = 'none'; c.addEventListener('pointerdown', ev => { ev.preventDefault(); c.setPointerCapture?.(ev.pointerId); this.lado = this.ponto(ev).x < 240 ? -1 : 1; }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { this.lado = 0; });
  }
  entrada(t, baixou) { const l = DIR[t] === 0 ? -1 : DIR[t] === 3 ? 1 : 0; if (!l) return; if (baixou) this.lado = l; else if (this.lado === l) this.lado = 0; }
  passo(dt) {
    this.t += dt; const brabo = (0.6 + this.t / this.meta * 0.55) * (1 - 0.14 * Math.min(4, this.tombos));
    this.pulo -= dt;
    if (this.pulo <= 0) { this.alvoF = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.9) * brabo; this.pulo = (0.62 + Math.random() * 0.5) / Math.sqrt(brabo); this.aviso = this.t + 0.3; this.jogo.audio?.beep(95 + Math.random() * 40, 0.09, 'sawtooth', 0.1); }
    this.forca += (this.alvoF - this.forca) * Math.min(1, dt * 7);
    // Pêndulo de cabeça para baixo: quanto mais torto, mais rápido cai.
    this.vel += (this.ang * 2.2 * (1 - 0.12 * Math.min(4, this.tombos)) + this.forca * 1.5 + this.lado * 4.4) * dt; this.vel *= Math.pow(0.16, dt); this.ang += this.vel * dt; this.soma += Math.abs(this.ang) * dt;
    this.info.textContent = `${Math.min(this.meta, this.t).toFixed(1)} s de ${this.meta}`;
    if (Math.abs(this.ang) > 1.05) {
      this.caiu = Math.sign(this.ang); if (this.jogo.flags) this.jogo.flags.tombosTouro = this.tombos + 1; this.jogo.audio?.deslize?.(500, 70, 0.5, 'sawtooth', 0.12); this.jogo.vibrar?.(120);
      this.terminar({ venceu: false, nota: limita(this.t / this.meta, 0, 0.8) }, 'BEIJOU O COLCHÃO', this.t < 3 ? 'O touro nem tinha ligado direito.' : this.t < 6 ? 'O bar inteiro fez “ôôôôh”. Alguém filmou. Ele sempre filma.' : 'Faltou um tiquinho! O colchão já tem a sua forma.', [`Tempo: ${this.t.toFixed(1)} s`]);
    } else if (this.t >= this.meta) {
      const m = this.soma / this.t, nota = limita(1.12 - m * 0.75, 0.45, 1); this.jogo.audio?.vitoriaBatalha?.();
      this.terminar({ venceu: true, nota }, nota > 0.85 ? 'PEÃO DE VERDADE!' : 'OITO SEGUNDOS!', nota > 0.85 ? 'O touro pediu demissão e uma selfie.' : 'Ninguém entendeu como. A barriga fez contrapeso.', [`Firmeza: ${Math.round(limita(1 - m / 1.05, 0, 1) * 100)}%`]);
    }
  }
  pintar(c, agora) {
    if (this.fundo) cobrir(c, this.fundo, 480, 300); else {
      for (let y = 0; y < 12; y++) { c.fillStyle = y % 2 ? '#7d4c2e' : '#74462a'; c.fillRect(0, y * 18, 480, 17); } c.fillStyle = '#a9713f'; c.fillRect(0, 206, 480, 94); for (let x = 0; x < 9; x++) { c.fillStyle = '#946036'; c.fillRect(x * 60 + 20, 206, 2, 94); }
      for (let i = 0; i < 13; i++) { c.fillStyle = (Math.floor(agora / 300) + i) % 3 ? '#ffd98a' : '#fff6d8'; c.beginPath(); c.arc(18 + i * 37, 20 + Math.sin(i) * 5, 4.5, 0, 7); c.fill(); }
      // plateia em silhueta
      for (let i = 0; i < 12; i++) { const x = 20 + i * 40, b = Math.abs(Math.sin(agora / 190 + i * 1.7)) * (this.comecou ? 7 : 1); c.fillStyle = '#3b2420'; c.beginPath(); c.arc(x, 178 - b, 12, 0, 7); c.fill(); c.fillRect(x - 15, 188 - b, 30, 22); if (i % 3 === 0) { c.fillRect(x - 18, 169 - b, 36, 4); c.fillRect(x - 10, 158 - b, 20, 12); } }
    }
    if (this.ringue) c.drawImage(this.ringue, 42, 212, 396, 84); else { c.fillStyle = '#7c2b31'; c.beginPath(); c.ellipse(240, 264, 190, 32, 0, 0, 7); c.fill(); c.fillStyle = '#d2554d'; c.beginPath(); c.ellipse(240, 258, 182, 28, 0, 0, 7); c.fill(); c.strokeStyle = '#f0c25e'; c.lineWidth = 3; c.beginPath(); c.ellipse(240, 258, 140, 20, 0, 0, 7); c.stroke(); }
    const anda = this.comecou && !this.fim, sobe = anda ? Math.sin(agora / 95) * 7 : 0, bal = anda ? Math.sin(agora / 170) * 0.09 + this.forca * 0.07 : 0;
    c.fillStyle = '#59606e'; c.fillRect(230, 205 + sobe / 2, 20, 52); c.fillStyle = 'rgba(40,14,16,.55)'; c.beginPath(); c.ellipse(240, 256, 62, 10, 0, 0, 7); c.fill(); c.fillStyle = '#39404c'; c.beginPath(); c.ellipse(240, 255, 24, 5, 0, 0, 7); c.fill();
    c.save(); c.translate(240, 196 + sobe); c.rotate(bal);
    // Gordão (atrás do lombo, na frente do rabo)
    if (!this.caiu) { c.save(); c.translate(-4, -30); c.rotate(this.ang); this.jogo.sprites.desenhar(c, { id: 'rodrigo' }, 0, 34, 'parado', 'baixo', 0, 104); c.restore(); }
    if (this.boi) { c.drawImage(this.boi, -118, -56, 236, 236 * this.boi.height / this.boi.width); c.restore(); } else {
    c.lineWidth = 3; c.strokeStyle = '#2c1712'; c.lineJoin = 'round';
    c.strokeStyle = '#2c1712'; c.lineWidth = 6; c.beginPath(); c.moveTo(-84, -10); c.quadraticCurveTo(-112, -18 + sobe * 2, -108, 18); c.stroke(); c.lineWidth = 3;
    c.fillStyle = '#6f3d27'; c.beginPath(); c.moveTo(-88, -6); c.quadraticCurveTo(-80, -30, -40, -24); c.quadraticCurveTo(0, -12, 46, -28); c.quadraticCurveTo(88, -30, 90, 4); c.quadraticCurveTo(84, 34, 40, 36); c.lineTo(-50, 36); c.quadraticCurveTo(-92, 30, -88, -6); c.fill(); c.stroke();
    c.fillStyle = '#b63a3c'; c.beginPath(); c.moveTo(-34, -24); c.quadraticCurveTo(0, -8, 30, -24); c.lineTo(26, 12); c.lineTo(-30, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f0c25e'; c.fillRect(-29, 6, 54, 5);
    c.save(); c.translate(98, -22); c.rotate(anda ? Math.sin(agora / 120) * 0.16 : 0); c.fillStyle = '#633421'; c.beginPath(); c.ellipse(0, 4, 27, 23, 0.2, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#c98f77'; c.beginPath(); c.ellipse(17, 14, 13, 10, 0.2, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2c1712'; c.fillRect(14, 11, 3, 4); c.fillRect(21, 13, 3, 4);
    c.fillStyle = '#f1e6cc'; c.beginPath(); c.moveTo(-16, -12); c.quadraticCurveTo(-30, -26, -16, -38); c.quadraticCurveTo(-16, -22, -4, -18); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(8, -18); c.quadraticCurveTo(26, -24, 22, -40); c.quadraticCurveTo(36, -22, 18, -10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe36a'; c.fillRect(-2, -4, 8, 6); c.fillStyle = '#c22'; c.fillRect(2, -3, 4, 4); c.restore(); c.restore(); }
    if (this.caiu) { c.save(); c.translate(240 + this.caiu * 140, 258); c.rotate(this.caiu * 1.45); this.jogo.sprites.desenhar(c, { id: 'rodrigo' }, 0, 20, 'parado', 'baixo', 0, 92); c.restore(); }
    // equilíbrio e aviso do lado do solavanco
    c.fillStyle = '#101722e8'; arred(c, 120, 10, 240, 24, 8); c.fill(); c.fillStyle = '#b3262b'; c.fillRect(128, 18, 224, 8); c.fillStyle = '#e0a83e'; c.fillRect(170, 18, 140, 8); c.fillStyle = '#4ccf7c'; c.fillRect(206, 18, 68, 8); c.fillStyle = '#fff'; c.fillRect(240 + limita(this.ang / 1.05, -1, 1) * 112 - 3, 13, 6, 18);
    if (anda && Math.abs(this.ang) > 0.3) { c.fillStyle = Math.abs(this.ang) > 0.65 ? '#ff6a5c' : '#ffe05a'; c.font = 'bold 34px system-ui'; c.textAlign = 'center'; const l = this.ang > 0 ? -1 : 1; c.fillText(l < 0 ? '◀' : '▶', 240 + l * 190, 130 + Math.sin(agora / 80) * 4); }
    if (anda) { c.fillStyle = '#fff'; c.strokeStyle = '#2c1712'; c.lineWidth = 5; c.font = "900 30px 'DM Mono', monospace"; c.textAlign = 'center'; const n = Math.max(0, this.meta - this.t).toFixed(1); c.strokeText(n, 240, 68); c.fillText(n, 240, 68); }
  }
}

function arred(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function barra(c, x, y, w, nome, v, cor) { c.fillStyle = '#101722e8'; arred(c, x, y, w, 30, 6); c.fill(); c.fillStyle = '#f4f7fb'; c.font = "bold 10px 'DM Mono', monospace"; c.textAlign = 'left'; c.fillText(nome, x + 8, y + 12); c.fillStyle = '#2b3442'; c.fillRect(x + 8, y + 17, w - 16, 7); c.fillStyle = cor; c.fillRect(x + 8, y + 17, (w - 16) * limita(v, 0, 1), 7); }
function faixa(c, cor, texto) { c.font = 'bold 15px system-ui'; c.textAlign = 'center'; const w = Math.min(460, c.measureText(texto).width + 30); c.fillStyle = cor; arred(c, 240 - w / 2, 8, w, 28, 8); c.fill(); c.fillStyle = '#fff'; c.fillText(texto, 240, 27, w - 16); }

// ================= CHURRASQUEIRA: cada espeto tem dois lados; vire e tire no ponto =================
export class Churrasco extends Base {
  constructor(jogo, meta = 8) {
    super(jogo, 'Mestre da Brasa', `${ehToque() ? 'Toque no espeto' : 'Clique no espeto, ou use <b>1</b> a <b>4</b>,'} quando a faixa dele ficar <b>verde</b>. O primeiro toque <b>vira</b>, o segundo <b>serve</b>. Sirva <b>${meta}</b> antes de queimar três.`, 480, 300);
    Object.assign(this, { arte: 'churrasco', meta, servidos: 0, queimados: 0, notas: 0, frase: 'A brasa está pronta. O Gordão nasceu para isto.', fumo: [], espetos: [0, 1, 2, 3].map(i => this.novo(i * 0.9)) });
  }
  novo(espera = 0.5) { return { espera, lado: 0, p: 0, v: 0.2 + Math.random() * 0.09 + (this.servidos || 0) * 0.006, brilho: 0 }; }
  montar() { const c = this.canvas; c.style.touchAction = 'none'; c.addEventListener('pointerdown', e => { e.preventDefault(); if (!this.comecou || this.fim) return; const p = this.ponto(e); this.tocar(Math.max(0, Math.min(3, Math.floor((p.x - 40) / 100)))); }); }
  entrada(t, baixou) { if (baixou && '1234'.includes(t) && t) this.tocar(Number(t) - 1); }
  tocar(i) {
    const s = this.espetos[i]; if (!s || s.espera > 0) return; const boa = s.p >= 0.6 && s.p <= 0.86; s.brilho = 0.3;
    if (s.p < 0.6) { this.frase = 'Ainda está cru, mermão. Ele mugiu.'; s.p = Math.max(0, s.p - 0.08); this.jogo.audio?.beep?.(170, 0.09, 'square', 0.08); return; }
    this.notas += boa ? 1 : 0.4; this.jogo.audio?.ruido?.(0.16, 3000, 0.09);
    if (!s.lado) { s.lado = 1; s.p = 0; this.frase = boa ? 'Virou bonito!' : 'Virou meio tarde. Chama de “bem passado”.'; return; }
    this.servidos++; this.frase = boa ? 'NO PONTO! Alguém aplaudiu com a boca cheia.' : 'Crocante. Muito crocante.'; this.jogo.audio?.moeda?.(); this.espetos[i] = this.novo();
    if (this.servidos >= this.meta) { const nota = limita(this.notas / (this.meta * 2), 0, 1); this.jogo.audio?.vitoriaBatalha?.(); this.terminar({ venceu: true, nota }, nota > 0.85 ? 'MESTRE DA BRASA!' : 'CHURRASCO SERVIDO!', nota > 0.85 ? 'O Cinegrafista largou a câmera para comer. Ele NUNCA larga a câmera.' : 'Ninguém reclamou. Ninguém conseguiu: estavam mastigando.', [`Queimados: ${this.queimados}`]); }
  }
  passo(dt) {
    this.info.textContent = `Servidos ${this.servidos}/${this.meta} • Queimados ${this.queimados}/3`;
    this.espetos.forEach((s, i) => {
      s.brilho -= dt; if (s.espera > 0) { s.espera -= dt; return; } s.p += s.v * dt;
      if (s.p >= 1.08 && !this.fim) { this.queimados++; this.frase = ['Isso era carne. Agora é carvão. Pelo menos alguém trouxe.', 'Queimou! O cachorro do vizinho recusou.', 'Virou peça de museu.'][this.queimados - 1] || ''; this.jogo.audio?.deslize?.(300, 80, 0.3, 'sawtooth', 0.1); this.espetos[i] = this.novo(0.8); if (this.queimados >= 3) this.terminar({ venceu: false, nota: 0.3 }, 'ACABOU EM CINZAS', 'O Danilo chamou de “notas defumadas”. Foi gentil.', [`Servidos: ${this.servidos}`]); }
    });
  }
  pintar(c, agora) {
    c.fillStyle = '#2a211f'; c.fillRect(0, 0, 480, 300); for (let y = 0; y < 5; y++) for (let x = -1; x < 11; x++) { c.fillStyle = (x + y) % 3 ? '#5d3329' : '#683a2d'; c.fillRect(x * 48 + (y % 2) * 24, y * 12, 46, 10); }
    c.fillStyle = '#14161c'; arred(c, 22, 66, 436, 176, 14); c.fill(); c.fillStyle = '#3a1512'; c.fillRect(34, 78, 412, 152);
    for (let i = 0; i < 46; i++) { const x = 40 + (i * 53) % 398, y = 86 + (i * 37) % 134, b = 0.5 + Math.sin(agora / 260 + i * 2.1) * 0.5; c.fillStyle = `rgb(${150 + b * 100 | 0},${44 + b * 62 | 0},22)`; arred(c, x, y, 17, 11, 4); c.fill(); }
    c.fillStyle = '#7c8594'; for (let y = 92; y < 226; y += 18) c.fillRect(30, y, 420, 3);
    this.espetos.forEach((s, i) => {
      const x = 90 + i * 100; c.fillStyle = '#0d111acc'; arred(c, x - 34, 246, 68, 20, 5); c.fill(); if (!ehToque()) { c.fillStyle = '#c9d3e2'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(String(i + 1), x, 62 + 12); }
      c.fillStyle = '#4d5666'; c.fillRect(x - 30, 252, 60, 8); c.fillStyle = '#41c46e'; c.fillRect(x - 30 + 60 * 0.6 / 1.08, 252, 60 * 0.26 / 1.08, 8); c.fillStyle = '#d8403a'; c.fillRect(x - 30 + 60 * 0.86 / 1.08, 252, 60 * 0.22 / 1.08, 8);
      if (s.espera > 0) return; c.fillStyle = '#fff'; c.fillRect(x - 31 + 60 * Math.min(1, s.p / 1.08), 249, 3, 14);
      const q = limita(s.p, 0, 1.08), cru = [206, 92, 88], ponto = [146, 78, 44], carvao = [44, 34, 32], m = q < 0.7 ? q / 0.7 : (q - 0.7) / 0.38, a = q < 0.7 ? cru : ponto, b = q < 0.7 ? ponto : carvao, cor = a.map((v, k) => Math.round(v + (b[k] - v) * limita(m, 0, 1)));
      c.fillStyle = '#d9c08d'; c.fillRect(x - 2, 80, 4, 156); for (let k = 0; k < 4; k++) { const y = 92 + k * 31; c.fillStyle = '#1d1210'; arred(c, x - 19, y - 2, 38, 28, 7); c.fill(); c.fillStyle = `rgb(${cor})`; arred(c, x - 17, y, 34, 24, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 12, y + 3, 20, 4); if (q > 0.5) { c.fillStyle = 'rgba(30,16,12,.5)'; c.fillRect(x - 14, y + 10, 28, 3); c.fillRect(x - 14, y + 17, 28, 3); } }
      c.fillStyle = '#f4f7fb'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText(s.lado ? 'SERVIR' : 'VIRAR', x, 279); if (s.p >= 0.6 && s.p <= 0.86) { c.strokeStyle = '#6ff09a'; c.lineWidth = 3; arred(c, x - 26, 84, 52, 146, 10); c.stroke(); }
    });
    faixa(c, '#101722e8', this.frase); c.textAlign = 'left';
  }
}

export const MINIGAMES = { churrasco: Churrasco, trono: Trono, sinuca: Sinuca, danca: Danca, pesca: Pesca, hamburguer: Hamburguer, touro: Touro };
export { DIR, CONFIRMA, limita, arred };
