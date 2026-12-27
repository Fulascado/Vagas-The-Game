// Cozinha do acampamento: escolher, preparar cada ingrediente, acertar a panela em movimento e mexer sem deixar queimar.
// Cada etapa dá uma nota de 0 a 1; a média vira de 1 a 3 estrelas. Uma estrela vale o prato de sempre: cozinhar mal nunca piora.
import { Base, limita, arred } from './minigames.js?v=44';
import { ehToque } from './telas.js?v=44';
import { INGREDIENTES, PRATOS } from './masmorra_falas.js?v=44';

const W = 480, H = 500, TAU = Math.PI * 2, K = '#26161a', K2 = '#3c2622';
export const FORCA_ESTRELA = [1, 1, 1.25, 1.5]; // quanto rende o efeito do prato com 0, 1, 2 e 3 estrelas
export const estrelasDe = nota => nota >= 0.82 ? 3 : nota >= 0.55 ? 2 : 1;
export const chaveDo = usa => usa.slice(0, 2).sort().join('+');
// Como cada um é preparado, a cor que deixa no caldo e as cores do farelo.
const JEITO = {
  planta: { modo: 'cortar', cortes: 6, cor: '#8fbf4a', farelo: ['#7cc04a', '#c5e88a'] }, carne: { modo: 'cortar', cortes: 4, cor: '#a8552f', farelo: ['#d8453f', '#ffc4b0'] },
  vampiro: { modo: 'amassar', cor: '#e2cf98', farelo: ['#fff6e2', '#d9b8d8'] }, assombracao: { modo: 'amassar', cor: '#8fc4d8', farelo: ['#e6f8ff', '#9fd8f0'] },
  papelada: { modo: 'ralar', cor: '#d9a55a', farelo: ['#f4e6c0', '#c8485a'] }, maquina: { modo: 'despejar', cor: '#c98a2a', farelo: ['#ffcf5a', '#a86a1a'] }
};
const VEZ = { cortar: 'CORTE!', amassar: 'AMASSE!', ralar: 'RALE!', despejar: 'DESPEJE!', panela: 'NA PANELA!', mexer: 'MEXA!' };
const DICA = {
  cortar: ['Toque em cima de cada linha para cortar.', 'Mouse ou ← → levam a faca. Clique ou E corta em cada linha.'],
  amassar: ['Toque quando o martelo estiver lá no alto.', 'Aperte E (ou clique) quando o martelo estiver lá no alto.'],
  ralar: ['Esfregue para cima e para baixo, sem pressa demais.', 'Arraste para cima e para baixo, ou alterne ↑ e ↓. Sem pressa demais.'],
  despejar: ['Segure para despejar. Solte quando chegar na linha.', 'Segure E (ou o mouse) para despejar. Solte na linha.'],
  panela: ['Arraste a mão e solte para jogar. A panela balança: mire onde ela vai estar.', 'Mouse ou ← → levam a mão. Clique ou E joga. A panela balança: mire onde ela vai estar.'],
  mexer: ['Gire o dedo na panela. Mantenha o fogo na faixa verde.', 'Gire o mouse na panela, ou segure ← ou →. Mantenha o fogo na faixa verde.']
};
const um = l => l[Math.floor(Math.random() * l.length)];

export class Cozinha extends Base {
  // o = { comida, cozinheiro, livro: { prato: melhor estrela }, ajuda: bônus de quem cozinha bem }
  constructor(jogo, o) {
    super(jogo, 'Cozinha do acampamento', '', W, H);
    Object.assign(this, { o, etapa: 'escolha', usa: [], t: 0, em: 0, px: W / 2, py: 330, baixo: false, lado: 0, notas: [], graos: [], sinais: [], aviso: '', faixaAte: 0, treme: 0, caldo: [96, 118, 128], quer: [96, 118, 128], pedacos: [], fila: [] });
    this.lista = Object.keys(INGREDIENTES).filter(f => o.comida[f] > 0);
  }
  rodar() { const p = super.rodar(); this.comecar(); return p; } // a primeira tela já é a bancada: não precisa de aviso antes
  montar() {
    this.el.classList.add('cozinha');
    const c = this.canvas; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); this.levar(e); this.dedo = true; this.descer(true); });
    c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) this.levar(e); });
    for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { if (this.dedo) { this.dedo = false; this.subir(true); } });
    this.botoes();
  }
  levar(e) { const p = this.ponto(e); this.px = p.x; this.py = p.y; if (this.etapa === 'mexer') this.girar(p); if (this.etapa === 'ralar' && (e.pointerType !== 'mouse' || e.buttons)) this.esfregar(p.y); }
  entrada(t, baixou) {
    if (this.etapa === 'escolha') { if (!baixou) return; const n = +t; if (n >= 1 && n <= this.lista.length) this.pegar(this.lista[n - 1]); else if (['e', ' ', 'enter'].includes(t)) this.cozinhar(); else if (t === 'escape') this.desistir(); else if (t === 'backspace') this.devolver(this.usa.length - 1); return; }
    const lado = ['arrowleft', 'a'].includes(t) ? -1 : ['arrowright', 'd'].includes(t) ? 1 : 0, vert = ['arrowup', 'w'].includes(t) ? -1 : ['arrowdown', 's'].includes(t) ? 1 : 0;
    if (lado) { if (baixou) this.lado = lado; else if (this.lado === lado) this.lado = 0; }
    if (vert && baixou && this.etapa === 'ralar' && this.ultimaVert !== vert) { this.ultimaVert = vert; this.esfregar(330 + vert * 45, true); }
    if (['e', ' ', 'enter'].includes(t)) { if (baixou && !this.tecla1) { this.tecla1 = true; this.descer(false); } else if (!baixou && this.tecla1) { this.tecla1 = false; this.subir(); } }
  }

  // ================= bancada: o que vai na panela =================
  botoes() {
    const ok = this.usa.length >= 2, k = chaveDo(this.usa), facil = ok && this.o.livro[k] === 3;
    this.controles.innerHTML = this.etapa !== 'escolha' ? '' : `<div class="cozinha-botoes"><button type="button" class="primary" data-cozinhar ${ok ? '' : 'disabled'}>🔥 Cozinhar${ehToque() ? '' : ' <kbd>E</kbd>'}</button>${facil ? '<button type="button" data-sabida>😌 De olhos fechados (★★)</button>' : ''}<button type="button" data-depois>Deixa para depois</button></div>`;
    const b = s => this.controles.querySelector(s); if (this.etapa !== 'escolha') return;
    b('[data-cozinhar]').onclick = () => this.cozinhar(); b('[data-depois]').onclick = () => this.desistir(); if (facil) b('[data-sabida]').onclick = () => { this.etapa = 'pronto'; this.em = this.t; this.botoes(); this.servir(2); };
  }
  desistir() { this.resultado = null; this.sair(); }
  sobra(f) { return this.o.comida[f] - this.usa.filter(x => x === f).length; }
  caixa(i) { const n = this.lista.length, por = Math.min(3, n), l = Math.floor(i / 3), nesta = Math.min(3, n - l * 3), w = 138; return { x: W / 2 - (nesta * (w + 8) - 8) / 2 + (i % 3) * (w + 8), y: 268 + l * 112, w, h: 104, por }; }
  vaga(i) { return { x: [128, 240, 352][i], y: 152 }; }
  pegar(f) { if (this.usa.length >= 3 || this.sobra(f) < 1) { this.jogo.audio?.beep(160, 0.08, 'square', 0.07); return; } this.usa.push(f); this.pulo = this.t; this.jogo.audio?.beep(420 + this.usa.length * 110, 0.08, 'triangle', 0.1); this.botoes(); }
  devolver(i) { if (i < 0 || !this.usa[i]) return; this.usa.splice(i, 1); this.jogo.audio?.beep(260, 0.07, 'triangle', 0.08); this.botoes(); }
  cozinhar() {
    if (this.usa.length < 2) return; this.jogo.audio?.campainha?.();
    this.fila = [...this.usa]; this.pedacos = this.usa.flatMap((f, i) => i < 2 ? [f, f] : [f]).sort(() => Math.random() - 0.5); this.total = this.pedacos.length; this.preparar();
  }

  // ================= etapas =================
  ir(etapa) { this.etapa = etapa; this.em = this.t; this.faixaAte = this.t + 1.1; this.px = W / 2; this.lado = 0; this.baixo = false; this.sinais = []; this.saiu = 0; this.botoes(); this.jogo.audio?.beep(660, 0.08, 'square', 0.07); }
  preparar() {
    const f = this.f = this.fila.shift(); if (!f) { this.mao = null; this.erros = 0; this.voo = null; this.acertos = []; this.ir('panela'); return; }
    const J = JEITO[f];
    Object.assign(this, { cortes: [], guias: Array.from({ length: J.cortes || 0 }, (_, i) => 116 + (i + 1) * 248 / ((J.cortes || 0) + 1) + (Math.random() - 0.5) * 12), pontos: [], batidas: [], amasso: 0, bateu: -9, ralado: 0, ferro: 0, yRalo: 330, nivel: 0, vaza: 0, alvo: 0.62 + Math.random() * 0.18, descida: -9 });
    this.arteDe = this.desenhar(f); this.ir(J.modo);
  }
  // Fim do preparo de um ingrediente: guarda a nota e varre tudo da tábua.
  feito(nota) { if (this.saiu) return; this.notas.push(nota); this.saiu = this.t; this.sinal(nota > 0.85 ? um(['PERFEITO!', 'QUE MÃO!', 'IMPECÁVEL!']) : nota > 0.55 ? um(['Bom!', 'Dá pro gasto!']) : um(['Rústico.', 'É de autor.']), W / 2, 210, nota > 0.85 ? '#ffe05a' : '#fff', 30); if (nota > 0.85) this.jogo.audio?.campainha?.(); setTimeout(() => { if (!this.acabou && !this.fim) this.preparar(); }, 1050); }
  descer(dedo) {
    if (this.fim || this.t - this.em < 0.25) { if (this.etapa !== 'escolha') return; }
    this.baixo = true;
    if (this.etapa === 'escolha' && dedo) {
      this.lista.forEach((f, i) => { const c = this.caixa(i); if (this.px >= c.x && this.px <= c.x + c.w && this.py >= c.y && this.py <= c.y + c.h) this.pegar(f); });
      this.usa.forEach((_, i) => { const v = this.vaga(i); if (Math.hypot(this.px - v.x, this.py - v.y) < 46) this.tira = i; }); if (this.tira !== undefined) { this.devolver(this.tira); this.tira = undefined; }
    }
    else if (this.saiu) return;
    else if (this.etapa === 'cortar') this.talho(); else if (this.etapa === 'amassar') this.martelada(); else if (this.etapa === 'panela' && !dedo) this.jogar();
  }
  subir(dedo) { this.baixo = false; if (this.etapa === 'panela' && dedo && this.t - this.em > 0.4) this.jogar(); if (this.etapa === 'despejar' && this.nivel > 0.05 && !this.saiu) this.medir(); }
  talho() {
    if (this.t - this.descida < 0.12) return; this.descida = this.t; const x = limita(this.px, 100, 380), g = this.guias.map((v, i) => [Math.abs(v - x), i]).sort((a, b) => a[0] - b[0])[0], au = this.jogo.audio;
    au?.ruido?.(0.05, 700, 0.35); au?.beep(150 + this.cortes.length * 26, 0.05, 'square', 0.12); this.jogo.vibrar?.(18); this.treme = this.t + 0.09;
    if (!g || g[0] > 26) { this.pontos.push(-0.12); this.sinal('Na tábua!', x, 268, '#ff9d8f'); return; }
    this.guias.splice(g[1], 1); this.cortes.push(x); this.cortes.sort((a, b) => a - b); const folga = ehToque() ? 1.7 : 1, p = g[0] < 6 * folga ? 1 : g[0] < 13 * folga ? 0.75 : 0.4; this.pontos.push(p); this.salpicar(x, 330, 12, JEITO[this.f].farelo);
    this.seq = p === 1 ? (this.seq || 0) + 1 : 0; this.sinal(p === 1 ? this.seq > 1 ? `TOC x${this.seq}!` : 'TOC!' : p > 0.5 ? 'toc' : 'torto', x, 262, p === 1 ? '#ffe05a' : '#fff'); if (p === 1) au?.beep(620 + this.seq * 90, 0.07, 'triangle', 0.1);
    if (!this.guias.length) this.feito(limita(this.pontos.reduce((a, b) => a + b, 0) / JEITO[this.f].cortes, 0, 1));
  }
  get altura() { return 0.5 - 0.5 * Math.cos((this.t - this.em) * (3.6 + this.batidas.length * 0.7)); } // 0 = na tábua, 1 = lá no alto
  martelada() {
    if (this.t - this.bateu < 0.45) return; const a = this.altura, p = a > 0.9 ? 1 : a > 0.7 ? 0.7 : 0.3; this.bateu = this.t; this.batidas.push(p); const au = this.jogo.audio;
    this.amasso = Math.min(1, this.amasso + 0.14 + p * 0.2); au?.impacto?.(); au?.ruido?.(0.16, this.f === 'assombracao' ? 4200 : 900, 0.12 + p * 0.22); if (this.f === 'assombracao') au?.beep(1500 + Math.random() * 500, 0.06, 'triangle', 0.06);
    this.treme = this.t + 0.08 + p * 0.14; this.jogo.vibrar?.(20 + p * 40); this.salpicar(W / 2, 330, 8 + p * 20, JEITO[this.f].farelo, 1 + p); this.sinal(p === 1 ? 'CRAAACK!' : p > 0.5 ? 'CRACK' : 'tac', W / 2 + 80, 258, p === 1 ? '#ffe05a' : '#fff');
    if (this.batidas.length >= 4) this.feito(this.batidas.reduce((x, y) => x + y, 0) / 4);
  }
  esfregar(y, tecla) {
    if (this.saiu || this.etapa !== 'ralar' || this.t - this.em < 0.25) return; const d = tecla ? 90 : Math.min(70, Math.abs(y - this.yRalo)); this.yRalo = limita(y, 275, 395); if (d < 1) return;
    this.pressa = (this.pressa || 0) + d; this.ralado = Math.min(1, this.ralado + d / 1500);
    if (this.t - (this.somRalo || 0) > 0.07) { this.somRalo = this.t; this.jogo.audio?.ruido?.(0.07, 2600, 0.11); this.salpicar(W / 2 + 4, 372, 3, JEITO[this.f].farelo, 0.5); }
    if (this.ralado >= 1) this.feito(limita(1 - this.ferro * 0.2, 0.25, 1));
  }
  medir() { const e = Math.abs(this.nivel - this.alvo); this.jogo.audio?.beep(500, 0.08, 'sine', 0.1); this.feito(e < 0.035 ? 1 : e < 0.08 ? 0.75 : e < 0.15 ? 0.5 : 0.25); }

  // ================= panela balançando =================
  get xPanela() { const t = this.t - this.em, n = this.total - this.pedacos.length; return W / 2 + Math.sin(t * (1.5 + n * 0.06)) * (74 + n * 5); }
  jogar() { if (this.voo || !this.pedacos.length) return; this.voo = { f: this.pedacos.shift(), x: limita(this.px, 40, 440), em: this.t, giro: (Math.random() - 0.5) * 14 }; this.jogo.audio?.deslize?.(260, 720, 0.22, 'sine', 0.09); }
  cair() {
    const v = this.voo, d = Math.abs(v.x - this.xPanela), au = this.jogo.audio; this.voo = null;
    if (d < 66) {
      const p = d < 24 ? 1 : 0.72; this.acertos.push(p); this.quer = misturar(this.quer, JEITO[v.f].cor, 0.32); this.onda = this.t; this.seq = p === 1 ? (this.seq || 0) + 1 : 0; this.salpicar(v.x, 196, 16, [css(this.quer), ...JEITO[v.f].farelo], 1.2);
      au?.deslize?.(620, 170, 0.16, 'sine', 0.2); au?.ruido?.(0.14, 1200, 0.14); this.jogo.vibrar?.(24); this.sinal(p === 1 ? this.seq > 1 ? `TCHIBUM x${this.seq}!` : 'TCHIBUM!' : 'ploc', this.xPanela, 132, p === 1 ? '#ffe05a' : '#fff');
    } else { this.acertos.push(0); this.erros++; this.seq = 0; this.chao = { f: v.f, x: v.x, em: this.t }; au?.beep(130, 0.12, 'square', 0.1); this.sinal(um([this.o.gato ? 'O gato agradece.' : 'Foi pro chão!', 'Regra dos cinco segundos!', 'O chão provou primeiro.']), limita(v.x, 110, 370), 372, '#ff9d8f'); if (this.erros === 1 && this.o.gato) au?.miado?.(); }
    if (!this.pedacos.length) { const n = this.acertos.reduce((a, b) => a + b, 0) / this.acertos.length; this.notas.push(n); setTimeout(() => { if (this.acabou || this.fim) return; Object.assign(this, { calor: 0.5, w: 0, giro: 0, mexeu: 0, dentro: 0, visto: 0, angulo: null, rajada: 3 }); this.ir('mexer'); }, 900); }
  }

  // ================= mexer =================
  girar(p) { const a = Math.atan2(p.y - 262, p.x - 240); if (this.angulo !== null && Math.hypot(p.x - 240, p.y - 262) > 22) { let d = a - this.angulo; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; this.puxou = (this.puxou || 0) + d; } this.angulo = a; }
  passoMexer(dt) {
    if (this.saiu) return; const t = this.t - this.em; if (t < 0.8) { this.puxou = 0; return; }
    const quer = this.lado ? this.lado * 7.5 : (this.puxou || 0) / dt; this.puxou = 0; this.w += (limita(quer, -14, 14) - this.w) * Math.min(1, dt * 5); this.giro += this.w * dt;
    if (t > this.rajada) { this.rajada = t + 2.6 + Math.random() * 1.6; this.fogo = this.t; this.jogo.audio?.ruido?.(0.5, 500, 0.14); this.sinal('O fogo subiu!', 240, 96, '#ffb36b'); }
    const sobe = 0.3 + (this.t - (this.fogo ?? -9) < 1.4 ? 0.2 : 0); this.calor = limita(this.calor + (sobe - Math.abs(this.w) * 0.062) * dt, 0, 1);
    const bom = this.calor > 0.36 && this.calor < 0.68; this.visto += dt; if (bom) { this.dentro += dt; this.mexeu += dt / 7; }
    if (t - (this.borbulha || 0) > (bom ? 0.24 : 0.12)) { this.borbulha = t; this.jogo.audio?.beep(180 + Math.random() * 160 + this.mexeu * 220, 0.05, 'sine', 0.06); }
    if (this.calor > 0.86 && this.t - (this.queixa || 0) > 1.6) { this.queixa = this.t; this.sinal('Está pegando no fundo!', 240, 150, '#ff9d8f'); } if (this.calor < 0.16 && this.t - (this.queixa || 0) > 1.6) { this.queixa = this.t; this.sinal('Esfriou! Mexa mais devagar.', 240, 150, '#9fd8f0'); }
    if (this.mexeu >= 1 || t > 17) { this.saiu = this.t; this.notas.push(limita(this.dentro / this.visto * 1.12, 0, 1)); this.jogo.audio?.vitoriaBatalha?.(); setTimeout(() => { if (!this.acabou) { this.etapa = 'pronto'; this.em = this.t; setTimeout(() => { if (!this.acabou) this.servir(); }, 900); } }, 500); }
  }
  servir(fixo) {
    const nota = this.notas.length ? limita(this.notas.reduce((a, b) => a + b, 0) / this.notas.length + (this.o.ajuda || 0), 0, 1) : 0.6, est = fixo || estrelasDe(nota), prato = chaveDo(this.usa), P = PRATOS[prato], novo = !this.o.livro[prato];
    this.etapa = 'pronto'; this.pronto = { est, em: this.t, P, caiu: 0 }; this.jogo.audio?.deslize?.(300, 900, 0.35, 'triangle', 0.12);
    setTimeout(() => { if (!this.acabou) this.terminar({ venceu: true, nota, est, prato, tempero: this.usa[2] || null, usa: this.usa }, P[0], P[3], [['', 'Comível. Já é alguma coisa.', 'Prato de respeito.', 'OBRA-PRIMA! Alguém chorou.'][est], this.o.efeito(prato, est, this.usa[2]), ...(novo ? ['📖 Receita nova no caderno!'] : [])]); }, 1500 + est * 260);
  }

  // ================= por quadro =================
  passo(dt) {
    this.t += dt; const e = this.etapa, v = 300 * dt; if (this.lado && ['cortar', 'panela'].includes(e)) this.px = limita(this.px + this.lado * v, 60, 420);
    for (const g of this.graos) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 620 * dt; g.vida -= dt; } this.graos = this.graos.filter(g => g.vida > 0); this.sinais = this.sinais.filter(s => this.t - s.em < s.dura);
    for (let i = 0; i < 3; i++) this.caldo[i] += (this.quer[i] - this.caldo[i]) * Math.min(1, dt * 3);
    if (e === 'ralar' && !this.saiu) { this.medida = (this.medida || 0) + dt; if (this.medida > 0.25) { if ((this.pressa || 0) / this.medida > 1150) { this.ferro++; this.treme = this.t + 0.2; this.sinal(um(['Olha o DEDO!', 'Calma, é ralador!']), W / 2, 250, '#ff9d8f'); this.jogo.audio?.beep(140, 0.12, 'sawtooth', 0.1); } this.medida = this.pressa = 0; } }
    if (e === 'despejar' && !this.saiu) { if (this.baixo && this.t - this.em > 0.25) { this.vaza = Math.min(1, this.vaza + dt * 2.2); this.nivel += dt * (0.16 + this.nivel * 0.42) * this.vaza; if (this.t - (this.somOleo || 0) > 0.09) { this.somOleo = this.t; this.jogo.audio?.beep(210 + this.nivel * 420, 0.07, 'sine', 0.08); } if (this.nivel >= 1) { this.nivel = 1; this.salpicar(240, 250, 26, JEITO.maquina.farelo, 1.3); this.sinal('TRANSBORDOU!', 240, 200, '#ff9d8f'); this.medir(); } } else this.vaza = 0; }
    if (e === 'panela' && this.voo && this.t - this.voo.em >= 0.72) this.cair();
    if (e === 'mexer') this.passoMexer(dt);
    // Uma estrela de cada vez, com um sino mais agudo a cada uma.
    const P = this.pronto; if (P && P.caiu < P.est && this.t - P.em > 0.7 + P.caiu * 0.26) { this.jogo.audio?.beep([660, 880, 1175][P.caiu], 0.16, 'triangle', 0.14); this.salpicar(164 + P.caiu * 76, 60, 10, ['#ffe05a', '#fff6d8'], 0.8); P.caiu++; if (P.caiu === 3) { this.treme = this.t + 0.2; this.jogo.vibrar?.(80); this.jogo.audio?.vitoriaBatalha?.(); this.salpicar(240, 190, 50, ['#ffe05a', '#ff8a5a', '#8dffb0', '#9fd8f0'], 1.8); } }
    // Ninguém fica preso numa etapa: depois de um tempo ela fecha com a nota que tem.
    if (!this.saiu && ['cortar', 'amassar', 'ralar', 'despejar'].includes(e) && this.t - this.em > 24) this.feito({ cortar: limita(this.pontos.reduce((a, b) => a + b, 0) / (JEITO[this.f].cortes || 1), 0, 1), amassar: this.batidas.reduce((a, b) => a + b, 0) / 4, ralar: this.ralado * 0.6, despejar: 0.25 }[e]);
    this.info.textContent = e === 'escolha' ? `📖 ${Object.keys(this.o.livro).length}/${Object.keys(PRATOS).length} receitas` : e === 'panela' ? `faltam ${this.pedacos.length + (this.voo ? 1 : 0)}` : e === 'mexer' ? `no ponto ${Math.round(Math.min(1, this.mexeu) * 100)}%` : e === 'pronto' ? '' : INGREDIENTES[this.f]?.[0] || '';
  }
  salpicar(x, y, n, cores, f = 1) { for (let i = 0; i < n; i++) this.graos.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 260 * f, vy: -(90 + Math.random() * 230) * f, vida: 0.4 + Math.random() * 0.5, r: 2 + Math.random() * 4, cor: um(cores) }); if (this.graos.length > 160) this.graos.splice(0, this.graos.length - 160); }
  sinal(texto, x, y, cor = '#fff', tam = 20) { this.sinais.push({ texto, x, y, cor, tam, em: this.t, dura: 0.95 }); }

  // ================= desenho =================
  pintar(c, agora) {
    c.save(); if (this.t < this.treme) c.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6); this.fundoNoite(c, agora);
    const e = this.etapa; if (e === 'escolha') this.pintarEscolha(c, agora); else if (e === 'panela') this.pintarPanela(c, agora); else if (e === 'mexer') this.pintarMexer(c, agora); else if (e === 'pronto') this.pintarPronto(c, agora); else this.pintarTabua(c, agora);
    for (const g of this.graos) { c.globalAlpha = Math.min(1, g.vida * 3); c.fillStyle = g.cor; c.fillRect(g.x - g.r / 2, g.y - g.r / 2, g.r, g.r); } c.globalAlpha = 1;
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const s of this.sinais) { const k = (this.t - s.em) / s.dura, z = 1 + Math.max(0, 0.18 - k) * 3; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2.5); c.translate(s.x, s.y - k * 26); c.scale(z, z); c.font = `900 ${s.tam}px 'DM Mono', monospace`; c.lineWidth = 5; c.strokeStyle = K; c.strokeText(s.texto, 0, 0); c.fillStyle = s.cor; c.fillText(s.texto, 0, 0); c.restore(); }
    c.restore();
    if (DICA[e]) {
      this.barra(c, DICA[e][ehToque() ? 0 : 1], 478);
      if (this.t < this.faixaAte) { const k = 1 - (this.faixaAte - this.t) / 1.1, x = W / 2 + (k < 0.2 ? (1 - k / 0.2) * -320 : k > 0.82 ? (k - 0.82) / 0.18 * 320 : 0); c.save(); c.globalAlpha = 0.88; c.fillStyle = '#7e1c2a'; c.fillRect(0, 88, W, 58); c.fillStyle = '#ffce66'; c.fillRect(0, 88, W, 4); c.fillRect(0, 142, W, 4); c.globalAlpha = 1; c.font = "900 36px 'DM Mono', monospace"; c.fillStyle = '#fff6d8'; c.textAlign = 'center'; c.fillText(VEZ[e], x, 130); c.restore(); }
    }
  }
  barra(c, texto, y) { c.font = '700 13px system-ui'; c.textAlign = 'center'; const p = texto.split(' '), l = ['']; for (const w of p) { if (c.measureText(l.at(-1) + w).width > 430) l.push(''); l[l.length - 1] += `${w} `; } const h = l.length * 17 + 8; c.fillStyle = '#0d1422d8'; arred(c, 12, y - h + 12, W - 24, h, 8); c.fill(); c.fillStyle = '#e8eef8'; l.forEach((x, i) => c.fillText(x.trim(), W / 2, y - h + 28 + i * 17)); }
  fundoNoite(c, agora) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10182e'); g.addColorStop(0.6, '#1f2a44'); g.addColorStop(1, '#2a2430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.3 * Math.sin(agora / 600 + i * 2)})`; c.fillRect((i * 0.618 % 1) * W, (i * 0.377 % 1) * 150, 2, 2); }
    c.fillStyle = '#0d1626'; for (let i = 0; i < 9; i++) { const x = i * 62 - 8, a = 46 + (i * 37 % 40); c.beginPath(); c.moveTo(x - 38, 250); c.lineTo(x, 250 - a - 60); c.lineTo(x + 38, 250); c.fill(); }
    const q = c.createRadialGradient(240, 330, 20, 240, 330, 300); q.addColorStop(0, `rgba(255,150,60,${0.26 + Math.sin(agora / 130) * 0.04})`); q.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  }
  mesa(c, y) { c.fillStyle = '#5b3821'; c.fillRect(0, y, W, H - y); c.fillStyle = '#74492b'; c.fillRect(0, y, W, 9); c.fillStyle = '#4b2d1a'; for (let i = 0; i < 6; i++) c.fillRect(0, y + 40 + i * 46, W, 3); c.fillStyle = '#65401f'; for (let i = 0; i < 14; i++) c.fillRect((i * 97) % W, y + 20 + (i * 53) % (H - y), 34, 2); }
  pintarEscolha(c, agora) {
    this.mesa(c, 222); this.jogo.sprites.desenhar(c, { id: this.o.cozinheiro }, 52, 216, 'parado', 'baixo', 0, 112);
    // tábua com as vagas: dois ingredientes e um tempero que pode ficar vazio
    c.fillStyle = K; arred(c, 72, 100, 336, 104, 14); c.fill(); c.fillStyle = '#c08a52'; arred(c, 75, 103, 330, 98, 12); c.fill(); c.fillStyle = '#d6a468'; arred(c, 79, 106, 322, 8, 4); c.fill();
    for (let i = 0; i < 3; i++) { const v = this.vaga(i), f = this.usa[i]; c.save(); c.translate(v.x, v.y); if (f) { const z = i === this.usa.length - 1 ? 1 + Math.max(0, 0.25 - (this.t - this.pulo)) * 1.6 : 1; c.scale(z, z); alimento(c, f, 0, 4, 0.34); } else { c.setLineDash([6, 5]); c.lineWidth = 3; c.strokeStyle = '#6d4526'; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#6d4526'; c.font = '800 12px system-ui'; c.textAlign = 'center'; if (i === 2) { c.fillText('tempero', 0, -1); c.fillText('(se quiser)', 0, 14); } else c.fillText(`${i + 1}º`, 0, 5); } c.restore(); } c.fillStyle = '#6d4526'; c.font = '900 24px system-ui'; c.textAlign = 'center'; c.fillText('+', 184, 160); c.fillText('+', 296, 160);
    // o que sai dessa mistura
    let a = 'Escolha dois ingredientes', b = 'O terceiro é tempero: dá um empurrão a mais.'; if (this.usa.length >= 2) { const k = chaveDo(this.usa), est = this.o.livro[k], P = PRATOS[k]; a = est ? `${P[1]} ${P[0]} ${'★'.repeat(est)}` : '❔ Receita nova'; b = est ? this.o.efeito(k, 1, this.usa[2]) : 'Vocês nunca cozinharam essa. Só provando.'; if (!est && this.usa[2]) b += ` Tempero: ${this.o.tempero(this.usa[2])}.`; }
    c.fillStyle = '#0d1422e0'; arred(c, 16, 14, W - 32, 72, 10); c.fill(); c.fillStyle = '#ffe28a'; c.font = '900 20px system-ui'; c.fillText(a, W / 2, 42, W - 60); c.fillStyle = '#e8eef8'; c.font = '700 13px system-ui'; const p = b.split(' '), l = ['']; for (const w of p) { if (c.measureText(l.at(-1) + w).width > 420 && l.length < 2) l.push(''); l[l.length - 1] += `${w} `; } l.forEach((x, i) => c.fillText(x.trim(), W / 2, (l.length > 1 ? 59 : 64) + i * 16, W - 50));
    this.lista.forEach((f, i) => {
      const q = this.caixa(i), n = this.sobra(f), sobre = !ehToque() && this.px >= q.x && this.px <= q.x + q.w && this.py >= q.y && this.py <= q.y + q.h; c.save(); c.globalAlpha = n ? 1 : 0.4;
      c.fillStyle = K; arred(c, q.x, q.y, q.w, q.h, 10); c.fill(); c.fillStyle = sobre && n ? '#a5713f' : '#8a5a30'; arred(c, q.x + 3, q.y + 3, q.w - 6, q.h - 6, 8); c.fill(); c.fillStyle = '#6d4526'; c.fillRect(q.x + 6, q.y + 74, q.w - 12, 24);
      alimento(c, f, q.x + q.w / 2, q.y + 42 - (sobre && n ? 4 : 0), 0.38); c.fillStyle = '#fff2d8'; c.font = '800 12.5px system-ui'; c.textAlign = 'center'; c.fillText(INGREDIENTES[f][0], q.x + q.w / 2, q.y + 90, q.w - 16);
      c.fillStyle = '#7e1c2a'; c.beginPath(); c.arc(q.x + q.w - 16, q.y + 16, 13, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 13px system-ui'; c.fillText(`x${n}`, q.x + q.w - 16, q.y + 21); if (!ehToque()) { c.fillStyle = '#ffce66'; c.font = '900 12px system-ui'; c.fillText(i + 1, q.x + 13, q.y + 19); } c.restore();
    });
  }
  tabua(c) { this.mesa(c, 236); c.fillStyle = K; arred(c, 58, 262, 364, 146, 18); c.fill(); c.fillStyle = '#c08a52'; arred(c, 62, 266, 356, 138, 15); c.fill(); c.fillStyle = '#d6a468'; arred(c, 68, 270, 344, 10, 5); c.fill(); c.fillStyle = '#a87442'; for (let i = 0; i < 5; i++) c.fillRect(80 + (i * 71) % 260, 292 + i * 22, 70, 2); c.fillStyle = K; c.beginPath(); c.arc(398, 335, 7, 0, TAU); c.fill(); }
  pintarTabua(c, agora) {
    this.tabua(c); const e = this.etapa, f = this.f, some = this.saiu ? limita((this.t - this.saiu - 0.45) / 0.5, 0, 1) : 0, img = this.arteDe; c.save(); c.globalAlpha = 1 - some; c.translate(some * some * 260, -some * 90);
    if (e === 'cortar') {
      // fatias: a mesma arte, recortada entre um talho e outro, abrindo aos poucos
      const xs = [90, ...this.cortes, 390], meio = (xs.length - 1) / 2; xs.slice(0, -1).forEach((x, i) => { const w = xs[i + 1] - x, abre = (i + 0.5 - meio) * (7 + (this.saiu ? 7 : 0)); c.save(); c.translate(x + w / 2 + abre, 332); c.rotate(this.cortes.length ? (i + 0.5 - meio) * 0.022 : 0); c.drawImage(img, x - 90, 0, w, 150, -w / 2, -75, w, 150); if (i) { c.globalAlpha *= 0.5; c.fillStyle = JEITO[f].farelo[1]; c.fillRect(-w / 2, -34, 3, 66); } c.restore(); });
      c.setLineDash([6, 6]); c.lineWidth = 3; for (const g of this.guias) { const perto = Math.abs(g - this.px) < 13; c.strokeStyle = perto ? '#ffe05a' : '#ffffffc0'; c.beginPath(); c.moveTo(g, 272); c.lineTo(g, 396); c.stroke(); } c.setLineDash([]);
    } else if (e === 'amassar') {
      const a = this.amasso; c.save(); c.translate(240, 352); c.scale(1 + a * 0.35, 1 - a * 0.62); c.drawImage(img, -150, -92, 300, 150); c.restore(); if (a > 0.15) { c.strokeStyle = f === 'assombracao' ? '#ffffff' : '#8a6a78'; c.lineWidth = 3; for (let i = 0; i < Math.round(a * 9); i++) { const r = i * 2.4, x = 240 + Math.cos(r) * 20, y = 340 + Math.sin(r) * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(r) * 30, y + Math.sin(r) * 13); c.lineTo(x + Math.cos(r + 0.4) * 52, y + Math.sin(r + 0.4) * 19); c.stroke(); } }
    } else if (e === 'ralar') {
      // ralador em pé, ingrediente sobe e desce na frente dele, monte de farelo crescendo
      c.fillStyle = JEITO[f].farelo[0]; c.beginPath(); c.moveTo(240 - 40 - this.ralado * 80, 398); c.quadraticCurveTo(240, 398 - this.ralado * 74, 240 + 40 + this.ralado * 80, 398); c.fill(); c.fillStyle = JEITO[f].farelo[1]; for (let i = 0; i < this.ralado * 34; i++) c.fillRect(170 + (i * 53) % 140, 392 - (i * 17) % (6 + this.ralado * 26), 6, 3);
      c.fillStyle = K; arred(c, 180, 232, 120, 160, 12); c.fill(); c.fillStyle = '#a8b2c4'; arred(c, 184, 236, 112, 152, 9); c.fill(); c.fillStyle = '#e6edf7'; c.fillRect(188, 240, 8, 144); c.fillStyle = '#5d6981'; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { c.beginPath(); c.arc(206 + x * 15 + (y % 2) * 7, 252 + y * 17, 3.6, 0, TAU); c.fill(); } c.strokeStyle = K; c.lineWidth = 9; c.beginPath(); c.arc(240, 234, 26, Math.PI, 0); c.stroke(); c.strokeStyle = '#d8323a'; c.lineWidth = 5; c.stroke();
      const z = 0.62 * (1 - this.ralado * 0.55); if (this.ralado < 1) c.drawImage(img, 240 - 150 * z, this.yRalo - 75 * z, 300 * z, 150 * z);
    } else {
      // jarra com a linha do ponto, latinha virando em cima dela
      const h = 118, y0 = 396, ny = y0 - this.nivel * h; c.fillStyle = '#ffffff26'; c.fillRect(196, y0 - h, 88, h); if (this.nivel > 0) { c.fillStyle = '#c98a2a'; c.fillRect(196, ny, 88, y0 - ny); c.fillStyle = '#ffcf5a'; c.fillRect(196, ny, 88, 5); } if (this.baixo && this.vaza > 0 && !this.saiu) { c.fillStyle = '#e0a23a'; c.fillRect(236 - this.vaza * 4, 252, 5 + this.vaza * 6, ny - 252); }
      c.strokeStyle = '#e9f2ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(194, y0 - h - 8); c.lineTo(194, y0); c.lineTo(286, y0); c.lineTo(286, y0 - h - 8); c.stroke(); c.beginPath(); c.arc(290, y0 - h / 2, 22, -1.3, 1.3); c.stroke(); const ya = y0 - this.alvo * h; c.fillStyle = '#ffe05a55'; c.fillRect(197, ya - h * 0.035, 86, h * 0.07); c.strokeStyle = '#ffe05a'; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(178, ya); c.lineTo(302, ya); c.stroke(); c.setLineDash([]); c.save(); c.translate(150, 236); c.rotate(this.baixo ? 1.15 + this.vaza * 0.25 : 0.35); c.drawImage(img, -90, -52, 200, 100); c.restore();
    }
    c.restore();
    if (e === 'cortar' && !this.saiu) { const k = (this.t - this.descida) / 0.13, dy = k < 1 ? Math.sin(k * Math.PI) * 74 : Math.sin(agora / 170) * 3; faca(c, limita(this.px, 90, 390), 252 + dy); }
    if (e === 'amassar' && !this.saiu) { const k = (this.t - this.bateu) / 0.2, a = k < 1 ? 0 : this.altura, y = 300 - a * 150 + (k < 1 ? this.amasso * 26 : 0), alto = a > 0.9; martelo(c, 240, y, alto); c.fillStyle = K; arred(c, 404, 100, 26, 178, 8); c.fill(); c.fillStyle = '#3a4660'; c.fillRect(408, 104, 18, 170); c.fillStyle = '#ffd34e'; c.fillRect(408, 104, 18, 17); c.fillStyle = '#7fb4dc'; c.fillRect(408, 121, 18, 34); c.fillStyle = '#fff'; c.fillRect(402, 104 + (1 - a) * 166, 30, 5); }
    const passos = e === 'amassar' ? [this.batidas.length, 4] : e === 'ralar' ? [this.ralado, 1] : null; if (passos) { c.fillStyle = K; arred(c, 130, 424, 220, 16, 8); c.fill(); c.fillStyle = '#8dffb0'; if (passos[0]) { arred(c, 133, 427, 214 * passos[0] / passos[1], 10, 5); c.fill(); } }
  }
  fogueira(c, x, y, k, agora) { c.fillStyle = '#5b3821'; c.save(); c.translate(x, y); for (const r of [-0.32, 0.32]) { c.save(); c.rotate(r); c.fillRect(-62 * k, -7, 124 * k, 14); c.restore(); } for (const [cor, z] of [['#e2542a', 1], ['#ff9a3a', 0.7], ['#ffe07a', 0.4]]) { c.fillStyle = cor; for (let i = -2; i <= 2; i++) { const h = (66 - Math.abs(i) * 14) * k * z * (0.85 + Math.sin(agora / 90 + i * 2) * 0.15); c.beginPath(); c.moveTo(i * 20 * k - 16 * k * z, 0); c.quadraticCurveTo(i * 20 * k + Math.sin(agora / 120 + i) * 8, -h * 1.5, i * 20 * k + 16 * k * z, 0); c.fill(); } } c.restore(); }
  pintarPanela(c, agora) {
    c.fillStyle = '#33291f'; c.fillRect(0, 330, W, H - 330); c.fillStyle = '#3f3326'; for (let i = 0; i < 20; i++) c.fillRect((i * 83) % W, 340 + (i * 37) % 150, 26, 3); this.fogueira(c, 240, 346, 1, agora);
    c.strokeStyle = '#4b2d1a'; c.lineWidth = 11; c.beginPath(); c.moveTo(34, 344); c.lineTo(76, 40); c.moveTo(446, 344); c.lineTo(404, 40); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(56, 48); c.lineTo(424, 48); c.stroke();
    this.jogo.sprites.desenhar(c, { id: this.o.cozinheiro }, 58, 452, 'parado', 'direita', 0, 104); if (this.o.gato) this.jogo.sprites.desenhar(c, { id: 'gato' }, 428, 442, 'parado', 'baixo', 0, 52);
    const x = this.xPanela, y = 196, v = this.voo, k = v ? (this.t - v.em) / 0.72 : 0, atras = v && k > 0.55, onde = v && [v.x, 420 - 760 * k * (1 - k) * 1.06 - 224 * k * k * 0.98];
    c.strokeStyle = '#8894aa'; c.lineWidth = 4; c.beginPath(); c.moveTo(240, 50); c.lineTo(x - 52, y); c.moveTo(240, 50); c.lineTo(x + 52, y); c.stroke();
    const boca = () => { c.fillStyle = K; c.beginPath(); c.ellipse(x, y, 73, 19, 0, 0, TAU); c.fill(); c.fillStyle = css(this.caldo); c.beginPath(); c.ellipse(x, y + 1, 65, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff30'; for (let i = 0; i < 5; i++) { const q = (agora / 900 + i * 0.2) % 1; c.beginPath(); c.arc(x - 42 + i * 21, y + Math.sin(i * 3) * 6, 1 + q * 5, 0, TAU); c.fill(); } }; boca(); if (atras) pedaco(c, v.f, onde[0], onde[1], 0.55, v.giro * k);
    const corpo = () => { c.fillStyle = K; c.beginPath(); c.moveTo(x - 76, y + 2); c.bezierCurveTo(x - 92, y + 92, x - 46, y + 108, x, y + 108); c.bezierCurveTo(x + 46, y + 108, x + 92, y + 92, x + 76, y + 2); c.ellipse(x, y, 76, 21, 0, 0, Math.PI); c.fill('evenodd'); c.fillStyle = '#39435a'; c.beginPath(); c.moveTo(x - 72, y + 8); c.bezierCurveTo(x - 86, y + 88, x - 44, y + 103, x, y + 103); c.bezierCurveTo(x + 44, y + 103, x + 86, y + 88, x + 72, y + 8); c.quadraticCurveTo(x, y + 36, x - 72, y + 8); c.fill(); c.fillStyle = '#5d6981'; c.beginPath(); c.ellipse(x - 40, y + 56, 10, 28, 0.2, 0, TAU); c.fill(); c.fillStyle = '#ff9a3a55'; c.beginPath(); c.ellipse(x, y + 96, 44, 9, 0, 0, TAU); c.fill(); }; corpo();
    if (this.t - (this.onda ?? -9) < 0.4) { c.strokeStyle = '#ffffffa0'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 20 + (this.t - this.onda) * 110, 5 + (this.t - this.onda) * 22, 0, 0, TAU); c.stroke(); }
    if (this.chao && this.t - this.chao.em < 1.6) { const q = this.t - this.chao.em; pedaco(c, this.chao.f, this.chao.x + (this.o.gato ? limita(q - 0.5, 0, 1) * (428 - this.chao.x) : 0), 400, 0.6); }
    const px = limita(this.px, 40, 440); if (v && !atras) pedaco(c, v.f, onde[0], onde[1], 1 - k * 0.5, v.giro * k);
    if (!v && this.pedacos.length) { c.setLineDash([4, 8]); c.strokeStyle = '#ffffff70'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, 384); c.lineTo(px, 230); c.stroke(); c.setLineDash([]); pedaco(c, this.pedacos[0], px, 412 + Math.sin(agora / 200) * 2, 1.05); }
    this.pedacos.slice(1, 6).forEach((f, i) => pedaco(c, f, 152 + i * 44, 78, 0.46));
  }
  pintarMexer(c, agora) {
    this.fogueira(c, 240, 432, 1.9 + (this.t - (this.fogo ?? -9) < 1.4 ? 0.5 : 0), agora); const x = 240, y = 262, r = 136; c.fillStyle = K; c.beginPath(); c.arc(x, y, r + 16, 0, TAU); c.fill(); for (const l of [-1, 1]) { c.beginPath(); c.arc(x + l * (r + 16), y, 17, 0, TAU); c.fill(); } c.fillStyle = '#5d6981'; c.beginPath(); c.arc(x, y, r + 11, 0, TAU); c.fill(); c.fillStyle = '#2a3245'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const q = this.calor > 0.68 ? limita((this.calor - 0.68) * 2.4, 0, 0.7) : 0, cor = misturar(this.caldo, '#3a2018', q); c.fillStyle = css(cor); c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.clip();
    c.strokeStyle = '#ffffff38'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, y, 26 + i * 28, this.giro * (1 - i * 0.16) + i, this.giro * (1 - i * 0.16) + i + 1.5 + Math.min(2, Math.abs(this.w) * 0.2)); c.stroke(); }
    const l = this.usa.flatMap(f => [f, f, f]); l.forEach((f, i) => { const R = 36 + (i * 41 % 74), a = this.giro * (1.1 - R / 190) + i * TAU / l.length; pedaco(c, f, x + Math.cos(a) * R, y + Math.sin(a) * R, 0.55, a); });
    for (let i = 0; i < 4 + this.calor * 16; i++) { const k = (agora / (900 - this.calor * 500) + i * 0.37) % 1, a = i * 2.4, R = (i * 29) % 112; c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, 2 + k * 8, 0, TAU); c.stroke(); } c.restore();
    const a = this.angulo !== null && !this.lado ? this.angulo : this.giro, sx = x + Math.cos(a) * 82, sy = y + Math.sin(a) * 82; c.save(); c.translate(sx, sy); c.rotate(-0.5); c.fillStyle = K; c.fillRect(-7, -150, 14, 150); c.beginPath(); c.ellipse(0, 4, 24, 29, 0, 0, TAU); c.fill(); c.fillStyle = '#b9803f'; c.fillRect(-4, -147, 8, 148); c.beginPath(); c.ellipse(0, 4, 20, 25, 0, 0, TAU); c.fill(); c.fillStyle = '#d9a562'; c.beginPath(); c.ellipse(-4, 0, 9, 14, 0, 0, TAU); c.fill(); c.restore();
    // termômetro do fogo e barra do ponto
    c.fillStyle = K; arred(c, 16, 124, 34, 260, 12); c.fill(); const gy = v => 376 - v * 244; c.fillStyle = '#4a7fb0'; c.fillRect(21, gy(0.36), 24, 376 - gy(0.36)); c.fillStyle = '#4ccf7c'; c.fillRect(21, gy(0.68), 24, gy(0.36) - gy(0.68)); c.fillStyle = '#d8453f'; c.fillRect(21, gy(1), 24, gy(0.68) - gy(1)); c.fillStyle = '#fff'; c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.moveTo(46, gy(this.calor)); c.lineTo(66, gy(this.calor) - 11); c.lineTo(66, gy(this.calor) + 11); c.closePath(); c.fill(); c.stroke(); c.font = '20px system-ui'; c.textAlign = 'center'; c.fillText('🔥', 33, 116);
    c.fillStyle = K; arred(c, 90, 58, 300, 24, 12); c.fill(); if (this.mexeu > 0.03) { c.fillStyle = '#ffce66'; arred(c, 94, 62, 292 * Math.min(1, this.mexeu), 16, 8); c.fill(); } c.fillStyle = '#fff'; c.font = '900 13px system-ui'; c.fillText('PONTO DO PRATO', 240, 75);
  }
  pintarPronto(c, agora) {
    const P = this.pronto, t = this.t - this.em, q = P ? this.t - P.em + (this.fim ? 9 : 0) : 0, sobe = P ? 1 - (1 - limita(q / 0.6, 0, 1)) ** 2 : 0, base = 248; this.mesa(c, 196);
    if (P) { c.save(); c.translate(240, base - 60); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.save(); c.rotate(agora / 2600); c.fillStyle = `rgba(255,226,138,${0.17 * sobe})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -330); c.lineTo(40, -330); c.fill(); c.restore(); } c.restore(); }
    const oval = (y, w, h, cor) => { c.fillStyle = cor; c.beginPath(); c.ellipse(240, y, w, h, 0, 0, TAU); c.fill(); }; oval(base + 14, 132, 20, '#0005'); oval(base, 126, 26, K); oval(base - 3, 121, 22, '#eef3f8'); oval(base - 3, 88, 14, '#cfd8e4');
    if (P) { c.font = `${104 * (0.7 + sobe * 0.3)}px system-ui`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(P.P[1], 240, base - 6); for (let i = 0; i < 4; i++) { const k = (agora / 1800 + i * 0.25) % 1; c.fillStyle = `rgba(255,255,255,${0.3 * (1 - k)})`; c.beginPath(); c.arc(200 + i * 27 + Math.sin(agora / 400 + i) * 10, base - 96 - k * 90, 9 + k * 15, 0, TAU); c.fill(); } for (let i = 0; i < 3; i++) { const z = limita((q - 0.7 - i * 0.26) / 0.18, 0, 1); estrela(c, 164 + i * 76, 60, 30, '#141d2c'); if (i < P.est && z) estrela(c, 164 + i * 76, 60, 30 * (2.2 - z * 1.2), '#ffd34e', z); } }
    if (sobe < 1) { const y = base - 8 - sobe * 420 + Math.sin(Math.min(1, t * 2) * Math.PI) * 4, meia = (r, cor, x = 240, dy = 0) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y + dy, r, Math.PI, 0); c.fill(); }; meia(109, K); meia(103, '#a8b2c4', 240, -3); meia(22, '#e6edf7', 206, -44); c.fillStyle = K; c.beginPath(); c.arc(240, y - 112, 13, 0, TAU); c.fill(); c.fillStyle = '#ffce66'; c.beginPath(); c.arc(240, y - 112, 9, 0, TAU); c.fill(); }
  }
  // Ingrediente numa folha de 300x150, para poder fatiar.
  desenhar(f) { const t = document.createElement('canvas'); t.width = 600; t.height = 300; const c = t.getContext('2d'); c.scale(2, 2); alimento(c, f, 150, 75, 1); const s = document.createElement('canvas'); s.width = 300; s.height = 150; const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(t, 0, 0, 300, 150); return s; }
}
const rgb = v => Array.isArray(v) ? v : [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16));
const misturar = (a, b, k) => { const x = rgb(a), y = rgb(b); return x.map((v, i) => v + (y[i] - v) * k); };
const css = v => `rgb(${v.map(Math.round).join(',')})`;

function estrela(c, x, y, r, cor, alfa = 1) { c.save(); c.globalAlpha = alfa; c.translate(x, y); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = K; c.stroke(); c.fillStyle = cor; c.fill(); c.restore(); }
function faca(c, x, y) {
  c.save(); c.translate(x, y); c.fillStyle = K; c.beginPath(); c.moveTo(-9, -132); c.lineTo(9, -132); c.lineTo(9, -56); c.lineTo(13, -50); c.lineTo(13, 34); c.lineTo(0, 48); c.lineTo(-13, 30); c.lineTo(-13, -50); c.lineTo(-9, -56); c.fill(); c.fillStyle = '#8a4a28'; c.fillRect(-5, -128, 10, 70); c.fillStyle = '#c98a52'; c.fillRect(-4, -126, 3, 64); c.fillStyle = '#ffce66'; for (const q of [-116, -94, -72]) c.fillRect(-1, q, 3, 3);
  c.fillStyle = '#cfd9e6'; c.beginPath(); c.moveTo(-9, -48); c.lineTo(9, -48); c.lineTo(9, 32); c.lineTo(0, 42); c.lineTo(-9, 28); c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, -46, 4, 74); c.restore();
}
function martelo(c, x, y, brilha) { c.save(); c.translate(x, y); if (brilha) { c.fillStyle = '#ffe28a50'; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); } c.fillStyle = K; c.fillRect(-9, -128, 18, 120); arred(c, -52, -36, 104, 58, 10); c.fill(); c.fillStyle = '#a8713c'; c.fillRect(-5, -124, 10, 100); c.fillStyle = brilha ? '#e0a04c' : '#b97a40'; arred(c, -47, -31, 94, 48, 7); c.fill(); c.fillStyle = '#e8b878'; c.fillRect(-42, -27, 84, 6); c.fillStyle = '#7a4a22'; for (let i = 0; i < 6; i++) c.fillRect(-42 + i * 15, 10, 8, 6); c.restore(); }

// O pedaço que sai do preparo: tira de folha, cubo de carne, dente de alho, caco de gelo, raspa e gota. Cabe em 56x56.
function pedaco(c, f, x, y, k = 1, giro = 0) {
  c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.scale(k, k); c.lineJoin = 'round'; const forma = (pts, cor, borda = 6) => { c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.closePath(); if (borda) { c.strokeStyle = K; c.lineWidth = borda; c.stroke(); } c.fillStyle = cor; c.fill(); }, bola = (a, b, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); };
  if (f === 'planta') { forma([[-10, -24], [8, -26], [13, 0], [9, 25], [-9, 24], [-13, 2]], '#4f9a3a'); forma([[-6, -19], [5, -20], [9, 0], [5, 19], [-5, 19], [-9, 2]], '#7cc04a', 0); c.fillStyle = '#d8f0a0'; c.fillRect(-11, -2, 23, 4); c.fillRect(-2, -16, 3, 12); c.fillRect(-1, 6, 3, 11); }
  else if (f === 'carne') { forma([[-22, -10], [-8, -20], [22, -16], [22, 10], [10, 20], [-22, 16]], '#a82c30'); forma([[-22, -10], [-8, -20], [22, -16], [10, -7]], '#f6d8c0', 0); forma([[-22, -7], [10, -4], [10, 20], [-22, 16]], '#d8453f', 0); c.fillStyle = '#ffb8a8'; c.fillRect(-16, 1, 14, 3); c.fillRect(-6, 9, 11, 3); }
  else if (f === 'vampiro') { c.beginPath(); c.moveTo(2, -24); c.bezierCurveTo(26, -8, 18, 24, -4, 20); c.bezierCurveTo(-22, 16, -12, -10, 2, -24); c.strokeStyle = K; c.lineWidth = 6; c.stroke(); c.fillStyle = '#f3e8d8'; c.fill(); c.strokeStyle = '#c9a5c6'; c.lineWidth = 3; c.beginPath(); c.moveTo(3, -16); c.quadraticCurveTo(14, 0, 4, 15); c.stroke(); bola(-5, 2, 2.6, K); bola(5, 2, 2.6, K); }
  else if (f === 'assombracao') { forma([[-18, -8], [0, -23], [20, -6], [14, 18], [-12, 20]], '#8fd0ec'); forma([[-18, -8], [0, -23], [6, -4], [-8, 4]], '#d6f4ff', 0); bola(0, 6, 2.6, K); bola(8, 6, 2.6, K); }
  else if (f === 'papelada') { for (const [a, b, cor] of [[-10, 6, '#e0ab68'], [8, 9, '#d8485a'], [0, -8, '#f4e6c0']]) { c.beginPath(); c.arc(a, b, 10, 0.4, 5.2); c.strokeStyle = K; c.lineWidth = 11; c.stroke(); c.strokeStyle = cor; c.lineWidth = 6; c.stroke(); } }
  else { c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(10, -8, 19, 0, 19, 9); c.arc(0, 8, 19, 0, Math.PI); c.bezierCurveTo(-19, 0, -10, -8, 0, -26); c.strokeStyle = K; c.lineWidth = 6; c.stroke(); c.fillStyle = '#d9962e'; c.fill(); c.fillStyle = '#ffe28a'; c.beginPath(); c.ellipse(-7, 8, 4, 8, 0.3, 0, TAU); c.fill(); }
  c.restore();
}

// Ingrediente centrado em (x, y). Com k = 1 cabe em 300x150.
export function alimento(c, f, x, y, k = 1, giro = 0) {
  c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; const olho = (a, b, r = 5) => { c.fillStyle = K; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); };
  if (f === 'planta') {
    c.fillStyle = K; c.beginPath(); c.moveTo(-126, 8); c.bezierCurveTo(-110, -62, -20, -72, 60, -52); c.bezierCurveTo(120, -40, 138, 0, 118, 26); c.bezierCurveTo(70, 72, -60, 70, -126, 8); c.fill(); c.fillStyle = '#4f9a3a'; c.beginPath(); c.moveTo(-118, 8); c.bezierCurveTo(-104, -54, -20, -64, 58, -45); c.bezierCurveTo(112, -34, 130, 0, 111, 22); c.bezierCurveTo(66, 64, -56, 62, -118, 8); c.fill(); c.fillStyle = '#7cc04a'; c.beginPath(); c.moveTo(-96, 6); c.bezierCurveTo(-80, -40, -10, -48, 50, -34); c.bezierCurveTo(96, -24, 108, 2, 92, 16); c.bezierCurveTo(50, 46, -46, 46, -96, 6); c.fill();
    c.strokeStyle = '#d8f0a0'; c.lineWidth = 6; c.beginPath(); c.moveTo(-108, 8); c.quadraticCurveTo(0, -10, 100, 4); c.stroke(); c.lineWidth = 4; for (const a of [-70, -36, 0, 36, 68]) { c.beginPath(); c.moveTo(a, 2); c.lineTo(a + 24, -30); c.moveTo(a, 2); c.lineTo(a + 24, 32); c.stroke(); } c.fillStyle = K; c.fillRect(-146, 0, 26, 17); c.fillStyle = '#c5e88a'; c.fillRect(-142, 4, 26, 9);
  } else if (f === 'carne') {
    c.fillStyle = K; c.beginPath(); c.moveTo(-120, -10); c.bezierCurveTo(-116, -72, 0, -64, 60, -56); c.bezierCurveTo(140, -46, 138, 30, 90, 50); c.bezierCurveTo(30, 74, -126, 66, -120, -10); c.fill(); c.fillStyle = '#f6d8c0'; c.beginPath(); c.moveTo(-112, -8); c.bezierCurveTo(-108, -62, 0, -56, 58, -48); c.bezierCurveTo(128, -38, 128, 26, 85, 43); c.bezierCurveTo(28, 64, -118, 58, -112, -8); c.fill(); c.fillStyle = '#c93b3a'; c.beginPath(); c.moveTo(-98, -4); c.bezierCurveTo(-92, -48, 0, -44, 54, -36); c.bezierCurveTo(110, -28, 112, 18, 74, 32); c.bezierCurveTo(20, 50, -104, 46, -98, -4); c.fill(); c.fillStyle = '#e8605a'; c.beginPath(); c.ellipse(-30, -16, 48, 12, -0.08, 0, TAU); c.fill();
    c.strokeStyle = '#ffd0c0'; c.lineWidth = 5; for (const [a, b, l] of [[-70, 14, 40], [-6, 24, 46], [36, -6, 40], [-20, -2, 26]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b - 12, a + l, b + 2); c.stroke(); } c.fillStyle = K2; c.beginPath(); c.arc(76, 2, 21, 0, TAU); c.fill(); c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(76, 2, 17, 0, TAU); c.fill(); c.fillStyle = '#e0b89a'; c.beginPath(); c.arc(76, 2, 8, 0, TAU); c.fill();
  } else if (f === 'vampiro') {
    c.fillStyle = K; c.beginPath(); c.moveTo(-10, -74); c.lineTo(12, -74); c.bezierCurveTo(14, -40, 84, -30, 84, 18); c.bezierCurveTo(84, 62, 34, 70, 0, 68); c.bezierCurveTo(-34, 70, -84, 62, -84, 18); c.bezierCurveTo(-84, -30, -12, -40, -10, -74); c.fill(); c.fillStyle = '#f3e8d8'; c.beginPath(); c.moveTo(-5, -68); c.lineTo(7, -68); c.bezierCurveTo(10, -34, 76, -24, 76, 18); c.bezierCurveTo(76, 54, 32, 62, 0, 60); c.bezierCurveTo(-32, 62, -76, 54, -76, 18); c.bezierCurveTo(-76, -24, -8, -34, -5, -68); c.fill(); c.strokeStyle = '#c9a5c6'; c.lineWidth = 5; for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * 3, -36); c.quadraticCurveTo(s * 62, 0, s * 30, 56); c.stroke(); } olho(-24, 12, 7); olho(24, 12, 7); c.strokeStyle = K; c.lineWidth = 6; c.beginPath(); c.moveTo(-38, -6); c.lineTo(-14, 3); c.moveTo(38, -6); c.lineTo(14, 3); c.stroke(); c.fillStyle = K; arred(c, -18, 30, 36, 13, 4); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-14, 31); c.lineTo(-4, 31); c.lineTo(-9, 41); c.moveTo(14, 31); c.lineTo(4, 31); c.lineTo(9, 41); c.fill();
  } else if (f === 'assombracao') {
    c.fillStyle = K; c.beginPath(); c.moveTo(-86, -30); c.lineTo(-54, -66); c.lineTo(76, -66); c.lineTo(90, -36); c.lineTo(90, 44); c.lineTo(62, 68); c.lineTo(-86, 68); c.fill(); c.fillStyle = '#8fd0ec'; c.beginPath(); c.moveTo(-79, -26); c.lineTo(56, -26); c.lineTo(56, 61); c.lineTo(-79, 61); c.fill(); c.fillStyle = '#c9f0ff'; c.beginPath(); c.moveTo(-76, -32); c.lineTo(-50, -59); c.lineTo(72, -59); c.lineTo(56, -32); c.fill(); c.fillStyle = '#5fa6c8'; c.beginPath(); c.moveTo(62, -28); c.lineTo(83, -50); c.lineTo(83, 40); c.lineTo(62, 58); c.fill(); c.fillStyle = '#f2fcff'; c.beginPath(); c.moveTo(-44, 50); c.lineTo(-44, 6); c.bezierCurveTo(-44, -22, 22, -22, 22, 6); c.lineTo(22, 50); c.lineTo(8, 40); c.lineTo(-11, 50); c.lineTo(-30, 40); c.fill(); olho(-24, 10, 6); olho(2, 10, 6); c.fillStyle = K; c.beginPath(); c.ellipse(-11, 28, 7, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffffb0'; c.fillRect(-72, -20, 8, 40); c.fillRect(-60, -20, 4, 18);
  } else if (f === 'papelada') {
    c.fillStyle = K; arred(c, -84, 26, 168, 40, 8); c.fill(); arred(c, -30, -72, 60, 104, 18); c.fill(); c.fillStyle = '#d8485a'; arred(c, -78, 46, 156, 14, 4); c.fill(); c.fillStyle = '#b9803f'; arred(c, -78, 31, 156, 17, 5); c.fill(); arred(c, -23, -66, 46, 98, 14); c.fill(); c.fillStyle = '#e0ab68'; arred(c, -17, -60, 12, 84, 6); c.fill(); c.fillRect(-70, 34, 130, 4); c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(4, 8, 17, 6, 0, 0, TAU); c.fill(); olho(-8, -28, 5); olho(12, -28, 5); c.strokeStyle = K; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, -10); c.lineTo(12, -12); c.stroke();
  } else {
    c.fillStyle = K; arred(c, -58, -44, 116, 112, 10); c.fill(); c.beginPath(); c.moveTo(-28, -40); c.lineTo(-12, -72); c.lineTo(14, -72); c.lineTo(28, -40); c.fill(); c.fillStyle = '#3f78c8'; arred(c, -51, -37, 102, 98, 6); c.fill(); c.fillStyle = '#7fb0f0'; c.fillRect(-46, -33, 10, 88); c.fillStyle = '#ffcf5a'; arred(c, -34, -14, 72, 48, 6); c.fill(); c.fillStyle = '#c9ccd4'; c.beginPath(); c.moveTo(-20, -41); c.lineTo(-8, -66); c.lineTo(10, -66); c.lineTo(20, -41); c.fill(); c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); c.arc(2, 10, 14, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(2 + Math.cos(a) * 16, 10 + Math.sin(a) * 16); c.lineTo(2 + Math.cos(a) * 21, 10 + Math.sin(a) * 21); c.stroke(); }
  }
  c.restore();
}
