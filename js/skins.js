// Visuais da turma. Cada um troca as cores da roupa e põe um acessório por cima do boneco de sempre: não precisa de folha nova.
//
// cores: [yIni, yFim, qual, matiz, saturação, multiplica a luz, soma na luz]. `qual` diz quais pontos são roupa.
// cabeca: acessório na cabeça. capa: cor da capa, desenhada atrás (ou por cima, de costas). asas: idem.
const ESCURO = (h, s, l) => l < 0.33 && (s < 0.17 || (h > 170 && h < 300 && s < 0.45)), CINZA = (h, s, l) => s < 0.16 && l > 0.26 && l < 0.8, PRETO = (h, s, l) => l < 0.33 && s < 0.32;
export const SKINS = {
  rodrigo_verde: { quem: 'rodrigo', nome: 'Rei da Verde, Interino', icone: '👑', desc: 'O Filipo deixou a coroa no chão. Achado não é roubado.', cores: [[0.38, 0.69, ESCURO, 132, 0.45, 1.5, 0.1]], cabeca: 'coroaFolha', capa: '#1f7a40' },
  rodrigo_pijama: { quem: 'rodrigo', nome: 'Pijama de Gala', icone: '🌙', desc: 'Quem vence a noite tem direito de se vestir para ela.', cores: [[0.38, 0.95, ESCURO, 214, 0.5, 1.5, 0.36]], cabeca: 'touca' },
  cinegrafista_diretor: { quem: 'cinegrafista', nome: 'Diretor de Cinema', icone: '🎬', desc: 'Boina na cabeça e opinião sobre tudo.', cores: [[0.38, 0.74, CINZA, 350, 0.5, 0.8, 0]], cabeca: 'boina' },
  octaviano_magico: { quem: 'octaviano', nome: 'Mágico de Bufê', icone: '🎩', desc: 'Faz sumir três bandejas de coxinha sem usar a manga.', cores: [[0.4, 0.72, (h, s, l) => h > 28 && h < 62 && l > 0.52 && s < 0.7, 268, 0.42, 0.42, 0.02]], cabeca: 'cartola', capa: '#4d1c86' },
  danilo_viking: { quem: 'danilo', nome: 'Viking do Lúpulo', icone: '🪓', desc: 'Saqueou uma cervejaria. Pagou a conta e deu dez por cento.', cores: [[0.38, 0.74, (h, s, l) => (h > 325 || h < 8) && s > 0.25 && l < 0.5, 30, 0.5, 1.15, 0.02]], cabeca: 'elmo', capa: '#7a5a3a' },
  lusga_mariachi: { quem: 'lusga', nome: 'Mariachi da Sofrência', icone: '🌵', desc: 'O chapéu é grande para caber a tristeza.', cores: [[0.3, 0.76, (h, s, l) => (h > 344 || h < 11) && s > 0.45 && l < 0.62, 222, 0.3, 0.55, 0.02]], cabeca: 'sombrero' },
  muriludo_imperador: { quem: 'muriludo', nome: 'Imperador do Cheddar', icone: '🧀', desc: 'Conquistou três continentes e um rodízio.', cores: [[0.4, 0.72, (h, s, l) => h > 35 && h < 52 && s > 0.4, 286, 0.45, 0.8, 0]], capa: '#b3262b', gola: '#f4efe2' },
  pradola_anjo: { quem: 'pradola', nome: 'Anjo do Moletom', icone: '😇', desc: 'Caiu do céu e a primeira coisa que fez foi pôr o capuz.', cores: [[0, 0.74, CINZA, 46, 0.35, 0.5, 0.48]], cabeca: 'aureola', asas: '#f7f4ff' },
  zelington_cometa: { quem: 'zelington', nome: 'DJ Cometa', icone: '☄️', desc: 'Pega sinal de Saturno. Saturno pede para baixar o volume.', cores: [[0.4, 0.98, PRETO, 228, 0.5, 1.5, 0.16]], cabeca: 'fone', capa: '#1b2f7a' },
  gato_mago: { quem: 'gato', nome: 'Mago de Sachê', icone: '🧙', desc: 'Estudou magia por sete vidas. Reprovou em seis.', cores: [[0, 1, (h, s, l) => h > 18 && h < 60 && s < 0.45 && l < 0.62, 232, 0.2, 1, 0]], cabeca: 'mago', ladoCabeca: true },
  // Só para inimigos da noite.
  sombra: { quem: '', nome: '', cores: [[0, 1, (h, s, l) => l > 0.1, 262, 0.42, 0.95, 0.05]] },
  socio: { quem: '', nome: '', cores: [[0, 1, (h, s, l) => h > 80 && h < 170 && s > 0.12, 268, 0.4, 0.8, 0]], cabeca: 'cartola', capa: '#2a1248' }
};
export const skinsDe = id => Object.entries(SKINS).filter(([, s]) => s.quem === id).map(([k]) => k);

function paraHSL(r, g, b) {
  r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l];
}
function paraRGB(h, s, l) { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; }
function tingir(ctx, w, h, cores, retrato = false) {
  const im = ctx.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0; y < h; y++) { const f = y / h, regras = cores.filter(c => retrato ? f > (c[0] < 0.2 ? 0 : 0.76) : f >= c[0] && f <= c[1]); if (!regras.length) continue;
    for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 20) continue; const [H, S, L] = paraHSL(d[i], d[i + 1], d[i + 2]); if (!retrato && L < 0.07) continue;
      const c = regras.find(c => c[2](H, S, L)); if (c) { const [r, g, b] = paraRGB(c[3], c[4], Math.max(0, Math.min(1, L * c[5] + c[6]))); d[i] = r; d[i + 1] = g; d[i + 2] = b; } } }
  ctx.putImageData(im, 0, 0);
}

// Acessórios desenhados em blocos, para combinar com o traço do jogo. (cx, y) é o topo da cabeça e `w` a largura dela.
const K = '#1c1018';
function blocos(c, e, cx, y, linhas, cores) { const L = linhas[0].length, x0 = Math.round(cx - L * e / 2), y0 = Math.round(y - linhas.length * e); linhas.forEach((l, j) => [...l].forEach((ch, i) => { if (cores[ch]) { c.fillStyle = cores[ch]; c.fillRect(x0 + Math.round(i * e), y0 + Math.round(j * e), Math.ceil(e), Math.ceil(e)); } })); }
const DESENHOS = {
  coroaFolha: [['.....k.....', 'k...kbk...k', 'bk.kbabk.kb', 'bbkbbabbkbb', 'kbbbbabbbbk', 'kooooroooook'.slice(0, 11), 'kkkkkkkkkkk'], { a: '#c8f59a', b: '#6ccb52', o: '#ffd34e', r: '#d6323c', k: K }, 1.0, 0.34],
  touca: [['.........kkk.', '........kwwwk', '...kkkkkkwwwk', '..kbbbbbbkkk.', '.kbbabbbbbk..', 'kbbabbbybbbk.', 'kbabbbbbbbbk.', 'kwwwwwwwwwwk.', 'kwwwwwwwwwwk.', '.kkkkkkkkkk..'], { b: '#4a78d8', a: '#8fb4ff', w: '#f7f4ea', y: '#ffe27a', k: K }, 1.14, 0.42],
  boina: [['......k......', '...kkkkkkkk..', '.kkrarrrrrrk.', 'krrarrrrrrrrk', 'krrrrrrrrrrrk', '.kkkddddddkk.'], { r: '#c22f3d', a: '#ef7480', d: '#7e1c2a', k: K }, 1.12, 0.55],
  cartola: [['..kkkkkkkkk..', '..kpaappppk..', '..kpapppppk..', '..kpapppppk..', '..kpapppppk..', '..krrrrrrrk..', '..krrrrrrrk..', 'kkkppppppppkk', 'kpaapppppppdk', '.kkkkkkkkkkk.'], { p: '#2b2140', a: '#5b4a86', d: '#1b142b', r: '#d8434f', k: K }, 1.12, 0.32],
  elmo: [['kk.........kk', 'kwk.......kwk', 'kwwkkkkkkkwwk', '.kwkaammmkwk.', '..kkamymmkk..', '..kammymmmk..', '..koooooook..', '..koyoyoyok..', '..kkkkkkkkk..'], { w: '#f6ecd2', m: '#9aa8bd', a: '#dce6f4', o: '#b0742c', y: '#ffd34e', k: K }, 1.3, 0.46],
  sombrero: [['.......kkkkk.......', '......kyayyyk......', '......kyayyyk......', '.....kyyayyyyk.....', '.....krwrwrwrk.....', 'kkk..kwrwrwrwk..kkk', 'kyykkkkkkkkkkkkkyyk', '.kyyaayyyyyyyyyydk.', '..kkkddddddddddkk..', '.....kkkkkkkkk.....'], { y: '#e2ae52', a: '#ffe0a0', d: '#a87428', r: '#d6323c', w: '#f7f4ea', k: K }, 1.75, 0.38],
  aureola: [['...yyyyyy...', '.yyaaaaaayy.', 'yaa......aay', '.yyaaaaaayy.', '...yyyyyy...', '............'], { y: '#ffcf3a', a: '#fff4b8' }, 0.95, 0],
  fone: [['...kkkkkkk...', '.kkccccccckk.', 'kcckkkkkkkcck', 'kck.......kck', 'kck.......kck', 'kmmk.....kmmk', 'kmmk.....kmmk', 'kmmk.....kmmk', '.kk.......kk.'], { c: '#4ff0ff', m: '#ff4fc8', k: K }, 1.14, 0.86],
  mago: [['......kk....', '.....kbbk...', '.....kbabk..', '....kbbabk..', '....kbybbk..', '...kbbbabbk.', '...kbbabbbk.', '..kbbbbbybk.', '..kooooooook', 'kkbbbbbbbbbk', '.kkkkkkkkkk.'], { b: '#4a3aa8', a: '#7d6ae0', y: '#ffe27a', o: '#ffb93a', k: K }, 1.25, 0.18]
};
const guardados = new WeakMap();
// Devolve o quadro vestido: mesma escala do original, com sobra em cima e dos lados para o acessório.
export function vestir(sprite, chave, costas = false) {
  const S = SKINS[chave]; if (!S || !sprite?.canvas) return sprite;
  const k = chave + (costas ? ':c' : ''); let g = guardados.get(sprite.canvas); if (!g) guardados.set(sprite.canvas, g = {}); let v = g[k];
  if (!v) {
    const w = sprite.largura, h = sprite.altura, up = S.cabeca ? Math.ceil(h * 0.3) : 0, lado = S.capa || S.asas || S.cabeca ? Math.ceil(w * 0.45) : 0, tela = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
    const corpo = tela(w, h), cc = corpo.getContext('2d', { willReadFrequently: true }); cc.drawImage(sprite.canvas, 0, 0); const px = cc.getImageData(0, 0, w, h).data, cheio = (x, y) => px[(y * w + x) * 4 + 3] > 60;
    // topo da cabeça: primeira linha com corpo de verdade, e a largura logo abaixo dela
    const de = sprite.cabeca ? Math.floor(w * sprite.cabeca[0]) : S.ladoCabeca ? Math.floor(w * (w > h * 1.15 ? 0.7 : 0.52)) : 0, ate = sprite.cabeca ? Math.ceil(w * sprite.cabeca[1]) : w, linha = y => { let a = -1, b = -1, n = 0; for (let x = de; x < ate; x++) if (cheio(x, y)) { if (a < 0) a = x; b = x; n++; } return { a, b, n }; };
    let topo = 0; while (topo < h - 1 && linha(topo).n < w * 0.05) topo++; let A = w, B = 0; for (let y = topo; y < Math.min(h, topo + h * (S.ladoCabeca ? 0.2 : 0.13)); y++) { const l = linha(y); if (l.n) { A = Math.min(A, l.a); B = Math.max(B, l.b); } }
    tingir(cc, w, h, S.cores); const out = tela(w + lado * 2, h + up), c = out.getContext('2d'), e = Math.max(2, h / 74); c.imageSmoothingEnabled = false;
    const capa = () => { if (!S.capa) return; const cx = lado + w / 2, y0 = up + h * 0.4, y1 = up + h * 0.9, m = Math.min(w * 0.42, h * 0.24), M = Math.min(w * 0.62, h * 0.36); for (let y = y0; y < y1; y += e) { const f = (y - y0) / (y1 - y0), l = m + (M - m) * f + (Math.round(f * 14) % 3 ? 0 : e), a = Math.round((cx - l) / e) * e, b = Math.round((cx + l) / e) * e; c.fillStyle = K; c.fillRect(a - e, y, b - a + 2 * e, e + 1); c.fillStyle = S.capa; c.fillRect(a, y, b - a, e + 1); c.fillStyle = 'rgba(0,0,0,.22)'; for (const q of [0.22, 0.52, 0.8]) c.fillRect(a + (b - a) * q, y, e, e + 1); } c.fillStyle = K; c.fillRect(cx - M, y1, M * 2, e); };
    const asas = () => { if (!S.asas) return; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = lado + w / 2 + s * w * (0.42 + i * 0.09), y = up + h * (0.34 + (i ? 0.012 * i * i : 0.05)), l = h * (0.34 - i * 0.035); c.fillStyle = K; c.fillRect(x - w * 0.06 - e, y - e, w * 0.12 + 2 * e, l + 2 * e); c.fillStyle = i % 2 ? S.asas : '#d9d6ee'; c.fillRect(x - w * 0.06, y, w * 0.12, l); } };
    if (!costas) { capa(); asas(); } c.drawImage(corpo, lado, up); if (costas) { capa(); asas(); }
    if (S.gola && !costas) { c.fillStyle = K; c.fillRect(lado + w * 0.2, up + h * 0.405, w * 0.6, e * 4); c.fillStyle = S.gola; c.fillRect(lado + w * 0.2 + e, up + h * 0.405 + e, w * 0.6 - 2 * e, e * 2); }
    if (S.cabeca) { const [linhas, cores, larg, desce] = DESENHOS[S.cabeca], hw = S.ladoCabeca ? Math.min(B - A, (sprite.alturaRef || h) * 0.34) : B - A, ee = hw * larg / linhas[0].length; blocos(c, ee, lado + (A + B) / 2, up + topo + linhas.length * ee * desce, linhas, cores); }
    v = g[k] = { canvas: out, w: out.width, h: out.height, lado, up };
  }
  return { ...sprite, canvas: v.canvas, largura: v.w, altura: v.h, alturaRef: sprite.alturaRef || sprite.altura, ancoraX: (sprite.ancoraX ?? sprite.largura / 2) + v.lado };
}
// Retrato: só as cores da roupa e um selo no canto.
export function vestirRetrato(canvas, chave) {
  const S = SKINS[chave]; if (!S) return; const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; tingir(c, w, h, S.cores, true);
  if (S.cabeca && S.quem) { const [linhas, cores] = DESENHOS[S.cabeca], e = w * 0.36 / linhas[0].length; c.imageSmoothingEnabled = false; blocos(c, e, w * 0.79, h * 0.03 + linhas.length * e, linhas, cores); }
}
