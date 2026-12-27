// Arte da masmorra. Os desenhos definitivos ficam em assets/masmorra: `objetos.webp` (uma prancha com todos) e um quadro de chão e parede por lugar.
// As peças pintadas em pixels daqui aparecem enquanto as imagens não chegam.
import { VERSAO } from './imagens.js?v=49';
// Tudo é feito em meia resolução e ampliado sem suavizar, para combinar com os bonecos.
const K = '#101722', cache = {}, azar = n => { const v = Math.sin(n * 78.233 + 3.7) * 43758.5453; return v - Math.floor(v); };
const novo = (w, h) => { const a = document.createElement('canvas'); a.width = w; a.height = h; return a; };
// Caneta: r = retângulo, b = bolota (elipse em degraus), l = linha grossa.
function caneta(c) {
  const r = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  return { c, r, b(x, y, rx, ry, cor) { for (let v = -ry; v < ry; v++) { const m = Math.round(rx * Math.sqrt(1 - ((v + 0.5) / ry) ** 2)); r(x - m, y + v, m * 2, 1, cor); } }, l(x0, y0, x1, y1, g, cor) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - g / 2, y0 + (y1 - y0) * i / n - g / 2, g, g, cor); } };
}
// Contorno escuro automático em volta do que foi pintado.
function contorno(a) {
  const c = a.getContext('2d'), { width: w, height: h } = a, d = c.getImageData(0, 0, w, h), o = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) o[i] = d.data[i * 4 + 3] > 40 ? 1 : 0;
  c.fillStyle = K; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!o[y * w + x] && ((x && o[y * w + x - 1]) || (x < w - 1 && o[y * w + x + 1]) || (y && o[y * w - w + x]) || (y < h - 1 && o[y * w + w + x]))) c.fillRect(x, y, 1, 1);
  return a;
}
const LOMBO = ['#b4483e', '#3f6fae', '#d9a441', '#4d8f5b', '#7b52a8', '#c9764a', '#e0d3b0', '#2f8f98'];
function lombos(q, x, y, w, h, s) { let u = x; for (let i = 0; u < x + w - 1; i++) { const l = 2 + Math.floor(azar(s + i) * 3), a = h - Math.floor(azar(s + i * 3) * 4), cor = LOMBO[Math.floor(azar(s + i * 7) * 8)]; if (azar(s + i * 5) > 0.1) { q.r(u, y + h - a, Math.min(l, x + w - u), a, cor); q.r(u, y + h - a + 2, Math.min(l, x + w - u), 1, '#ffffff55'); } u += l + (azar(s + i) > 0.85 ? 2 : 0); } }
const lingua = (q, x, y, l, a, torto, cor) => { for (let v = 0; v < a; v++) { const k = v / a, m = l * Math.sin(Math.min(1, (1 - k) * 1.55) * Math.PI / 2) * (1 - k * 0.15) * (k > 0.9 ? 0.8 : 1) * Math.pow(1 - k, 0.55); q.r(x - m + Math.sin(k * 3) * torto * k, y - v, Math.max(1, m * 2), 1, cor); } };
const chama = (q, x, y, k = 1) => { const b = y + 8 * k; lingua(q, x - 4 * k, b, 4 * k, 13 * k, -3 * k, '#e2562a'); lingua(q, x + 4 * k, b, 4 * k, 15 * k, 3 * k, '#e2562a'); lingua(q, x, b, 7 * k, 20 * k, 2 * k, '#e2562a'); lingua(q, x, b, 5 * k, 14 * k, -2 * k, '#ffa53a'); lingua(q, x + 0.5, b, 3 * k, 8 * k, 1, '#ffe89a'); };
const chapeu = (q, x, y, rx, ry, a, b, p) => { for (let v = 0; v < ry; v++) { const m = Math.round(rx * Math.sqrt(1 - ((ry - v - 0.5) / ry) ** 2)); q.r(x - m, y + v, m * 2, 1, v < ry * 0.35 ? b : a); } q.r(x - rx, y + ry, rx * 2, 3, a); q.r(x - rx + 2, y + ry + 3, rx * 2 - 4, 2, '#e8d9bd'); for (const [u, v, t] of [[-0.5, 0.55, 3], [0.1, 0.3, 4], [0.6, 0.65, 3], [-0.1, 0.85, 2]]) q.b(x + u * rx, y + v * ry, t, t * 0.8, p); };
const bici = (q, x, y, cor) => { for (const u of [0, 26]) { q.b(x + u, y, 8, 8, '#2a3040'); q.b(x + u, y, 6, 6, '#8b95a8'); q.b(x + u, y, 4, 4, '#39435a'); q.r(x + u - 1, y - 7, 1, 14, '#c8d0dc'); q.r(x + u - 7, y - 1, 14, 1, '#c8d0dc'); } q.l(x, y, x + 9, y - 13, 2, cor); q.l(x + 9, y - 13, x + 22, y - 13, 2, cor); q.l(x + 9, y - 13, x + 13, y, 2, cor); q.l(x + 13, y, x + 22, y - 13, 2, cor); q.l(x + 26, y, x + 21, y - 18, 2, cor); q.r(x + 5, y - 16, 8, 3, '#2a2f3d'); q.r(x + 18, y - 20, 9, 2, '#2a2f3d'); };
const folhas = (q, x, y, rx, ry, a, b, n = 9) => { q.b(x, y, rx, ry, a); for (let i = 0; i < n; i++) q.b(x + (azar(i) - 0.5) * rx * 1.5, y + (azar(i + 9) - 0.6) * ry * 1.3, rx * 0.3, ry * 0.26, i % 3 ? b : a); };

// [largura, altura, colisão l, colisão a, desenho(caneta, w, h)]. Medidas já em pixels do mundo; o desenho usa a metade.
const PECAS = {
  estante: [96, 116, 90, 26, (q, w, h) => { q.r(1, 1, w - 2, h - 2, '#6b4528'); q.r(1, 1, w - 2, 3, '#8c5f38'); for (let i = 0; i < 3; i++) { q.r(4, 7 + i * 17, w - 8, 14, '#2c1b12'); lombos(q, 5, 8 + i * 17, w - 10, 13, i * 40 + 5); q.r(3, 21 + i * 17, w - 6, 2, '#a06f42'); } q.b(w - 7, 5, 6, 4, '#4d8f3f'); q.l(w - 5, 6, w - 7, 26, 2, '#3c7434'); q.b(w - 9, 20, 3, 2, '#5fae4c'); }],
  estante2: [96, 116, 90, 26, (q, w, h) => { q.r(1, 1, w - 2, h - 2, '#5c3a22'); q.r(1, 1, w - 2, 3, '#7d5231'); for (let i = 0; i < 3; i++) { q.r(4, 7 + i * 17, w - 8, 14, '#2c1b12'); lombos(q, 5, 8 + i * 17, i === 1 ? w * 0.4 : w - 10, 13, i * 71 + 90); q.r(3, 21 + i * 17, w - 6, 2, '#94643a'); } q.b(w - 14, 33, 5, 4, '#e8dcc0'); q.r(w - 16, 32, 1, 2, K); q.r(w - 13, 32, 1, 2, K); }],
  pilha: [50, 66, 40, 18, (q, w, h) => { for (let i = 0; i < 7; i++) { const l = 15 + Math.floor(azar(i + 3) * 6), x = (w - l) / 2 + Math.floor((azar(i) - 0.5) * 5); q.r(x, h - 5 - i * 4, l, 4, LOMBO[i % 8]); q.r(x + l - 3, h - 4 - i * 4, 3, 2, '#f0e6cf'); } }],
  pedestal: [62, 78, 40, 20, (q, w, h) => { q.r(9, 20, w - 18, h - 25, '#6d7488'); q.r(9, 20, 4, h - 25, '#8a92a6'); q.r(5, h - 6, w - 10, 5, '#59607a'); q.r(6, 16, w - 12, 5, '#8a92a6'); q.r(3, 8, 12, 9, '#f4ecd4'); q.r(16, 8, 12, 9, '#fffaf0'); q.r(15, 7, 1, 10, '#b8a888'); for (let i = 0; i < 3; i++) { q.r(5, 10 + i * 2, 8, 1, '#a99c80'); q.r(18, 10 + i * 2, 8, 1, '#a99c80'); } }],
  mesa: [98, 70, 86, 28, (q, w, h) => { q.r(6, 14, 4, h - 16, '#5c3a22'); q.r(w - 10, 14, 4, h - 16, '#5c3a22'); q.r(2, 11, w - 4, 6, '#9a6a3e'); q.r(2, 11, w - 4, 2, '#bb8650'); q.r(10, 7, 10, 4, '#3f6fae'); q.r(11, 4, 9, 3, '#b4483e'); q.r(34, 5, 3, 6, '#f4ecd4'); q.b(35.5, 3, 2, 3, '#ffc84a'); }],
  cogumelo: [92, 100, 34, 18, (q, w, h) => { q.r(w / 2 - 6, 22, 12, h - 24, '#efe3c8'); q.r(w / 2 - 6, 22, 3, h - 24, '#fff7e4'); q.r(w / 2 + 3, 24, 3, h - 26, '#cdbd9b'); q.r(w / 2 - 4, 34, 2, 3, K); q.r(w / 2 + 2, 34, 2, 3, K); chapeu(q, w / 2, 3, 21, 17, '#c23a34', '#e25a4a', '#fff2dc'); }],
  cogumelo_azul: [70, 78, 26, 14, (q, w, h) => { q.r(w / 2 - 4, 16, 8, h - 18, '#d5e6f0'); q.r(w / 2 - 4, 16, 2, h - 18, '#ffffff'); chapeu(q, w / 2, 3, 15, 12, '#2f8fc4', '#5cc8ee', '#d8fbff'); }],
  tomateiro: [72, 100, 34, 16, (q, w, h) => { q.l(w / 2, 6, w / 2, h - 3, 2, '#8a6236'); folhas(q, w / 2, 20, 14, 15, '#3c7434', '#5fae4c'); for (const [x, y] of [[8, 14], [22, 10], [26, 26], [12, 30]]) { q.b(x, y, 5, 5, '#d8402f'); q.b(x - 1, y - 2, 2, 1, '#ff8a6a'); q.r(x - 3, y - 1, 2, 1, K); q.r(x + 1, y - 1, 2, 1, K); } }],
  canteiro: [104, 56, 96, 26, (q, w, h) => { q.r(1, 13, w - 2, h - 15, '#7a5230'); q.r(1, 13, w - 2, 2, '#a06f42'); q.r(3, 11, w - 6, 5, '#3d2818'); for (let i = 0; i < 6; i++) { folhas(q, 7 + i * 7.5, 8, 4, 5, i % 2 ? '#4d8f3f' : '#3c7434', '#7cc95e', 3); } }],
  poco: [88, 96, 70, 30, (q, w, h) => { q.b(w / 2, h - 13, 18, 11, '#5d6981'); q.r(4, h - 23, 36, 10, '#6c778f'); q.b(w / 2, h - 23, 18, 6, '#8b96ac'); q.b(w / 2, h - 23, 14, 4, '#141c30'); q.r(6, 8, 3, 20, '#7a5230'); q.r(w - 9, 8, 3, 20, '#7a5230'); q.r(2, 4, w - 4, 6, '#a4542e'); q.r(2, 4, w - 4, 2, '#c9764a'); q.l(w / 2, 10, w / 2, 20, 1, '#d8c49a'); q.r(w / 2 - 3, 18, 6, 5, '#94643a'); }],
  regador: [92, 74, 70, 20, (q, w, h) => { q.r(10, 12, 22, h - 15, '#3a8f86'); q.r(10, 12, 5, h - 15, '#5fc0b4'); q.r(8, h - 5, 26, 3, '#2b6d66'); q.l(32, 24, 43, 10, 3, '#3a8f86'); q.r(39, 6, 6, 5, '#5fc0b4'); q.l(12, 11, 20, 4, 2, '#2b6d66'); q.l(20, 4, 30, 11, 2, '#2b6d66'); }],
  bicicleta: [88, 58, 74, 16, (q) => bici(q, 9, 19, '#c23a34')],
  bicicleta2: [88, 58, 74, 16, (q) => bici(q, 9, 19, '#4d8f3f')],
  rodas: [66, 62, 54, 20, (q, w, h) => { for (const [x, y] of [[11, 22], [22, 22], [16, 11]]) { q.b(x, y, 8, 8, '#232938'); q.b(x, y, 6, 6, '#7a8499'); q.b(x, y, 4, 4, '#2f3850'); q.r(x - 5, y, 10, 1, '#b9c2d0'); q.r(x, y - 5, 1, 10, '#b9c2d0'); } }],
  cavalete: [74, 60, 60, 16, (q, w, h) => { for (const x of [5, w - 8]) q.r(x, 10, 3, h - 12, '#5d6981'); for (const y of [10, 18]) { q.r(2, y, w - 4, 6, '#f0f0f0'); for (let i = 0; i < 4; i++) q.r(3 + i * 9, y, 5, 6, '#e2562a'); } q.b(w / 2, 5, 4, 4, '#ffb52e'); q.b(w / 2 - 1, 4, 1, 1, '#fff2c0'); }],
  cone: [34, 44, 24, 12, (q, w, h) => { for (let i = 0; i < 14; i++) q.r(w / 2 - 1 - i * 0.4, 3 + i, 2 + i * 0.8, 1, i > 4 && i < 9 ? '#fff' : '#e2562a'); q.r(2, h - 5, w - 4, 3, '#b8431f'); }],
  coluna: [58, 104, 44, 22, (q, w, h) => { q.r(4, h - 8, w - 8, 7, '#6c778f'); q.r(7, 8, w - 14, h - 16, '#7f8aa0'); q.r(7, 8, 3, h - 16, '#a2adc2'); q.r(w - 11, 10, 3, h - 18, '#5d6981'); q.r(5, 6, 6, 4, '#7f8aa0'); q.r(14, 3, 5, 6, '#7f8aa0'); q.b(8, 26, 5, 3, '#3c7434'); q.b(18, 36, 4, 3, '#5fae4c'); q.r(13, 18, 1, 7, '#4b566d'); }],
  arbusto: [82, 62, 60, 18, (q, w, h) => { folhas(q, w / 2, 17, 18, 13, '#2c6b4c', '#4aa06d', 12); for (let i = 0; i < 5; i++) q.b(8 + azar(i) * 26, 8 + azar(i + 4) * 14, 1.6, 1.6, '#b8f7ff'); }],
  estatua: [64, 112, 46, 22, (q, w, h) => { q.r(4, h - 10, w - 8, 9, '#5d6981'); q.r(4, h - 10, w - 8, 2, '#8b96ac'); q.r(11, 22, 11, 24, '#8b96ac'); q.r(8, 22, 4, 15, '#7f8aa0'); q.r(21, 12, 4, 14, '#7f8aa0'); q.b(16, 14, 6, 7, '#a2adc2'); q.r(12, 13, 3, 2, K); q.r(17, 13, 3, 2, K); q.r(12, 4, 9, 4, '#4d8f3f'); q.b(24, 10, 3, 3, '#5fae4c'); q.r(14, 18, 4, 1, K); }],
  lanterna: [34, 74, 14, 10, (q, w, h) => { q.r(w / 2 - 1, 16, 2, h - 20, '#39435a'); q.r(w / 2 - 4, h - 5, 8, 4, '#4b566d'); q.r(w / 2 - 5, 5, 10, 12, '#39435a'); q.r(w / 2 - 3, 7, 6, 8, '#ffd76a'); q.r(w / 2 - 1, 8, 2, 6, '#fff6cf'); q.r(w / 2 - 3, 2, 6, 3, '#4b566d'); }],
  lanterna_apagada: [34, 74, 14, 10, (q, w, h) => { q.r(w / 2 - 1, 16, 2, h - 20, '#39435a'); q.r(w / 2 - 4, h - 5, 8, 4, '#4b566d'); q.r(w / 2 - 5, 5, 10, 12, '#39435a'); q.r(w / 2 - 3, 7, 6, 8, '#1f2738'); q.r(w / 2 - 3, 2, 6, 3, '#4b566d'); }],
  fogueira: [84, 74, 56, 20, (q, w, h) => { q.b(w / 2, h - 8, 19, 6, '#4b566d'); q.b(w / 2, h - 9, 15, 4, '#241a18'); q.l(12, h - 7, 30, h - 13, 4, '#7a5230'); q.l(30, h - 7, 12, h - 13, 4, '#94643a'); chama(q, w / 2, 17, 1.2); }],
  fogueira_apagada: [84, 74, 56, 20, (q, w, h) => { q.b(w / 2, h - 8, 19, 6, '#4b566d'); q.b(w / 2, h - 9, 15, 4, '#241a18'); q.l(12, h - 7, 30, h - 13, 4, '#7a5230'); q.l(30, h - 7, 12, h - 13, 4, '#94643a'); }],
  escada: [150, 150, 0, 0, (q, w, h) => { q.r(3, 10, 8, h - 12, '#3d6b3a'); q.r(w - 11, 10, 8, h - 12, '#3d6b3a'); q.b(w / 2, 12, w / 2 - 3, 11, '#3d6b3a'); q.b(w / 2, 16, w / 2 - 11, 11, '#12241c'); q.r(11, 16, w - 22, h - 18, '#12241c'); for (let i = 0; i < 8; i++) { q.r(12 + i, h - 8 - i * 6, w - 24 - i * 2, 6, i % 2 ? '#6c778f' : '#7f8aa0'); q.r(12 + i, h - 8 - i * 6, w - 24 - i * 2, 1, '#a9b4c8'); } q.b(w / 2, 14, 9, 6, '#c8ffb0'); for (let i = 0; i < 7; i++) q.b(5 + azar(i) * (w - 10), 6 + azar(i + 5) * 40, 4, 3, i % 2 ? '#5fae4c' : '#4d8f3f'); }],
  portao: [150, 150, 0, 0, (q, w, h) => { q.r(3, 10, 8, h - 12, '#3d6b3a'); q.r(w - 11, 10, 8, h - 12, '#3d6b3a'); q.b(w / 2, 12, w / 2 - 3, 11, '#3d6b3a'); q.r(11, 12, w - 22, h - 14, '#1a120c'); for (let i = 0; i < 6; i++) q.l(13 + i * 9.5, 12, 15 + i * 9 + (i % 2 ? 4 : -3), h - 4, 5, i % 2 ? '#6b4526' : '#8a5a33'); q.l(12, 24, w - 13, 34, 4, '#7a5230'); q.l(12, 50, w - 13, 42, 4, '#6b4526'); for (let i = 0; i < 7; i++) q.b(5 + azar(i) * (w - 10), 8 + azar(i + 5) * 50, 4, 3, i % 2 ? '#5fae4c' : '#4d8f3f'); q.b(w / 2, 38, 6, 6, '#ffc83a'); q.r(w / 2 - 1, 36, 2, 5, K); }],
  bau: [64, 54, 54, 18, (q, w, h) => { q.r(3, 10, w - 6, h - 12, '#4d8f3f'); q.r(3, 10, w - 6, 2, '#7cc95e'); q.b(w / 2, 10, 13, 8, '#3c7434'); q.r(3, 9, w - 6, 3, '#d9a441'); for (const x of [5, w - 8]) q.r(x, 4, 3, h - 6, '#d9a441'); q.r(w / 2 - 3, 9, 6, 7, '#ffe08a'); q.r(w / 2 - 1, 11, 2, 3, K); }],
  bau_aberto: [64, 54, 54, 18, (q, w, h) => { q.r(3, 13, w - 6, h - 15, '#4d8f3f'); q.r(4, 3, w - 8, 8, '#2c5a26'); q.r(4, 3, w - 8, 2, '#d9a441'); q.r(5, 11, w - 10, 4, '#1a120c'); for (const x of [5, w - 8]) q.r(x, 13, 3, h - 15, '#d9a441'); }],
  panela: [72, 76, 50, 18, (q, w, h) => { q.l(8, h - 4, 28, h - 9, 3, '#7a5230'); chama(q, w / 2, h - 11, 0.8); q.b(w / 2, 19, 13, 10, '#39435a'); q.r(w / 2 - 14, 11, 28, 4, '#5d6981'); q.b(w / 2, 11, 11, 3, '#8fbf4a'); q.b(w / 2 - 3, 10, 2, 1, '#d8f08a'); q.l(6, 13, 3, 9, 2, '#5d6981'); q.l(w - 6, 13, w - 3, 9, 2, '#5d6981'); }],
  cama: [84, 112, 76, 40, (q, w, h) => { q.r(2, 4, w - 4, h - 6, '#7a5230'); q.r(4, 8, w - 8, h - 14, '#f0ece2'); q.r(8, 10, w - 16, 9, '#ffffff'); q.r(4, 22, w - 8, h - 28, '#7b52a8'); q.r(4, 22, w - 8, 4, '#a07ccb'); for (let i = 0; i < 6; i++) q.b(9 + (i % 3) * 12, 32 + Math.floor(i / 3) * 10, 1.5, 1.5, '#ffe89a'); }],
  balcao: [230, 88, 220, 34, (q, w, h) => { q.r(2, 14, w - 4, h - 16, '#6b4526'); for (let i = 0; i < 9; i++) q.l(6 + i * 13, 18, 9 + i * 12.6, h - 3, 3, i % 2 ? '#8a5a33' : '#5a3a20'); q.r(0, 10, w, 7, '#a8713c'); q.r(0, 10, w, 2, '#cf9558'); for (const x of [14, 26, 80, 98]) { q.r(x, 3, 6, 7, '#f2b53a'); q.r(x, 2, 6, 3, '#fff6dc'); q.r(x + 6, 5, 2, 3, '#d8d2c0'); } folhas(q, 58, 8, 8, 5, '#3c7434', '#5fae4c', 5); }],
  barril: [52, 64, 42, 18, (q, w, h) => { q.b(w / 2, h / 2, 11, 15, '#94643a'); q.b(w / 2 - 3, h / 2, 5, 13, '#b17a48'); q.r(3, 8, w - 6, 2, '#4b566d'); q.r(3, h - 11, w - 6, 2, '#4b566d'); q.b(w / 2, 4, 8, 2, '#6b4526'); }],
  mesinha: [98, 74, 74, 24, (q, w, h) => { q.b(w / 2, h - 5, 9, 3, '#4b3220'); q.r(w / 2 - 2, 14, 4, h - 18, '#6b4526'); q.b(w / 2, 12, 20, 7, '#a8713c'); q.b(w / 2, 11, 18, 5, '#c28a50'); q.r(17, 5, 5, 6, '#f2b53a'); q.r(17, 4, 5, 2, '#fff6dc'); q.b(31, 10, 4, 2, '#f4ecd4'); q.b(31, 9, 2, 1.5, '#c9764a'); for (const x of [4, w - 10]) { q.r(x, 22, 7, 3, '#8a5a33'); q.r(x + 1, 25, 2, 8, '#6b4526'); q.r(x + 4, 25, 2, 8, '#6b4526'); } }],
  tenda: [176, 144, 150, 30, (q, w, h) => { q.r(5, 24, 3, h - 26, '#5a3a20'); q.r(w - 8, 24, 3, h - 26, '#5a3a20'); for (let i = 0; i < 8; i++) { q.r(2 + i * 10.6, 8, 11, 17, i % 2 ? '#7b52a8' : '#4e2f78'); q.b(7 + i * 10.6, 25, 5, 4, i % 2 ? '#7b52a8' : '#4e2f78'); } q.r(2, 6, w - 4, 3, '#a07ccb'); q.r(8, 46, w - 16, h - 48, '#4b3220'); q.r(5, 43, w - 10, 5, '#8a5a33'); const M = ['#d9a441', '#5cc8ee', '#c23a34', '#e8dcc0', '#5fae4c']; for (let i = 0; i < 6; i++) { q.b(15 + i * 11.5, 39, 4, 4, M[i % 5]); q.r(12 + i * 11.5, 42, 6, 2, '#241a18'); } q.b(w / 2, 14, 5, 5, '#ffe08a'); q.r(w / 2 - 1, 11, 2, 7, '#4e2f78'); }],
  mala: [66, 56, 54, 16, (q, w, h) => { q.r(3, 14, w - 6, h - 16, '#7a4a2a'); q.r(4, 3, w - 8, 11, '#5a3520'); q.r(5, 4, w - 10, 9, '#a33d4a'); for (let i = 0; i < 4; i++) { q.b(8 + i * 6, 9, 2, 2, '#ffe08a'); q.r(7 + i * 6, 15, 3, 4, '#d9a441'); } }],
  barraca: [168, 122, 140, 40, (q, w, h) => { for (let i = 0; i < 48; i++) q.r(w / 2 - 2 - i * 0.78, 6 + i, 4 + i * 1.56, 1, i % 16 < 8 ? '#c9764a' : '#b4623a'); for (let i = 0; i < 34; i++) q.r(w / 2 - 1 - i * 0.3, 20 + i, 2 + i * 0.6, 1, '#1a1420'); q.r(16, 38, 12, 9, '#4d8f3f'); q.r(58, 30, 8, 8, '#e8dcc0'); q.l(w / 2, 5, w / 2, 1, 2, '#7a5230'); q.r(2, h - 6, w - 4, 2, '#7a5230'); }],
  sofa: [128, 66, 118, 30, (q, w, h) => { q.r(3, 6, w - 6, 16, '#8a3d57'); q.r(3, 6, w - 6, 3, '#b0597a'); q.r(2, 14, 8, 14, '#a34a68'); q.r(w - 10, 14, 8, 14, '#a34a68'); q.r(10, 18, w - 20, 9, '#c06a88'); q.r(w / 2 - 1, 18, 1, 9, '#8a3d57'); q.r(4, 28, 4, 3, '#3a2418'); q.r(w - 8, 28, 4, 3, '#3a2418'); q.r(18, 9, 7, 6, '#ffd76a'); }],
  tambor: [54, 82, 40, 16, (q, w, h) => { q.r(6, 18, w - 12, h - 20, '#6b3a2a'); q.r(6, 18, 4, h - 20, '#8f5138'); for (const y of [24, 33]) q.r(6, y, w - 12, 1, '#4a2619'); q.r(12, 28, 3, 3, '#ffa53a'); chama(q, w / 2, 11, 1); }],
  elevador: [120, 136, 112, 24, (q, w, h) => { q.r(2, 2, w - 4, h - 3, '#59607a'); q.r(2, 2, w - 4, 4, '#8a92a6'); q.r(8, 14, w - 16, h - 16, '#a4542e'); for (let i = 0; i < 6; i++) { q.r(9 + i * 7.4, 14, 2, h - 16, '#d9a441'); q.l(9 + i * 7.4, 24, 16 + i * 5, 34, 1, '#d9a441'); } q.r(w / 2 - 1, 14, 2, h - 16, K); q.r(w / 2 - 9, 6, 18, 6, '#12241c'); q.r(w / 2 - 7, 8, 3, 2, '#7ee29a'); q.r(w / 2 - 1, 8, 3, 2, '#7ee29a'); q.r(w / 2 + 5, 8, 2, 2, '#ff8a5c'); }],
  porta_sala: [62, 88, 0, 0, (q, w, h) => { q.r(1, 5, w - 2, h - 5, '#5d6981'); q.r(4, 1, w - 8, 5, '#5d6981'); q.r(4, 1, w - 8, 2, '#8b96ac'); q.r(1, 5, 2, h - 5, '#8b96ac'); q.r(4, 6, w - 8, h - 7, '#6b4126'); for (let i = 0; i < 4; i++) { q.r(4 + i * 6, 6, 1, h - 7, '#3d2416'); q.r(5 + i * 6, 6, 1, h - 7, '#93613a'); } for (const y of [11, h - 11]) { q.r(4, y, w - 8, 4, '#39435a'); q.r(4, y, w - 8, 1, '#7f8aa0'); for (let i = 0; i < 4; i++) q.r(6 + i * 6, y + 1, 1, 1, '#c8d0dc'); } q.r(w - 13, 19, 7, 11, '#d9a441'); q.r(w - 13, 19, 7, 2, '#ffe08a'); q.r(w - 10, 23, 1, 4, K); q.r(w - 11, 23, 3, 2, K); q.r(7, 18, 9, 5, '#e8dcc0'); q.r(8, 19, 7, 1, '#b4483e'); q.r(8, 21, 5, 1, '#8a7c60'); }],
  altar: [84, 112, 76, 40, (q, w, h) => PECAS.cama[4](q, w, h)],
  item: [34, 40, 0, 0, (q, w, h) => { q.b(w / 2, 9, 6, 6, '#ffe08a'); q.b(w / 2 - 1, 8, 3, 3, '#fff7d8'); q.r(w / 2 - 1, 0, 2, 3, '#fff'); q.r(w / 2 - 1, 15, 2, 3, '#fff'); }]
};
// Recorte de cada objeto na prancha: [x, y, largura, altura] na imagem e [largura, altura] no mundo.
const PRANCHA = {
  balcao: [0, 0, 341, 301, 196, 173],
  tenda: [343, 0, 332, 298, 170, 153],
  barraca: [677, 0, 328, 291, 164, 146],
  escada: [1007, 0, 316, 289, 158, 145],
  portao: [0, 303, 316, 271, 158, 135],
  varal: [318, 303, 300, 210, 150, 105],
  panela: [620, 303, 172, 185, 86, 93],
  mesa: [794, 303, 208, 182, 104, 91],
  tambor: [1004, 303, 100, 182, 50, 91],
  lanterna: [1106, 303, 68, 180, 34, 90],
  mesinha: [1176, 303, 208, 177, 104, 89],
  canteiro: [0, 576, 196, 176, 98, 88],
  cama: [198, 576, 184, 172, 92, 86],
  bicicleta: [384, 576, 192, 171, 96, 85],
  pilha: [578, 576, 92, 170, 46, 85],
  cogumelo: [672, 576, 184, 170, 92, 85],
  sofa: [858, 576, 256, 168, 128, 84],
  poco: [1116, 576, 192, 167, 96, 84],
  placa: [1310, 576, 160, 162, 80, 81],
  tomateiro: [0, 754, 168, 159, 84, 79],
  cogumelo_azul: [170, 754, 168, 155, 84, 77],
  carrinho: [340, 754, 184, 149, 92, 74],
  estante_caida: [526, 754, 192, 148, 96, 74],
  pedestal: [720, 754, 168, 147, 84, 74],
  cavalete: [890, 754, 156, 145, 78, 72],
  mala: [1048, 754, 148, 145, 74, 73],
  tapete: [1198, 754, 224, 143, 112, 71],
  rodas: [0, 915, 160, 140, 80, 70],
  mimico: [162, 915, 148, 138, 74, 69],
  gaiola: [312, 915, 116, 138, 58, 69],
  barril: [430, 915, 104, 126, 52, 63],
  bau_aberto: [536, 915, 132, 125, 66, 63],
  bicicletario: [670, 915, 192, 114, 96, 57],
  regador: [864, 915, 128, 111, 64, 56],
  bau: [994, 915, 132, 103, 66, 52],
  fogueira_apagada: [1128, 915, 168, 90, 84, 45],
};
// Um mesmo desenho pode servir a mais de uma peça. `filtro` muda a cor.
Object.assign(PRANCHA, { fogueira: PRANCHA.panela, altar: PRANCHA.cama, bicicleta2: PRANCHA.bicicleta });
// Segunda imagem, assets/masmorra/objetos2.webp. O último número diz de qual das duas o recorte sai.
for (const [id, r] of Object.entries({
  estatua: [0, 0, 146, 254, 68, 118],
  lampiao: [148, 0, 73, 252, 36, 124],
  estante: [223, 0, 183, 247, 92, 124],
  coluna: [408, 0, 104, 242, 52, 121],
  elevador: [514, 0, 253, 242, 146, 140],
  elevador_aberto: [769, 0, 253, 242, 146, 140],
  estante2: [1024, 0, 175, 240, 92, 126],
  estatua2: [0, 256, 128, 240, 64, 120],
  coelho: [130, 256, 149, 209, 66, 93],
  coluna2: [281, 256, 165, 201, 80, 97],
  arbusto: [448, 256, 186, 166, 84, 75],
  cone: [636, 256, 128, 163, 42, 53]
})) PRANCHA[id] = [...r, 1];
// Terceira imagem, assets/masmorra/objetos3.webp: templo e cemitério, desenhados em código (ferramentas/arte/objetos3.js).
Object.assign(PRANCHA, {
  cripta: [0, 0, 300, 300, 150, 150, 2],
  arvore_seca: [302, 0, 248, 300, 124, 150, 2],
  orgao: [552, 0, 260, 276, 130, 138, 2],
  estatua_anjo: [814, 0, 168, 244, 84, 122, 2],
  altar_boldo: [0, 302, 240, 240, 120, 120, 2],
  sino: [242, 302, 184, 228, 92, 114, 2],
  candelabro: [428, 302, 108, 208, 54, 104, 2],
  caixao: [538, 302, 156, 184, 78, 92, 2],
  vaso_boldo: [696, 302, 116, 176, 58, 88, 2],
  partitura: [814, 302, 108, 168, 54, 84, 2],
  grade: [0, 544, 232, 148, 116, 74, 2],
  lapide: [234, 544, 116, 140, 58, 70, 2],
  lapide3: [352, 544, 140, 132, 70, 66, 2],
  cova: [494, 544, 224, 132, 112, 66, 2],
  banco: [720, 544, 216, 124, 108, 62, 2],
  lapide2: [0, 694, 128, 120, 64, 60, 2],
  abobora: [130, 694, 108, 100, 54, 50, 2],
  velas_chao: [240, 694, 100, 80, 50, 40, 2]
});
const FILTRO = { bicicleta2: 'hue-rotate(115deg)' };
// Peças que só existem na prancha: colisão [largura, altura]. Enquanto a imagem não chega, usam o desenho de outra.
for (const [id, l, a, igual] of [['mimico', 54, 18, 'bau'], ['estante_caida', 84, 24, 'pilha'], ['carrinho', 70, 22, 'regador'], ['bicicletario', 86, 16, 'rodas'], ['placa', 26, 14, 'lanterna_apagada'], ['gaiola', 42, 16, 'barril'], ['tapete', 0, 0, 'mala'], ['varal', 0, 0, 'lanterna'],
  ['lampiao', 18, 12, 'lanterna_apagada'], ['coluna2', 66, 20, 'coluna'], ['estatua2', 50, 22, 'estatua'], ['coelho', 46, 18, 'arbusto'], ['elevador_aberto', 112, 24, 'elevador'],
  ['orgao', 116, 30, 'estante'], ['banco', 98, 20, 'mesa'], ['candelabro', 26, 12, 'lanterna'], ['altar_boldo', 108, 30, 'mesa'], ['sino', 80, 18, 'coluna'], ['estatua_anjo', 52, 22, 'estatua'], ['partitura', 28, 12, 'pedestal'], ['vaso_boldo', 34, 14, 'arbusto'],
  ['lapide', 44, 14, 'coluna'], ['lapide2', 48, 14, 'coluna'], ['lapide3', 50, 14, 'coluna'], ['cripta', 128, 34, 'estante'], ['arvore_seca', 40, 18, 'tomateiro'], ['caixao', 52, 34, 'cama'], ['abobora', 40, 14, 'cogumelo'], ['grade', 104, 12, 'cavalete'], ['cova', 96, 26, 'canteiro'], ['velas_chao', 0, 0, 'lanterna']]) PECAS[id] = [0, 0, l, a, PECAS[igual][4]];
for (const [id, r] of Object.entries(PRANCHA)) { const p = PECAS[id]; [p[0], p[1]] = [r[4], r[5]]; if (p[2]) p[2] = Math.min(p[2], r[4] - 6); }
const pranchas = [null, null, null], quadros = {}, prontos = [];
const abrir = nome => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `./assets/masmorra/${nome}.webp?v=${VERSAO}`; });
let carga = null;
// Abre as imagens uma vez. `ao` roda quando tudo chegou, para repintar o chão.
export function carregarArteMasmorra(ao) {
  if (ao) prontos.push(ao);
  carga ||= Promise.all([...['objetos', 'objetos2', 'objetos3'].map((n, k) => abrir(n).then(i => { pranchas[k] = i; })), ...['biblioteca', 'horta', 'ciclofaixa', 'jardim', 'templo', 'cemiterio'].map(n => abrir(n).then(i => { quadros[n] = i; }))]).then(() => { for (const k of Object.keys(cache)) delete cache[k]; });
  return carga.then(() => { for (const f of prontos.splice(0)) f(); });
}
export const medidaDe = id => PECAS[id];
export function peca(id) {
  if (cache[id]) return cache[id]; const [w, h, , , fn] = PECAS[id], a = novo(Math.ceil(w / 2), Math.ceil(h / 2)), c = a.getContext('2d'); c.imageSmoothingEnabled = false; fn(caneta(c), a.width, a.height); return cache[id] = contorno(a);
}
function daPrancha(id) {
  const k = `img_${id}`; if (cache[k]) return cache[k]; const [x, y, w, h, , , k2 = 0] = PRANCHA[id], a = novo(w, h), c = a.getContext('2d'); if (FILTRO[id]) c.filter = FILTRO[id]; c.drawImage(pranchas[k2], x, y, w, h, 0, 0, w, h); return cache[k] = a;
}
export function pintarPeca(c, o, x, y, vira = false) {
  const arte = PRANCHA[o] && pranchas[PRANCHA[o][6] || 0], a = arte ? daPrancha(o) : peca(o), [w, h] = PECAS[o], s = c.imageSmoothingEnabled; c.save(); c.imageSmoothingEnabled = !!arte; if (arte) c.imageSmoothingQuality = 'high';
  c.translate(x, y - h); if (vira) c.scale(-1, 1); c.drawImage(a, -w / 2, 0, w, h); c.restore(); c.imageSmoothingEnabled = s;
}

// ---- chão e parede de cada lugar ----
export const LUGARES = {
  biblioteca: { nome: 'Biblioteca Engolida', musica: 'biblioteca', escuro: 0.4, luz: '#ffcf7a', decor: ['estante', 'estante2', 'pilha', 'mesa', 'estante_caida', 'lanterna'], solto: ['pilha', 'lanterna', 'estante_caida'],
    chao(q, s) { q.r(0, 0, 24, 24, '#5a4634'); for (let i = 0; i < 4; i++) { q.r(0, i * 6, 24, 5, ['#6b533c', '#64503a', '#70573f', '#604b36'][(i + s) % 4]); q.r(Math.floor(azar(s * 5 + i) * 20), i * 6, 1, 5, '#4a3828'); q.r(Math.floor(azar(s + i * 3) * 18), i * 6 + 2, 5, 1, '#59442f'); } if (s === 3) { q.b(6, 17, 3, 2, '#4d7a3f'); q.b(9, 19, 2, 1, '#6aa352'); } if (s === 2) { q.r(11, 8, 6, 4, '#efe6cd'); q.r(12, 9, 4, 1, '#b7a987'); } },
    parede(q, s) { q.r(0, 0, 24, 36, '#4b3020'); q.r(0, 0, 24, 2, '#8c5f38'); for (let i = 0; i < 3; i++) { q.r(1, 3 + i * 11, 22, 9, '#24160e'); lombos(q, 2, 4 + i * 11, 20, 8, s * 31 + i * 9); q.r(0, 12 + i * 11, 24, 2, '#7d5231'); } if (s % 2) { q.l(5, 0, 7, 20, 1, '#3c7434'); q.b(7, 12, 3, 2, '#5fae4c'); q.b(5, 20, 3, 2, '#4d8f3f'); } q.r(0, 35, 24, 1, '#1a100a'); }, topo: '#1c1410', borda: '#6d4a2d' },
  horta: { nome: 'Horta Suspensa', musica: 'horta', escuro: 0.16, luz: '#fff0b0', decor: ['tomateiro', 'canteiro', 'cogumelo', 'canteiro', 'tomateiro', 'carrinho'], solto: ['cogumelo', 'cogumelo_azul', 'poco', 'regador', 'carrinho'],
    chao(q, s) { q.r(0, 0, 24, 24, '#5d4a30'); for (let i = 0; i < 12; i++) q.r(azar(s * 9 + i) * 22, azar(s + i * 5) * 22, 2, 1, i % 2 ? '#6b5638' : '#4f3e28'); if (s !== 1) for (let i = 0; i < 5; i++) { const x = azar(s * 3 + i) * 20, y = 3 + azar(s * 7 + i) * 18; q.r(x, y, 1, 3, '#5a8f3f'); q.r(x + 2, y - 1, 1, 4, '#74b04e'); } if (s === 3) { q.b(15, 9, 2, 2, '#f4ecd4'); q.r(14, 8, 1, 1, '#ffd34e'); } },
    parede(q, s) { q.r(0, 0, 24, 36, '#35553a'); q.r(0, 0, 24, 2, '#7cae5c'); for (let i = 0; i < 4; i++) { q.l(i * 8 - 8, 0, i * 8 + 12, 36, 1, '#8a6236'); q.l(i * 8 + 4, 0, i * 8 - 16, 36, 1, '#8a6236'); } for (let i = 0; i < 7; i++) q.b(azar(s * 4 + i) * 24, azar(s + i * 6) * 34, 3, 2, i % 2 ? '#5fae4c' : '#4d8f3f'); if (s % 2) { q.b(14, 18, 3, 3, '#d8402f'); q.r(13, 16, 1, 1, '#ff8a6a'); } q.r(0, 34, 24, 2, '#23371f'); }, topo: '#16251a', borda: '#4d7a3f' },
  ciclofaixa: { nome: 'Ciclofaixa Perdida', musica: 'ciclofaixa', escuro: 0.36, luz: '#ffb36b', decor: ['bicicleta', 'rodas', 'cavalete', 'bicicleta2', 'bicicletario', 'lampiao'], solto: ['cone', 'cavalete', 'lanterna', 'bicicletario', 'lampiao'],
    chao(q, s) { q.r(0, 0, 24, 24, '#7d3a34'); for (let i = 0; i < 12; i++) q.r(azar(s * 6 + i) * 22, azar(s + i * 4) * 23, 2, 1, i % 2 ? '#8a443c' : '#6d302b'); if (s === 2) { q.l(3, 5, 10, 12, 1, '#5a2622'); q.l(10, 12, 8, 20, 1, '#5a2622'); } if (s === 3) { q.r(5, 11, 14, 2, '#d9cdb4'); } },
    parede(q, s) { q.r(0, 0, 24, 36, '#6a7284'); q.r(0, 0, 24, 3, '#8f98ab'); for (let i = 0; i < 4; i++) { q.r(0, 8 + i * 7, 24, 1, '#565e70'); q.r((i % 2 ? 6 : 16), 3 + i * 7, 1, 6, '#565e70'); } q.r(0, 22, 24, 4, '#e2a23a'); for (let i = 0; i < 3; i++) q.r(i * 8 + (s % 2) * 4, 22, 4, 4, '#2a2f3d'); if (s % 3 === 1) q.l(4, 16, 19, 8, 2, ['#59d6c4', '#ff6fa3', '#c8ff5a'][s % 3]); q.r(0, 35, 24, 1, '#2a2f3d'); }, topo: '#171b26', borda: '#59627a' },
  jardim: { nome: 'Jardim Fumacê', musica: 'jardim', escuro: 0.58, luz: '#c8ffe6', decor: ['coluna', 'arbusto', 'estatua', 'coluna2', 'lampiao', 'cogumelo_azul', 'estatua2', 'coelho'], solto: ['cogumelo_azul', 'coluna2', 'arbusto', 'coelho'],
    chao(q, s) { q.r(0, 0, 24, 24, '#33473f'); for (const [x, y, w, h] of [[0, 0, 13, 11], [14, 0, 10, 11], [0, 12, 8, 12], [9, 12, 15, 12]]) { q.r(x, y, w - 1, h - 1, ['#4b5d5e', '#53666a', '#465859', '#4f6163'][(s + x) % 4]); q.r(x, y, w - 1, 1, '#64797c'); } for (let i = 0; i < 4; i++) q.b(azar(s * 8 + i) * 24, azar(s + i * 7) * 24, 2, 1, i % 2 ? '#3f7a5c' : '#58a077'); if (s === 3) q.b(17, 16, 1.5, 1.5, '#b8f7ff'); },
    parede(q, s) { q.r(0, 0, 24, 36, '#46525e'); q.r(0, 0, 24, 2, '#7f90a0'); for (let i = 0; i < 4; i++) { q.r(0, 9 + i * 8, 24, 1, '#2f3943'); q.r(i % 2 ? 7 : 17, 2 + i * 8, 1, 7, '#2f3943'); } for (let i = 0; i < 5; i++) q.b(azar(s * 5 + i) * 24, 4 + azar(s + i) * 30, 3, 2, i % 2 ? '#3f7a5c' : '#2f5f48'); if (s % 2) { q.b(10, 14, 2, 2, '#b8f7ff'); q.b(18, 24, 1.5, 1.5, '#ffd0f2'); } q.r(0, 35, 24, 1, '#1a2128'); }, topo: '#101820', borda: '#3f5a55' }
};
LUGARES.refugio = { nome: 'Refúgio', musica: 'refugio', escuro: 0.22, luz: '#ffc97a', decor: [], solto: [], chao: LUGARES.biblioteca.chao, topo: '#1a120c', borda: '#8a5a33',
  parede(q, s) { q.r(0, 0, 24, 36, '#5a3a20'); q.r(0, 0, 24, 2, '#a8713c'); for (let i = 0; i < 4; i++) q.l(3 + i * 6, 0, 5 + i * 6 + (azar(s + i) - 0.5) * 8, 36, 3, i % 2 ? '#7a5230' : '#6b4526'); if (s % 2) { q.b(12, 14, 3, 3, '#ffd76a'); q.b(12, 14, 1.5, 1.5, '#fff6cf'); } q.b(azar(s) * 24, 8, 4, 2, '#4d8f3f'); q.r(0, 35, 24, 1, '#1a100a'); } };
// `luzes`: peças que iluminam em volta. `fila`: peça que chama outra igual para o lado (dx, dy).
LUGARES.templo = { nome: 'Templo do Grande Boldo', musica: 'templo', escuro: 0.36, luz: '#ffdf9a', decor: ['candelabro', 'orgao', 'estatua_anjo', 'vaso_boldo', 'altar_boldo', 'candelabro', 'coluna'], solto: ['banco', 'banco', 'candelabro', 'partitura', 'sino'], unicas: ['orgao', 'altar_boldo', 'sino'], fila: { banco: [[0, 62], [0, 124]] }, poeira: true, vitral: true,
  chao: LUGARES.jardim.chao, parede: LUGARES.biblioteca.parede, topo: '#120e20', borda: '#b98f45' };
LUGARES.cemiterio = { nome: 'Cemitério dos Que Já Vão', musica: 'cemiterio', escuro: 0.56, luz: '#b8d4ff', decor: ['lapide', 'cripta', 'arvore_seca', 'grade', 'velas_chao', 'caixao', 'lapide2'], solto: ['lapide', 'lapide2', 'lapide3', 'cova', 'abobora', 'arvore_seca'], unicas: ['cripta', 'caixao'], fila: { lapide: [[72, 0, 'lapide2'], [-72, 0, 'lapide3']], lapide2: [[72, 0, 'lapide'], [0, 84, 'lapide']], lapide3: [[-76, 0, 'lapide']] }, nevoa: true,
  chao: LUGARES.jardim.chao, parede: LUGARES.jardim.parede, topo: '#0d1016', borda: '#5a596a' };
const CLAREIA = { lanterna: [150, 40], cogumelo_azul: [110, 40], candelabro: [165, 70], altar_boldo: [170, 60], velas_chao: [130, 24], abobora: [135, 24] };
export const luzDe = id => CLAREIA[id];
export function ladrilho(lugar, tipo, s) { const k = `${lugar}_${tipo}_${s}`; if (cache[k]) return cache[k]; const a = novo(24, tipo === 'parede' ? 36 : 24); LUGARES[lugar][tipo](caneta(a.getContext('2d')), s); return cache[k] = a; }

// Chão e parede desenhados: cada quadro tem 1024 e quatro partes de 512 que se repetem sem emenda (chão, caminho, parede, topo).
// `lado`: quantos ladrilhos o desenho ocupa. `alto`: de onde sai a faixa da parede.
const QUADRO = { biblioteca: { img: 'biblioteca', lado: 6, parede: 4, alto: 0 }, horta: { img: 'horta', lado: 6, parede: 4, alto: 150 }, ciclofaixa: { img: 'ciclofaixa', lado: 6, parede: 3, alto: 128, faixa: true }, jardim: { img: 'jardim', lado: 5, parede: 4, alto: 60 }, templo: { img: 'templo', lado: 6, parede: 4, alto: 0 }, cemiterio: { img: 'cemiterio', lado: 6, parede: 4, alto: 0 }, refugio: { img: 'biblioteca', lado: 6, parede: 4, alto: 0 } };
const resto = (a, b) => ((a % b) + b) % b;
// Devolve [imagem, x, y, largura, altura] do pedaço que cobre o ladrilho (u, v); null enquanto a imagem não chegou.
export function pedaco(lugar, tipo, u, v, deitado = false) {
  const Q = QUADRO[lugar], i = Q && quadros[Q.img]; if (!i) return null;
  if (tipo === 'parede') { const t = 512 / Q.parede; return [i, resto(u, Q.parede) * t, 512 + Q.alto, t, t * 1.5]; }
  const t = 512 / Q.lado, x = resto(deitado ? v : u, Q.lado) * t, y = resto(deitado ? u : v, Q.lado) * t; return tipo === 'topo' ? [i, 512 + x, 512 + y, t, t] : [i, (tipo === 'caminho' ? 512 : 0) + x, y, t, t];
}
