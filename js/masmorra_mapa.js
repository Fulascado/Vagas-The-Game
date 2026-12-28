// O sorteio do mapa de cada andar explorável. Aqui só tem forma: salas, corredores, móveis e onde cada coisa fica.
// O que acontece quando alguém mexe nas coisas está em masmorra.js. Mesma semente, mesmo mapa.
import { salaDoAndar, trancaDaSala, trancaDoBau } from './trancas.js?v=54';
import { bairro } from './ruas.js?v=54';
import { semear, sorteador } from './gerador.js?v=54';
import { medidaDe, ladrilho, luzDe, pedaco, LUGARES } from './masmorra_arte.js?v=54';

export const T = 48; // lado do ladrilho, em pixels do mundo
const CW = 15, CH = 11, COL = 4, LIN = 3, TOPO = 6, G = 24;
const TEMAS = ['biblioteca', 'biblioteca', 'horta', 'horta', 'horta', 'ciclofaixa', 'ciclofaixa', 'jardim', 'jardim', 'jardim'];
const NOMES = {
  biblioteca: ['Corredor dos Atrasados', 'Ala dos Livros Famintos', 'Seção Que Não Existe', 'Sala de Leitura em Pé', 'Arquivo do Cochilo', 'Prateleira Sem Fim'],
  horta: ['Canteiro dos Tomates Ofendidos', 'Estufa do Bafo Quente', 'Horta da Vizinha de Cima', 'Pomar que Escuta', 'Terraço da Minhoca', 'Composteira Imperial'],
  ciclofaixa: ['Ciclovia para Lugar Nenhum', 'Bicicletário dos Perdidos', 'Rotatória Eterna', 'Oficina do Pedal Frouxo', 'Faixa Exclusiva de Fantasma', 'Descida que Sobe'],
  jardim: ['Bosque do Pigarro', 'Praça da Neblina Doce', 'Jardim das Estátuas Cansadas', 'Alameda do Último Trago', 'Quintal da Lua', 'Canteiro do Rei'],
  templo: ['Nave do Grande Boldo', 'Capela do Cochilo', 'Coro dos Desafinados', 'Sacristia do Lanche', 'Corredor da Penitência Leve', 'Claustro do Silêncio Falado'],
  cemiterio: ['Quadra dos Apressados', 'Alameda do Já Vai Tarde', 'Jazigo da Soneca', 'Rua dos Vizinhos Quietos', 'Morada do Último Boleto', 'Setor dos Que Só Foram Ver']
};
// Cada subida sorteia dois lugares para os andares 3 a 5 e 6 a 7 (run.lugares). Subida começada antes da v49 não tem isso e segue com os de sempre.
const ANTIGOS = ['biblioteca', 'horta', 'ciclofaixa', 'jardim'];
export function temaDo(andar, semente, lugares = null) {
  if (!lugares) return TEMAS[andar - 1] || sorteador(semear(semente, 'tema', andar)).um(ANTIGOS);
  if (andar <= 2) return 'biblioteca'; if (andar <= 5) return lugares[0]; if (andar <= 7) return lugares[1]; if (andar <= 10) return 'jardim';
  return sorteador(semear(semente, 'temaAlto', Math.floor((andar - 11) / 2))).um(Object.keys(NOMES)); // do 11 em diante, o lugar troca de dois em dois
}
// Lugar que a turma ainda não conhece passa na frente.
export function sortearLugares(r, vistos = {}) {
  const escolhe = l => { const novos = l.filter(x => !ANTIGOS.includes(x) && !vistos[x]); return r.um(novos.length ? novos : l); }, a = escolhe(['horta', 'cemiterio', 'templo']); return [a, escolhe(['ciclofaixa', 'cemiterio', 'templo'].filter(x => x !== a))];
}

// ---- a planta: uma grade de ladrilhos. 0 = parede, 1 = chão, 2 = passagem secreta (parece parede até abrirem) ----
class Planta {
  constructor(W, H) { this.W = W; this.H = H; this.g = new Uint8Array(W * H); this.via = new Uint8Array(W * H); this.quarto = new Uint8Array(W * H); }
  // Caminho: corredor fora das salas. No refúgio, o tapete do meio.
  trilha(x, y) { const k = y * this.W + x; return this.em(x, y) === 1 && !this.quarto[k] && !!this.via[k]; }
  em(x, y) { return x < 0 || y < 0 || x >= this.W || y >= this.H ? 0 : this.g[y * this.W + x]; }
  por(x, y, v = 1) { if (x > 0 && y > 1 && x < this.W - 1 && y < this.H - 1) this.g[y * this.W + x] = v; }
  corredor(x0, y0, x1, y1) { for (let y = Math.min(y0, y1) - 1; y <= Math.max(y0, y1) + 1; y++) for (let x = Math.min(x0, x1) - 1; x <= Math.max(x0, x1) + 1; x++) { this.por(x, y); this.via[y * this.W + x] = 1; } }
  // A frente da parede tem um ladrilho e meio de altura: parede baixa demais vira chão.
  limpar() { for (let mudou = true; mudou;) { mudou = false; for (let x = 1; x < this.W - 1; x++) for (let y = 2; y < this.H - 2; y++) if (!this.em(x, y) && this.em(x, y - 1) === 1 && this.em(x, y + 1) === 1) { this.por(x, y); mudou = true; } } }
}

// ---- móveis e colisão, sem nunca fechar um caminho ----
class Montagem {
  constructor(p, r, tema) {
    this.p = p; this.r = r; this.tema = tema; const w = p.W * T, h = p.H * T, b = bairro(w, h, [], []); Object.assign(this, { m: b.m, pos: b.pos, w, h });
    this.nx = p.W * 2; this.ny = p.H * 2; this.ocup = new Uint8Array(this.nx * this.ny); this.refazerParedes(); this.luzes = [];
  }
  refazerParedes() { for (let v = 0; v < this.ny; v++) for (let u = 0; u < this.nx; u++) { const x = u * G + 12, y = v * G + 12; this.ocup[v * this.nx + u] = [[-12, -10], [12, -10], [-12, 0], [12, 0]].some(([a, b]) => this.p.em(Math.floor((x + a) / T), Math.floor((y + b) / T)) !== 1) ? 1 : 0; } }
  alcance() {
    const visto = new Uint8Array(this.ocup.length), fila = [this.inicio], q = (u, v) => { const k = v * this.nx + u; if (u >= 0 && v >= 0 && u < this.nx && v < this.ny && !visto[k] && !this.ocup[k]) { visto[k] = 1; fila.push([u, v]); } };
    let n = 0; visto[this.inicio[1] * this.nx + this.inicio[0]] = 1; while (fila.length) { const [u, v] = fila.pop(); n++; q(u + 1, v); q(u - 1, v); q(u, v + 1); q(u, v - 1); } this.visto = visto; return n;
  }
  comecarEm(x, y) { this.inicio = [Math.floor(x / G), Math.floor(y / G)]; this.livres = this.alcance(); }
  // Põe a peça. Se ela isolar qualquer pedaço do andar, tira de novo.
  // Peça larga encostada na escada some atrás do cipó.
  tapaEscada(id, x, y) { const e = this.escada; return !!e && Math.abs(x - e[0]) < medidaDe(id)[0] / 2 + 92 && Math.abs(y - e[1]) < 90; }
  peca(id, x, y, extra = {}) {
    const [l, a, cl, ca] = medidaDe(id), o = { id: `m_${id}`, pinta: id, x, y, l, a, nome: '', base: y, alpha: 1, ...extra }, novos = [];
    if (cl && !extra.semCorpo) {
      const x0 = x - cl / 2, y0 = y - ca; for (let v = 0; v < this.ny; v++) for (let u = 0; u < this.nx; u++) { const px = u * G + 12, py = v * G + 12, k = v * this.nx + u; if (!this.ocup[k] && px + 12 > x0 && px - 12 < x0 + cl && py > y0 && py - 10 < y) novos.push(k); }
      for (const k of novos) this.ocup[k] = 1; const n = this.alcance(); if (n < this.livres - novos.length - 3) { for (const k of novos) this.ocup[k] = 0; return null; } this.livres = n;
      o.corpo = { ...this.pos(x0, y0), w: cl / this.w, h: ca / this.h }; this.m.colliders.push(o.corpo);
    }
    this.m.objetos.push(o); return o;
  }
  longe(x, y, d) { return this.m.objetos.every(o => Math.hypot((o.x - x) * 0.8, o.y - y) > d) && (this.reservas || []).every(([a, b]) => Math.hypot(a - x, b - y) > d); }
  // Um ponto livre dentro da sala. `margem`: distância mínima de outra coisa.
  ponto(s, margem = 74, foraDaVia = false) {
    for (let i = 0; i < 90; i++) { const tx = this.r.entre(s.x0, s.x1), ty = this.r.entre(s.y0 + 1, s.y1), x = tx * T + 24, y = ty * T + 26, k = Math.floor(y / G) * this.nx + Math.floor(x / G); if (this.p.em(tx, ty) !== 1 || this.ocup[k] || (foraDaVia && this.p.via[ty * this.p.W + tx]) || !this.longe(x, y, Math.max(20, margem - i * 0.6))) continue; (this.reservas ||= []).push([x, y]); return [x, y]; }
    return null;
  }
  // Um trecho encostado na parede de cima da sala, com `larg` ladrilhos de largura.
  naParede(s, larg = 1, folga = 60) { const l = []; for (let x = s.x0; x + larg - 1 <= s.x1; x++) { let ok = true; for (let i = 0; i < larg && ok; i++) for (let k = 1; k <= 2; k++) if (this.p.em(x + i, s.y0 - k) || this.p.em(x + i, s.y0) !== 1) ok = false; const px = (x + larg / 2) * T; if (ok && this.longe(px, s.y0 * T + 18, folga)) l.push(px); } return l.length ? [this.r.um(l), s.y0 * T + 18] : null; }
  luz(x, y, raio, cor) { this.luzes.push([x, y, raio, cor]); }
  acender(id, x, y, desce = 0) { const l = luzDe(id); if (l && (desce === 0 || id !== 'cogumelo_azul')) this.luz(x, y + desce - l[1], l[0]); }
  // Fileira de bancos ou de lápides, só onde sobra chão.
  enfileirar(L, id, x, y) {
    for (const [dx, dy, outra = id] of L.fila?.[id] || []) { const X = x + dx, Y = y + dy, meia = medidaDe(outra)[0] / 2, chao = [[-meia, 0], [meia, 0], [-meia, -30], [meia, -30], [0, 24]].every(([a, b]) => this.p.em(Math.floor((X + a) / T), Math.floor((Y + b) / T)) === 1); if (chao && this.m.objetos.every(o => Math.abs(o.x - X) > (o.l + meia * 2) / 2 - 6 || Math.abs(o.y - Y) > 46) && this.reservas.every(([a, b]) => (a === x && b === y) || Math.hypot(a - X, b - Y) > 62)) this.peca(outra, X, Y); }
  }
  enfeitar(s, n) {
    const L = LUGARES[this.tema]; if (!L.decor.length) return;
    let lamp = 0; const postos = new Set(), cabe = (id, x) => !L.unicas || (!this.tapaEscada(id, ...x) && this.p.em(Math.floor((x[0] - medidaDe(id)[0] / 2) / T), Math.floor(x[1] / T)) === 1 && this.p.em(Math.floor((x[0] + medidaDe(id)[0] / 2) / T), Math.floor(x[1] / T)) === 1), sorteia = l => { let id = this.r.um(l); if (L.unicas) { const ja = this.unicas ||= {}; for (let i = 0; i < 6 && ((L.unicas.includes(id) && ja[id]) || (id === 'candelabro' && lamp >= 2)); i++) id = this.r.um(l); if (L.unicas.includes(id)) ja[id] = 1; if (id === 'candelabro') lamp++; if (postos.has(id) && !/candelabro|lapide|velas|banco/.test(id)) id = this.r.um(l); postos.add(id); } if (id === 'lanterna' && lamp++) id = this.r.um(l.filter(x => x !== 'lanterna')); return id; };
    for (let i = 0; i < n; i++) { const id = sorteia(L.decor), larg = Math.ceil(medidaDe(id)[0] / T), q = this.naParede(s, Math.min(3, larg), medidaDe(id)[0] * 0.62); if (q && this.peca(id, q[0], q[1] + (id === 'lanterna' ? 14 : 8)) ) this.acender(id, q[0], q[1], id === 'lanterna' ? 0 : 8); }
    for (let i = 0; i < 4; i++) { const id = sorteia(i < 2 ? L.solto : [...L.solto, ...L.decor.filter(x => !/estante|canteiro|orgao|cripta|altar/.test(x))]), q = this.ponto(s, 92, true); if (!q || !cabe(id, q)) continue; if (this.peca(id, ...q)) { this.acender(id, ...q); this.enfileirar(L, id, ...q); } }
  }
}

// A luz colorida que entra pelos vitrais do templo e deita no chão. O vitral fica nos ladrilhos ímpares da parede.
function facho(c, p, u, v) {
  if (!(u & 1)) return; const n = p.em(u, v - 1) !== 1 ? 0 : p.em(u, v - 2) !== 1 ? 1 : -1; if (n < 0) return;
  const X = u * T, Y = v * T; c.save(); c.beginPath(); c.rect(X, Y, T, T); c.clip(); ['#ff7a6a', '#ffd06a', '#7ee29a', '#6ab8ff', '#c08aff'].forEach((cor, i) => { for (let k = 0; k < 4; k++) { const y = n * T + k * 12; c.globalAlpha = 0.2 * (1 - y / 100); c.fillStyle = cor; c.fillRect(X + 8 + i * 6.4 + y * 0.06, Y + k * 12, 6.4, 12); } }); c.restore();
}
// Pinta um pedaço do chão. Quem guarda a imagem pronta é ruas.js.
function pintor(p, tema) {
  const L = LUGARES[tema], s = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, f = v - Math.floor(v); return f < 0.52 ? 0 : f < 0.9 ? 1 : f < 0.95 ? 2 : 3; };
  return (c, x, y, B) => {
    const suave = c.imageSmoothingEnabled; c.imageSmoothingEnabled = !!pedaco(tema, 'chao', 0, 0); const u0 = Math.floor(x / T), u1 = Math.floor((x + B - 1) / T), v0 = Math.floor(y / T), v1 = Math.floor((y + B - 1) / T) + 2;
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
      const X = u * T, Y = v * T; if (p.em(u, v) !== 1) { const q = pedaco(tema, 'topo', u, v); if (q) c.drawImage(...q, X, Y, T, T); c.fillStyle = L.topo; c.globalAlpha = q ? 0.62 : 1; c.fillRect(X, Y, T, T); c.globalAlpha = 1; continue; }
      const trilha = p.trilha(u, v), q = pedaco(tema, trilha ? 'caminho' : 'chao', u, v); c.drawImage(...(q || [ladrilho(tema, 'chao', tema === 'refugio' ? s(u, v) & 1 : s(u, v))]), X, Y, T, T);
      // Beirada entre o chão da sala e o caminho, para os dois não se cortarem a seco.
      if (q) { c.fillStyle = '#05081440'; if (trilha !== p.trilha(u, v - 1) && p.em(u, v - 1) === 1) c.fillRect(X, Y, T, 3); if (trilha !== p.trilha(u - 1, v) && p.em(u - 1, v) === 1) c.fillRect(X, Y, 3, T); }
    }
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
      const chao = p.em(u, v) === 1, X = u * T, Y = v * T;
      if (chao) { // sombra no pé da parede e nas laterais
        if (p.em(u, v - 1) !== 1) for (let i = 0; i < 4; i++) { c.fillStyle = '#05081430'; c.fillRect(X, Y, T, 6 + i * 6); }
        if (L.vitral) facho(c, p, u, v);
        if (p.em(u - 1, v) !== 1) { c.fillStyle = '#05081438'; c.fillRect(X, Y, 8, T); c.fillRect(X, Y, 4, T); } if (p.em(u + 1, v) !== 1) { c.fillStyle = '#05081438'; c.fillRect(X + T - 8, Y, 8, T); c.fillRect(X + T - 4, Y, 4, T); }
        continue;
      }
      c.fillStyle = L.borda; if (p.em(u, v - 1) === 1) c.fillRect(X, Y, T, 5); if (p.em(u - 1, v) === 1) c.fillRect(X, Y, 4, T); if (p.em(u + 1, v) === 1) c.fillRect(X + T - 4, Y, 4, T);
      if (p.em(u, v + 1) === 1) { { const q = pedaco(tema, 'parede', u, v); c.drawImage(...(q || [ladrilho(tema, 'parede', s(u * 3, v))]), X, Y + T - 72, T, 72); } c.fillStyle = L.borda; c.fillRect(X, Y + T - 76, T, 5); }
    }
    c.imageSmoothingEnabled = suave;
  };
}
function fechar(M, tema, inicio) {
  const { m, p, w, h } = M; m.interior = true; m.tema = tema; m.planta = p; m.luzes = M.luzes; m.piso = pintor(p, tema); m.espacoGrupo = 44; m.povo = [];
  m.solido = (u, v) => [[-12, -10], [12, -10], [-12, 0], [12, 0]].some(([a, b]) => p.em(Math.floor((u + a) / T), Math.floor((v + b) / T)) !== 1);
  m.playerStart = { x: inicio[0] / w, y: inicio[1] / h }; return m;
}

// ---- o andar ----
export function sortearMapa(semente, andar, volta, ajustes) {
  // Uma planta sem lugar para a escada é rara; quando sai, sorteia outra.
  for (let t = 0; t < 40; t++) { const r = tentar(semear(semente, 'mapa', andar, volta, t), andar, semente, ajustes); if (r) return r; }
  throw new Error(`andar ${andar} sem mapa`);
}
function tentar(chave, andar, semente, { portas, chefe, dono, noite, missao, lugares }) {
  const r = sorteador(chave), tema = temaDo(andar, semente, lugares), p = new Planta(COL * CW + 2, LIN * CH + TOPO + 2), cels = new Set(Array.from({ length: COL * LIN }, (_, i) => i));
  const vizinhos = c => [c % COL ? c - 1 : -1, c % COL < COL - 1 ? c + 1 : -1, c - COL, c + COL].filter(x => cels.has(x));
  const inteiro = () => { const v = new Set(), f = [[...cels][0]]; while (f.length) { const c = f.pop(); if (v.has(c)) continue; v.add(c); f.push(...vizinhos(c)); } return v.size === cels.size; };
  for (let tira = r.entre(2, 3), i = 0; tira && i < 20; i++) { const c = r.um([...cels]); cels.delete(c); if (inteiro()) tira--; else cels.add(c); }
  // Salas: retangulares, de canto cortado, com pilar no meio ou meio redondas.
  const salas = {}; for (const c of cels) {
    const w = r.entre(8, 12), h = r.entre(5, 8), x0 = 1 + (c % COL) * CW + r.entre(1, CW - 2 - w), y0 = TOPO + Math.floor(c / COL) * CH + r.entre(1, CH - 2 - h), forma = r.um(['reta', 'corte', 'corte', 'pilar', 'gomo']);
    salas[c] = { c, x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, cx: x0 + (w >> 1), cy: y0 + (h >> 1), forma, liga: [], papeis: [] };
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { p.quarto[y * p.W + x] = 1; const dx = Math.min(x - x0, x0 + w - 1 - x), dy = Math.min(y - y0, y0 + h - 1 - y); if ((forma === 'corte' && dx < 2 && dy < 2) || (forma === 'gomo' && dx + dy < 2)) continue; p.por(x, y); }
  }
  // Caminhos: uma árvore que alcança todas as salas e umas voltas a mais, para não ter só um jeito de ir.
  const ligar = (a, b) => { const A = salas[a], B = salas[b]; A.liga.push(b); B.liga.push(a); if (Math.abs(a - b) === 1) { const x = (Math.max(a, b) % COL) * CW; p.corredor(A.cx, A.cy, x, A.cy); p.corredor(x, A.cy, x, B.cy); p.corredor(x, B.cy, B.cx, B.cy); } else { const y = TOPO + Math.floor(Math.max(a, b) / COL) * CH - 1; p.corredor(A.cx, A.cy, A.cx, y); p.corredor(A.cx, y, B.cx, y); p.corredor(B.cx, y, B.cx, B.cy); } };
  const dentro = new Set([r.um([...cels])]); while (dentro.size < cels.size) { const [a, b] = r.um([...dentro].flatMap(a => vizinhos(a).filter(b => !dentro.has(b)).map(b => [a, b]))); ligar(a, b); dentro.add(b); }
  for (let i = 0, n = 0; i < 24 && n < 2; i++) { const a = r.um([...cels]), b = r.um(vizinhos(a)); if (!salas[a].liga.includes(b)) { ligar(a, b); n++; } }
  for (const s of Object.values(salas)) if (s.forma === 'pilar' && s.y1 - s.y0 >= 6) for (const [x, y] of [[s.x0 + 2, s.y0 + 2], [s.x1 - 3, s.y0 + 2]]) if ([0, 1].every(i => [0, 1].every(k => !p.via[(y + k) * p.W + x + i]))) for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) p.por(x + i, y + k, 0);
  p.limpar();
  // Cantinho secreto: acima de uma sala, atrás de uma parede.
  let segredo = null; for (const s of r.varios(Object.values(salas), cels.size)) { for (let x = s.x0 + 1; x < s.x1 && !segredo; x++) { let ok = p.em(x, s.y0) === 1; for (let u = x - 2; u <= x + 2 && ok; u++) for (let y = s.y0 - 6; y < s.y0 && ok; y++) if (y < 1 || p.em(u, y)) ok = false; if (ok) segredo = { x, y: s.y0, sala: s.c }; } if (segredo) break; }
  // Quem é quem: a entrada, a escada no lugar mais longe e o resto por sorteio.
  const dist = de => { const d = { [de]: 0 }, f = [de]; while (f.length) { const c = f.shift(); for (const v of salas[c].liga) if (!(v in d)) { d[v] = d[c] + 1; f.push(v); } } return d; };
  const ini = r.um([...cels].sort((a, b) => b - a).slice(0, 3)), D = dist(ini), M = new Montagem(p, r, tema), S0 = salas[ini];
  M.comecarEm(S0.cx * T + 24, S0.cy * T + 24); (M.reservas ||= []).push([S0.cx * T + 24, S0.cy * T + 24]);
  let fim = null, lugarEscada = null; for (const c of [...cels].filter(c => c !== ini).sort((a, b) => D[b] - D[a])) { const q = M.naParede(salas[c], 3); if (q) { fim = c; lugarEscada = q; break; } }
  if (fim === null || D[fim] < 3 || D[fim] < Math.max(...Object.values(D)) - 1) return null;
  const { m } = M, prop = (id, tipo, label, x, y, extra = {}) => { const o = { id, tipo, label, ...M.pos(x, y + (extra.dy || 0)), interactable: true, alcance: 74, altura: 64, ...extra }; m.props.push(o); return o; };
  const gente = (id, x, y, extra = {}) => m.npcs.push({ id, ...M.pos(x, y), interactable: true, label: 'Falar', ...extra });
  M.escada = lugarEscada; M.peca('portao', lugarEscada[0], lugarEscada[1] - 6, { id: 'escada', semCorpo: true }); prop('escada', 'escada', 'Subir', lugarEscada[0], lugarEscada[1], { guia: 'lugar', sobre: '🪜 Próximo andar', dy: 24, alcance: 84, altura: 120 }); M.luz(lugarEscada[0], lugarEscada[1] - 30, 190, '#9dffb0'); M.reservas.push([lugarEscada[0], lugarEscada[1] + 40]);
  const semSaida = [...cels].filter(c => c !== ini && c !== fim).sort((a, b) => salas[a].liga.length - salas[b].liga.length || D[b] - D[a]), tesouro = semSaida[0], resto = r.varios(semSaida.slice(1), 12), prox = () => { const c = resto.shift(); resto.push(c); return salas[c]; };
  const mobs = [], mob = (s, x, y, tipo, porta, extra = {}) => mobs.push({ id: `mob_${mobs.length}`, x, y, sala: s.c, tipo, porta: { ...porta, tipo }, ...extra });
  mob(salas[fim], lugarEscada[0], lugarEscada[1] + 92, chefe ? 'chefe' : 'guardiao', portas[2][0], { parado: true }); M.reservas.push([lugarEscada[0], lugarEscada[1] + 92]);
  // Tesouro no beco, com alguém tomando conta.
  { const s = salas[tesouro], q = M.naParede(s, 2) || M.ponto(s, 80, true) || [s.cx * T, s.cy * T]; M.peca('bau', q[0], q[1] + 12, { id: 'bau' }); prop('bau', 'porta', 'Abrir o baú', q[0], q[1] + 12, { sobre: '🎁 Alguns baús mordem', dy: 6, porta: { tipo: 'tesouro', semente: semear(chave, 'bau') } }); M.luz(q[0], q[1], 120); const g = M.ponto(s, 60); if (g) mob(s, ...g, 'forte', { semente: semear(chave, 'forte') }, { ronda: 60 }); }
  // Missão do andar.
  if (missao) {
    const s = prox(), q = M.ponto(s, 86, true) || M.ponto(s, 50); if (q) gente(missao.quem, ...q, { tipo: 'missao', guia: 'missao', missao: true });
    if (missao.tipo === 'achar') { for (let i = 0; i < missao.n; i++) { const o = prox(), z = M.ponto(o, 70, true) || M.ponto(o, 40); if (!z) return null; M.peca('item', z[0], z[1], { id: `achar_${i}`, icone: missao.icone }); prop(`achar_${i}`, 'achar', `Pegar: ${missao.coisa}`, ...z, { altura: 40, alcance: 58 }); } }
    else { const o = prox(); for (let i = 0; i < missao.coisas.length; i++) { const z = M.ponto(o, 100, true) || M.ponto(o, 66); if (!z) return null; if (!M.peca('pedestal', ...z, { id: `ordem_${i}`, icone: missao.coisas[i][1] })) return null; prop(`ordem_${i}`, 'ordem', missao.coisas[i][0], ...z, { dy: 4, altura: 84, n: i }); } }
  }
  // Uma coisa boa por sala, no máximo.
  const boas = [['cozinha', 'panela', 'Olhar a panela'], ['livro', 'pedestal', 'Ler a página solta'], ['npc', null, 'Falar'], ...(noite || r.chance(0.3) ? [['altar', 'cama', 'Olhar a cama']] : []), ...(noite || r.chance(0.25) ? [['sonho', 'cama', 'Deitar um pouco']] : [])];
  for (const [tipo, peca, label] of boas) { const s = prox(), q = (peca === 'cama' && M.naParede(s, 2)) || M.ponto(s, 88, true); if (!q) continue; const porta = { tipo, semente: semear(chave, tipo) }; if (!peca) { gente('morador', ...q, { tipo: 'porta', porta }); continue; } const y = q[1] + (peca === 'cama' ? 70 : 0); if (!M.peca(peca, q[0], y, { id: tipo, ...(tipo === 'livro' ? { icone: '📖' } : {}) })) continue; prop(tipo, 'porta', label, q[0], y, { dy: 6, porta, altura: 78 }); M.luz(q[0], y - 30, 130); }
  { const s = prox(), q = M.ponto(s, 88, true) || M.ponto(s, 50); if (q) m.evento = { x: q[0], y: q[1] }; }
  // Bichos soltos. Dá para desviar de quase todos.
  const nMobs = Math.min(6, 3 + Math.ceil(andar / 4) + (noite ? 1 : 0)), fila = r.varios([...cels].filter(c => c !== ini && c !== fim && c !== tesouro), 12); for (let i = 0; i < nMobs; i++) { const s = salas[fila[i % fila.length]], q = M.ponto(s, 60); if (q) mob(s, ...q, 'luta', { semente: semear(chave, 'bicho', i) }, { dono: dono && i === 1 }); }
  // Montinhos de folha e luzinhas no chão.
  m.folhas = []; for (let i = 0; i < 9; i++) { const s = salas[r.um([...cels])], q = M.ponto(s, 44); if (q) m.folhas.push({ id: `f${i}`, x: q[0], y: q[1], v: r.entre(1, 3) }); }
  if (segredo) {
    const { x, y } = segredo; for (let u = x - 1; u <= x + 1; u++) for (const v of [y - 4, y - 3]) p.por(u, v, 2); p.por(x, y - 2, 2); p.por(x, y - 1, 2);
    m.segredo = { x: x * T + 24, y: y * T + 12, fundo: [x * T + 24, (y - 4) * T + 40] }; M.reservas.push([m.segredo.x, m.segredo.y + 14]);
    prop('segredo', 'segredo', 'Tem um vento aqui', m.segredo.x, m.segredo.y, { sobre: '❔ A parede está meio torta', dy: 18, escondido: true, alcance: 46, altura: 70 });
  }
  // Peça grande, uma por andar: entra antes, senão não sobra parede.
  for (const id of LUGARES[tema].unicas || []) for (const s of r.varios(Object.values(salas), 12)) { const [l, , , ca] = medidaDe(id), solta = LUGARES[tema].solto.includes(id), q = solta ? M.ponto(s, 96, true) : M.naParede(s, Math.min(3, Math.ceil(l / T)), l * 0.6); if (q && !M.tapaEscada(id, ...q) && M.peca(id, q[0], q[1] + (solta ? 0 : ca - 14))) { (M.unicas ||= {})[id] = 1; M.acender(id, ...q); break; } }
  for (const s of Object.values(salas)) M.enfeitar(s, r.entre(3, 5));
  // Última conferência: dá para chegar em tudo e nenhum bicho nasceu dentro da parede. Senão, sorteia outra planta.
  M.alcance(); const chega = (x, y, d) => { for (let v = 0; v < M.ny; v++) for (let u = 0; u < M.nx; u++) if (M.visto[v * M.nx + u] && Math.hypot(u * G + 12 - x, v * G - 2 - y) < d) return true; return false; };
  if ([...m.props, ...m.npcs].some(o => o.id !== 'segredo' && !chega(o.x * M.w, o.y * M.h, (o.alcance || 78) - 14)) || (m.evento && !chega(m.evento.x, m.evento.y, 60)) || mobs.some(b => !chega(b.x, b.y, 26))) return null;
  trancar(M, r => chega(...r, 62), salas, chave, andar);
  // Uma pessoa que só está ali passando. Entra por último: não mexe na planta.
  { const rv = sorteador(semear(chave, 'visita')), quem = { templo: ['camomilo'], cemiterio: ['perpetua'] }[tema] || ['orc_croche', 'cogumelinho', 'robo_marmita', 'bruxa']; if (['templo', 'cemiterio'].includes(tema) || rv.chance(0.6)) for (const s of rv.varios(Object.values(salas).filter(s => s.c !== fim), 6)) { const q = M.ponto(s, 80, true); if (q && chega(...q, 60) && mobs.every(b => Math.hypot(b.x - q[0], b.y - q[1]) > 110)) { gente(rv.um(quem), ...q, { tipo: 'prosa' }); break; } } }
  const rr = sorteador(semear(chave, 'nome')); fechar(M, tema, [S0.cx * T + 24, S0.cy * T + 24]); Object.assign(m, { salas: Object.values(salas), mobs, nomeDoAndar: rr.um(NOMES[tema]), inicioSala: ini }); return m;
}

// Trancas: um cadeado no baú e uma sala atrás de uma porta, onde couber. Sorteio à parte e por último: a planta de um andar já começado continua a mesma.
function trancar(M, chega, salas, chave, andar) {
  const { m, p } = M, r = sorteador(semear(chave, 'trancas')), bau = m.props.find(o => o.id === 'bau'), tipo = trancaDoBau(chave, andar); if (bau && tipo) Object.assign(bau, { tranca: tipo, sobre: '🔒 Tem cadeado. Alguns baús mordem' });
  const cheio = (x0, x1, y0, y1) => { if (y0 < 1 || x0 < 1 || x1 >= p.W - 1) return false; for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) if (p.em(u, v)) return false; return true; };
  for (const [meia, fundo] of [[2, 3], [1, 2]]) for (const s of r.varios(Object.values(salas), 12)) for (const x of r.varios(Array.from({ length: Math.max(0, s.x1 - s.x0 - 1) }, (_, i) => s.x0 + 1 + i), 12)) {
    const X = x * T + 24, Y = s.y0 * T, alto = s.y0 - 2 - fundo; if (p.em(x, s.y0) !== 1 || !cheio(x - meia - 1, x + meia + 1, alto - 2, s.y0 - 1)) continue;
    if (m.objetos.some(o => o.y > Y - 60 && o.y - o.a < Y + 20 && Math.abs(o.x - X) < o.l / 2 + 36) || !chega([X, Y + 16])) continue;
    for (let u = x - meia; u <= x + meia; u++) for (let v = alto; v < alto + fundo; v++) p.por(u, v, 3); p.por(x, s.y0 - 2, 3); p.por(x, s.y0 - 1, 3);
    m.sala = { x: X, y: Y, meia, fundo: [X, alto * T + 18], qual: salaDoAndar(chave) }; m.objetos.push({ id: 'sala', pinta: 'porta_sala', x: X, y: Y + 1, l: 62, a: 88, nome: '', base: Y + 1, alpha: 1 }); M.luz(X, Y - 30, 110);
    m.props.push({ id: 'sala', tipo: 'trancada', label: 'Mexer na fechadura', ...M.pos(X, Y + 18), interactable: true, alcance: 66, altura: 92, guia: 'lugar', sobre: '🔒 Trancada', tranca: trancaDaSala(chave, andar) }); return;
  }
}

// ---- refúgio: um salão só, feito à mão ----
export function mapaRefugio(qual, amigos) {
  const tema = { boteco: 'refugio', feira: 'ciclofaixa', acampamento: 'jardim' }[qual], p = new Planta(28, 21), r = sorteador(semear('refugio', qual));
  for (let y = 7; y <= 15; y++) for (let x = 4; x <= 23; x++) if (!(Math.min(x - 4, 23 - x) + Math.min(y - 7, 15 - y) < 3)) p.por(x, y); for (let y = 15; y <= 17; y++) for (let x = 12; x <= 15; x++) p.por(x, y);
  for (let y = 10; y <= 13; y++) for (let x = 10; x <= 17; x++) if (Math.min(x - 10, 17 - x) + Math.min(y - 10, 13 - y) > 0) p.via[y * p.W + x] = 1;
  const M = new Montagem(p, r, tema), { m } = M, ini = [14 * T, 15.6 * T]; M.comecarEm(...ini);
  const prop = (id, tipo, label, x, y, extra = {}) => m.props.push({ id, tipo, label, ...M.pos(x, y + (extra.dy || 0)), interactable: true, alcance: 78, altura: 64, ...extra }), gente = (id, x, y, tipo, extra = {}) => m.npcs.push({ id, ...M.pos(x, y), interactable: true, label: 'Falar', tipo, ...extra });
  const quem = { boteco: ['tia_raiz', ['freguesa', 'fregues_a', 'fregues_b']], feira: ['seu_rolo', ['banca_a', 'banca_b', 'banca_c']], acampamento: ['brisa', ['mato', 'neblina', 'tomada']] }[qual];
  M.peca('escada', 20 * T, 7 * T + 12, { id: 'escada', semCorpo: true }); prop('escada', 'subirDoRefugio', 'Subir', 20 * T, 7 * T + 12, { guia: 'lugar', sobre: '🪜 Próximo andar', dy: 26, alcance: 82, altura: 120 }); M.luz(20 * T, 7 * T - 20, 190, '#9dffb0');
  M.peca('elevador', 7.5 * T, 7 * T + 12, { id: 'elevador', semCorpo: true }); prop('elevador', 'elevador', 'Elevador da biblioteca', 7.5 * T, 7 * T + 12, { guia: 'lugar', sobre: '🧰 Baú, pacotes e trocar o grupo', dy: 26, alcance: 78, altura: 120 }); M.luz(7.5 * T, 7 * T - 10, 150);
  M.peca('fogueira_apagada', 14 * T, 12.2 * T, { id: 'fogueira' }); prop('fogueira', 'fogueira', 'Fogueira', 14 * T, 12.2 * T, { dy: 8, alcance: 92, altura: 76, guia: 'descanso' });
  if (qual === 'boteco') { M.peca('balcao', 13.5 * T, 8.6 * T); gente(quem[0], 13.5 * T, 9.15 * T, 'vendedor', { guia: 'loja' }); for (const [x, y] of [[6.6, 11], [21, 11.2], [8.2, 14.4]]) { M.peca('mesinha', x * T, y * T); M.luz(x * T, y * T - 20, 110); } M.peca('barril', 17 * T, 7.7 * T); M.peca('barril', 10 * T, 7.7 * T); for (const [id, x, y] of [['mesinha', 19.6, 14.4], ['barril', 5.7, 9.6], ['barril', 22.1, 9.6], ['placa', 16.6, 8.7], ['sofa', 11, 14.9], ['cogumelo', 16.9, 14.9]]) M.peca(id, x * T, y * T); m.lugares = [[6.6, 11.8], [21, 12], [8.2, 15.1]]; }
  if (qual === 'feira') { M.peca('tenda', 13.5 * T, 8.8 * T); gente(quem[0], 13.5 * T, 9.35 * T, 'vendedor', { guia: 'loja' }); for (const [x, y] of [[6.6, 11.2], [21.1, 11.4], [8.6, 14.2]]) { M.peca('mala', x * T, y * T); M.luz(x * T, y * T - 20, 110); } M.peca('barril', 17 * T, 7.8 * T); M.peca('mala', 10.3 * T, 8 * T); for (const [id, x, y] of [['tenda', 19.2, 14.6], ['gaiola', 5.8, 9.6], ['mimico', 22, 9.6], ['tapete', 16.6, 8.9], ['cavalete', 11.4, 15], ['bicicleta2', 16.6, 15.1], ['lanterna', 11, 11.4], ['lanterna', 17.4, 11.4]]) { M.peca(id, x * T, y * T); if (id === 'lanterna') M.luz(x * T, y * T - 40, 170); } m.lugares = [[6.6, 12], [21.1, 12.2], [8.6, 14.9]]; }
  if (qual === 'acampamento') { M.peca('barraca', 12.4 * T, 8.8 * T); M.peca('barraca', 6.3 * T, 11.6 * T); M.peca('barraca', 21.7 * T, 11.6 * T); M.peca('tambor', 18.2 * T, 14.6 * T); M.luz(18.2 * T, 14.2 * T, 190); M.peca('sofa', 9.4 * T, 14.8 * T); for (const [id, x, y] of [['bicicleta', 20.6, 14.4], ['bicicleta2', 6.8, 14], ['cogumelo_azul', 11.2, 11], ['cogumelo_azul', 17.3, 11.2], ['mesinha', 16, 15.2], ['varal', 16.6, 8.9]]) { M.peca(id, x * T, y * T); if (id === 'cogumelo_azul') M.luz(x * T, y * T - 40, 150); } gente(quem[0], 15.4 * T, 9.2 * T, 'vendedor', { guia: 'loja' }); m.lugares = [[8.6, 12.2], [19.4, 12.4], [11.6, 14.9]]; }
  { const [id, x, y] = { boteco: ['alho', 11.6, 9.9], feira: ['tampinha', 18.6, 10.4], acampamento: ['cuica', 17, 13.5] }[qual]; gente(id, x * T, y * T, 'prosa'); }
  quem[1].forEach((id, i) => gente(id, m.lugares[i][0] * T, m.lugares[i][1] * T, 'pista'));
  // Quem vocês ajudaram lá embaixo aparece para tomar alguma coisa.
  amigos.slice(0, 3).forEach((id, i) => gente(id, [18.2, 10.2, 15.6][i] * T, [10, 10.2, 13.8][i] * T, 'prosa'));
  for (const x of [9.4, 17.9]) { M.peca('lanterna', x * T, 7.6 * T); M.luz(x * T, 7 * T, 170); } M.luz(13.5 * T, 8 * T, 170);
  return fechar(M, tema, ini);
}
