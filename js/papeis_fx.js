// Detalhes animados das roupas dos papéis: tela de TV, fumaça, fogo, brilho... Tudo em blocos do tamanho do pixel do boneco.
// `desenharFx` roda com a origem no canto do quadro e na escala dele; os pontos vêm de papeis_arte.js.
const B = 4, TAU = Math.PI * 2;
const sorte = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const DESENHOS = {
  coracao: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], partido: ['.##.##.', '###.###', '##.####', '.##.##.', '..#.#..', '...#...'],
  mini: ['#.#', '###', '.#.'], nota: ['..##', '..#.', '..#.', '###.', '###.'], notas: ['.####', '.#..#', '.#..#', '##.##', '##.##'], z: ['####', '..#.', '.#..', '####'], raio: ['..##', '.##.', '####', '.##.', '##..', '#...']
};

// Cada desenho vira uma imagem de um ponto por bloco, para crescer sem emendas.
const carimbos = {};
function carimbo(nome, cor, borda) {
  const k = `${nome}${cor}${borda}`; if (carimbos[k]) return carimbos[k];
  const l = DESENHOS[nome], q = document.createElement('canvas'), x = q.getContext('2d'); q.width = l[0].length + 2; q.height = l.length + 2;
  const pinta = (tinta, dx, dy) => { x.fillStyle = tinta; l.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') x.fillRect(i + 1 + dx, j + 1 + dy, 1, 1); })); };
  if (borda) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pinta('#1c1018', a, b);
  pinta(cor, 0, 0); return carimbos[k] = q;
}

// Pincel: x e y em pontos do quadro, arredondados para a grade.
function pincel(c, base) {
  const bloco = (x, y, cor, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(Math.round(x / B) * B, Math.round(y / B) * B, w * B, h * B); };
  const forma = (nome, x, y, cor, tam = 1, borda = false) => { const d = carimbo(nome, cor, borda), e = B * tam; c.drawImage(d, Math.round(x / B) * B - Math.floor(d.width / 2) * e, Math.round(y / B) * B - Math.floor(d.height / 2) * e, d.width * e, d.height * e); };
  const contorno = (nome, x, y, cor, tam = 1) => forma(nome, x, y, cor, tam, true);
  return { bloco, forma, contorno, alfa: a => { c.globalAlpha = base * Math.max(0, Math.min(1, a)); } };
}

// Onde o quadro tem desenho, para o reflexo não escorrer para fora da panela.
const cheios = new WeakMap();
function cheio(canvas) {
  if (!cheios.has(canvas)) { const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data; cheios.set(canvas, (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 200); }
  return cheios.get(canvas);
}

function estrela(p, x, y, k, cor = '#fffbe0') {
  if (k <= 0) return; p.alfa(k * 1.4); const n = Math.round(k * 5); p.bloco(x, y, '#ffffff');
  for (let i = 1; i <= n; i++) { p.alfa(k * 1.4 - i * 0.17); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.bloco(x + a * i * B, y + b * i * B, cor); }
}
function subindo(p, x, y, t, n, ciclo, alto, abre, desenha) { for (let i = 0; i < n; i++) { const v = t / ciclo + i / n, k = v % 1, id = Math.floor(v) * n + i; desenha(x + Math.sin(k * 5 + id * 2.3) * abre * (0.35 + k), y - k * alto, k, id); } }
function nuvem(p, x, y, k, cor, forca = 0.6) { const r = k < 0.15 ? 1 : k < 0.4 ? 2 : k < 0.7 ? 3 : 4; p.alfa(forca * Math.min(1, k * 6) * (1 - k)); p.bloco(x - r * B / 2, y - B * (r - 1), cor, r, r); if (r > 1) p.bloco(x - r * B / 2 - B, y, cor, r + 2, r - 1); }

const FX = {
  fumaca: (p, [a], t) => { p.alfa(0.7 + Math.sin(t / 260) * 0.3); p.bloco(a[0], a[1], '#ff7a2a', 2, 2); subindo(p, a[0] + 6, a[1] - 8, t, 6, 3400, 170, 18, (x, y, k) => nuvem(p, x + k * 44, y, k, '#eef4f2', 1.05)); },
  vapor: (p, [a], t) => subindo(p, a[0], a[1], t, 5, 2600, 60, 26, (x, y, k) => nuvem(p, x, y, k, '#ffffff', 0.95)),
  cha: (p, [a], t) => subindo(p, a[0], a[1], t, 5, 2400, 74, 9, (x, y, k) => { p.alfa(Math.sin(k * Math.PI)); p.bloco(x, y, '#ffffff', 2, 3); }),
  suor: (p, [a], t) => { for (let i = 0; i < 2; i++) { const k = (t / 1500 + i * 0.5) % 1; p.alfa(k < 0.8 ? 1 : (1 - k) * 5); const x = a[0] + k * 14 * (i ? 1 : 0.4), y = a[1] - Math.sin(Math.min(1, k * 2) * Math.PI / 2) * 8 + k * k * 70; p.bloco(x, y - B, '#d9f4ff', 1, 1); p.bloco(x - B, y, '#7fd0ff', 3, 2); p.bloco(x, y + 2 * B, '#4a9fd8'); p.bloco(x - B, y, '#ffffff'); } },
  lagrima: (p, [a], t) => { const k = (t / 2600) % 1; p.alfa(k < 0.85 ? 1 : (1 - k) * 6); const y = a[1] + Math.max(0, k - 0.3) * 60; p.bloco(a[0] - B, y, '#8fdcff', 2, 3); p.bloco(a[0] - B, y, '#ffffff'); if (k > 0.3) { p.alfa(0.45); p.bloco(a[0], a[1], '#bfeaff', 1, Math.max(1, Math.round((y - a[1]) / B))); } },
  petala: (p, [a], t) => { for (let i = 0; i < 4; i++) { const v = t / 3800 + i / 4, k = v % 1, id = Math.floor(v) * 4 + i; p.alfa(Math.min(1, k * 6, (1 - k) * 4)); const x = a[0] + (sorte(id) - 0.5) * 150 + Math.sin(k * 9 + id) * 14, y = a[1] + k * 260; p.bloco(x, y, id % 2 ? '#ff6f9e' : '#ffc2d8', Math.sin(t / 160 + id) > 0 ? 3 : 2, Math.sin(t / 160 + id) > 0 ? 2 : 3); } },
  moeda: (p, [a], t) => { const v = (t % 2400) / 1100, k = Math.min(1, v), y = a[1] - Math.sin(k * Math.PI) * 96, w = v < 1 ? [5, 3, 1, 3][Math.floor(t / 70) % 4] : 5; p.alfa(1); p.bloco(a[0] - (w + 2) * B / 2, y - 2 * B, '#5a3408', w + 2, 5); p.bloco(a[0] - w * B / 2, y - 3 * B, '#5a3408', w, 7); p.bloco(a[0] - w * B / 2, y - 2 * B, '#ffcf3a', w, 5); if (w > 1) p.bloco(a[0] - w * B / 2, y - 2 * B, '#fff4b8', 1, 4); if (w > 3) p.bloco(a[0] - B / 2, y - B, '#c08a1e', 1, 3); if (v > 1 && v < 1.35) estrela(p, a[0] + 6, a[1] - 6, 1 - (v - 1) / 0.35); },
  brilho: (p, l, t) => l.forEach((a, i) => { const k = ((t / 2300 + i * 0.37) % 1) * 3.4; if (k < 1) estrela(p, a[0], a[1], Math.sin(k * Math.PI)); }),
  reflexo2: (p, [a], t) => { const k = (t % 3000) / 600; if (k > 1.2 && k < 2.4) estrela(p, a[0], a[1], Math.sin((k - 1.2) / 1.2 * Math.PI), '#dff1ff'); },
  reflexo: (p, q, t, s) => {
    const k = (t % 3000) / 700; if (k > 1.25) return; const x0 = Math.min(...q.map(a => a[0])), x1 = Math.max(...q.map(a => a[0])), y0 = Math.min(...q.map(a => a[1])), y1 = Math.max(...q.map(a => a[1])), ok = cheio(s.canvas), m = x0 + (x1 - x0) * k;
    for (let y = y0; y <= y1; y += B) for (const [d, a] of [[0, 0.85], [-B, 0.5], [-3 * B, 0.35]]) { const x = m + d - (y - y0) * 0.5; if (x >= x0 && x <= x1 && ok(x, y)) { p.alfa(a); p.bloco(x, y, '#ffffff'); } }
  },
  rec: (p, [a], t) => { if (t % 1100 < 620) { p.alfa(0.35); p.bloco(a[0] - 3 * B, a[1] - 2 * B, '#ff3b3b', 6, 4); p.bloco(a[0] - 2 * B, a[1] - 3 * B, '#ff3b3b', 4, 6); p.alfa(1); p.bloco(a[0] - 2 * B, a[1] - B, '#ff3b3b', 4, 2); p.bloco(a[0] - B, a[1] - 2 * B, '#ff3b3b', 2, 4); p.bloco(a[0] - B, a[1] - B, '#ffc0b8'); } },
  flash: (p, [a], t) => { const v = t % 4200, k = v < 90 ? v / 90 : v < 420 ? 1 - (v - 90) / 330 : v > 620 && v < 860 ? 1 - (v - 620) / 240 : 0; if (k <= 0) return; for (let i = 1; i < 9; i++) { p.alfa(k * (1 - i / 10)); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.bloco(a[0] + x * i * B - B, a[1] + y * i * B - B, '#fffbe0', 2, 2); if (i < 5) for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) p.bloco(a[0] + x * i * B, a[1] + y * i * B, '#fff4b8'); } p.alfa(k); p.bloco(a[0] - 3 * B, a[1] - 3 * B, '#ffffff', 6, 6); },
  // Olhos da coruja no chapéu do documentarista.
  pisca: (p, l, t) => { const v = t % 3700; p.alfa(1); if (v < 150 || (v > 300 && v < 420)) for (const a of l) p.bloco(a[0] - B, a[1] - B, '#8a5a34', 2, 2); },
  bolhas: (p, [a], t) => subindo(p, a[0], a[1], t, 5, 2100, 70, 14, (x, y, k, id) => { const n = id % 3 ? 2 : 3; p.alfa(1.6 * (1 - k)); p.bloco(x - 34 * k - B, y - B, '#a8640f', n + 2, n + 2); p.bloco(x - 34 * k, y, id % 2 ? '#ffd35a' : '#fff0b0', n, n); p.bloco(x - 34 * k, y, '#ffffff'); }),
  espuma: (p, l, t) => l.forEach((a, i) => { const s = Math.sin(t / 420 + i * 2) > 0 ? B : 0; p.alfa(1); p.bloco(a[0] - 3 * B, a[1] - s, '#fffaf0', 6, 1); p.bloco(a[0] - B, a[1] - s - B, '#ffffff', 3, 1); const k = (t / 1700 + i * 0.5) % 1; p.alfa(k < 0.8 ? 1 : (1 - k) * 5); p.bloco(a[0] + (i ? 3 : -4) * B, a[1] + k * 34, '#fffaf0', 1, k > 0.3 ? 2 : 1); }),
  poeira: (p, [a], t) => { for (let i = 0; i < 4; i++) { const k = (t / 1100 + i / 4) % 1; p.alfa(0.9 * (1 - k)); const r = k < 0.3 ? 2 : k < 0.6 ? 4 : 5; p.bloco(a[0] - k * 90 - B, a[1] - k * 20 - r * B, i % 2 ? '#d9c8a4' : '#efe2c4', r, r - 1); } },
  coracao: (p, [a], t) => { const k = (t / 2800) % 1; p.alfa(Math.min(1, k * 5, (1 - k) * 2.5)); p.contorno(k > 0.45 ? 'partido' : 'coracao', a[0] + 62 + Math.sin(k * 7) * 8, a[1] - 10 - k * 130, '#ff4f6e', 1.5); },
  coracoes: (p, [a], t) => subindo(p, a[0], a[1], t, 4, 3000, 96, 22, (x, y, k, id) => { p.alfa(Math.min(1, k * 5, (1 - k) * 2)); p.forma(id % 2 ? 'mini' : 'coracao', x, y, id % 3 ? '#ff6fa4' : '#ff3f74', id % 2 ? 2 : 1.5); }),
  raio: (p, l, t) => { const v = t % 1900; l.forEach((a, i) => { const d = v - i * 260; if (d < 0 || d > 300 || (d > 90 && d < 140)) return; p.alfa(1); p.contorno('raio', a[0], a[1], d < 60 ? '#ffffff' : '#5ff3ff', 2); }); },
  nota: (p, [a], t) => subindo(p, a[0] + 44, a[1], t, 3, 2700, 170, 14, (x, y, k, id) => { p.alfa(Math.min(1, k * 5, (1 - k) * 2.4)); p.contorno(id % 2 ? 'nota' : 'notas', x + k * 22, y, ['#ff6fc4', '#ffe27a', '#8df0ff'][id % 3], 1.5); }),
  confete: (p, [a], t) => { for (let i = 0; i < 9; i++) { const v = t / 2600 + i / 9, k = v % 1, id = Math.floor(v) * 9 + i; p.alfa(Math.min(1, (1 - k) * 3)); p.bloco(a[0] + (sorte(id) - 0.5) * 190 + Math.sin(k * 8 + id) * 10, a[1] - 14 + k * 230, ['#ff5a6e', '#ffd34e', '#5fd0ff', '#7ee08a', '#c98bff'][id % 5], Math.sin(t / 110 + id) > 0 ? 3 : 2, 2); } },
  fogo: (p, [a], t) => { for (let i = -4; i <= 4; i++) { const h = Math.max(1, Math.round((9 - Math.abs(i) * 1.5) * (0.45 + 0.6 * Math.abs(Math.sin(t / 130 + i * 1.9))))), x = a[0] + i * B * 1.5, y = a[1] + B * 2 + Math.abs(i) * 2; p.alfa(0.95); p.bloco(x, y - h * B, '#e8481c', 2, h); if (h > 1) p.bloco(x, y - (h - 1) * B, '#ff9a2a', 2, h - 1); if (h > 3) p.bloco(x, y - (h - 2) * B, '#ffe27a', 2, h - 3); } },
  brasas: (p, [a], t) => subindo(p, a[0], a[1], t, 6, 1700, 80, 26, (x, y, k, id) => { p.alfa((1 - k) * 1.3); p.bloco(x + (sorte(id) - 0.5) * 34, y, k < 0.4 ? '#ffe27a' : '#ff7a2a', 2, 2); }),
  // Pontas da faixa ao vento, para trás.
  fita: (p, [a], t) => { p.alfa(1); for (const [d, n] of [[0, 9], [2.2, 7]]) for (let i = 0; i < n; i++) { const y = a[1] + d * B + Math.sin(t / 190 - i * 0.7 + d) * (1.5 + i * 0.9) + i * 2.2, x = a[0] - i * B; p.bloco(x, y - B, '#3a0f18', 1, 5); p.bloco(x, y, i % 4 ? '#c22f3d' : '#ef6470', 1, 3); } },
  eq: (p, q, t) => { const x0 = Math.min(...q.map(a => a[0])), x1 = Math.max(...q.map(a => a[0])), y0 = Math.min(...q.map(a => a[1])), y1 = Math.max(...q.map(a => a[1])), n = Math.max(3, Math.round((x1 - x0) / B)); p.alfa(1); p.bloco(x0, y0, '#160a26', n, Math.round((y1 - y0) / B) + 1); for (let i = 0; i < n; i++) { const a = Math.round((y1 - y0) / B), h = 1 + Math.round(a * Math.abs(Math.sin(t / 170 + i * 1.7) * Math.sin(t / 410 + i))); p.bloco(x0 + i * B, y1 - (h - 1) * B, ['#ff4fc8', '#4ff0ff', '#ffe27a'][i % 3], 1, h); } },
  lampada: (p, [a], t) => { const k = t % 5200 < 90 || (t % 5200 > 170 && t % 5200 < 230) ? 0 : 1; if (!k) { p.alfa(0.8); p.bloco(a[0] - 2 * B, a[1] - 2 * B, '#6d6a50', 4, 4); return; } const m = 0.75 + Math.sin(t / 500) * 0.25; for (let i = 3; i < 15; i++) { p.alfa(0.5 * m * (1 - i / 15)); const h = Math.round(i * 0.7); p.bloco(a[0] + i * B, a[1] - h * B / 2, '#fff6b0', 1, h); } estrela(p, a[0], a[1], m * 0.8); },
  faisca: (p, [a], t) => { const v = t % 1700; if (v > 520) return; const k = v / 520, g = Math.floor(t / 1700); for (let i = 0; i < 7; i++) { const an = sorte(g * 7 + i) * TAU, r = 24 + sorte(g + i * 3) * 50; p.alfa((1 - k) * 1.4); p.bloco(a[0] + Math.cos(an) * r * k, a[1] + Math.sin(an) * r * k + k * k * 26, i % 2 ? '#fff4b8' : '#ffb93a', 2, 2); } if (k < 0.25) { p.alfa(1); p.bloco(a[0] - B, a[1] - B, '#ffffff', 2, 2); } },
  zzz: (p, [a], t) => subindo(p, a[0], a[1], t, 3, 3400, 96, 8, (x, y, k, id) => { p.alfa(Math.min(1, k * 5, (1 - k) * 2.4)); p.contorno('z', x + k * 22, y, '#cfe3ff', k > 0.5 ? 2 : 1.5); }),
  antena: (p, l, t) => { const v = t % 2600; if (v < 260) l.forEach((a, i) => { if ((v / 60 | 0) % 2 === i) estrela(p, a[0], a[1], 0.9, '#8df0ff'); }); if (l[1] && v > 1300 && v < 1700) { const [a, b] = l, n = 10; p.alfa(0.95); for (let i = 0; i <= n; i++) p.bloco(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + (sorte(i + Math.floor(t / 60) * 11) - 0.5) * 18, i % 2 ? '#ffffff' : '#5ff3ff'); } },
  tela: (p, q, t, s, quem, c) => televisao(p, c, q, t, s, quem)
};

// ---- tela da cabeça de TV: 24 por 18 pontos, deitada no vidro do quadro ----
const TW = 24, TH = 18, CANAL_SOLTO = ['desenho', 'futebol', 'novela', 'filme'];
function televisao(p, c, q, t, s, quem) {
  const [a, b, , d] = q; c.save(); p.alfa(1); c.transform((b[0] - a[0]) / TW, (b[1] - a[1]) / TW, (d[0] - a[0]) / TH, (d[1] - a[1]) / TH, a[0], a[1]); c.beginPath(); c.rect(0, 0, TW, TH); c.clip();
  const f = (cor, x, y, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(x, y, w + 0.04, h + 0.04); }, chia = n => { const g = Math.floor(t / 55); for (let y = 0; y < TH; y += 1) for (let x = 0; x < TW; x += 2) f(['#0d1218', '#e8eef2', '#7f8c96', '#c3ccd2'][Math.floor(sorte(x * 7 + y * 131 + g * 17 + n) * 4)], x, y, 2, 1); };
  const pose = s.pose, canal = quem?.canal, volta = t % 9000, livre = !canal && volta > 6200 && pose !== 'l6' && pose !== 'l7' ? CANAL_SOLTO[Math.floor(t / 9000) % CANAL_SOLTO.length] : null;
  if (pose === 'l6') { if (t % 240 < 70) chia(1); else { f('#2a0f16', 0, 0, TW, TH); rosto(f, t, 'dor', '#ff6a6a'); } }
  else if ((livre && volta < 6420) || (!canal && volta < 160 && t > 9000)) chia(2);
  else if (canal || livre) CANAL[canal || livre](f, t, chia);
  else { f('#123a26', 0, 0, TW, TH); f('#1a5236', 1, 1, TW - 2, TH - 2); rosto(f, t, pose === 'l7' ? 'feliz' : pose === 'l5' || pose === 'l4' ? 'bravo' : t % 12000 > 9600 ? 'feliz' : 'calmo', '#a6ff7a'); }
  c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < TH; y += 2) c.fillRect(0, y, TW, 0.8);
  c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(0, (t / 90) % (TH + 6) - 3, TW, 2.4); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(2, 1.5, 5, 1); c.fillRect(2, 2.5, 1, 2);
  c.fillStyle = '#12161a'; for (const [x, y] of [[0, 0], [TW - 1, 0], [0, TH - 1], [TW - 1, TH - 1]]) c.fillRect(x, y, 1, 1); c.restore();
}
function rosto(f, t, humor, cor) {
  const pisca = humor === 'calmo' && t % 3100 < 130;
  for (const x of [5, 16]) {
    if (humor === 'dor') { for (const [a, b] of [[0, 0], [1, 1], [2, 1], [3, 0], [0, 3], [1, 2], [2, 2], [3, 3]]) f(cor, x + a - 0.5, 5 + b); }
    else if (humor === 'feliz') { f(cor, x, 6, 1, 2); f(cor, x + 1, 5, 1, 1); f(cor, x + 2, 6, 1, 2); }
    else if (pisca) f(cor, x, 7, 3, 1);
    else { const o = Math.floor(t / 1700) % 4 === 1 ? 1 : 0; f(cor, x + o, 5, 2, 4); if (humor === 'bravo') f(cor, x === 5 ? 4 : 17, 3, 3, 1), f(cor, x === 5 ? 6 : 16, 4, 2, 1); }
  }
  if (humor === 'dor') for (let i = 0; i < 6; i++) f(cor, 6 + i * 2, 13 - (i % 2), 2, 1);
  else if (humor === 'bravo') { f(cor, 8, 12, 8, 1); f(cor, 7, 13, 1, 1); f(cor, 16, 13, 1, 1); }
  else if (humor === 'feliz') { f(cor, 7, 11, 10, 1); f(cor, 8, 12, 8, 2); f('#0d2a1a', 10, 12, 4, 1); }
  else { f(cor, 7, 11, 1, 1); f(cor, 8, 12, 8, 1); f(cor, 16, 11, 1, 1); }
}
const CANAL = {
  desenho: (f, t) => { f('#7fd6ff', 0, 0, TW, TH); f('#ffe27a', 18, 2, 4, 4); f('#6fcf6a', 0, 13, TW, 5); const o = (t / 60) % 12; for (let i = -1; i < 3; i++) f('#ffffff', i * 12 + o, 3, 5, 2); const y = 7 - Math.round(Math.abs(Math.sin(t / 190)) * 4), x = 4 + Math.round((t / 160) % 14); f('#ffcf3a', x, y, 5, 6); f('#ffcf3a', x + 1, y - 1, 3, 1); f('#1c1018', x + 3, y + 1, 1, 2); f('#ff7a2a', x + 5, y + 2, 2, 1); f('#e8a01e', x, y + 3, 2, 2); f('#ff7a2a', x + 1, y + 6, 1, 1); f('#ff7a2a', x + 3, y + 6, 1, 1); },
  futebol: (f, t) => { for (let i = 0; i < 6; i++) f(i % 2 ? '#2f9a4a' : '#3fb45a', i * 4, 0, 4, TH); f('#f4f7f2', 11.5, 0, 1, TH); f('#f4f7f2', 0, 5, 3, 1); f('#f4f7f2', 0, 12, 3, 1); f('#f4f7f2', 2, 5, 1, 8); f('#f4f7f2', 21, 5, 3, 1); f('#f4f7f2', 21, 12, 3, 1); f('#f4f7f2', 21, 5, 1, 8); const k = (t % 2200) / 2200, gol = k > 0.72, x = gol ? 22 : 5 + k / 0.72 * 17, y = 9 + Math.sin(k * 9) * 3; f('#ffd34e', x - 3, y - 2, 2, 3); f('#1f5fb0', x - 3, y + 1, 2, 1); f('#ffffff', x, y, 2, 2); if (gol && t % 200 < 110) { f('#ffd34e', 3, 6, 18, 6); const l = ['####.####.#..', '#....#..#.#..', '#.##.#..#.#..', '####.####.###']; l.forEach((r, j) => [...r].forEach((h, i) => { if (h === '#') f('#1f5fb0', 5.5 + i, 7 + j); })); } },
  chuvisco: (f, t, chia) => { chia(3); if (t % 1400 < 200) f('#0d1218', 0, (t / 30) % TH, TW, 2); },
  novela: (f, t) => { f('#5a1238', 0, 0, TW, TH); f('#8f1f58', 2, 2, 20, 14); const g = Math.sin(t / 260) > 0 ? 1 : 0; for (const [a, b, w, h] of [[7, 4, 4, 1], [13, 4, 4, 1], [6, 5, 12, 4], [7, 9, 10, 2], [9, 11, 6, 2], [11, 13, 2, 1]]) f('#ff4f8a', a - g * 0.5, b - g * 0.5, w + g, h + g); f('#ffc2d8', 7, 5, 2, 2); const k = (t % 2400) / 2400; if (k > 0.4) { f('#5a1238', 12, 4, 1, 3); f('#5a1238', 11, 7, 1, 2); f('#5a1238', 12, 9, 1, 2); f('#5a1238', 11, 11, 1, 3); f('#8fdcff', 6, 8 + (k - 0.4) * 12, 1, 2); } },
  filme: (f, t) => { f('#ff9a3a', 0, 0, TW, TH); f('#ffcf5a', 0, 7, TW, 4); f('#3a1a22', 0, 13, TW, 5); const o = (t / 45) % 8; for (let i = -1; i < 4; i++) f('#ffe27a', i * 8 - o + 8, 15, 4, 1); f('#1c1018', 7, 9, 10, 3); f('#1c1018', 9, 7, 5, 2); f('#8df0ff', 10, 8, 3, 1); f('#5a5f6a', 8, 12, 2, 1); f('#5a5f6a', 14, 12, 2, 1); const k = (t % 1500) / 1500; if (k < 0.5) { const r = 1 + k * 8; f('#fff4b8', 20 - r / 2, 6 - r / 2, r, r); f('#ff5a2a', 20 - r / 4, 6 - r / 4, r / 2, r / 2); } f('#000000', 0, 0, TW, 2); f('#000000', 0, 16, TW, 2); }
};

const parado = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export function desenharFx(c, sprite, quem) {
  if (!sprite.fx) return; let n = 0; for (const h of sprite.papel) n = (n * 31 + h.charCodeAt(0)) % 9973;
  const t = parado?.matches ? 700 : performance.now() + n, p = pincel(c, c.globalAlpha); c.save(); c.imageSmoothingEnabled = false;
  for (const k in sprite.fx) FX[k]?.(p, sprite.fx[k], t, sprite, quem, c);
  c.restore();
}
