// Desenho dos ingredientes da cozinha: inteiros (alimento) e já preparados (pedaco). Tudo é pintado por código, grande e com volume,
// e guardado em folhas prontas no tamanho pedido, para o pixel ficar fino em qualquer escala.
import { TAU, K, oval, caixa, forma } from './comida_arte.js?v=49';

const P = d => new Path2D(d);
const acaso = s => { let v = s * 7919 + 13; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
const linha = (c, cor, l, d) => { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.stroke(typeof d === 'string' ? P(d) : d); };
// Tudo que fica fora de uma cópia deslocada da forma: é assim que nascem a luz de um lado e a sombra do outro.
const fora = (c, p, dx, dy, cor) => { const q = new Path2D(); q.rect(-600, -600, 1200, 1200); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); c.fillStyle = cor; c.fill(q, 'evenodd'); };
// Corpo com contorno, cor chapada em degradê, duas faixas de sombra, uma de luz e o que mais `fn` pintar por dentro.
function corpo(c, d, [luz, base, sombra, fundo], fn, { borda = 9, fundura = 1 } = {}) {
  const p = typeof d === 'string' ? P(d) : d; c.lineJoin = 'round'; c.strokeStyle = K; c.lineWidth = borda; c.stroke(p); c.save(); c.clip(p);
  const g = c.createLinearGradient(-30, -70, 30, 70); g.addColorStop(0, luz); g.addColorStop(0.42, base); g.addColorStop(1, sombra); c.fillStyle = g; c.fillRect(-300, -300, 600, 600);
  c.save(); c.globalAlpha *= 0.6; fora(c, p, -11 * fundura, -12 * fundura, sombra); c.restore(); fn?.(c); fora(c, p, -4 * fundura, -5 * fundura, fundo); c.globalAlpha *= 0.75; fora(c, p, 3 * fundura, 4 * fundura, luz); c.restore();
}
const pintas = (c, n, x, y, rx, ry, cores, t = 3, s = 1) => { const r = acaso(s); for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()), k = t * (0.6 + r() * 0.8); c.fillStyle = cores[Math.floor(r() * cores.length)]; c.fillRect(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, k, k); } };
const brilho = (c, x, y, rx, ry, giro = -0.5, alfa = 0.75) => { c.save(); c.globalAlpha *= alfa; oval(c, x, y, rx, ry, '#fff', 0, giro); c.globalAlpha *= 0.8; oval(c, x + rx * 1.35, y - ry * 0.5 + rx * 0.35, ry * 0.7, ry * 0.6, '#fff', 0, giro); c.restore(); };
// Rosto: olho branco com pupila, sobrancelha e boca. humor: bravo, triste, medo, nojo, tedio, louco
function rosto(c, x, y, k = 1, humor = 'bravo', dx = 26) {
  c.save(); c.translate(x, y); c.scale(k, k); const o = (a, s) => { oval(c, a, 0, 10, 11, '#fffdf4', 2.5); oval(c, a + (humor === 'medo' ? 0 : s * -2), humor === 'triste' ? 3 : 1, humor === 'medo' ? 3 : 5, humor === 'medo' ? 3.5 : 6, K); oval(c, a + s * -2 - 2, -2, 1.8, 1.8, '#fff'); };
  o(-dx, -1); o(dx, 1); const B = { bravo: [[-14, -5], 'M-12 26Q0 17 12 26'], triste: [[-9, -17], 'M-11 27Q0 18 11 27'], medo: [[-16, -19], 'M-12 24l6 -4 6 4 6 -4 6 4'], nojo: [[-10, -13], 'M-13 21Q-3 29 13 19'], tedio: [[-10, -10], 'M-10 23L10 23'], louco: [[-20, -14], 'M-14 18Q0 36 14 18Z'] }[humor];
  for (const s of [-1, 1]) linha(c, K, 5, `M${s * (dx + 13)} ${B[0][0] - 2}L${s * (dx - 11)} ${B[0][1]}`); if (humor === 'louco') { c.fillStyle = '#7e1c2a'; c.fill(P(B[1])); } linha(c, K, 5, B[1]); if (humor === 'tedio') { c.fillStyle = K; for (const a of [-dx, dx]) c.fillRect(a - 11, -12, 22, 9); }
  if (humor === 'triste') for (const a of [-dx - 4, dx + 4]) { c.fillStyle = '#8fd6ff'; c.beginPath(); c.moveTo(a, 11); c.quadraticCurveTo(a + 8, 25, a, 28); c.quadraticCurveTo(a - 8, 25, a, 11); c.fill(); oval(c, a - 2, 22, 1.6, 2.6, '#fff'); } c.restore();
}

// ================= inteiros, centrados em (0, 0), cabem em 300 x 150 =================
const INTEIRO = {
  planta(c) {
    corpo(c, 'M-142 0L-118 -4L-116 14L-142 14Z', ['#d9f2a0', '#a9d765', '#7cab42', '#527a2c']);
    corpo(c, 'M-122 6C-118 -14 -106 -24 -96 -28C-92 -44 -76 -46 -66 -46C-58 -62 -40 -58 -30 -56C-18 -70 2 -64 12 -60C28 -68 46 -60 54 -52C72 -56 88 -44 92 -34C112 -32 126 -14 136 8C122 22 112 30 98 34C90 48 72 50 62 48C50 62 32 60 22 56C8 66 -12 62 -20 56C-36 62 -52 56 -58 48C-74 50 -88 42 -92 32C-108 30 -118 18 -122 6Z', ['#b9ea72', '#6cba45', '#3f8a37', '#26602c'], c => {
      for (const [a, b] of [[-88, 0], [-58, -4], [-26, -7], [8, -8], [42, -6], [74, -2]]) for (const s of [-1, 1]) { const d = `M${a} ${b + s * 3}Q${a + 12} ${s * 28} ${a + 34} ${s * 50}`; c.save(); c.translate(2, 3); linha(c, '#2f7434', 5, d); c.restore(); linha(c, '#c9f08a', 3.5, d); linha(c, '#93d35c', 2, `M${a + 11} ${s * 22}Q${a + 24} ${s * 22} ${a + 36} ${s * 30}`); }
      c.save(); c.translate(0, 4); linha(c, '#2f7434', 7, 'M-120 7Q0 -16 130 8'); c.restore(); linha(c, '#e2fbaa', 6, 'M-120 7Q0 -16 130 8'); pintas(c, 60, 0, 0, 120, 50, ['#8fd65a', '#4c9a3c', '#d2f294'], 3, 4);
      for (const [x, y, r] of [[-70, 26, 6], [34, -38, 7], [92, 18, 5]]) { oval(c, x + 1, y + 2, r, r, '#2a6a34'); oval(c, x, y, r, r, '#c8f4ff'); oval(c, x - 2, y - 2, r * 0.35, r * 0.35, '#fff'); }
    }); oval(c, 66, 32, 9, 7, '#33573a', 2); rosto(c, -14, -4, 0.8, 'bravo', 22);
  },
  carne(c) {
    corpo(c, 'M-128 -4C-134 -56 -78 -70 -30 -62C0 -58 26 -68 62 -62C120 -52 146 -18 132 18C120 48 78 62 34 60C0 58 -20 68 -58 64C-104 60 -124 36 -128 -4Z', ['#fff4e2', '#f5d6b8', '#dba98a', '#a86f56'], c => {
      pintas(c, 50, 0, 0, 130, 62, ['#fff8ea', '#e6bd9c'], 4, 8);
      const p = P('M-112 -4C-116 -44 -70 -55 -28 -47C2 -42 30 -54 60 -47C104 -38 126 -12 114 14C104 38 70 46 34 45C0 43 -22 52 -56 48C-94 44 -108 28 -112 -4Z'); c.save(); c.clip(p); const g = c.createLinearGradient(0, -55, 0, 55); g.addColorStop(0, '#f0675c'); g.addColorStop(0.5, '#cf3b3e'); g.addColorStop(1, '#8e2130'); c.fillStyle = g; c.fillRect(-140, -70, 280, 140);
      for (const [d, l] of [['M-104 -14C-76 -32 -52 -8 -30 -26S8 -34 26 -22', 5], ['M-98 14C-70 2 -52 26 -24 12S20 14 36 30', 6], ['M-44 40C-24 28 -8 40 12 32', 4], ['M10 -44C18 -30 8 -18 26 -6S40 18 58 30', 5], ['M-70 -44C-62 -30 -74 -20 -66 -8', 4], ['M-20 -8C-10 0 0 -6 8 2', 3]]) { c.save(); c.translate(1, 3); linha(c, '#8a1f2c', l, d); c.restore(); linha(c, '#ffd9c8', l, d); linha(c, '#fff1e6', l * 0.35, d); }
      pintas(c, 90, -10, 0, 110, 46, ['#ff9a88', '#a82a36', '#e85a54', '#ffc6b4'], 3, 9); fora(c, p, 4, 6, '#8e213088'); c.restore();
    });
    oval(c, 76, -2, 25, 23, '#fff3df', 4); oval(c, 78, 1, 21, 19, '#e2c3a2'); oval(c, 75, -3, 20, 18, '#fff8ea'); oval(c, 76, -1, 11, 10, '#b5705e'); oval(c, 74, -3, 8, 7, '#e39a86'); pintas(c, 8, 73, -4, 6, 5, ['#fff', '#a8584a'], 3, 2);
    brilho(c, -76, -36, 20, 5, -0.25, 0.6); rosto(c, -42, -2, 0.72, 'tedio', 24);
  },
  vampiro(c) {
    corpo(c, 'M-8 -72L10 -73C10 -50 24 -40 40 -34C76 -26 92 0 88 28C84 56 52 70 26 66C14 72 -14 72 -26 66C-52 70 -84 56 -88 28C-92 0 -76 -26 -40 -34C-22 -40 -8 -50 -8 -72Z', ['#fffdf2', '#f2e4cf', '#cdb0b8', '#8f7490'], c => {
      for (const [d, l] of [['M-4 -44C-50 -20 -66 18 -34 66', 6], ['M4 -44C50 -20 66 18 34 66', 6], ['M-2 -44C-20 -14 -20 30 -8 70', 4], ['M2 -44C20 -14 20 30 8 70', 4], ['M-16 -38C-74 -14 -84 20 -70 52', 4], ['M16 -38C74 -14 84 20 70 52', 4]]) { linha(c, '#a884ad', l, d); c.save(); c.translate(-3, -1); linha(c, '#fff9ee', l * 0.6, d); c.restore(); }
      for (const [a, b, d] of [[-60, 14, 26], [62, 6, 30], [0, -20, 22], [-34, -14, 20], [36, -12, 20]]) for (let i = 0; i < 4; i++) linha(c, '#c79fca88', 2, `M${a + i * 4 - 6} ${b - d / 2}q${3} ${d / 2} 0 ${d}`); pintas(c, 30, 0, 20, 80, 44, ['#fff', '#d9bcd0'], 3, 6);
    });
    linha(c, '#d8b98a', 5, 'M-3 -66L-2 -46M5 -68L5 -46'); for (let i = 0; i < 7; i++) linha(c, '#b08a5a', 2.5, `M${-15 + i * 5} 67q${(i - 3) * 1.5} 4 ${(i - 3) * 2} 7`); rosto(c, 0, 8, 0.95, 'bravo', 27); caixa(c, -17, 27, 34, 13, 4, '#5a1020', 2.5); forma(c, [[-13, 28], [-3, 28], [-8, 40]], '#fff'); forma(c, [[13, 28], [3, 28], [8, 40]], '#fff');
  },
  assombracao(c) {
    corpo(c, 'M-86 -30L-52 -68L74 -70L94 -40L92 42L62 70L-60 71L-88 56Z', ['#e9fbff', '#9fdcf5', '#63aed2', '#35749c'], c => {
      forma(c, [[-90, -30], [-52, -72], [78, -72], [58, -32]], '#d9f7ff'); forma(c, [[58, -32], [80, -72], [98, -40], [96, 46], [62, 74]], '#4f97c0'); forma(c, [[70, -30], [88, -52], [88, -8], [70, 14]], '#78bfe0'); linha(c, '#fff', 4, 'M-84 -31L57 -32L61 68M57 -32L78 -66'); linha(c, '#ffffffc0', 3, 'M-70 -40L-44 -62L-8 -62M10 -62L34 -62');
      for (const d of ['M-78 -18L-52 2L-60 24L-40 40', 'M50 -20L36 -4L46 14', 'M-52 2L-34 -6', 'M36 60L48 38L40 28']) { linha(c, '#4f97c0', 4, d); c.save(); c.translate(-2, -2); linha(c, '#f2fdff', 2, d); c.restore(); } for (const [x, y, r] of [[-70, 44, 5], [-62, 56, 3], [44, 50, 6], [48, -12, 3], [-46, -14, 4], [30, 58, 3]]) { oval(c, x, y, r, r, '#e9fbff'); oval(c, x + 1, y + 1, r * 0.6, r * 0.6, '#8accea'); }
    });
    c.save(); c.globalAlpha = 0.95; corpo(c, 'M-46 58L-46 8C-46 -30 26 -30 26 8L26 58L14 46L2 58L-10 46L-22 58L-34 46Z', ['#ffffff', '#f0fbff', '#c2e4f4', '#8fc4de'], null, { borda: 5 }); c.restore(); rosto(c, -10, 2, 0.75, 'medo', 18); oval(c, -10, 25, 6, 8, K); oval(c, -10, 28, 3, 4, '#d8607a');
    for (const [x, y] of [[-76, -8], [86, 20], [-20, -60]]) { c.fillStyle = '#fff'; c.fillRect(x - 6, y - 1, 13, 3); c.fillRect(x - 1, y - 6, 3, 13); }
  },
  papelada(c) {
    corpo(c, 'M-88 28Q-90 22 -82 22L82 22Q90 22 88 28L92 50L-92 50Z', ['#f2c27e', '#c98a48', '#9a5f2e', '#663a1c'], c => { for (let i = 0; i < 7; i++) linha(c, i % 2 ? '#a86c36' : '#e2ac68', 2, `M-92 ${27 + i * 4}q40 ${i % 3 * 2 - 2} 90 0t94 0`); });
    corpo(c, 'M-94 50L94 50L90 70L-90 70Z', ['#ff8a8a', '#d8404e', '#9a2236', '#641226'], c => { for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#b02c3e' : '#ee5e66'; c.fillRect(-90 + i * 13, 58, 7, 12); } });
    corpo(c, 'M-26 24C-20 4 -32 -14 -36 -30C-42 -58 -22 -73 2 -73C26 -73 44 -58 38 -30C34 -14 22 4 28 24Z', ['#ffdca0', '#d3954e', '#9a5f2e', '#633819'], c => { for (const d of ['M-28 -44C-24 -20 -12 0 -16 26', 'M-14 -66C-20 -30 -2 -6 -6 26', 'M8 -70C2 -36 12 -8 6 26', 'M26 -56C22 -24 14 0 18 26']) linha(c, '#a96d37', 3, d); oval(c, -16, -50, 9, 13, '#fff0c8a0', 0, 0.4); linha(c, '#7a4622', 5, 'M-28 12Q0 20 30 12'); linha(c, '#ffd792', 2, 'M-26 8Q0 16 28 8'); });
    rosto(c, 2, -36, 0.68, 'tedio', 16); c.save(); c.translate(62, 40); c.rotate(-0.1); caixa(c, -22, -9, 40, 15, 2, '#fff7dc', 2); c.fillStyle = '#b02c3e'; c.font = '900 11px monospace'; c.textAlign = 'center'; c.fillText('PAGO', -2, 3); c.restore(); pintas(c, 26, -30, 36, 52, 6, ['#7a4622', '#f8d596'], 2.5, 5);
  },
  maquina(c) {
    corpo(c, 'M-24 -48L-14 -72L18 -72L28 -48Z', ['#ffffff', '#c6ccd8', '#8b93a6', '#575f74'], c => { for (let i = 0; i < 4; i++) linha(c, '#7a8296', 2.5, `M-24 ${-66 + i * 6}L28 ${-68 + i * 6}`); });
    corpo(c, 'M-62 -44Q-62 -52 -54 -52L56 -52Q64 -52 64 -44L64 62Q64 71 54 71L-52 71Q-62 71 -62 62Z', ['#9accff', '#4a86dc', '#2a56a4', '#173468'], c => {
      linha(c, '#1f4488', 4, 'M-70 -38L70 -38M-70 58L70 58'); linha(c, '#a8d4ff', 2, 'M-70 -35L70 -35M-70 61L70 61'); caixa(c, -44, -26, 92, 72, 6, '#e8a628'); caixa(c, -41, -23, 86, 60, 5, '#ffd76a'); caixa(c, -41, 34, 86, 9, 2, '#c8323e'); c.fillStyle = '#fff4c8'; c.fillRect(-38, -20, 80, 4); c.fillStyle = '#6a2a10'; c.font = '900 10px monospace'; c.textAlign = 'center'; c.fillText('EXTRA RUIM', 3, 42); c.fillStyle = '#d4ecff'; c.fillRect(-56, -44, 6, 96); c.fillRect(-47, -44, 3, 20);
      for (const [x, y, r] of [[56, 14, 6], [-54, 52, 7], [44, -44, 5]]) { oval(c, x, y, r, r * 0.8, '#8a4a28'); oval(c, x - 1, y - 1, r * 0.5, r * 0.4, '#d8804a'); }
    });
    c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * TAU / 40, r = i % 5 < 3 ? 26 : 19; c.lineTo(2 + Math.cos(a) * r, 5 + Math.sin(a) * r); } c.closePath(); c.strokeStyle = K; c.lineWidth = 6; c.stroke(); c.fillStyle = '#8b93a6'; c.fill(); oval(c, 1, 4, 17, 17, '#c6ccd8'); rosto(c, 2, 1, 0.5, 'louco', 13);
    linha(c, K, 13, 'M12 -70q16 4 14 20'); linha(c, '#e8a528', 8, 'M12 -70q16 4 14 20'); oval(c, 26, -46, 7, 9, '#e8a528', 3); oval(c, 24, -49, 2, 3, '#fff3c0');
  },
  batata(c) {
    corpo(c, 'M-118 8C-126 -34 -86 -62 -44 -58C-14 -56 4 -68 40 -64C92 -58 128 -26 122 14C116 52 76 68 36 62C10 58 -14 70 -48 66C-90 62 -112 40 -118 8Z', ['#ffe3a0', '#d9a658', '#a8743a', '#6b4422'], c => {
      pintas(c, 150, 0, 0, 122, 62, ['#f0c57a', '#b98246', '#8a5a2c', '#ffedbb'], 3, 11); for (const [x, y, r] of [[-86, -8, 7], [-60, 40, 6], [30, 46, 7], [92, -10, 7], [66, -42, 5], [-34, -44, 5], [98, 28, 4]]) { oval(c, x, y, r, r * 0.6, '#7a4c26'); linha(c, '#ffe9b0', 2, `M${x - r} ${y + r * 0.8}q${r} ${r * 0.6} ${r * 2} 0`); }
      corpo(c, 'M44 -70C66 -62 72 -40 60 -26C78 -22 104 -30 124 -20L130 -80Z', ['#fffbe0', '#ffeaa0', '#e8c66c', '#c49a44'], c => pintas(c, 30, 88, -46, 34, 26, ['#fff', '#e0bc60'], 3, 3), { borda: 5 });
    });
    linha(c, K, 14, 'M58 -24q-6 22 14 24q16 2 12 18'); linha(c, '#d9a658', 8, 'M58 -24q-6 22 14 24q16 2 12 18'); linha(c, '#ffe3a0', 3, 'M57 -22q-4 18 14 21'); for (const [x, y, g] of [[-100, -34, -0.7], [10, -64, 0.1]]) { c.save(); c.translate(x, y); c.rotate(g); linha(c, K, 9, 'M0 2Q-3 -8 3 -13'); linha(c, '#c9e88a', 4.5, 'M0 2Q-3 -8 3 -13'); c.restore(); }
    brilho(c, -76, -34, 17, 7, -0.5, 0.55); rosto(c, -22, 0, 0.92, 'nojo', 27);
  },
  cebola(c) {
    corpo(c, 'M-10 -74C-4 -52 -22 -44 -46 -36C-86 -22 -104 2 -98 28C-90 58 -48 70 0 70C48 70 92 58 98 28C104 2 86 -22 46 -36C24 -44 4 -50 14 -73Z', ['#ffd0e4', '#c65a94', '#8a2e6c', '#521848'], c => {
      for (const s of [-1, 1]) for (const [q, l] of [[104, 5], [76, 5], [46, 4], [18, 4]]) { const d = `M${s * 3} -52C${s * q * 0.35} -40 ${s * q} -18 ${s * q * 0.92} 20C${s * q * 0.85} 50 ${s * q * 0.4} 64 ${s * 4} 74`; c.save(); c.translate(2, 1); linha(c, '#6e1f56', l, d); c.restore(); linha(c, '#f3a3cc', l * 0.55, d); } pintas(c, 44, 0, 10, 94, 50, ['#ffc6de', '#9a3a78', '#e07ab0'], 3, 14);
      forma(c, [[-14, -80], [-26, -44], [-58, -30], [-28, -34], [-8, -46], [4, -36], [18, -46], [48, -30], [30, -44], [18, -80]], '#d99a4e'); linha(c, '#8a5426', 3, 'M-6 -76L-10 -48M2 -76L2 -44M9 -74L12 -48'); linha(c, '#ffd792', 2, 'M-10 -72L-15 -50');
    });
    corpo(c, 'M54 -26C84 -14 96 10 88 34L64 26C70 8 64 -10 50 -20Z', ['#fff', '#fbeaf4', '#e2bcd6', '#b487a8'], c => linha(c, '#d9a0c6', 3, 'M60 -18C80 -2 84 14 78 30'), { borda: 5 }); for (let i = 0; i < 9; i++) linha(c, '#cfa070', 2.5, `M${-14 + i * 3.6} 69q${(i - 4) * 2} 3 ${(i - 4) * 2.4} 7`); brilho(c, -62, -4, 9, 20, 0.5, 0.6); rosto(c, -8, 12, 0.98, 'triste', 27);
  },
  linguica(c) {
    for (const [x, y, g] of [[-140, 26, -0.5], [140, 22, 0.5]]) { c.save(); c.translate(x, y); c.rotate(g); linha(c, K, 12, 'M-7 -7L7 7M7 -7L-7 7'); linha(c, '#e9d9b0', 6, 'M-7 -7L7 7M7 -7L-7 7'); c.restore(); }
    corpo(c, 'M-134 18C-138 -8 -118 -24 -98 -14C-60 8 -30 14 2 12C40 10 72 -4 100 -22C122 -34 142 -14 134 10C118 48 58 68 2 68C-58 68 -118 50 -134 18Z', ['#ff9d7c', '#cc4a36', '#8f2626', '#56141e'], c => {
      const r = acaso(5); for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, x = u * 122, y = 40 - 34 * u * u + (r() - 0.5) * 44, q = 2 + r() * 4.5; oval(c, x, y, q * 1.3, q, r() > 0.45 ? '#ffd2b4' : '#8a1f24', 0, r() * 3); } for (const x of [-84, -44, 44, 84]) { const y = 40 - 34 * (x / 122) ** 2; linha(c, '#6a1720', 6, `M${x - 9} ${y + 17}L${x + 9} ${y - 17}`); linha(c, '#ffb48e', 2.5, `M${x - 12} ${y + 15}L${x + 6} ${y - 18}`); }
      linha(c, '#ffd9c0c0', 6, 'M-112 -2C-70 20 -30 26 2 25C36 24 62 16 88 2');
    });
    rosto(c, 0, 38, 0.72, 'louco', 20); linha(c, '#ffffffa0', 4, 'M-60 -34q8 -10 0 -20t2 -16M4 -26q8 -10 0 -20t2 -18M64 -36q8 -10 0 -18t2 -14');
  },
  peixe(c) {
    corpo(c, 'M84 -4L136 -50C128 -24 128 24 138 52L84 12Z', ['#ffd38a', '#ee8a3a', '#b8542a', '#74301e'], c => { for (const a of [-40, -22, -4, 14, 32]) linha(c, '#a8461f', 3, `M86 4L136 ${a * 1.2}`); });
    corpo(c, 'M-40 -44C-26 -76 24 -74 44 -40Z', ['#ffd38a', '#ee8a3a', '#b8542a', '#74301e'], c => { for (const a of [-24, -8, 8, 22]) linha(c, '#a8461f', 3, `M${a} -36L${a - 6} -72`); }); corpo(c, 'M-10 40C-4 70 24 74 36 66L28 36Z', ['#ffd38a', '#ee8a3a', '#b8542a', '#74301e'], c => { for (const a of [2, 14, 24]) linha(c, '#a8461f', 3, `M${a} 36L${a + 6} 72`); });
    corpo(c, 'M-134 6C-122 -34 -70 -54 -16 -52C40 -50 78 -26 100 4C78 34 36 52 -18 52C-74 52 -122 40 -134 6Z', ['#dff6ff', '#7fb8d8', '#4a7fae', '#28486f'], c => {
      const g = c.createLinearGradient(0, 4, 0, 54); g.addColorStop(0, '#fff4e000'); g.addColorStop(1, '#fff4e0'); c.fillStyle = g; c.fillRect(-140, 0, 260, 60);
      for (let l = 0; l < 7; l++) for (let i = 0; i < 12; i++) { const x = -48 + i * 13 + (l % 2) * 6.5, y = -42 + l * 13; linha(c, '#35689a', 2.6, `M${x} ${y - 7}q9 7 0 14`); linha(c, '#e6fbff', 1.6, `M${x - 3} ${y - 5}q7 5 1 10`); }
      linha(c, '#28486f', 5, 'M-60 -46C-44 -20 -44 22 -60 48'); linha(c, '#cdeeff', 3, 'M-64 -44C-48 -20 -48 22 -64 46'); linha(c, '#ffb85a', 4, 'M-44 2Q20 -12 92 4'); pintas(c, 26, -92, 10, 30, 26, ['#a9d9f0', '#3f73a2'], 3, 7);
    });
    corpo(c, 'M-24 8C-2 2 18 14 22 30C2 34 -18 26 -24 8Z', ['#ffd38a', '#ee8a3a', '#b8542a', '#74301e'], c => { for (const a of [12, 20, 28]) linha(c, '#a8461f', 2.5, `M-20 10L18 ${a + 2}`); }, { borda: 5, fundura: 0.5 });
    oval(c, -92, -10, 15, 15, '#fffdf0', 3); oval(c, -94, -8, 7, 8, K); oval(c, -97, -12, 2.6, 2.6, '#fff'); linha(c, K, 6, 'M-112 -26L-76 -30'); linha(c, K, 5, 'M-130 14Q-112 12 -104 24'); linha(c, '#e88a9a', 5, 'M-131 8Q-124 4 -118 6'); caixa(c, 24, -28, 40, 20, 2, '#fff7dc', 2.5); c.fillStyle = '#7a4622'; for (const y of [-22, -17, -12]) c.fillRect(30, y, y === -12 ? 16 : 28, 2.5);
  },
  queijo(c) {
    corpo(c, 'M-122 22L92 -62L126 -24L126 40L-122 66Z', ['#fff3a8', '#ffcf48', '#e29a22', '#a8641a'], c => {
      forma(c, [[-126, 22], [94, -66], [130, -24], [-122, 30]], '#fff0a0'); forma(c, [[-60, 2], [94, -58], [112, -40], [-30, 10]], '#fffac8'); linha(c, '#c47c1c', 4, 'M-122 30L128 -22'); linha(c, '#fffbe0', 2, 'M-122 27L126 -26');
      for (const [x, y, rx, ry] of [[-70, 44, 15, 12], [44, 38, 19, 14], [96, 4, 14, 13], [92, 46, 11, 8], [-20, 58, 11, 7], [16, 8, 8, 6], [-98, 38, 7, 6]]) { oval(c, x, y, rx, ry, '#b8701a'); oval(c, x + 2, y + 2, rx * 0.8, ry * 0.78, '#e09a24'); linha(c, '#fff6b8', 3, `M${x - rx * 0.8} ${y + ry * 0.7}Q${x} ${y + ry * 1.45} ${x + rx * 0.85} ${y + ry * 0.6}`); } for (const [x, y, rx, ry] of [[36, -36, 12, 4], [80, -40, 9, 3.5], [-24, -8, 10, 3.5]]) { oval(c, x, y, rx, ry, '#d79a30', 0, -0.3); oval(c, x + 1, y + 1, rx * 0.7, ry * 0.6, '#f0be50', 0, -0.3); }
      pintas(c, 70, 10, 20, 116, 44, ['#ffe27a', '#d98f20', '#fff6be'], 3, 21); for (const [x, y] of [[116, 26], [-108, 58]]) pintas(c, 16, x, y, 12, 9, ['#7fae7a', '#a9cf9a', '#4f8464'], 4, x);
    }); rosto(c, -18, 32, 0.84, 'bravo', 25);
  },
  ovo(c) {
    corpo(c, 'M-92 40C-60 28 60 28 92 40C100 58 58 72 0 72C-58 72 -100 58 -92 40Z', ['#e2c07a', '#a9803e', '#74522a', '#46301a'], c => { const r = acaso(3); for (let i = 0; i < 46; i++) { const x = r() * 190 - 95, y = 34 + r() * 36, a = (r() - 0.5) * 0.9; linha(c, ['#d8b060', '#8a6430', '#f0d898', '#5e421f'][i % 4], 3, `M${x} ${y}l${Math.cos(a) * 36} ${Math.sin(a) * 18}`); } });
    corpo(c, 'M0 -73C34 -72 58 -30 58 6C58 38 34 56 0 56C-34 56 -58 38 -58 6C-58 -30 -34 -72 0 -73Z', ['#f4f0ff', '#b9b4cc', '#80799c', '#4c4668'], c => {
      pintas(c, 110, 0, -4, 56, 60, ['#d9d5e8', '#8f88ac', '#6a6388', '#ffffff'], 3, 31); for (const [x, y, r] of [[-34, -26, 7], [30, -42, 6], [42, 6, 8], [-42, 22, 6], [6, -58, 4], [24, 42, 5]]) { oval(c, x, y, r, r * 0.8, '#7a7398'); oval(c, x + 1, y + 1.5, r * 0.65, r * 0.5, '#9d97b8'); } linha(c, '#4c4668', 4, 'M-20 -70L-8 -52L-22 -42L-8 -30'); linha(c, '#f4f0ff', 2, 'M-23 -68L-11 -52L-25 -42'); linha(c, '#4c4668', 3, 'M58 -14L44 -10L48 0');
    }); for (const s of [-1, 1]) corpo(c, `M${s * 26} -54C${s * 34} -70 ${s * 50} -74 ${s * 56} -70C${s * 58} -56 ${s * 50} -42 ${s * 42} -38Z`, ['#d9d5e8', '#8f88ac', '#6a6388', '#4c4668'], null, { borda: 6, fundura: 0.5 }); for (let i = 0; i < 9; i++) linha(c, i % 2 ? '#d8b060' : '#8a6430', 4, `M${-80 + i * 20} ${52 + i % 3 * 5}q14 -6 28 ${i % 2 ? 4 : -2}`); rosto(c, 0, 0, 0.88, 'medo', 21);
  },
  tomate(c) {
    corpo(c, 'M0 -50C28 -64 74 -56 88 -22C102 20 66 70 0 71C-66 70 -102 20 -88 -22C-74 -56 -28 -64 0 -50Z', ['#ffb49a', '#ea4634', '#ae1f28', '#6e101e'], c => { for (const d of ['M-30 -58C-66 -24 -60 40 -26 72', 'M30 -58C66 -24 60 40 26 72']) { linha(c, '#c22a2a', 7, d); linha(c, '#ff7a60', 2.5, d); } pintas(c, 60, 0, 10, 84, 54, ['#ff8a6a', '#c42a2c', '#ffd0b8'], 3, 13); });
    c.save(); c.translate(0, -46); for (const [g, l] of [[-1.45, 54], [-0.75, 46], [0, 30], [0.75, 46], [1.45, 54]]) { c.save(); c.rotate(g); corpo(c, `M-8 4C-12 ${-l * 0.5} -4 ${-l * 0.8} 2 ${-l}C8 ${-l * 0.7} 12 ${-l * 0.4} 8 4Z`, ['#b4e878', '#5fae42', '#357a34', '#1f4e28'], c => linha(c, '#d2f59a', 2, `M0 0L2 ${-l * 0.8}`), { borda: 6, fundura: 0.4 }); c.restore(); } c.restore(); brilho(c, -56, -18, 11, 19, 0.5, 0.8); rosto(c, 0, 10, 1.05, 'bravo', 29);
  },
  cogumelo(c) {
    corpo(c, 'M-34 0C-26 26 -42 48 -36 66Q0 78 36 66C42 48 26 26 34 0Z', ['#fffdf0', '#f0dfbe', '#c9a884', '#8a684e'], c => { for (let i = 0; i < 6; i++) linha(c, '#d6b890', 2.5, `M${-26 + i * 10} 8q${(i - 2.5) * 2} 26 ${(i - 2.5) * 2} 60`); pintas(c, 20, 0, 40, 30, 24, ['#fff', '#cbab84'], 3, 2); }); corpo(c, 'M-100 14C-60 26 60 26 100 14L70 4L-70 4Z', ['#fff4d8', '#e2c49a', '#a8825e', '#6f5040'], c => { for (let i = 0; i < 22; i++) linha(c, '#9a7452', 2.5, `M${-90 + i * 8.6} 4L${-100 + i * 9.6} 24`); }, { borda: 6 });
    corpo(c, 'M-104 14C-106 -40 -60 -73 0 -73C60 -73 106 -40 104 14C60 2 -60 2 -104 14Z', ['#ff9a8a', '#dc3440', '#98192e', '#5a0e22'], c => { for (const [x, y, rx, ry, g] of [[-62, -24, 17, 14, -0.4], [-8, -50, 19, 13, 0], [52, -32, 17, 15, 0.4], [18, -12, 10, 7, 0], [-30, -4, 9, 6, 0], [86, -4, 9, 11, 0.5], [-92, 2, 7, 9, -0.3]]) { oval(c, x + 2, y + 3, rx, ry, '#8a1428', 0, g); oval(c, x, y, rx, ry, '#fff6e6', 0, g); oval(c, x + 2, y + 3, rx * 0.7, ry * 0.6, '#ecd2bc', 0, g); oval(c, x - 2, y - 2, rx * 0.6, ry * 0.5, '#fff', 0, g); } pintas(c, 44, 0, -30, 92, 38, ['#ff7a70', '#b0222e'], 3, 15); });
    brilho(c, -52, -52, 15, 5, -0.6, 0.6); linha(c, '#5a2a1c', 4, 'M-22 24Q-14 18 -6 24M22 24Q14 18 6 24'); rosto(c, 0, 34, 0.62, 'louco', 17); forma(c, [[-14, 62], [0, 66], [14, 62], [14, 72], [0, 67], [-14, 72]], '#2a4a8a', 2);
  },
  slime(c) {
    corpo(c, 'M-104 62C-112 44 -94 40 -88 20C-80 -40 -44 -73 2 -73C50 -73 82 -38 88 18C92 38 112 42 106 60C100 72 74 66 60 70C40 76 20 66 0 70C-24 76 -46 66 -64 70C-84 74 -100 72 -104 62Z', ['#eaffd8', '#86df72', '#3fa24c', '#1f6338'], c => { oval(c, 6, 10, 58, 52, '#b2f59a90'); oval(c, 10, 18, 40, 36, '#d2ffbe80'); for (const [x, y, r] of [[-58, 20, 9], [54, -14, 11], [62, 34, 7], [-40, -34, 7], [24, -50, 6], [-70, 48, 5], [36, 52, 8]]) { oval(c, x, y, r, r, '#2f8a44'); oval(c, x, y, r - 2, r - 2, '#a4f08e'); oval(c, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#fff'); } c.save(); c.globalAlpha = 0.75; caixa(c, 26, 14, 26, 14, 6, '#fff4dc', 2); oval(c, 26, 15, 6, 6, '#fff4dc', 2); oval(c, 52, 27, 6, 6, '#fff4dc', 2); c.restore(); });
    brilho(c, -42, -36, 12, 22, 0.6, 0.9); rosto(c, -4, 6, 1, 'nojo', 27); oval(c, -72, 72, 9, 3, '#3fa24c');
  },
  mimico(c) {
    corpo(c, 'M-132 -30C-120 -50 -92 -46 -70 -38C-20 -52 50 -54 98 -42C140 -30 146 26 108 42C60 58 -20 52 -70 40C-96 48 -124 44 -134 26C-124 12 -126 -8 -132 -30Z', ['#ffd2da', '#ec6a86', '#aa2f52', '#661a38'], c => { linha(c, '#aa2f52', 8, 'M-120 0Q0 -12 116 0'); linha(c, '#ffb8c6', 3, 'M-120 -4Q0 -16 112 -4'); const r = acaso(9); for (let i = 0; i < 90; i++) { const x = -110 + r() * 230, y = -40 + r() * 84; oval(c, x + 1, y + 1.5, 4, 3, '#b83a5a'); oval(c, x, y, 3.4, 2.6, '#ffa6b6'); } for (const [x, y] of [[70, -24], [40, 26], [-50, 22]]) { oval(c, x, y, 13, 9, '#c24a68'); oval(c, x - 1, y - 1, 9, 6, '#f28ca2'); } }); linha(c, '#e6fbffc0', 5, 'M112 38q4 14 -2 26M84 48q3 8 0 16'); brilho(c, -30, -34, 26, 5, -0.05, 0.7);
    for (const [x, y, g] of [[-128, -30, 0.3], [-126, -8, 0], [-128, 16, -0.2]]) { c.save(); c.translate(x, y); c.rotate(g); forma(c, [[-10, -9], [16, 0], [-10, 9]], '#fff6d8', 3); c.restore(); } oval(c, 4, -8, 15, 14, '#fff6c8', 3); oval(c, 6, -7, 5, 10, K); oval(c, 2, -12, 3, 3, '#fff');
  },
  minotauro(c) {
    for (const [a, b, s] of [[58, 12, 3], [-58, 14, 5], [0, -10, 7]]) { c.save(); c.translate(a, b); corpo(c, 'M-60 4C-62 -34 -30 -58 4 -56C40 -54 62 -26 60 6C58 40 28 58 -4 56C-38 54 -58 34 -60 4Z', ['#f29a7a', '#b8442f', '#782420', '#481218'], c => { const g = c.createRadialGradient(0, 0, 16, 0, 0, 58); g.addColorStop(0, '#d9634a'); g.addColorStop(1, '#8a2a24'); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); for (let i = 0; i < 11; i++) { const q = i * 0.57 + s, d = `M${Math.cos(q) * 24} ${Math.sin(q) * 22}Q${Math.cos(q + 0.25) * 38} ${Math.sin(q + 0.25) * 34} ${Math.cos(q + 0.05) * 56} ${Math.sin(q + 0.05) * 52}`; linha(c, '#5e1a1c', 6, d); linha(c, '#ffdcc4', 3, d); } pintas(c, 46, 0, 0, 54, 50, ['#ff9a7c', '#6e1f1e', '#ffc4a4'], 3, s); }, { borda: 8 }); oval(c, 0, 0, 23, 21, '#fff6e2', 4); oval(c, 2, 2, 19, 17, '#dcb898'); oval(c, -1, -1, 18, 16, '#fff9ec'); oval(c, 0, 0, 9, 8, '#a8604e'); oval(c, -1, -1, 6, 5, '#e09a84'); c.restore(); }
    brilho(c, -26, -48, 13, 4, -0.4, 0.6); for (const s of [-1, 1]) { linha(c, K, 15, `M${s * 34} -50Q${s * 60} -50 ${s * 58} -70`); linha(c, '#f2e2c0', 8, `M${s * 34} -50Q${s * 60} -50 ${s * 58} -68`); linha(c, '#fffbe8', 3, `M${s * 36} -53Q${s * 57} -53 ${s * 56} -66`); }
  },
  dragao(c) {
    corpo(c, 'M-98 -34C-104 24 -54 66 14 64C66 62 112 44 138 12C94 24 40 10 14 -18C2 -34 2 -50 -14 -58C-44 -72 -92 -66 -98 -34Z', ['#ffb27c', '#ea3a2a', '#a4161f', '#640a18'], c => { for (let l = 0; l < 6; l++) for (let i = 0; i < 14; i++) { const x = -96 + i * 17 + (l % 2) * 8, y = -50 + l * 20 + i * 2.6; linha(c, '#8e121c', 3, `M${x} ${y}q7 9 14 0`); linha(c, '#ff8a5a', 1.8, `M${x + 2} ${y - 3}q5 6 10 0`); } linha(c, '#ffc08ae0', 7, 'M-80 -30C-78 6 -40 40 10 46'); });
    corpo(c, 'M-86 -48C-84 -62 -60 -70 -46 -66C-34 -64 -22 -58 -18 -50C-34 -54 -40 -44 -50 -46C-62 -48 -70 -40 -86 -48Z', ['#c4f088', '#5fae42', '#357a34', '#1f4e28'], null, { borda: 7, fundura: 0.5 }); linha(c, K, 15, 'M-54 -60Q-60 -74 -42 -73'); linha(c, '#6fbe4a', 8, 'M-54 -60Q-60 -73 -42 -72'); for (const [cor, k] of [['#ff7a2a', 1], ['#ffc24a', 0.66], ['#fff4b0', 0.34]]) { c.save(); c.translate(132, 10); c.scale(k, k); c.fillStyle = cor; c.fill(P('M-14 8C-26 -14 -8 -24 -10 -46C6 -36 8 -26 8 -20C14 -26 14 -32 13 -38C26 -18 18 10 0 14Z')); c.restore(); } rosto(c, -46, -16, 0.88, 'bravo', 23); linha(c, '#fff', 5, 'M-32 34q8 6 16 4');
  },
  livro(c) {
    for (let i = 0; i < 6; i++) { const y = 50 - i * 17, q = i * 3; corpo(c, `M${-112 + q} ${y}C${-70} ${y - 12} ${-34} ${y + 8} 0 ${y - 4}C34 ${y - 14} 70 ${y + 6} ${112 - q} ${y - 4}L${116 - q} ${y + 12}C70 ${y + 22} 34 ${y + 4} 0 ${y + 13}C-34 ${y + 24} -70 ${y + 6} ${-114 + q} ${y + 17}Z`, i % 2 ? ['#fff3c4', '#f2c670', '#c98a3a', '#8a5426'] : ['#fffbe6', '#f8dc9a', '#d9a656', '#9a6430'], c => { for (let n = 0; n < 9; n++) linha(c, '#b9803f', 2, `M${-96 + n * 23} ${y + 4 + n % 3 * 3}l${13} ${n % 2 ? 1 : -1}`); pintas(c, 24, 0, y + 6, 110, 12, ['#fff9dc', '#b97a34'], 3, i + 2); }, { borda: 6, fundura: 0.6 }); }
    corpo(c, 'M-100 -48C-66 -64 -30 -46 0 -58C32 -72 70 -54 100 -60L96 -40C66 -34 34 -50 2 -38C-32 -28 -66 -44 -98 -30Z', ['#fff8d8', '#f0b95a', '#c07a30', '#7e4a20'], c => { linha(c, '#8a4a1c', 3, 'M-80 -46h26M-46 -46h18M20 -52h30M58 -52h24'); pintas(c, 16, 0, -50, 90, 10, ['#fff', '#a8622a'], 3, 4); }); corpo(c, 'M48 -58L66 -60L68 -14L58 -24L50 -12Z', ['#ff9a9a', '#d8404e', '#9a2236', '#641226'], null, { borda: 5, fundura: 0.5 }); rosto(c, -12, 4, 0.92, 'bravo', 26); for (let i = 0; i < 5; i++) forma(c, [[-30 + i * 9, 24], [-21 + i * 9, 24], [-25.5 + i * 9, 34]], '#fff', 1.5);
  },
  espantalho(c) {
    for (const [d, f] of [['M34 -40C92 -66 126 -44 142 -60C132 -14 92 16 40 14Z', 1], ['M34 40C84 66 120 40 140 62C104 80 60 74 30 56Z', 2]]) corpo(c, d, ['#e2f7a0', '#8cc452', '#4e8a38', '#2c5a2a'], c => { for (let i = 0; i < 5; i++) linha(c, '#4a8436', 2.5, f === 1 ? `M40 ${-30 + i * 9}Q90 ${-40 + i * 9} 134 ${-52 + i * 7}` : `M36 ${42 + i * 7}Q84 ${58 + i * 5} 136 ${58 + i * 4}`); });
    corpo(c, 'M-138 4C-130 -28 -80 -44 -14 -44C44 -44 76 -30 78 2C78 34 42 48 -14 48C-80 48 -130 36 -138 4Z', ['#fff6a8', '#ffcb3c', '#dc8e1c', '#98581a'], c => { c.fillStyle = '#b9741a'; c.fillRect(-140, -50, 230, 100); for (let l = 0; l < 7; l++) for (let i = 0; i < 15; i++) { const x = -132 + i * 15 + (l % 2) * 5, y = -46 + l * 14 + Math.sin(i / 3) * 1.5, cor = (i * 7 + l * 3) % 9 ? '#ffcb3c' : '#fff0b0'; caixa(c, x, y, 13, 12, 5, '#e29c22'); caixa(c, x, y, 12, 9.5, 4.5, cor); c.fillStyle = '#fffbd8'; c.fillRect(x + 2.5, y + 2, 5, 2.5); } });
    linha(c, '#e8c98a', 3, 'M-136 0q-10 -8 -8 -18M-137 4q-12 0 -10 6M-136 8q-10 8 -6 18'); corpo(c, 'M44 -38C100 -30 124 10 140 6C126 44 76 54 34 44C60 24 62 -10 44 -38Z', ['#eafab0', '#a4d65e', '#5e9a3e', '#34642c'], c => { for (let i = 0; i < 5; i++) linha(c, '#5c9a3c', 2.5, `M${56 + i * 2} ${-26 + i * 15}Q96 ${0 + i * 8} 134 ${6 + i * 3}`); }); caixa(c, -62, -30, 66, 48, 12, '#ffd968', 3); rosto(c, -29, -10, 0.8, 'medo', 19);
  },
  morcego(c) {
    corpo(c, 'M-20 6C-40 -14 -66 -8 -84 -30C-96 -44 -112 -40 -128 -56C-132 -22 -128 14 -116 44C-104 30 -92 34 -86 50C-74 34 -58 38 -50 54C-40 38 -26 34 -12 34Z', ['#c98ae0', '#7e4a9c', '#4c2a6e', '#2a1646'], c => { for (const d of ['M-18 14C-60 -10 -100 -20 -126 -52', 'M-18 18C-60 8 -96 14 -114 40', 'M-16 22C-46 20 -70 28 -84 46', 'M-14 26C-30 30 -44 36 -50 50']) { linha(c, '#3a1e58', 6, d); linha(c, '#d9a6ec', 2.5, d); } });
    corpo(c, 'M-30 8C-26 -30 14 -54 56 -44C88 -36 96 -4 84 20C70 50 20 62 -8 46C-24 38 -32 26 -30 8Z', ['#ffd99a', '#d98a3c', '#98521f', '#5e2c16'], c => { pintas(c, 90, 30, 4, 60, 46, ['#ffbe6a', '#8a4818', '#ffe9b8', '#b8662a'], 4, 17); linha(c, '#6e3614', 4, 'M10 -34q14 8 12 26M46 -40q10 16 2 34M70 -24q0 18 -14 30'); linha(c, '#ffeab8', 4, 'M-10 -10C2 -30 24 -38 46 -36'); });
    linha(c, K, 24, 'M82 22L112 44'); linha(c, '#fff3d8', 14, 'M80 22L112 44'); for (const [x, y] of [[122, 42], [112, 55]]) oval(c, x, y, 10, 10, '#fff3d8', 4); oval(c, 114, 46, 9, 8, '#fff3d8'); linha(c, '#fff', 4, 'M88 24L108 38'); rosto(c, 26, 4, 0.8, 'triste', 20);
  },
  esqueleto(c) {
    corpo(c, 'M-86 -22C-96 -44 -126 -46 -134 -26C-142 -10 -130 -2 -124 2C-136 10 -140 28 -126 38C-108 50 -92 36 -84 20C-40 12 40 12 84 20C92 36 108 50 126 38C140 28 136 10 124 2C130 -2 142 -10 134 -26C126 -46 96 -44 86 -22C40 -14 -40 -14 -86 -22Z', ['#ffffff', '#f3ead2', '#c4b194', '#82705e'], c => { pintas(c, 60, 0, 0, 130, 40, ['#fffdf2', '#cdbb9a', '#a8957a'], 3, 23); linha(c, '#a8957a', 3, 'M-70 -10l12 8l-6 8M64 14l-10 -8l8 -8M-114 -28q10 4 8 14M112 30q-10 -4 -8 -14'); const p = P('M-36 -20C-20 -8 20 -10 38 -20L34 22C16 12 -16 12 -34 22Z'); c.fillStyle = '#7e2436'; c.fill(p); c.save(); c.clip(p); oval(c, 0, 2, 34, 10, '#d8566a'); oval(c, -6, -2, 20, 5, '#ff9aa6'); pintas(c, 20, 0, 2, 32, 9, ['#ffd2d6', '#8e2c40'], 3, 3); c.restore(); });
    brilho(c, -112, -30, 9, 5, -0.4, 0.9); brilho(c, 102, -32, 9, 5, -0.4, 0.9); linha(c, K, 11, 'M-60 -26Q0 -50 60 -26'); linha(c, '#4a8ae0', 6, 'M-60 -26Q0 -50 60 -26'); for (const s of [-1, 1]) { oval(c, s * 112, 4, 6, 7, K); oval(c, s * 112 - 2, 2, 2, 2, '#fff'); } linha(c, '#8fd6ff', 5, 'M-20 -58l-3 10M4 -64l0 10M28 -58l4 10');
  }
};

// ================= já preparados, cabem em 56 x 56 =================
const PEDACO = {
  planta(c) { corpo(c, 'M-11 -26L7 -28L14 -12L10 0L15 14L8 27L-10 25L-14 10L-9 -2L-15 -14Z', ['#b9ea72', '#6cba45', '#3f8a37', '#26602c'], c => { linha(c, '#e2fbaa', 3.5, 'M-1 -26L0 26'); for (const y of [-14, 0, 14]) linha(c, '#b6e678', 2, `M0 ${y + 4}L-11 ${y - 4}M0 ${y + 4}L11 ${y - 4}`); }, { borda: 6, fundura: 0.4 }); },
  carne(c) { corpo(c, 'M-24 -10L-8 -23L24 -18L24 10L10 23L-24 17Z', ['#ff9a88', '#d2403f', '#92222f', '#5c1220'], c => { forma(c, [[-26, -10], [-8, -25], [26, -19], [10, -6]], '#ef6c60'); linha(c, '#ffe2d0', 3, 'M-18 -11Q-6 -19 4 -16T20 -17'); linha(c, '#7a1826', 3, 'M10 -6L10 24'); linha(c, '#ffd2c2', 3, 'M-20 2Q-10 -4 -2 4T8 6M-18 12Q-8 8 2 14M16 -4L18 10'); pintas(c, 16, -4, 6, 18, 12, ['#ffb0a0', '#a82a36'], 2.5, 3); }, { borda: 6, fundura: 0.4 }); },
  vampiro(c) { corpo(c, 'M4 -27C24 -14 22 24 -4 23C-24 20 -14 -12 4 -27Z', ['#fffdf2', '#f2e4cf', '#cdb0b8', '#8f7490'], c => { linha(c, '#b58cba', 3, 'M5 -22Q16 0 4 20'); linha(c, '#fff', 3, 'M-6 -6Q-12 6 -7 16'); }, { borda: 6, fundura: 0.4 }); for (const a of [-6, 5]) { oval(c, a, 2, 3, 3.5, K); oval(c, a - 1, 1, 1, 1, '#fff'); } linha(c, K, 2.5, 'M-10 -4L-3 -1M9 -4L2 -1'); },
  assombracao(c) { corpo(c, 'M-20 -8L-2 -26L22 -10L18 16L-2 26L-20 14Z', ['#e9fbff', '#9fdcf5', '#63aed2', '#35749c'], c => { forma(c, [[-22, -9], [-2, -28], [8, -6], [-6, 4]], '#e4fbff'); forma(c, [[8, -6], [24, -12], [18, 18], [0, 28]], '#6fb6d8'); linha(c, '#fff', 2.5, 'M-20 -8L-6 4L8 -6M-6 4L-2 24'); }, { borda: 6, fundura: 0.4 }); oval(c, -10, 10, 2.6, 3.2, K); oval(c, 0, 9, 2.6, 3.2, K); },
  papelada(c) { for (const [a, b, cor, luz] of [[-11, 7, '#d3954e', '#ffdca0'], [10, 9, '#d8404e', '#ff9a9a'], [0, -10, '#f0dcae', '#fffbe6']]) { c.beginPath(); c.arc(a, b, 10, 0.4, 5.4); c.lineCap = 'round'; c.strokeStyle = K; c.lineWidth = 12; c.stroke(); c.strokeStyle = cor; c.lineWidth = 7; c.stroke(); c.beginPath(); c.arc(a - 1, b - 1, 10, 2.6, 4.8); c.strokeStyle = luz; c.lineWidth = 2.5; c.stroke(); } },
  maquina(c) { corpo(c, 'M0 -28C10 -10 20 -2 20 9C20 21 10 28 0 28C-10 28 -20 21 -20 9C-20 -2 -10 -10 0 -28Z', ['#fff0a8', '#e8a528', '#a86a18', '#6a3e12'], c => { oval(c, 5, 15, 11, 7, '#ffd36a'); oval(c, -7, 6, 4, 9, '#fffbe0', 0, 0.3); }, { borda: 6, fundura: 0.5 }); },
  batata(c) { for (const [x, y, g] of [[-9, 4, -0.35], [9, 5, 0.3], [0, -4, -0.05]]) { c.save(); c.translate(x, y); c.rotate(g); corpo(c, 'M-6 -25L6 -25L6 24L-6 24Z', ['#fff6c0', '#ffd66a', '#dc9c34', '#9a6420'], c => { c.fillStyle = '#fff2b0'; c.fillRect(-6, -26, 4, 52); pintas(c, 8, 0, 0, 5, 22, ['#fffbe0', '#d8963a'], 2.5, x + 12); }, { borda: 5, fundura: 0.35 }); c.restore(); } },
  cebola(c) { for (const [r, cor, luz] of [[25, '#a83c82', '#f3a3cc'], [18, '#f6e2f0', '#fff'], [11, '#d38ac0', '#fbeaf4']]) { oval(c, 0, 0, r, r * 0.86, cor, r === 25 ? 3 : 0); c.beginPath(); c.ellipse(-1, -1, r - 3, (r - 3) * 0.86, 0, 2.6, 5); c.strokeStyle = luz; c.lineWidth = 2.5; c.stroke(); } oval(c, 0, 0, 5, 4, '#fff6fb'); oval(c, 0, 0, 22, 19, '#00000000'); },
  linguica(c) { corpo(c, 'M-20 -12C-10 -22 10 -22 20 -12L20 8C10 20 -10 20 -20 8Z', ['#ff9d7c', '#b83a2e', '#7e2024', '#50121c'], null, { borda: 6, fundura: 0.4 }); oval(c, 0, -10, 20, 10, '#7e2024', 1); oval(c, 0, -11, 17, 8, '#e2705a'); pintas(c, 16, 0, -11, 14, 6, ['#ffe0c8', '#a82a30', '#ffb89a'], 3.5, 6); linha(c, '#ffc4a4', 2.5, 'M-15 2Q-8 9 0 10'); },
  peixe(c) { corpo(c, 'M-24 6C-22 -14 -4 -24 14 -20C28 -16 28 8 16 16C2 24 -22 22 -24 6Z', ['#fff6ee', '#ffc9b0', '#ea8a72', '#a84e48'], c => { for (const d of ['M-14 -14Q-4 0 -14 20', 'M-2 -22Q10 0 -2 24', 'M11 -22Q22 0 10 22']) linha(c, '#fff3ea', 3.5, d); }, { borda: 6, fundura: 0.4 }); linha(c, '#5a8fb8', 5, 'M-23 8C-20 20 0 22 14 16'); linha(c, '#cdeeff', 1.8, 'M-20 12C-14 19 0 19 10 16'); },
  queijo(c) { corpo(c, 'M-24 -4L4 -22L24 -10L24 10L-2 22L-24 14Z', ['#fff3a8', '#ffcf48', '#e29a22', '#a8641a'], c => { forma(c, [[-26, -4], [4, -24], [26, -10], [-2, 6]], '#fff2a4'); linha(c, '#d08c20', 2, 'M-24 -3L-2 6L24 -9M-2 6L-2 22'); for (const [x, y, r] of [[-14, 9, 4], [10, 6, 5], [4, -10, 3.5], [18, 0, 2.5]]) { oval(c, x, y, r, r * 0.8, '#b8701a'); oval(c, x + 1, y + 1, r * 0.6, r * 0.5, '#e8a83a'); } }, { borda: 6, fundura: 0.4 }); },
  ovo(c) { corpo(c, 'M-24 4C-28 -12 -14 -22 -2 -18C10 -26 26 -14 23 0C30 12 16 24 4 19C-8 26 -24 20 -24 4Z', ['#ffffff', '#fdf6e6', '#dcd0c4', '#9d8f8e'], null, { borda: 6, fundura: 0.4 }); oval(c, 1, -1, 12, 11, '#d9841c'); oval(c, 0, -2, 11, 10, '#ffbe2e'); oval(c, -4, -6, 4, 3, '#fff4c0'); },
  tomate(c) { corpo(c, 'M-25 -6L25 -6C25 12 14 24 0 24C-14 24 -25 12 -25 -6Z', ['#ff9a80', '#dc3a30', '#a01c26', '#64101c'], null, { borda: 6, fundura: 0.4 }); oval(c, 0, -7, 24, 9, '#c42a2c', 1); oval(c, 0, -7, 20, 6.5, '#ff8468'); for (const a of [-12, -4, 4, 12]) oval(c, a, -7 + Math.abs(a) * 0.05, 2, 3, '#ffeeb0'); linha(c, '#ffc4b0', 2.5, 'M-18 6Q-14 14 -7 18'); },
  cogumelo(c) { corpo(c, 'M-25 0C-25 -18 -12 -26 0 -26C12 -26 25 -18 25 0L10 2L9 24L-9 24L-10 2Z', ['#fffdf0', '#f4e4c8', '#cdb090', '#8e7058'], c => { linha(c, '#c9a884', 2.5, 'M-16 -1Q-10 -10 0 -10T16 -1M0 -8L0 20'); }, { borda: 6, fundura: 0.4 }); linha(c, '#dc3440', 5, 'M-23 -2C-22 -17 -11 -23 0 -23C11 -23 22 -17 23 -2'); linha(c, '#ff9a8a', 2, 'M-20 -8C-16 -18 -9 -21 0 -22'); },
  slime(c) { corpo(c, 'M-20 -16Q-20 -22 -14 -22L14 -22Q20 -22 20 -16L20 16Q20 22 14 22L-14 22Q-20 22 -20 16Z', ['#eaffd8', '#86df72', '#3fa24c', '#1f6338'], c => { oval(c, 2, 4, 13, 12, '#c2ffae90'); oval(c, 12, 12, 3, 3, '#d8ffcc'); }, { borda: 6, fundura: 0.5 }); caixa(c, -14, -17, 10, 5, 2, '#fff'); oval(c, -5, 3, 3, 3.6, K); oval(c, 7, 3, 3, 3.6, K); },
  mimico(c) { corpo(c, 'M-25 -4C-22 -18 0 -20 14 -16C28 -12 28 10 14 15C-2 20 -24 16 -25 -4Z', ['#ffd2da', '#ec6a86', '#aa2f52', '#661a38'], c => { linha(c, '#b83a5a', 3, 'M-22 0Q0 -6 22 0'); pintas(c, 22, 0, 0, 22, 14, ['#ffb8c6', '#c24a68'], 3.5, 4); }, { borda: 6, fundura: 0.4 }); },
  minotauro(c) { corpo(c, 'M-25 0C-25 -16 -12 -24 0 -24C14 -24 25 -14 25 0C25 16 12 24 0 24C-14 24 -25 14 -25 0Z', ['#f29a7a', '#b8442f', '#782420', '#481218'], c => { for (let i = 0; i < 8; i++) { const a = i * 0.785; linha(c, '#ffdcc4', 2.5, `M${Math.cos(a) * 12} ${Math.sin(a) * 12}L${Math.cos(a + 0.3) * 23} ${Math.sin(a + 0.3) * 23}`); } }, { borda: 6, fundura: 0.4 }); oval(c, 0, 0, 10, 9, '#fff6e2', 2); oval(c, 0, 0, 4, 4, '#c47c68'); },
  dragao(c) { for (const [a, b] of [[-10, 7], [10, 9], [0, -10]]) { oval(c, a, b, 11, 10, '#c4201e', 3); oval(c, a - 1, b - 1, 8, 7, '#f0503a'); oval(c, a, b, 4.5, 4, '#ffd9a0'); c.fillStyle = '#fff6d0'; c.fillRect(a - 3, b - 1, 2, 2); c.fillRect(a + 1, b + 1, 2, 2); } },
  livro(c) { for (const [y, l] of [[12, '#f2c670'], [2, '#f8dc9a'], [-8, '#f0b95a']]) corpo(c, `M-22 ${y - 4}Q-8 ${y - 10} 2 ${y - 4}T22 ${y - 5}L22 ${y + 6}Q8 ${y + 1} -2 ${y + 6}T-22 ${y + 7}Z`, ['#fffbe6', l, '#c98a3a', '#8a5426'], c => linha(c, '#a8703a', 1.8, `M-14 ${y}h9M2 ${y + 1}h11`), { borda: 5, fundura: 0.3 }); },
  espantalho(c) { oval(c, 0, 0, 24, 22, '#dc8e1c', 3); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; oval(c, Math.cos(a) * 17, Math.sin(a) * 15.5, 5, 4.6, i % 4 ? '#ffcb3c' : '#fff0b0', 0.8); } oval(c, 0, 0, 9, 8, '#fff6d0', 1.5); oval(c, 0, 0, 4, 3.5, '#e2c27a'); },
  morcego(c) { corpo(c, 'M-16 -8C-10 -24 12 -26 20 -12C26 2 14 18 0 16C-14 16 -22 6 -16 -8Z', ['#ffd99a', '#d98a3c', '#98521f', '#5e2c16'], c => pintas(c, 24, 2, -4, 20, 18, ['#ffbe6a', '#8a4818', '#ffe9b8'], 3.5, 8), { borda: 6, fundura: 0.4 }); linha(c, K, 13, 'M-13 14L-21 22'); linha(c, '#fff3d8', 7, 'M-12 13L-21 22'); oval(c, -23, 20, 4.5, 4.5, '#fff3d8', 1.5); },
  esqueleto(c) { corpo(c, 'M-20 -14C-8 -22 8 -22 20 -14L18 14C8 22 -8 22 -18 14Z', ['#ffffff', '#f3ead2', '#c4b194', '#82705e'], null, { borda: 6, fundura: 0.4 }); oval(c, 0, -13, 18, 8, '#fffaf0', 1); oval(c, 0, -13, 11, 5, '#a8304a'); oval(c, -2, -14, 6, 2.5, '#ff9aa6'); linha(c, '#cdbb9a', 2, 'M-10 2l4 8M8 0l-2 9'); }
};
export const temArte = f => !!INTEIRO[f] && !!PEDACO[f];

// ================= folhas prontas =================
// O tamanho do pixel da arte acompanha a tela: sempre um número inteiro de pixels de verdade, perto de uma unidade do minigame.
// O cenário usa o dobro disso, então o ingrediente aparece mais fino que o fundo.
const BASES = new Map(), FOLHAS = new Map(), MEDIDA = { i: [310, 166], p: [76, 76] };
const guardar = (m, chave, v, n) => { if (m.size >= n) m.delete(m.keys().next().value); m.set(chave, v); return v; };
function baseDe(tipo, f) {
  const chave = tipo + f, ja = BASES.get(chave); if (ja) return ja; const [w, h] = MEDIDA[tipo], q = tipo === 'i' ? 2 : 4, t = document.createElement('canvas'); t.width = w * q; t.height = h * q;
  const c = t.getContext('2d'); c.scale(q, q); c.translate(w / 2, h / 2); c.lineCap = c.lineJoin = 'round'; (tipo === 'i' ? INTEIRO : PEDACO)[f]?.(c); return guardar(BASES, chave, t, 44);
}
function folhaDe(tipo, f, e) {
  const n = Math.max(3, Math.round(e * 40)), chave = `${tipo}${f}${n}`, ja = FOLHAS.get(chave); if (ja) return ja; const [w, h] = MEDIDA[tipo], W = Math.max(1, Math.round(w * n / 40)), H = Math.max(1, Math.round(h * n / 40)); let o = baseDe(tipo, f);
  // Reduz pela metade várias vezes: é o que mantém o traço fino e o brilho nos tamanhos pequenos.
  const levar = (a, b) => { const t = document.createElement('canvas'); t.width = a; t.height = b; const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, a, b); return t; };
  while (o.width > W * 2) o = levar(Math.ceil(o.width / 2), Math.ceil(o.height / 2)); return guardar(FOLHAS, chave, levar(W, H), 320);
}
function por(tipo, c, f, x, y, k, giro) {
  const m = c.getTransform(), T = Math.hypot(m.a, m.b) || 1, n = Math.max(1, Math.round(T / 1.1)), t = folhaDe(tipo, f, k * T / n), [w, h] = MEDIDA[tipo], s = c.imageSmoothingEnabled;
  c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.imageSmoothingEnabled = n < 2; c.drawImage(t, -w * k / 2, -h * k / 2, w * k, h * k); c.restore(); c.imageSmoothingEnabled = s;
}
export const alimento = (c, f, x, y, k = 1, giro = 0) => por('i', c, f, x, y, k, giro);
export const pedaco = (c, f, x, y, k = 1, giro = 0) => por('p', c, f, x, y, k, giro);
// Folha grande de um ingrediente só, para a tábua fatiar: 2 pixels por unidade, 300 x 150 unidades no centro.
export const inteiroGrande = f => baseDe('i', f);
