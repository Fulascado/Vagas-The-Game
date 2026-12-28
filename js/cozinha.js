// Cozinha da torre: escolher, preparar cada ingrediente e fazer o prato no jeito dele (panela, grelha, frigideira ou gelo).
// Cada etapa dá uma nota de 0 a 1; a média vira de 1 a 3 estrelas. Cozinhar mal nunca deixa o prato pior que uma estrela.
// O quadro acompanha a tela: as contas usam 480 x 500 no centro, e o cenário enche o que sobra dos lados (mx) e em cima (my).
import { Base, limita, arred } from './minigames.js?v=54';
import { ehToque } from './telas.js?v=54';
import { INGREDIENTES, PRATOS } from './masmorra_falas.js?v=54';
import { MODOS, modoDe, nomeDe, temperoDe, linhasDe, ehRaro, nivelDe, xpDe, receitasDe } from './comida.js?v=54';
import { TAU, K, K2, baixa, fixo, oval, forma, acampamento, barraca, lampadas, barril, fogo, pratoFeito } from './comida_arte.js?v=54';
import { alimento, pedaco, inteiroGrande } from './ingredientes.js?v=54';

export const estrelasDe = nota => nota >= 0.82 ? 3 : nota >= 0.55 ? 2 : 1;
export const chaveDo = usa => usa.slice(0, 2).sort().join('+');
// Como cada um é preparado, a cor que deixa no caldo e as cores do farelo.
const JEITO = {
  planta: { modo: 'cortar', cortes: 6, cor: '#8fbf4a', farelo: ['#7cc04a', '#c5e88a'] }, carne: { modo: 'cortar', cortes: 4, cor: '#a8552f', farelo: ['#d8453f', '#ffc4b0'] },
  vampiro: { modo: 'amassar', cor: '#e2cf98', farelo: ['#fff6e2', '#d9b8d8'] }, assombracao: { modo: 'amassar', cor: '#8fc4d8', farelo: ['#e6f8ff', '#9fd8f0'] },
  papelada: { modo: 'ralar', cor: '#d9a55a', farelo: ['#f4e6c0', '#c8485a'] }, maquina: { modo: 'despejar', cor: '#c98a2a', farelo: ['#ffcf5a', '#a86a1a'] },
  tomate: { modo: 'cortar', cortes: 5, cor: '#c8402c', farelo: ['#ea4a38', '#ffe9a0'] }, cogumelo: { modo: 'cortar', cortes: 5, cor: '#c9a27a', farelo: ['#f6ead0', '#d8323a'] }, slime: { modo: 'amassar', cor: '#6fc45a', farelo: ['#8fe07a', '#e4ffd8'] },
  mimico: { modo: 'cortar', cortes: 4, cor: '#c25a6a', farelo: ['#f07f92', '#ffc0ca'] }, minotauro: { modo: 'cortar', cortes: 3, cor: '#8e3a28', farelo: ['#c2503c', '#fff0d8'] }, dragao: { modo: 'ralar', cor: '#d8402a', farelo: ['#ee4a34', '#ffb03a'] },
  batata: { modo: 'cortar', cortes: 6, cor: '#e2c06a', farelo: ['#ffe28a', '#fff6cc'] }, cebola: { modo: 'cortar', cortes: 5, cor: '#c98ab0', farelo: ['#f3a3cc', '#fff0f8'] }, linguica: { modo: 'cortar', cortes: 6, cor: '#b8482c', farelo: ['#e2705a', '#ffd2b4'] }, peixe: { modo: 'cortar', cortes: 5, cor: '#d9b48a', farelo: ['#8fc4e0', '#ffd8c4'] },
  queijo: { modo: 'ralar', cor: '#f0c04a', farelo: ['#ffd24a', '#fff3a8'] }, ovo: { modo: 'amassar', cor: '#f2cf6a', farelo: ['#d9d5e8', '#ffbe2e'] },
  livro: { modo: 'cortar', cortes: 4, cor: '#d9a85a', farelo: ['#f8dc9a', '#fffbe6'] }, espantalho: { modo: 'ralar', cor: '#f0c23c', farelo: ['#ffcb3c', '#fff0b0'] }, morcego: { modo: 'cortar', cortes: 3, cor: '#b8702a', farelo: ['#d98a3c', '#ffe9b8'] }, esqueleto: { modo: 'amassar', cor: '#d8b89a', farelo: ['#f3ead2', '#d8566a'] }
};
const VEZ = { cortar: 'CORTE!', amassar: 'AMASSE!', ralar: 'RALE!', despejar: 'DESPEJE!', panela: 'NA PANELA!', mexer: 'MEXA!', grelha: 'NA GRELHA!', frigideira: 'PARA O ALTO!', gelado: 'CHACOALHE!' };
const DICA = {
  cortar: ['Toque em cima de cada linha para cortar.', 'Mouse ou ← → levam a faca. Clique ou E corta em cada linha.'],
  amassar: ['Toque quando o martelo estiver lá no alto.', 'Aperte E (ou clique) quando o martelo estiver lá no alto.'],
  ralar: ['Esfregue para cima e para baixo, sem pressa demais.', 'Arraste para cima e para baixo, ou alterne ↑ e ↓. Sem pressa demais.'],
  despejar: ['Segure para despejar. Solte quando chegar na linha.', 'Segure E (ou o mouse) para despejar. Solte na linha.'],
  panela: ['Arraste a mão e solte para jogar. A panela balança: mire onde ela vai estar.', 'Mouse ou ← → levam a mão. Clique ou E joga. A panela balança: mire onde ela vai estar.'],
  mexer: ['Gire o dedo na panela. Mantenha o fogo na faixa verde.', 'Gire o mouse na panela, ou segure ← ou →. Mantenha o fogo na faixa verde.'],
  grelha: ['Toque no pedaço quando o anel chegar no dourado. São dois lados.', 'Clique no pedaço quando o anel chegar no dourado, ou escolha com as setas e aperte E. São dois lados.'],
  frigideira: ['Toque quando a comida cair de volta na frigideira.', 'Aperte E (ou clique) quando a comida cair de volta na frigideira.'],
  gelado: ['Toque quando tudo cair de volta na tigela.', 'Aperte E (ou clique) quando tudo cair de volta na tigela.']
};
const TABUA = ['cortar', 'amassar', 'ralar', 'despejar'], AR = ['frigideira', 'gelado'];
const LUGAR_GRELHA = [[132, 226], [240, 214], [348, 226], [186, 306], [294, 306]], SALTOS = 7;
const um = l => l[Math.floor(Math.random() * l.length)];
const POSTO = [58, 422, 128, 352];

export class Cozinha extends Base {
  // o = { comida, cozinheiro, turma: [ids], livro: torre.d, ajuda: bônus de quem cozinha bem, previa: k => texto }
  constructor(jogo, o) {
    super(jogo, 'Cozinha da turma', '', 480, 500);
    Object.assign(this, { o, etapa: 'escolha', usa: [], t: 0, em: 0, mx: 0, my: 0, px: 240, py: 330, baixo: false, lado: 0, notas: [], graos: [], sinais: [], aviso: '', faixaAte: 0, treme: 0, soco: -9, festa: -9, vexame: -9, caldo: [96, 118, 128], quer: [96, 118, 128], pedacos: [], fila: [] });
    this.lista = [...Object.keys(INGREDIENTES), ...Object.keys(o.comida).filter(ehRaro)].filter(f => o.comida[f] > 0); this.receitas = o.livro.receitas || {};
    this.gente = [o.cozinheiro, ...o.turma.filter(id => id !== o.cozinheiro)];
  }
  ajustar(r) { const a = r.width / (r.height || 1); if (a > 0.96) { this.H = 500; this.W = Math.round(limita(500 * a, 480, 1200)); } else { this.W = 480; this.H = Math.round(limita(480 / a, 500, 760)); } this.mx = (this.W - 480) / 2; this.my = (this.H - 500) / 2; }
  ponto(e) { const p = super.ponto(e); return { x: p.x - this.mx, y: p.y - this.my }; }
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
    if (this.etapa === 'escolha') { if (!baixou) return; const n = t === '0' ? 10 : +t; if (n >= 1 && n <= this.lista.length) this.pegar(this.lista[n - 1]); else if (['e', ' ', 'enter'].includes(t)) this.cozinhar(); else if (t === 'escape') this.desistir(); else if (t === 'backspace') this.devolver(this.usa.length - 1); return; }
    const lado = ['arrowleft', 'a'].includes(t) ? -1 : ['arrowright', 'd'].includes(t) ? 1 : 0, vert = ['arrowup', 'w'].includes(t) ? -1 : ['arrowdown', 's'].includes(t) ? 1 : 0;
    if (this.etapa === 'grelha' && baixou && (lado || vert)) { this.escolherPedaco(lado, vert); return; }
    if (lado) { if (baixou) this.lado = lado; else if (this.lado === lado) this.lado = 0; }
    if (vert && baixou && this.etapa === 'ralar' && this.ultimaVert !== vert) { this.ultimaVert = vert; this.esfregar(330 + vert * 45, true); }
    if (['e', ' ', 'enter'].includes(t)) { if (baixou && !this.tecla1) { this.tecla1 = true; this.descer(false); } else if (!baixou && this.tecla1) { this.tecla1 = false; this.subir(); } }
  }

  // ================= bancada: o que vai no prato =================
  botoes() {
    const ok = this.usa.length >= 2, k = chaveDo(this.usa), facil = ok && this.receitas[k] === 3;
    this.controles.innerHTML = this.etapa !== 'escolha' ? '' : `<div class="cozinha-botoes"><button type="button" class="primary" data-cozinhar ${ok ? '' : 'disabled'}>🔥 Cozinhar${ehToque() ? '' : ' <kbd>E</kbd>'}</button>${facil ? '<button type="button" data-sabida>😌 De olhos fechados (★★)</button>' : ''}<button type="button" data-depois>Deixa para depois</button></div>`;
    const b = s => this.controles.querySelector(s); if (this.etapa !== 'escolha') return;
    b('[data-cozinhar]').onclick = () => this.cozinhar(); b('[data-depois]').onclick = () => this.desistir(); if (facil) b('[data-sabida]').onclick = () => { this.etapa = 'pronto'; this.em = this.t; this.botoes(); this.servir(2); };
  }
  desistir() { this.resultado = null; this.sair(); }
  sobra(f) { return this.o.comida[f] - this.usa.filter(x => x === f).length; }
  // Ingrediente raro entra só como tempero: ocupa a terceira vaga.
  vagas() { const v = [null, null, null]; for (const f of this.usa) if (ehRaro(f)) v[2] = f; else { const i = v.indexOf(null); if (i >= 0) v[i] = f; } return v; }
  // Grade da mochila: escolhe quantas colunas deixam o desenho maior no espaço que a tela tem.
  get grade() {
    const n = this.lista.length, chave = `${n} ${this.W} ${this.H}`; if (this.gradeDe === chave) return this.gradeFeita; const L = Math.min(this.W - 20, 1120), A = 250 + this.my; let m = null;
    for (let por = 3; por <= Math.max(3, Math.min(12, n)); por++) { const l = Math.ceil(n / por), w = Math.min(138, (L + 7) / por - 7), h = Math.min(112, (A + 6) / l - 6), duas = w < 118 && h > 62, k = Math.min((w - 12) / 300, (h - (duas ? 40 : 28)) / 150); if (!m || k > m.k + 0.004) m = { por, l, w, h, duas, k }; }
    this.gradeDe = chave; m.larga = Math.min(n, m.por) * (m.w + 7); return this.gradeFeita = m;
  }
  caixa(i) { const { por, w, h } = this.grade, n = this.lista.length, l = Math.floor(i / por), nesta = Math.min(por, n - l * por); return { x: 240 - (nesta * (w + 7) - 7) / 2 + (i % por) * (w + 7), y: 242 + l * (h + 6), w, h }; }
  vaga(i) { return { x: [128, 240, 352][i], y: 156 }; }
  pegar(f) {
    const v = this.vagas(), cheio = ehRaro(f) ? v[2] : !v.includes(null); if (cheio || this.sobra(f) < 1) { this.jogo.audio?.beep(160, 0.08, 'square', 0.07); return; }
    this.usa.push(f); this.usa.sort((a, b) => ehRaro(a) - ehRaro(b)); this.pulo = this.t; this.pulou = f; this.jogo.audio?.beep(420 + this.usa.length * 110, 0.08, 'triangle', 0.1); this.botoes();
  }
  devolver(i) { if (i < 0 || !this.usa[i]) return; this.usa.splice(i, 1); this.jogo.audio?.beep(260, 0.07, 'triangle', 0.08); this.botoes(); }
  get pronta() { const v = this.vagas(); return !!(v[0] && v[1]); }
  cozinhar() {
    if (!this.pronta) return; this.usa = this.vagas().filter(Boolean); this.jogo.audio?.campainha?.(); this.modo = modoDe(chaveDo(this.usa));
    this.fila = [...this.usa]; this.pedacos = this.usa.flatMap((f, i) => i < 2 ? [f, f] : [f]); if (this.modo === 'panela') this.pedacos.sort(() => Math.random() - 0.5); this.total = this.pedacos.length; this.preparar();
  }

  // ================= etapas =================
  ir(etapa) { this.etapa = etapa; this.em = this.t; this.faixaAte = this.t + 1.1; this.px = 240; this.lado = 0; this.baixo = false; this.sinais = []; this.saiu = 0; this.seq = 0; this.botoes(); this.jogo.audio?.beep(660, 0.08, 'square', 0.07); }
  preparar() {
    const f = this.f = this.fila.shift(); if (!f) { this.fazer(); return; }
    const J = JEITO[f];
    Object.assign(this, { cortes: [], guias: Array.from({ length: J.cortes || 0 }, (_, i) => 116 + (i + 1) * 248 / ((J.cortes || 0) + 1) + (Math.random() - 0.5) * 12), pontos: [], batidas: [], amasso: 0, bateu: -9, ralado: 0, ferro: 0, yRalo: 330, nivel: 0, vaza: 0, alvo: 0.62 + Math.random() * 0.18, descida: -9 });
    this.arteDe = inteiroGrande(f); this.ir(J.modo);
  }
  // Tudo cortado: agora é o jeito do prato.
  fazer() {
    Object.assign(this, { erros: 0, voo: null, acertos: [] });
    if (this.modo === 'grelha') { this.carnes = this.pedacos.map((f, i) => ({ f, x: LUGAR_GRELHA[i][0], y: LUGAR_GRELHA[i][1], lado: 0, cor: -0.1 * i, vel: 0.2 + Math.random() * 0.07, vira: -9, lados: [] })); this.escolhido = 0; }
    if (AR.includes(this.modo)) Object.assign(this, { salto: null, saltos: 0, tosta: 0 });
    this.ir(this.modo);
  }
  comemorar(p) { if (p >= 1) { this.festa = this.soco = this.t; this.parado = this.t + 0.05; } else if (p < 0.5) this.vexame = this.t; }
  // Fim do preparo de um ingrediente: guarda a nota e varre tudo da tábua.
  feito(nota) { if (this.saiu) return; this.notas.push(nota); this.saiu = this.t; this.comemorar(nota > 0.85 ? 1 : nota); this.sinal(nota > 0.85 ? um(['PERFEITO!', 'QUE MÃO!', 'IMPECÁVEL!']) : nota > 0.55 ? um(['Bom!', 'Dá pro gasto!']) : um(['Rústico.', 'É de autor.']), 240, 210, nota > 0.85 ? '#ffe05a' : '#fff', 30); if (nota > 0.85) this.jogo.audio?.campainha?.(); this.depois(1050, () => this.preparar()); }
  depois(ms, fn) { setTimeout(() => { if (!this.acabou && !this.fim) fn(); }, ms); }
  fechar(nota) { if (this.saiu) return; this.notas.push(limita(nota, 0, 1)); this.saiu = this.t; this.jogo.audio?.vitoriaBatalha?.(); this.festa = this.t; this.depois(750, () => { this.etapa = 'pronto'; this.em = this.t; this.depois(800, () => this.servir()); }); }
  descer(dedo) {
    if (this.fim || this.t - this.em < 0.25) { if (this.etapa !== 'escolha') return; }
    this.baixo = true;
    if (this.etapa === 'escolha' && dedo) {
      this.lista.forEach((f, i) => { const c = this.caixa(i); if (this.px >= c.x && this.px <= c.x + c.w && this.py >= c.y && this.py <= c.y + c.h) this.pegar(f); });
      const v = this.vagas(); for (let i = 0; i < 3; i++) { const q = this.vaga(i); if (v[i] && Math.hypot(this.px - q.x, this.py - q.y) < 46) { this.devolver(this.usa.lastIndexOf(v[i])); break; } }
    }
    else if (this.saiu) return;
    else if (this.etapa === 'cortar') this.talho(); else if (this.etapa === 'amassar') this.martelada(); else if (this.etapa === 'panela' && !dedo) this.jogar(); else if (this.etapa === 'grelha') this.virar(dedo); else if (AR.includes(this.etapa)) this.aparar();
  }
  subir(dedo) { this.baixo = false; if (this.etapa === 'panela' && dedo && this.t - this.em > 0.4) this.jogar(); if (this.etapa === 'despejar' && this.nivel > 0.05 && !this.saiu) this.medir(); }
  talho() {
    if (this.t - this.descida < 0.12) return; this.descida = this.t; const x = limita(this.px, 100, 380), g = this.guias.map((v, i) => [Math.abs(v - x), i]).sort((a, b) => a[0] - b[0])[0], au = this.jogo.audio;
    au?.ruido?.(0.05, 700, 0.35); au?.beep(150 + this.cortes.length * 26, 0.05, 'square', 0.12); this.jogo.vibrar?.(18); this.treme = this.t + 0.09;
    if (!g || g[0] > 26) { this.pontos.push(-0.2); this.comemorar(0); this.sinal('Na tábua!', x, 268, '#ff9d8f'); return; }
    this.guias.splice(g[1], 1); this.cortes.push(x); this.cortes.sort((a, b) => a - b); this.riscou = { x, em: this.t }; const folga = ehToque() ? 1.4 : 1, p = g[0] < 6 * folga ? 1 : g[0] < 11 * folga ? 0.7 : 0.3; this.pontos.push(p); this.comemorar(p); this.salpicar(x, 330, 14, JEITO[this.f].farelo);
    this.seq = p === 1 ? (this.seq || 0) + 1 : 0; this.sinal(p === 1 ? this.seq > 1 ? `TOC x${this.seq}!` : 'TOC!' : p > 0.5 ? 'toc' : 'torto', x, 262, p === 1 ? '#ffe05a' : '#fff'); if (p === 1) au?.beep(620 + this.seq * 90, 0.07, 'triangle', 0.1);
    if (this.f === 'cebola') { this.choro = this.t; if (this.guias.length === 2) this.sinal(um(['Ninguém está chorando.', 'É a cebola. É SÓ a cebola.', 'Caiu um cisco. Em todo mundo.']), 240, 226, '#9fd8f0', 17); }
    if (!this.guias.length) this.feito(limita(this.pontos.reduce((a, b) => a + b, 0) / JEITO[this.f].cortes, 0, 1));
  }
  get altura() { return 0.5 - 0.5 * Math.cos((this.t - this.em) * (3.6 + this.batidas.length * 0.7)); } // 0 = na tábua, 1 = lá no alto
  martelada() {
    if (this.t - this.bateu < 0.45) return; const a = this.altura, p = a > 0.9 ? 1 : a > 0.7 ? 0.7 : 0.3; this.bateu = this.t; this.batidas.push(p); this.comemorar(p); const au = this.jogo.audio;
    this.amasso = Math.min(1, this.amasso + 0.14 + p * 0.2); au?.impacto?.(); au?.ruido?.(0.16, this.f === 'assombracao' ? 4200 : 900, 0.12 + p * 0.22); if (this.f === 'assombracao') au?.beep(1500 + Math.random() * 500, 0.06, 'triangle', 0.06);
    this.treme = this.t + 0.08 + p * 0.14; this.jogo.vibrar?.(20 + p * 40); this.salpicar(240, 330, 8 + p * 20, JEITO[this.f].farelo, 1 + p); this.sinal(p === 1 ? 'CRAAACK!' : p > 0.5 ? 'CRACK' : 'tac', 320, 258, p === 1 ? '#ffe05a' : '#fff');
    if (this.batidas.length >= 4) this.feito(this.batidas.reduce((x, y) => x + y, 0) / 4);
  }
  esfregar(y, tecla) {
    if (this.saiu || this.etapa !== 'ralar' || this.t - this.em < 0.25) return; const d = tecla ? 90 : Math.min(70, Math.abs(y - this.yRalo)); this.yRalo = limita(y, 275, 395); if (d < 1) return;
    this.pressa = (this.pressa || 0) + d; this.ralado = Math.min(1, this.ralado + d / 1500);
    if (this.t - (this.somRalo || 0) > 0.07) { this.somRalo = this.t; this.jogo.audio?.ruido?.(0.07, 2600, 0.11); this.salpicar(244, 372, 3, JEITO[this.f].farelo, 0.5); }
    if (this.ralado >= 1) this.feito(limita(1 - this.ferro * 0.2, 0.25, 1));
  }
  medir() { const e = Math.abs(this.nivel - this.alvo); this.jogo.audio?.beep(500, 0.08, 'sine', 0.1); this.feito(e < 0.035 ? 1 : e < 0.08 ? 0.75 : e < 0.15 ? 0.5 : 0.25); }

  // ================= panela balançando =================
  get xPanela() { const t = this.t - this.em, n = this.total - this.pedacos.length; return 240 + Math.sin(t * (1.5 + n * 0.06)) * (74 + n * 5); }
  jogar() { if (this.voo || !this.pedacos.length) return; this.voo = { f: this.pedacos.shift(), x: limita(this.px, 40, 440), em: this.t, giro: (Math.random() - 0.5) * 14 }; this.jogo.audio?.deslize?.(260, 720, 0.22, 'sine', 0.09); }
  cair() {
    const v = this.voo, d = Math.abs(v.x - this.xPanela), au = this.jogo.audio, gato = this.gente.includes('gato'); this.voo = null;
    if (d < 66) {
      const p = d < 24 ? 1 : 0.72; this.acertos.push(p); this.comemorar(p); this.quer = misturar(this.quer, JEITO[v.f].cor, 0.32); this.onda = this.t; this.seq = p === 1 ? (this.seq || 0) + 1 : 0; this.salpicar(v.x, 196, 18, [css(this.quer), ...JEITO[v.f].farelo], 1.2);
      au?.deslize?.(620, 170, 0.16, 'sine', 0.2); au?.ruido?.(0.14, 1200, 0.14); this.jogo.vibrar?.(24); this.sinal(p === 1 ? this.seq > 1 ? `TCHIBUM x${this.seq}!` : 'TCHIBUM!' : 'ploc', this.xPanela, 132, p === 1 ? '#ffe05a' : '#fff');
    } else { this.acertos.push(0); this.comemorar(0); this.erros++; this.seq = 0; this.chao = { f: v.f, x: v.x, em: this.t }; au?.beep(130, 0.12, 'square', 0.1); this.sinal(um([gato ? 'O gato agradece.' : 'Foi pro chão!', 'Regra dos cinco segundos!', 'O chão provou primeiro.']), limita(v.x, 110, 370), 372, '#ff9d8f'); if (this.erros === 1 && gato) au?.miado?.(); }
    if (!this.pedacos.length) { this.notas.push(this.acertos.reduce((a, b) => a + b, 0) / this.acertos.length); this.depois(900, () => { Object.assign(this, { calor: 0.5, w: 0, giro: 0, mexeu: 0, dentro: 0, visto: 0, angulo: null, rajada: 3 }); this.ir('mexer'); }); }
  }
  girar(p) { const a = Math.atan2(p.y - 262, p.x - 240); if (this.angulo !== null && Math.hypot(p.x - 240, p.y - 262) > 22) { let d = a - this.angulo; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; this.puxou = (this.puxou || 0) + d; } this.angulo = a; }
  passoMexer(dt) {
    if (this.saiu) return; const t = this.t - this.em; if (t < 0.8) { this.puxou = 0; return; }
    const quer = this.lado ? this.lado * 7.5 : (this.puxou || 0) / dt; this.puxou = 0; this.w += (limita(quer, -14, 14) - this.w) * Math.min(1, dt * 5); this.giro += this.w * dt;
    if (t > this.rajada) { this.rajada = t + 2.6 + Math.random() * 1.6; this.fogo = this.t; this.jogo.audio?.ruido?.(0.5, 500, 0.14); this.sinal('O fogo subiu!', 240, 96, '#ffb36b'); }
    const sobe = 0.3 + (this.t - (this.fogo ?? -9) < 1.4 ? 0.2 : 0); this.calor = limita(this.calor + (sobe - Math.abs(this.w) * 0.062) * dt, 0, 1);
    const bom = this.calor > 0.36 && this.calor < 0.68; this.visto += dt; if (bom) { this.dentro += dt; this.mexeu += dt / 7; }
    if (t - (this.borbulha || 0) > (bom ? 0.24 : 0.12)) { this.borbulha = t; this.jogo.audio?.beep(180 + Math.random() * 160 + this.mexeu * 220, 0.05, 'sine', 0.06); }
    if (this.calor > 0.86 && this.t - (this.queixa || 0) > 1.6) { this.queixa = this.vexame = this.t; this.sinal('Está pegando no fundo!', 240, 150, '#ff9d8f'); } if (this.calor < 0.16 && this.t - (this.queixa || 0) > 1.6) { this.queixa = this.t; this.sinal('Esfriou! Mexa mais devagar.', 240, 150, '#9fd8f0'); }
    if (this.mexeu >= 1 || t > 17) this.fechar(this.dentro / this.visto * 1.12);
  }

  // ================= grelha: cinco pedaços, dois lados, cada um no seu tempo =================
  escolherPedaco(dx, dy) { const vivos = this.carnes.filter(p => !p.foi), a = this.carnes[this.escolhido]; const l = vivos.filter(p => p !== a && (dx ? Math.sign(p.x - a.x) === dx : Math.sign(p.y - a.y) === dy)).sort((p, q) => Math.hypot(p.x - a.x, (p.y - a.y) * (dx ? 2 : 1)) - Math.hypot(q.x - a.x, (q.y - a.y) * (dx ? 2 : 1))); if (l[0]) this.escolhido = this.carnes.indexOf(l[0]); this.jogo.audio?.beep(520, 0.04, 'triangle', 0.05); }
  virar(dedo) {
    if (this.saiu || this.t - this.em < 0.9) return; let p = this.carnes[this.escolhido]; if (dedo) { p = this.carnes.filter(q => !q.foi).sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py))[0]; if (!p || Math.hypot(p.x - this.px, p.y - this.py) > 62) return; this.escolhido = this.carnes.indexOf(p); }
    if (!p || p.foi || this.t - p.vira < 0.4) return; const v = p.cor, au = this.jogo.audio; if (v < 0.3) { this.sinal('Ainda está cru!', p.x, p.y - 46, '#9fd8f0'); au?.beep(200, 0.06, 'square', 0.06); return; }
    const n = v >= 0.74 && v <= 1 ? 1 : v >= 0.58 && v <= 1.14 ? 0.7 : 0.3; p.lados.push(n); p.vira = this.t; p.lado++; this.comemorar(n); this.seq = n === 1 ? this.seq + 1 : 0; au?.ruido?.(0.32, 3400, 0.16); au?.ruido?.(0.12, 700, 0.2); if (n === 1) au?.beep(600 + this.seq * 70, 0.08, 'triangle', 0.1); this.jogo.vibrar?.(n === 1 ? 35 : 15);
    this.salpicar(p.x, p.y + 6, n === 1 ? 20 : 8, ['#ffb03a', '#fff0a0', '#ff6a2a'], 1); this.sinal(n === 1 ? this.seq > 1 ? `TSSSS x${this.seq}!` : 'TSSSS!' : v < 0.74 ? 'cedo' : 'passou', p.x, p.y - 46, n === 1 ? '#ffe05a' : '#fff'); p.tom = (p.tom || 0) + Math.min(1, v) * 0.5; p.cor = 0; p.vel *= 1.12; if (p.lado > 1) this.tirar(p);
  }
  tirar(p) { p.foi = this.t; const i = this.carnes.findIndex(q => !q.foi); if (this.carnes[this.escolhido].foi && i >= 0) this.escolhido = i; if (i < 0) this.depois(500, () => this.fechar(this.carnes.reduce((s, q) => s + (q.lados[0] || 0) + (q.lados[1] || 0), 0) / (this.carnes.length * 2))); }
  passoGrelha(dt) {
    if (this.saiu || this.t - this.em < 0.9) return; for (const p of this.carnes) { if (p.foi) continue; p.cor += p.vel * dt; if (Math.random() < dt * 5) this.graos.push({ x: p.x + (Math.random() - 0.5) * 40, y: p.y + 14, vx: 0, vy: -40 - Math.random() * 40, leve: 1, vida: 0.8, r: 3, cor: p.cor > 1 ? '#5a5058' : '#ffffff70' }); if (p.cor > 1.35) { p.lados.push(0); p.lado++; p.vira = this.t; p.tom = 1.4; p.cor = 0; this.comemorar(0); this.sinal('Virou carvão!', p.x, p.y - 46, '#ff9d8f'); this.jogo.audio?.beep(120, 0.2, 'sawtooth', 0.09); if (p.lado > 1) this.tirar(p); } }
    if (this.t - (this.chia || 0) > 0.3) { this.chia = this.t; this.jogo.audio?.ruido?.(0.28, 4200, 0.035); }
  }

  // ================= frigideira e gelo: tudo para o alto, e aparar no tempo =================
  get noAr() { const s = this.salto; return s ? (this.t - s.em) / s.dura : 1; }
  lancar(p) { const au = this.jogo.audio; this.saltos++; this.salto = { em: this.t, dura: 1.02 - this.saltos * 0.035, alto: 120 + p * 60 + this.saltos * 6, p }; au?.deslize?.(200, 640, 0.18, 'triangle', 0.12); if (this.etapa === 'frigideira') au?.ruido?.(0.3, 2800, 0.16); else { au?.beep(1200 + Math.random() * 500, 0.05, 'triangle', 0.07); au?.ruido?.(0.12, 5200, 0.12); } }
  aparar() {
    if (this.saiu || this.t - this.em < 0.7) return; if (!this.salto) { this.lancar(0.7); return; } const u = this.noAr; if (u < 0.62) return;
    const e = Math.abs(u - 0.97), p = e < 0.075 ? 1 : e < 0.17 ? 0.7 : 0.35; this.pegou(p, p === 1 ? '' : u < 0.97 ? 'cedo' : 'tarde');
  }
  pegou(p, quando) {
    const gelo = this.etapa === 'gelado'; this.acertos.push(p); this.comemorar(p); this.seq = p === 1 ? this.seq + 1 : 0; this.tosta = Math.min(1, this.tosta + 0.14); this.jogo.vibrar?.(p === 1 ? 40 : 15); if (p === 1) { this.labareda = this.t; this.jogo.audio?.beep(560 + this.seq * 80, 0.09, 'triangle', 0.11); }
    this.salpicar(240, 350, p === 1 ? 24 : 8, gelo ? ['#e6f8ff', '#9fd8f0', '#fff'] : ['#ffb03a', '#fff0a0', '#ff6a2a'], 1.1); this.sinal(p === 1 ? `${gelo ? 'XIQUE' : 'FLAP'}${this.seq > 1 ? ` x${this.seq}` : ''}!` : p ? quando : 'Caiu tudo torto!', 240, 296, p === 1 ? '#ffe05a' : '#fff', p === 1 ? 26 : 20);
    if (this.saltos >= SALTOS) { this.salto = null; this.final = this.t; this.jogo.audio?.ruido?.(0.8, gelo ? 5200 : 600, 0.3); this.treme = this.t + 0.4; this.sinal(gelo ? 'GELOU!' : 'FLAMBADO!', 240, 190, gelo ? '#bff0ff' : '#ffb03a', 38); this.fechar(this.acertos.reduce((a, b) => a + b, 0) / this.acertos.length); } else this.lancar(p);
  }

  servir(fixo) {
    const nota = this.notas.length ? limita(this.notas.reduce((a, b) => a + b, 0) / this.notas.length + (this.o.ajuda || 0), 0, 1) : 0.6, est = fixo || estrelasDe(nota), prato = chaveDo(this.usa);
    this.etapa = 'pronto'; this.pronto = { est, em: this.t, k: prato, caiu: 0 }; this.jogo.audio?.deslize?.(300, 900, 0.35, 'triangle', 0.12); this.resultado = { nota, est, prato, tempero: this.usa[2] || null, usa: this.usa };
    this.depois(2300 + est * 300, () => this.sair());
  }

  // ================= por quadro =================
  passo(dt) {
    if (this.parado > this.t) { this.parado -= dt; return; } // um tranco de parada em cada acerto perfeito
    this.t += dt; const e = this.etapa, v = 300 * dt; if (this.lado && ['cortar', 'panela'].includes(e)) this.px = limita(this.px + this.lado * v, 60, 420);
    for (const g of this.graos) { g.x += g.vx * dt; g.y += g.vy * dt; if (!g.leve) g.vy += 620 * dt; g.vida -= dt; } this.graos = this.graos.filter(g => g.vida > 0); this.sinais = this.sinais.filter(s => this.t - s.em < s.dura);
    for (let i = 0; i < 3; i++) this.caldo[i] += (this.quer[i] - this.caldo[i]) * Math.min(1, dt * 3);
    if (e === 'ralar' && !this.saiu) { this.medida = (this.medida || 0) + dt; if (this.medida > 0.25) { if ((this.pressa || 0) / this.medida > 1150) { this.ferro++; this.vexame = this.t; this.treme = this.t + 0.2; this.sinal(um(['Olha o DEDO!', 'Calma, é ralador!']), 240, 250, '#ff9d8f'); this.jogo.audio?.beep(140, 0.12, 'sawtooth', 0.1); } this.medida = this.pressa = 0; } }
    if (e === 'despejar' && !this.saiu) { if (this.baixo && this.t - this.em > 0.25) { this.vaza = Math.min(1, this.vaza + dt * 2.2); this.nivel += dt * (0.16 + this.nivel * 0.42) * this.vaza; if (this.t - (this.somOleo || 0) > 0.09) { this.somOleo = this.t; this.jogo.audio?.beep(210 + this.nivel * 420, 0.07, 'sine', 0.08); } if (this.nivel >= 1) { this.nivel = 1; this.salpicar(240, 250, 26, JEITO.maquina.farelo, 1.3); this.sinal('TRANSBORDOU!', 240, 200, '#ff9d8f'); this.medir(); } } else this.vaza = 0; }
    if (e === 'panela' && this.voo && this.t - this.voo.em >= 0.72) this.cair();
    if (e === 'mexer') this.passoMexer(dt); if (e === 'grelha') this.passoGrelha(dt);
    if (AR.includes(e) && !this.saiu) { if (!this.salto && this.t - this.em > 1.5) this.lancar(0.7); else if (this.salto && this.noAr > 1.2) this.pegou(0); }
    // Uma estrela de cada vez, com um sino mais agudo a cada uma.
    const P = this.pronto; if (P && P.caiu < P.est && this.t - P.em > 0.8 + P.caiu * 0.3) { this.jogo.audio?.beep([660, 880, 1175][P.caiu], 0.16, 'triangle', 0.14); this.salpicar(164 + P.caiu * 76, 60, 10, ['#ffe05a', '#fff6d8'], 0.8); P.caiu++; if (P.caiu === 3) { this.treme = this.t + 0.2; this.festa = this.t; this.jogo.vibrar?.(80); this.jogo.audio?.vitoriaBatalha?.(); this.salpicar(240, 190, 60, ['#ffe05a', '#ff8a5a', '#8dffb0', '#9fd8f0'], 1.8); } }
    // Ninguém fica preso numa etapa: depois de um tempo ela fecha com a nota que tem.
    if (!this.saiu && TABUA.includes(e) && this.t - this.em > 24) this.feito({ cortar: limita(this.pontos.reduce((a, b) => a + b, 0) / (JEITO[this.f].cortes || 1), 0, 1), amassar: this.batidas.reduce((a, b) => a + b, 0) / 4, ralar: this.ralado * 0.6, despejar: 0.25 }[e]);
    this.info.textContent = e === 'escolha' ? `📖 ${receitasDe(this.o.livro)}/${Object.keys(PRATOS).length} receitas` : e === 'panela' ? `faltam ${this.pedacos.length + (this.voo ? 1 : 0)}` : e === 'mexer' ? `no ponto ${Math.round(Math.min(1, this.mexeu) * 100)}%` : e === 'grelha' ? `faltam ${this.carnes.filter(p => !p.foi).length}` : AR.includes(e) ? `${Math.min(SALTOS, this.acertos.length)}/${SALTOS}` : e === 'pronto' ? '' : nomeDe(this.f);
  }
  salpicar(x, y, n, cores, f = 1) { for (let i = 0; i < n; i++) this.graos.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 260 * f, vy: -(90 + Math.random() * 230) * f, vida: 0.4 + Math.random() * 0.5, r: 3 + Math.random() * 5, cor: um(cores) }); if (this.graos.length > 160) this.graos.splice(0, this.graos.length - 160); }
  sinal(texto, x, y, cor = '#fff', tam = 20) { this.sinais.push({ texto, x, y, cor, tam, em: this.t, dura: 0.95 }); }

  // ================= desenho =================
  // `cheio` pinta em pixel grande por cima da tela toda. Texto fica de fora, para continuar nítido.
  cheio(c, fn) { this.tela = c; baixa(c, -this.mx, -this.my, this.W, this.H, fn); }
  // Dentro de `cheio`: entrega o que já foi pintado e desenha `fn` direto na tela, em pixel fino. O que vier depois fica por cima.
  // Não pode ser chamado com um recorte (clip) ligado.
  fino(g, fn) {
    const c = this.tela, m = g.getTransform(), t = g.canvas; c.save(); c.imageSmoothingEnabled = false; c.drawImage(t, -this.mx, -this.my, t.width * 2, t.height * 2); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.width, t.height); g.restore();
    c.translate(-this.mx, -this.my); c.scale(2, 2); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.globalAlpha = g.globalAlpha; c.imageSmoothingEnabled = true; fn(c); c.restore();
  }
  pintar(c, agora) {
    const e = this.etapa; c.save(); c.translate(this.mx, this.my); if (this.t < this.treme) c.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    const z = 1 + Math.max(0, 0.16 - (this.t - this.soco)) * 0.22; c.translate(240, 260); c.scale(z, z); c.translate(-240, -260);
    if (e === 'escolha') this.pintarEscolha(c, agora); else if (e === 'panela') this.pintarPanela(c, agora); else if (e === 'mexer') this.pintarMexer(c, agora); else if (e === 'pronto') this.pintarPronto(c, agora); else if (e === 'grelha') this.pintarGrelha(c, agora); else if (AR.includes(e)) this.pintarAr(c, agora); else this.pintarTabua(c, agora);
    for (const g of this.graos) { c.globalAlpha = Math.min(1, g.vida * 3); c.fillStyle = g.cor; const r = Math.max(2, Math.round(g.r / 2) * 2); c.fillRect(Math.round(g.x / 2) * 2 - r / 2, Math.round(g.y / 2) * 2 - r / 2, r, r); } c.globalAlpha = 1;
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const s of this.sinais) { const k = (this.t - s.em) / s.dura, z = 1 + Math.max(0, 0.18 - k) * 3; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2.5); c.translate(s.x, s.y - k * 26); c.scale(z, z); c.font = `900 ${s.tam}px 'DM Mono', monospace`; c.lineWidth = 6; c.strokeStyle = K; c.strokeText(s.texto, 0, 0); c.fillStyle = s.cor; c.fillText(s.texto, 0, 0); c.restore(); }
    if (DICA[e]) {
      this.barra(c, DICA[e][ehToque() ? 0 : 1], 478 + this.my * 0.6);
      if (this.t < this.faixaAte) { const k = 1 - (this.faixaAte - this.t) / 1.1, x = 240 + (k < 0.2 ? (1 - k / 0.2) * -420 : k > 0.82 ? (k - 0.82) / 0.18 * 420 : 0); c.save(); c.globalAlpha = 0.9; c.fillStyle = '#7e1c2a'; c.fillRect(-this.mx, 84, this.W, 66); c.fillStyle = '#ffce66'; c.fillRect(-this.mx, 84, this.W, 4); c.fillRect(-this.mx, 146, this.W, 4); c.globalAlpha = 1; c.font = "900 40px 'DM Mono', monospace"; c.fillStyle = '#fff6d8'; c.textAlign = 'center'; c.fillText(VEZ[e], x, 131); c.restore(); }
    }
    c.restore();
  }
  barra(c, texto, y) { const t = this.mx < 60 ? 17 : 14; c.font = `700 ${t}px system-ui`; c.textAlign = 'center'; const p = texto.split(' '), l = ['']; for (const w of p) { if (c.measureText(l.at(-1) + w).width > 430) l.push(''); l[l.length - 1] += `${w} `; } const h = l.length * (t + 4) + 8; c.fillStyle = '#0d1422e0'; arred(c, 12, y - h + 12, 456, h, 8); c.fill(); c.fillStyle = '#e8eef8'; l.forEach((x, i) => c.fillText(x.trim(), 240, y - h + 28 + i * 17)); }
  // Acampamento de noite. Nos lados que sobram ficam a barraca e o barril.
  fundo(c, agora, chao) {
    const { mx, my, W, H } = this; fixo(c, `acamp ${W} ${H} ${chao}`, -mx, -my, W, H, g => { acampamento(g, -mx, -my, W, H, chao); if (mx > 90) { barraca(g, -mx + 96, chao + 26, 1.25); barril(g, 480 + mx - 70, chao + 22, 1); } });
    baixa(c, -mx, -my, W, 100 + my, g => { lampadas(g, -mx - 10, 480 + mx + 10, 14 - my * 0.5, agora, Math.round(W / 62)); });
  }
  // A turma assiste: pula quando sai perfeito e se encolhe quando dá ruim.
  plateia(c, agora, y, alt, soCozinheiro = false, postos = POSTO) {
    const { mx } = this, largos = []; for (let i = 0; i < 4; i++) { const x = 40 - 78 * (i + 1); if (x > -mx + 30) largos.push(x, 480 - x); } const l = mx > 90 ? [postos[0], postos[1], ...largos] : postos, viva = this.t - this.festa < 0.65, triste = this.t - this.vexame < 0.8;
    const choro = this.t - (this.choro ?? -9); if (choro < 0.7 && Math.random() < 0.7) for (const x of l.slice(0, this.gente.length)) if (Math.random() < 0.4) this.graos.push({ x: x + (Math.random() - 0.5) * 24, y: y - alt * 0.72, vx: (Math.random() - 0.5) * 60, vy: -30, vida: 0.6, r: 4, cor: '#8fd6ff' });
    this.gente.slice(0, soCozinheiro ? 1 : l.length).map((id, i) => [id, l[i], i]).reverse().forEach(([id, x, i]) => { const gato = id === 'gato', pulo = viva ? Math.abs(Math.sin((this.t - this.festa) * 10 + i)) * 16 : 0, cozinha = i === 0 && this.t - this.descida < 0.14 ? 4 : 0, pose = viva ? 7 : triste ? 6 : Math.floor(agora / 700 + i * 1.7) % 2; this.jogo.sprites.desenhar(c, { id }, x, y - pulo + cozinha, i === 0 && !viva && !triste ? 'parado' : pose, x < 240 ? 'direita' : 'esquerda', 0, alt * (gato ? 0.62 : 1)); });
  }
  mesa(c, y) { const { mx, my, W, H } = this; c.fillStyle = K; c.fillRect(-mx, y - 4, W, 4); c.fillStyle = '#6b4126'; c.fillRect(-mx, y, W, H); c.fillStyle = '#a06a3c'; c.fillRect(-mx, y, W, 7); c.fillStyle = '#8a5830'; c.fillRect(-mx, y + 7, W, 5); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#5b3620' : '#633c23'; c.fillRect(-mx, y + 44 + i * 44, W, 44); c.fillStyle = '#472916'; c.fillRect(-mx, y + 44 + i * 44, W, 4); } c.fillStyle = '#7a4c2c'; for (let i = 0; i < 30; i++) c.fillRect(-mx + (i * 137) % W, y + 22 + (i * 53) % (H - y + my), 34, 3); }
  pintarEscolha(c, agora) {
    const ok = this.pronta, k = chaveDo(this.vagas().slice(0, 2).filter(Boolean)), sabe = ok && this.receitas[k], v = this.vagas(); this.fundo(c, agora, 210); this.plateia(c, agora, 246, 124);
    const cx = this.lista.map((f, i) => ({ f, q: this.caixa(i), n: this.sobra(f) })), sobre = q => !ehToque() && this.px >= q.x && this.px <= q.x + q.w && this.py >= q.y && this.py <= q.y + q.h;
    this.cheio(c, g => {
      const G = this.grade; this.mesa(g, 224); if (this.W / 2 - G.larga / 2 > 170) { g.fillStyle = '#0003'; g.fillRect(-this.mx + 30, 300, 120, 90); this.caixote(g, -this.mx + 34, 286, 116, 92, this.lista); this.caixote(g, 480 + this.mx - 150, 286, 116, 92, [...this.lista].reverse()); }
      forma(g, [[66, 118], [414, 118], [424, 208], [56, 208]], K, 3); forma(g, [[70, 121], [410, 121], [419, 200], [61, 200]], '#c98f55'); forma(g, [[61, 194], [419, 194], [420, 206], [60, 206]], '#8a5a30'); g.fillStyle = '#dcae74'; g.fillRect(74, 124, 332, 5); g.fillStyle = '#b27a42'; for (let i = 0; i < 7; i++) g.fillRect(84 + (i * 91) % 300, 138 + i * 9, 40, 2);
      for (let i = 0; i < 3; i++) { const p = this.vaga(i), f = v[i]; if (!f) { g.setLineDash([8, 6]); g.lineWidth = 4; g.strokeStyle = '#7a4c28'; g.beginPath(); g.ellipse(p.x, p.y + 4, 40, 30, 0, 0, TAU); g.stroke(); g.setLineDash([]); } else { oval(g, p.x, p.y + 30, 40, 7, '#0003'); const z = f === this.pulou ? 1 + Math.max(0, 0.25 - (this.t - this.pulo)) * 1.6 : 1; this.fino(g, c => alimento(c, f, p.x, p.y + 6 - Math.max(0, 0.2 - (this.t - (this.pulo ?? -9))) * 60, 0.36 * z)); } }
      for (const { f, q, n } of cx) { const s = sobre(q) && n; g.globalAlpha = n ? 1 : 0.45; g.fillStyle = K; arred(g, q.x, q.y, q.w, q.h, 8); g.fill(); g.fillStyle = ehRaro(f) ? (s ? '#8a5aa8' : '#6a4288') : s ? '#b07a44' : '#93602f'; arred(g, q.x + 4, q.y + 4, q.w - 8, q.h - 8, 6); g.fill(); g.fillStyle = '#ffffff28'; g.fillRect(q.x + 8, q.y + 6, q.w - 16, 4); const pe = G.duas ? 36 : 24; g.fillStyle = '#0000003a'; g.fillRect(q.x + 4, q.y + q.h - pe - 4, q.w - 8, pe); g.globalAlpha = 1; }
      this.fino(g, c => { for (const { f, q, n } of cx) { c.globalAlpha = n ? 1 : 0.4; alimento(c, f, q.x + q.w / 2, q.y + (q.h - (G.duas ? 36 : 24)) / 2 + 1 - (sobre(q) && n ? 3 : 0), G.k); } });
      for (const { q, n } of cx) { g.globalAlpha = n ? 1 : 0.5; oval(g, q.x + q.w - 12, q.y + 12, 12, 12, '#7e1c2a', 2); } g.globalAlpha = 1;
      g.fillStyle = '#0d1422e8'; arred(g, 14, 12, 452, 92, 8); g.fill(); g.fillStyle = '#f6b84b'; g.fillRect(14, 12, 6, 92); if (sabe) this.fino(g, c => pratoFeito(c, k, 74, 58, 0.5)); else if (ok) { g.fillStyle = '#26324a'; arred(g, 32, 24, 84, 68, 8); g.fill(); }
    });
    c.textAlign = 'center'; c.fillStyle = '#7a4c28'; c.font = '800 13px system-ui'; for (let i = 0; i < 3; i++) if (!v[i]) { const p = this.vaga(i); if (i === 2) { c.fillText('tempero', p.x, p.y + 2); c.font = '700 11px system-ui'; c.fillText('(se quiser)', p.x, p.y + 16); } else c.fillText(`${i + 1}º`, p.x, p.y + 9); } c.font = '900 24px system-ui'; c.fillText('+', 184, 168); c.fillText('+', 296, 168);
    let a = 'O que vai ter hoje?', b = 'Escolha dois ingredientes. O terceiro é tempero.', d = ''; const te = v[2] ? `Tempero: ${linhasDe(temperoDe(v[2])).join(', ')}.` : ''; if (ok) { a = sabe ? PRATOS[k][0] : 'Receita nova'; b = sabe ? `${'★'.repeat(sabe)}${'☆'.repeat(3 - sabe)}  Nível ${nivelDe(xpDe(this.o.livro, k))}  •  ${MODOS[modoDe(k)][0]}` : `${MODOS[modoDe(k)][0]}. Vocês nunca fizeram essa: só provando.`; d = sabe ? this.o.previa(k, v[2]) : te; } else if (te) d = te;
    const X = ok ? 298 : 240, L = ok ? 320 : 430; c.fillStyle = '#ffe28a'; c.font = "900 21px 'DM Mono', monospace"; c.fillText(a, X, 42, L); c.fillStyle = '#e8eef8'; c.font = '700 13px system-ui'; c.fillText(b, X, 63, L); c.fillStyle = '#9fe0b0'; quebrar(c, d, L).slice(0, 2).forEach((x, i) => c.fillText(x, X, 81 + i * 15, L)); if (ok && !sabe) { c.fillStyle = '#ffe28a'; c.font = "900 44px 'DM Mono', monospace"; c.fillText('?', 74, 74); }
    const G = this.grade, so = v[0] && !v[1] ? v[0] : null; cx.forEach(({ f, q, n }, i) => { c.globalAlpha = n ? 1 : 0.5; c.fillStyle = '#fff2d8'; c.font = `800 ${q.w > 120 ? 13 : 11.5}px system-ui`; const N = nomeDe(f).split(' '), corte = N.length > 2 && N[0].length + N[1].length < 9 ? 2 : 1; if (G.duas && N.length > 1) { c.fillText(N.slice(0, corte).join(' '), q.x + q.w / 2, q.y + q.h - 24, q.w - 10); c.fillText(N.slice(corte).join(' '), q.x + q.w / 2, q.y + q.h - 10, q.w - 10); } else c.fillText(N.join(' '), q.x + q.w / 2, q.y + q.h - 11, q.w - 12); c.fillStyle = '#fff'; c.font = '900 13px system-ui'; c.fillText(`x${n}`, q.x + q.w - 12, q.y + 17); if (!ehToque() && i < 10) { c.fillStyle = '#ffce66'; c.fillText((i + 1) % 10, q.x + 14, q.y + 20); }
      if (so && n && !ehRaro(f)) { const e = this.receitas[chaveDo([so, f])] || 0; const y = q.y + q.h - (G.duas ? 40 : 29); c.font = '900 11px system-ui'; c.lineWidth = 4; c.strokeStyle = K; c.lineJoin = 'round'; c.fillStyle = e ? '#ffe28a' : '#8dffb0'; const s = e ? '★'.repeat(e) : 'nova'; c.strokeText(s, q.x + q.w / 2, y); c.fillText(s, q.x + q.w / 2, y); } c.globalAlpha = 1; });
  }
  tabua(c) { this.mesa(c, 236); oval(c, 240, 414, 196, 14, '#0003'); c.fillStyle = K; arred(c, 56, 260, 368, 156, 18); c.fill(); c.fillStyle = '#8a5a30'; arred(c, 60, 268, 360, 144, 15); c.fill(); c.fillStyle = '#c98f55'; arred(c, 60, 264, 360, 138, 15); c.fill(); c.fillStyle = '#dcae74'; arred(c, 68, 268, 344, 8, 4); c.fill(); c.fillStyle = '#b27a42'; for (let i = 0; i < 6; i++) c.fillRect(80 + (i * 71) % 260, 290 + i * 18, 74, 2); oval(c, 400, 334, 8, 8, '#5b3821', 2); }
  pintarTabua(c, agora) {
    const e = this.etapa, f = this.f, some = this.saiu ? limita((this.t - this.saiu - 0.45) / 0.5, 0, 1) : 0, img = this.arteDe; this.fundo(c, agora, 214); this.plateia(c, agora, 258, 132);
    this.cheio(c, c => {
      this.tabua(c); if (this.mx > 120) { this.caixote(c, -this.mx + 34, 300, 116, 92, this.usa); this.caixote(c, 480 + this.mx - 150, 300, 116, 92, this.fila.length ? this.fila : this.usa); }
      c.save(); c.globalAlpha = 1 - some; c.translate(some * some * 260, -some * 90); if (!some) oval(c, 240, 394, 130, 9, '#0000002c');
      if (e === 'cortar') {
        // fatias: a mesma arte, recortada entre um talho e outro, abrindo e tombando aos poucos
        const xs = [90, ...this.cortes, 390], meio = (xs.length - 1) / 2; this.fino(c, c => xs.slice(0, -1).forEach((x, i) => { const w = xs[i + 1] - x, abre = (i + 0.5 - meio) * (8 + (this.saiu ? 8 : 0)); c.save(); c.translate(x + w / 2 + abre, 332); c.rotate(this.cortes.length ? (i + 0.5 - meio) * 0.03 : 0); c.imageSmoothingQuality = 'high'; fatia(c, img, x, w, i, JEITO[f].farelo); c.restore(); }));
        c.setLineDash([8, 8]); c.lineWidth = 4; for (const g of this.guias) { const perto = Math.abs(g - this.px) < 13; c.strokeStyle = perto ? '#ffe05a' : '#ffffffd0'; c.beginPath(); c.moveTo(g, 270); c.lineTo(g, 398); c.stroke(); } c.setLineDash([]);
      } else if (e === 'amassar') {
        const a = this.amasso; c.save(); c.translate(240, 352); c.scale(1 + a * 0.35, 1 - a * 0.62); if (f === 'ovo' && a > 0.4) { oval(c, 0, 34, 150 * a, 34 * a, '#fff6e6', 3); oval(c, 14, 36, 60 * a, 18 * a, '#ffbe2e', 2); oval(c, 0, 30, 20 * a, 5 * a, '#fff3b0'); } this.fino(c, c => c.drawImage(img, -155, -100, 310, 166)); c.restore(); if (a > 0.15) { c.strokeStyle = f === 'assombracao' ? '#ffffff' : f === 'slime' ? '#2f7a34' : f === 'ovo' ? '#4c4668' : '#8a6a78'; c.lineWidth = 4; for (let i = 0; i < Math.round(a * 9); i++) { const r = i * 2.4, x = 240 + Math.cos(r) * 20, y = 340 + Math.sin(r) * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(r) * 30, y + Math.sin(r) * 13); c.lineTo(x + Math.cos(r + 0.4) * 52, y + Math.sin(r + 0.4) * 19); c.stroke(); } }
      } else if (e === 'ralar') {
        c.fillStyle = JEITO[f].farelo[0]; c.beginPath(); c.moveTo(200 - this.ralado * 80, 400); c.quadraticCurveTo(240, 400 - this.ralado * 84, 280 + this.ralado * 80, 400); c.fill(); for (let i = 0; i < this.ralado * 44; i++) { c.fillStyle = i % 3 ? JEITO[f].farelo[1] : '#0003'; c.fillRect(170 + (i * 53) % 140, 394 - (i * 17) % (6 + this.ralado * 30), 7, 4); }
        c.fillStyle = K; arred(c, 180, 232, 120, 160, 12); c.fill(); c.fillStyle = '#a8b2c4'; arred(c, 184, 236, 112, 152, 9); c.fill(); c.fillStyle = '#e6edf7'; c.fillRect(188, 240, 8, 144); c.fillStyle = '#7d889c'; c.fillRect(284, 240, 9, 144); c.fillStyle = '#4e586e'; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) c.fillRect(202 + x * 16 + (y % 2) * 7, 250 + y * 17, 7, 6); c.strokeStyle = K; c.lineWidth = 12; c.beginPath(); c.arc(240, 234, 26, Math.PI, 0); c.stroke(); c.strokeStyle = '#d8323a'; c.lineWidth = 6; c.stroke();
        const z = 0.66 * (1 - this.ralado * 0.55); if (this.ralado < 1) this.fino(c, c => c.drawImage(img, 240 - 155 * z, this.yRalo - 83 * z, 310 * z, 166 * z));
      } else {
        const h = 118, y0 = 396, ny = y0 - this.nivel * h; c.fillStyle = '#ffffff30'; c.fillRect(196, y0 - h, 88, h); if (this.nivel > 0) { c.fillStyle = '#c98a2a'; c.fillRect(196, ny, 88, y0 - ny); c.fillStyle = '#e8b04a'; c.fillRect(204, ny, 10, y0 - ny); c.fillStyle = '#ffcf5a'; c.fillRect(196, ny, 88, 5); } if (this.baixo && this.vaza > 0 && !this.saiu) { c.fillStyle = '#e0a23a'; c.fillRect(236 - this.vaza * 4, 252, 5 + this.vaza * 7, ny - 252); c.fillStyle = '#ffe08a'; c.fillRect(236, 252, 3, ny - 252); }
        c.strokeStyle = K; c.lineWidth = 12; const jarra = () => { c.beginPath(); c.moveTo(194, y0 - h - 8); c.lineTo(194, y0); c.lineTo(286, y0); c.lineTo(286, y0 - h - 8); c.stroke(); c.beginPath(); c.arc(290, y0 - h / 2, 22, -1.3, 1.3); c.stroke(); }; jarra(); c.strokeStyle = '#d9e8f4'; c.lineWidth = 6; jarra(); const ya = y0 - this.alvo * h; c.fillStyle = '#ffe05a70'; c.fillRect(197, ya - h * 0.035, 86, h * 0.07); c.strokeStyle = '#ffe05a'; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(176, ya); c.lineTo(304, ya); c.stroke(); c.setLineDash([]); c.save(); c.translate(150, 236); c.rotate(this.baixo ? 1.15 + this.vaza * 0.25 : 0.35); this.fino(c, c => c.drawImage(img, -93, -57, 207, 111)); c.restore();
      }
      c.restore();
      if (e === 'cortar' && !this.saiu) { const k = (this.t - this.descida) / 0.13, dy = k < 1 ? Math.sin(k * Math.PI) * 74 : Math.sin(agora / 170) * 3; faca(c, limita(this.px, 90, 390), 252 + dy); if (this.riscou && this.t - this.riscou.em < 0.12) { c.fillStyle = '#ffffff'; c.fillRect(this.riscou.x - 3, 264, 6, 136); } }
      if (e === 'amassar' && !this.saiu) { const k = (this.t - this.bateu) / 0.2, a = k < 1 ? 0 : this.altura; martelo(c, 240, 300 - a * 150 + (k < 1 ? this.amasso * 26 : 0), a > 0.9); c.fillStyle = K; arred(c, 402, 100, 30, 178, 8); c.fill(); c.fillStyle = '#3a4660'; c.fillRect(408, 104, 18, 170); c.fillStyle = '#ffd34e'; c.fillRect(408, 104, 18, 17); c.fillStyle = '#7fb4dc'; c.fillRect(408, 121, 18, 34); c.fillStyle = '#fff'; c.fillRect(400, 104 + (1 - a) * 166, 34, 6); }
      const passos = e === 'amassar' ? [this.batidas.length, 4] : e === 'ralar' ? [this.ralado, 1] : null; if (passos) { c.fillStyle = K; arred(c, 128, 422, 224, 18, 8); c.fill(); c.fillStyle = '#8dffb0'; if (passos[0]) c.fillRect(134, 426, 212 * passos[0] / passos[1], 10); }
    });
  }
  pintarPanela(c, agora) {
    this.fundo(c, agora, 322); this.plateia(c, agora, 402, 118, false, [58, 422]); const x = this.xPanela, y = 196, v = this.voo, k = v ? (this.t - v.em) / 0.72 : 0, atras = v && k > 0.55, onde = v && [v.x, 420 - 760 * k * (1 - k) * 1.06 - 224 * k * k * 0.98];
    this.cheio(c, c => {
      fogo(c, 240, 352, 1.05, agora); c.lineCap = 'round'; for (const [cor, l] of [[K, 18], ['#6b4126', 11], ['#9a6636', 4]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(26, 356); c.lineTo(76, 40); c.moveTo(454, 356); c.lineTo(404, 40); c.moveTo(56, 48); c.lineTo(424, 48); c.stroke(); }
      for (const [cor, l] of [[K, 8], ['#93a0b8', 4]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(240, 52); c.lineTo(x - 56, y); c.moveTo(240, 52); c.lineTo(x + 56, y); c.stroke(); }
      oval(c, x, y, 74, 20, K); oval(c, x, y + 1, 66, 15, css(this.caldo)); oval(c, x - 20, y - 4, 26, 4, '#ffffff40'); for (let i = 0; i < 6; i++) { const q = (agora / 800 + i * 0.2) % 1; oval(c, x - 46 + i * 18, y + Math.sin(i * 3) * 6, 1 + q * 6, 1 + q * 4, `rgba(255,255,255,${0.5 * (1 - q)})`); } if (atras) this.fino(c, c => pedaco(c, v.f, onde[0], onde[1], 0.7, v.giro * k));
      const corpo = (d, cor) => { c.beginPath(); c.moveTo(x - 76 + d, y + d); c.bezierCurveTo(x - 94 + d, y + 92, x - 46, y + 112 - d, x, y + 112 - d); c.bezierCurveTo(x + 46, y + 112 - d, x + 94 - d, y + 92, x + 76 - d, y + d); c.bezierCurveTo(x + 60, y + 26 + d * 0.4, x - 60, y + 26 + d * 0.4, x - 76 + d, y + d); c.closePath(); c.fillStyle = cor; c.fill(); }; corpo(0, K); corpo(5, '#39435a'); c.save(); c.clip(); oval(c, x - 42, y + 58, 14, 36, '#6a7892', 0, 0.2); oval(c, x, y + 104, 60, 16, '#ff9a3a80'); c.fillStyle = '#4c5870'; c.fillRect(x - 90, y + 40, 180, 6); c.restore();
      if (this.t - (this.onda ?? -9) < 0.4) { c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 20 + (this.t - this.onda) * 110, 5 + (this.t - this.onda) * 22, 0, 0, TAU); c.stroke(); }
      this.fino(c, c => { if (this.chao && this.t - this.chao.em < 1.6) pedaco(c, this.chao.f, this.chao.x, 404, 0.7); this.pedacos.slice(1, 6).forEach((f, i) => pedaco(c, f, 152 + i * 44, 80, 0.6)); });
      const px = limita(this.px, 40, 440); if (v && !atras) this.fino(c, c => pedaco(c, v.f, onde[0], onde[1], 1.2 - k * 0.5, v.giro * k));
      if (!v && this.pedacos.length) { c.setLineDash([4, 10]); c.strokeStyle = '#ffffff90'; c.lineWidth = 4; c.beginPath(); c.moveTo(px, 376); c.lineTo(px, 230); c.stroke(); c.setLineDash([]); this.fino(c, c => pedaco(c, this.pedacos[0], px, 408 + Math.sin(agora / 200) * 2, 1.3)); }
    });
  }
  pintarMexer(c, agora) {
    this.fundo(c, agora, 300); this.plateia(c, agora, 400, 118, false, [10, 470]);
    this.cheio(c, c => {
      const x = 240, y = 262, r = 136; fogo(c, 240, 438, 1.9, agora, this.t - (this.fogo ?? -9) < 1.4 ? 0.7 : 0); oval(c, x, y, r + 18, r + 18, K); for (const l of [-1, 1]) oval(c, x + l * (r + 16), y, 17, 17, K); oval(c, x, y, r + 12, r + 12, '#5d6981'); oval(c, x - 4, y - 4, r + 8, r + 8, '#7f8ca6'); oval(c, x, y, r, r, '#2a3245');
      const q = this.calor > 0.68 ? limita((this.calor - 0.68) * 2.4, 0, 0.7) : 0, cor = misturar(this.caldo, '#3a2018', q); oval(c, x, y, r - 7, r - 7, css(cor)); c.save(); c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.clip(); oval(c, x + 14, y + 20, r - 24, r - 24, css(misturar(cor, '#ffffff', 0.08)));
      c.strokeStyle = '#ffffff50'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { const a = this.giro * (1 - i * 0.16) + i; c.beginPath(); c.arc(x, y, 26 + i * 28, a, a + 1.5 + Math.min(2, Math.abs(this.w) * 0.2)); c.stroke(); }
      const l = this.usa.flatMap(f => [f, f, f]), onde = l.map((f, i) => { const R = 36 + (i * 41 % 74), a = this.giro * (1.1 - R / 190) + i * TAU / l.length; return [f, x + Math.cos(a) * R, y + Math.sin(a) * R, a, i]; }); for (const [, X, Y] of onde) oval(c, X + 3, Y + 6, 15, 12, '#0002');
      c.restore(); this.fino(c, c => { for (const [f, X, Y, a, i] of onde) pedaco(c, f, X, Y + Math.sin(agora / 200 + i) * 2, 0.72, a); }); c.save(); c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.clip();
      for (let i = 0; i < 4 + this.calor * 18; i++) { const k = (agora / (900 - this.calor * 500) + i * 0.37) % 1, a = i * 2.4, R = (i * 29) % 112; c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; c.lineWidth = 3; c.beginPath(); c.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, 2 + k * 9, 0, TAU); c.stroke(); } c.restore();
      const a = this.angulo !== null && !this.lado ? this.angulo : this.giro, sx = x + Math.cos(a) * 82, sy = y + Math.sin(a) * 82; c.save(); c.translate(sx, sy); c.rotate(-0.5); c.fillStyle = K; c.fillRect(-9, -156, 18, 156); oval(c, 0, 4, 25, 30, K); c.fillStyle = '#b9803f'; c.fillRect(-5, -152, 10, 152); oval(c, 0, 4, 20, 25, '#b9803f'); oval(c, -4, 0, 9, 14, '#e0ae6c'); c.restore();
      for (let i = 0; i < 5; i++) { const k = (agora / 2200 + i * 0.2) % 1; oval(c, 160 + i * 40 + Math.sin(agora / 500 + i) * 12, 180 - k * 150, 12 + k * 22, 10 + k * 16, `rgba(255,255,255,${0.16 * (1 - k)})`); }
      c.fillStyle = K; arred(c, 14, 122, 38, 264, 12); c.fill(); const gy = v => 376 - v * 244; c.fillStyle = '#4a7fb0'; c.fillRect(21, gy(0.36), 24, 376 - gy(0.36)); c.fillStyle = '#4ccf7c'; c.fillRect(21, gy(0.68), 24, gy(0.36) - gy(0.68)); c.fillStyle = '#d8453f'; c.fillRect(21, gy(1), 24, gy(0.68) - gy(1)); forma(c, [[46, gy(this.calor)], [68, gy(this.calor) - 12], [68, gy(this.calor) + 12]], '#fff', 2);
      c.fillStyle = K; arred(c, 88, 54, 304, 30, 12); c.fill(); c.fillStyle = '#3a4660'; c.fillRect(96, 60, 288, 18); c.fillStyle = '#ffce66'; c.fillRect(96, 60, 288 * Math.min(1, this.mexeu), 18); c.fillStyle = '#fff0b8'; c.fillRect(96, 60, 288 * Math.min(1, this.mexeu), 5);
    });
    c.font = '20px system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('🔥', 33, 114); c.font = '900 13px system-ui'; c.lineWidth = 4; c.strokeStyle = K; c.lineJoin = 'round'; c.strokeText('PONTO DO PRATO', 240, 74); c.fillText('PONTO DO PRATO', 240, 74);
  }
  pintarGrelha(c, agora) {
    this.fundo(c, agora, 150); this.plateia(c, agora, 200, 122); const toque = ehToque();
    this.cheio(c, c => {
      c.fillStyle = K; arred(c, 50, 164, 380, 218, 20); c.fill(); c.fillStyle = '#4a4654'; arred(c, 55, 169, 370, 208, 16); c.fill(); c.fillStyle = '#6d687a'; c.fillRect(64, 172, 352, 6); c.fillStyle = '#2a1410'; arred(c, 68, 184, 344, 178, 10); c.fill();
      for (let i = 0; i < 70; i++) { const x = 74 + (i * 71) % 330, y = 192 + (i * 43) % 162, q = 0.5 + 0.5 * Math.sin(agora / 260 + i * 1.9); c.fillStyle = q > 0.66 ? '#ffb03a' : q > 0.35 ? '#e2542a' : '#7a2a18'; c.fillRect(x, y, 12, 9); } for (let i = 0; i < 6; i++) { const h = 14 + 12 * Math.sin(agora / 110 + i * 2); forma(c, [[92 + i * 60, 352], [100 + i * 60, 330 - h], [112 + i * 60, 352]], '#ff9a3a'); }
      for (let i = 0; i < 15; i++) { c.fillStyle = K; c.fillRect(74 + i * 24, 180, 7, 186); c.fillStyle = '#8b93a6'; c.fillRect(75 + i * 24, 180, 4, 186); } c.fillStyle = K; c.fillRect(66, 262, 348, 8); c.fillStyle = '#8b93a6'; c.fillRect(66, 263, 348, 4);
      for (const s of [70, 392]) { c.fillStyle = K; c.fillRect(s, 380, 18, 70); c.fillStyle = '#3a3642'; c.fillRect(s + 4, 380, 10, 66); }
      for (const [i, p] of this.carnes.entries()) {
        if (p.foi) { const k = limita((this.t - p.foi) / 0.5, 0, 1); if (k < 1) this.fino(c, c => c.drawImage(tostado(p.f, p.tom), p.x - 60 + (240 - p.x) * k * 0.4, p.y - 60 - Math.sin(k * Math.PI) * 90 + k * 240, 120, 120)); continue; }
        const k = limita((this.t - p.vira) / 0.35, 0, 1), alto = Math.sin(k * Math.PI) * 58, sel = !toque && i === this.escolhido, y = p.y - alto; oval(c, p.x, p.y + 20, 34 - alto * 0.2, 9, '#0006'); if (sel) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([8, 6]); c.strokeRect(p.x - 48, p.y - 44, 96, 88); c.setLineDash([]); }
        c.save(); c.translate(p.x, y); c.scale(1, k < 1 ? Math.cos(k * Math.PI * 2) || 0.05 : 1); this.fino(c, c => c.drawImage(tostado(p.f, (p.tom || 0) + Math.max(0, p.lado ? 0 : p.cor * 0.25)), -60, -60, 120, 120)); c.restore();
        // anel: enche até a faixa dourada, e depois passa do ponto
        const v = limita(p.cor / 1.35, 0, 1), a0 = -Math.PI / 2, arco = (de, ate, cor, l) => { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'butt'; c.beginPath(); c.arc(p.x, p.y, 44, a0 + de * TAU, a0 + ate * TAU); c.stroke(); }; if (k >= 1) { arco(0, 1, '#1a1216', 11); arco(0.74 / 1.35, 1 / 1.35, '#ffd34e', 7); arco(1 / 1.35, 1, '#a8322e', 7); arco(0, v, p.cor > 1 ? '#ff6a4a' : p.cor >= 0.74 ? '#8dffb0' : '#ffffff', 5); }
      }
    });
    c.font = '900 13px system-ui'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = K; c.lineJoin = 'round'; for (const p of this.carnes) if (!p.foi) { const s = `lado ${p.lado + 1}`; c.strokeText(s, p.x, p.y + 60); c.fillStyle = p.cor >= 0.74 && p.cor <= 1 ? '#ffe05a' : '#fff'; c.fillText(p.cor >= 0.74 && p.cor <= 1 ? 'VIRA!' : s, p.x, p.y + 60); }
  }
  pintarAr(c, agora) {
    const gelo = this.etapa === 'gelado', u = this.salto ? this.noAr : 1, s = this.salto, base = 340, y = s ? base - 4 * s.alto * u * (1 - Math.min(1, u)) : base, bate = this.t - (this.labareda ?? -9), ultimo = this.final ? this.t - this.final : -1; this.fundo(c, agora, 300); this.plateia(c, agora, 372, 124);
    this.cheio(c, c => {
      const inclina = s && u < 0.25 ? Math.sin(u * 4 * Math.PI) * -0.16 : 0, forte = bate < 0.5 ? (0.5 - bate) * 3 : 0;
      if (gelo) { this.mesa(c, 392); } else { fogo(c, 240, 446, 1.5, agora, forte); c.fillStyle = K; c.fillRect(120, 418, 240, 9); c.fillStyle = '#5d6981'; c.fillRect(120, 420, 240, 4); }
      // aro que fecha: quando encosta na borda, é a hora
      if (s && !this.saiu) { const r = 104 + Math.max(0, 0.97 - u) * 190; c.strokeStyle = Math.abs(u - 0.97) < 0.075 ? '#ffe05a' : '#ffffff90'; c.lineWidth = 5; c.beginPath(); c.ellipse(240, base + 26, r, r * 0.32, 0, 0, TAU); c.stroke(); }
      c.save(); c.translate(240, base + 26); c.rotate(inclina); oval(c, 0, 26, 104, 26, K); if (gelo) { c.beginPath(); c.moveTo(-104, 0); c.bezierCurveTo(-96, 60, -40, 72, 0, 72); c.bezierCurveTo(40, 72, 96, 60, 104, 0); c.closePath(); c.strokeStyle = K; c.lineWidth = 9; c.stroke(); c.fillStyle = '#8fa6c4'; c.fill(); oval(c, -58, 34, 14, 28, '#d3e2f2', 0, 0.5); } else { oval(c, 0, 16, 104, 30, '#2a2630', 4); c.fillStyle = K; arred(c, 98, 2, 132, 20, 8); c.fill(); c.fillStyle = '#8a4a28'; arred(c, 104, 5, 122, 13, 6); c.fill(); c.fillStyle = '#c98a52'; c.fillRect(112, 7, 106, 4); } oval(c, 0, 0, 104, 32, gelo ? '#cfe0ee' : '#5d5868', 4); oval(c, 0, 3, 94, 26, gelo ? '#a8d4ea' : '#3a3642'); if (gelo) for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#d6f2fc'; c.fillRect(Math.cos(i * 2.4) * (20 + i * 5) - 6, Math.sin(i * 2.4) * (6 + i) - 4, 14, 10); } else oval(c, -30, -6, 34, 6, '#ffb03a50'); c.restore();
      if (ultimo >= 0 && ultimo < 0.9 && !gelo) fogo(c, 240, base + 30, 1.9, agora, (0.9 - ultimo) * 2.6);
      this.fino(c, c => this.pedacos.forEach((f, i) => { const abre = s ? Math.sin(Math.min(1, u) * Math.PI) : 0, a = i * TAU / this.pedacos.length + this.saltos, x = 240 + Math.cos(a) * (42 + abre * 34), Y = (s ? y : base) + 16 + Math.sin(a) * (10 + abre * 22) - abre * i * 6; c.save(); c.translate(x, Y); c.rotate(s ? u * TAU * (i % 2 ? 1 : -1) + a : a); c.drawImage(tostado(f, gelo ? 0 : this.tosta), -60, -60, 120, 120); c.restore(); }));
      if (gelo) for (let i = 0; i < 14; i++) { const k = (agora / 1600 + i * 0.37) % 1; c.fillStyle = `rgba(230,248,255,${0.8 * (1 - k)})`; c.fillRect(130 + (i * 67) % 220 + Math.sin(agora / 300 + i) * 10, base + 20 - k * (120 + (ultimo >= 0 ? 160 : 0)), 5, 5); }
      c.fillStyle = K; arred(c, 134, 40, 212, 20, 8); c.fill(); for (let i = 0; i < SALTOS; i++) { c.fillStyle = this.acertos[i] === undefined ? '#3a4660' : this.acertos[i] === 1 ? '#ffd34e' : this.acertos[i] ? '#8dffb0' : '#d8453f'; c.fillRect(140 + i * 29, 45, 25, 10); }
    });
  }
  pintarPronto(c, agora) {
    const P = this.pronto, t = this.t - this.em, q = P ? this.t - P.em : 0, sobe = P ? 1 - (1 - limita(q / 0.6, 0, 1)) ** 2 : 0, base = 300, zoom = P ? 1 + Math.min(1, q / 3) * 0.12 : 1; this.fundo(c, agora, 214); this.plateia(c, agora, 258, 132);
    this.cheio(c, c => {
      this.mesa(c, 236); if (P) { c.save(); c.translate(240, base - 40); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.save(); c.rotate(agora / 2600); c.fillStyle = `rgba(255,226,138,${0.2 * sobe})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-50, -520); c.lineTo(50, -520); c.fill(); c.restore(); } c.restore(); }
      if (P) { c.save(); c.translate(240, base + 20); c.scale(zoom, zoom); this.fino(c, c => pratoFeito(c, P.k, 0, 0, 1.25 + sobe * 0.2, this.usa[2])); for (let i = 0; i < 5; i++) { const k = (agora / 1800 + i * 0.2) % 1; oval(c, -56 + i * 28 + Math.sin(agora / 400 + i) * 10, -50 - k * 110, 10 + k * 16, 9 + k * 14, `rgba(255,255,255,${0.32 * (1 - k)})`); } for (let i = 0; i < 6; i++) { const k = (agora / 900 + i * 0.31) % 1, X = -110 + (i * 83) % 220, Y = -50 + (i * 47) % 90, r = Math.sin(k * Math.PI) * 9; c.fillStyle = '#fffbe0'; c.fillRect(X - r, Y - 2, r * 2, 4); c.fillRect(X - 2, Y - r, 4, r * 2); } c.restore(); for (let i = 0; i < 3; i++) { const z = limita((q - 0.8 - i * 0.3) / 0.18, 0, 1); estrela(c, 164 + i * 76, 60, 30, '#141d2c'); if (i < P.est && z) estrela(c, 164 + i * 76, 60, 30 * (2.2 - z * 1.2), '#ffd34e', z); } }
      if (sobe < 1) { const y = base + 40 - sobe * 520 + Math.sin(Math.min(1, t * 2) * Math.PI) * 4, meia = (r, cor, x = 240, dy = 0) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y + dy, r, Math.PI, 0); c.fill(); }; if (!P) oval(c, 240, base + 40, 170, 28, '#dfe7ef', 4); meia(150, K); meia(143, '#a8b2c4', 240, -4); meia(120, '#bcc6d6', 236, -4); meia(30, '#eef3fa', 190, -64); oval(c, 240, y - 154, 14, 14, '#ffce66', 4); }
    });
    if (P && q > 0.5) { const [nome] = PRATOS[P.k]; c.globalAlpha = limita((q - 0.5) * 3, 0, 1); c.textAlign = 'center'; c.font = "900 30px 'DM Mono', monospace"; c.lineWidth = 8; c.lineJoin = 'round'; c.strokeStyle = K; c.strokeText(nome, 240, 442, 456); c.fillStyle = '#ffe28a'; c.fillText(nome, 240, 442, 456); c.globalAlpha = 1; }
  }
  // Caixote de feira nos lados da bancada, com o que a turma tem.
  caixote(c, x, y, w, h, l) { c.fillStyle = '#0004'; c.fillRect(x + 4, y + h - 2, w, 8); c.fillStyle = K; c.fillRect(x - 4, y + 22, w + 8, h - 18); this.fino(c, c => l.slice(0, 5).forEach((f, i) => alimento(c, f, x + 22 + (i % 3) * 36, y + 14 + (i % 2) * 10, 0.3, (i - 1) * 0.2))); for (let i = 0; i < 3; i++) { c.fillStyle = '#a87442'; c.fillRect(x, y + 26 + i * 22, w, 18); c.fillStyle = '#c98f55'; c.fillRect(x, y + 26 + i * 22, w, 4); } c.fillStyle = '#7a4c28'; c.fillRect(x, y + 26, 9, h - 26); c.fillRect(x + w - 9, y + 26, 9, h - 26); }
}
// Uma fatia: o pedaço da folha grande entre dois talhos, com o miolo claro aparecendo no corte.
let MIOLO = null;
function fatia(c, img, x, w, i, [cor, claro]) { const e = 2, sx = (x - 90 + 5) * e; c.drawImage(img, sx, 0, w * e, img.height, -w / 2, -83, w, 166); if (i) { const g = MIOLO ||= Object.assign(document.createElement('canvas'), { width: 7, height: 166 }), q = g.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 7, 166); q.drawImage(img, sx, 0, 14, img.height, 0, 0, 7, 166); q.globalCompositeOperation = 'source-atop'; q.fillStyle = claro; q.fillRect(0, 0, 7, 166); q.fillStyle = cor; for (let y = 6; y < 166; y += 13) q.fillRect(2 + y % 3, y, 3, 5); q.fillStyle = '#26161a'; q.fillRect(0, 0, 1, 166); c.drawImage(g, -w / 2, -83); } }
function quebrar(c, texto, larg) { const l = ['']; for (const w of texto.split(' ')) { if (c.measureText(l.at(-1) + w).width > larg) l.push(''); l[l.length - 1] += `${w} `; } return l.map(x => x.trim()); }
const rgb = v => Array.isArray(v) ? v : [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16));
const misturar = (a, b, k) => { const x = rgb(a), y = rgb(b); return x.map((v, i) => v + (y[i] - v) * k); };
const css = v => `rgb(${v.map(Math.round).join(',')})`;
// Pedaço com a cor de quem passou pelo fogo: de cru (0) a carvão (1,4). Fica guardado, em oito tons.
const TONS = new Map();
function tostado(f, tom = 0) { const n = limita(Math.round(tom * 6), 0, 8), chave = f + n; let t = TONS.get(chave); if (t) return t; t = document.createElement('canvas'); t.width = t.height = 240; const c = t.getContext('2d'); c.scale(2, 2); pedaco(c, f, 60, 60, 1.35); if (n) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = Math.min(0.85, n * 0.11); c.fillStyle = n > 6 ? '#1c1012' : '#7a3a10'; c.fillRect(0, 0, 120, 120); if (n > 1) { c.globalAlpha = 0.5; c.fillStyle = '#3a1a0c'; for (let i = 0; i < 5; i++) c.fillRect(24 + i * 16, 20, 5, 80); } } TONS.set(chave, t); return t; }

function estrela(c, x, y, r, cor, alfa = 1) { c.save(); c.globalAlpha = alfa; c.translate(x, y); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = K; c.stroke(); c.fillStyle = cor; c.fill(); c.restore(); }
function faca(c, x, y) {
  c.save(); c.translate(x, y); c.fillStyle = K; c.beginPath(); c.moveTo(-9, -132); c.lineTo(9, -132); c.lineTo(9, -56); c.lineTo(13, -50); c.lineTo(13, 34); c.lineTo(0, 48); c.lineTo(-13, 30); c.lineTo(-13, -50); c.lineTo(-9, -56); c.fill(); c.fillStyle = '#8a4a28'; c.fillRect(-5, -128, 10, 70); c.fillStyle = '#c98a52'; c.fillRect(-4, -126, 3, 64); c.fillStyle = '#ffce66'; for (const q of [-116, -94, -72]) c.fillRect(-1, q, 3, 3);
  c.fillStyle = '#cfd9e6'; c.beginPath(); c.moveTo(-9, -48); c.lineTo(9, -48); c.lineTo(9, 32); c.lineTo(0, 42); c.lineTo(-9, 28); c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, -46, 4, 74); c.restore();
}
function martelo(c, x, y, brilha) { c.save(); c.translate(x, y); if (brilha) { c.fillStyle = '#ffe28a50'; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); } c.fillStyle = K; c.fillRect(-9, -128, 18, 120); arred(c, -52, -36, 104, 58, 10); c.fill(); c.fillStyle = '#a8713c'; c.fillRect(-5, -124, 10, 100); c.fillStyle = brilha ? '#e0a04c' : '#b97a40'; arred(c, -47, -31, 94, 48, 7); c.fill(); c.fillStyle = '#e8b878'; c.fillRect(-42, -27, 84, 6); c.fillStyle = '#7a4a22'; for (let i = 0; i < 6; i++) c.fillRect(-42 + i * 15, 10, 8, 6); c.restore(); }
