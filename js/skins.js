// Visuais da turma. Cada um troca as cores da roupa e põe um acessório por cima do boneco de sempre: não precisa de folha nova.
//
// cores: [yIni, yFim, qual, matiz, saturação, multiplica a luz, soma na luz]. `qual` diz quais pontos são roupa.
// cabeca: acessório na cabeça. capa: cor da capa, desenhada atrás (ou por cima, de costas). asas: idem.
const ESCURO = (h, s, l) => l < 0.33 && (s < 0.17 || (h > 170 && h < 300 && s < 0.45)), CINZA = (h, s, l) => s < 0.16 && l > 0.26 && l < 0.8, PRETO = (h, s, l) => l < 0.33 && s < 0.32;
const CREME = (h, s, l) => h > 32 && h < 66 && l > 0.44, VINHO = (h, s, l) => (h > 325 || h < 8) && s > 0.25 && l < 0.5, RUBRO = (h, s, l) => (h > 344 || h < 11) && s > 0.45 && l < 0.62, MOSTARDA = (h, s, l) => h > 35 && h < 52 && s > 0.4, PELO = (h, s, l) => h > 18 && h < 60 && s < 0.45 && l < 0.62;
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
  // Roupas dos caminhos (builds.js). A arte de verdade fica em papeis_roupas.js; estas são a reserva enquanto a imagem baixa.
  // Entram sozinhas quando a pessoa escolhe o caminho. `de` em vez de `quem`: não contam como prêmio.
  // tronco: alarga o peito. corpo: peça no meio do corpo [desenho, x, y, largura], em fração da altura. rosto: acessório que some de costas.
  b_rodrigo_fumante: { de: 'rodrigo', cores: [[0.38, 0.69, ESCURO, 158, 0.4, 1.3, 0.14]], cabeca: 'pescador' },
  b_rodrigo_bombado: { de: 'rodrigo', cores: [[0.38, 0.69, ESCURO, 356, 0.62, 1.35, 0.12]], cabeca: 'testeira', tronco: 0.24 },
  b_rodrigo_cavaleiro: { de: 'rodrigo', cores: [[0.38, 0.95, ESCURO, 212, 0.14, 1.4, 0.24]], cabeca: 'panela', capa: '#8f2430', corpo: ['assadeira', 0, 0.55, 0.3] },
  b_rodrigo_gala: { de: 'rodrigo', cores: [[0.38, 0.95, ESCURO, 44, 0.5, 1.5, 0.5]], cabeca: 'oculosEstrela', rosto: true },
  b_cinegrafista_diretor: { de: 'cinegrafista', cores: [[0.38, 0.74, CINZA, 24, 0.4, 0.7, 0]], cabeca: 'viseira' },
  b_cinegrafista_paparazzi: { de: 'cinegrafista', cores: [[0.38, 0.74, CINZA, 36, 0.42, 1, 0.08]], cabeca: 'imprensa' },
  b_cinegrafista_documentarista: { de: 'cinegrafista', cores: [[0.38, 0.74, CINZA, 84, 0.3, 0.8, 0.02]], cabeca: 'safari' },
  b_octaviano_medico: { de: 'octaviano', cores: [[0.4, 0.72, CREME, 190, 0.12, 0.8, 0.28]], cabeca: 'espelho', corpo: ['estetoscopio', 0, 0.5, 0.17] },
  b_octaviano_golpista: { de: 'octaviano', cores: [[0.4, 0.72, CREME, 146, 0.5, 0.42, 0]], cabeca: 'panama', corpo: ['cifrao', 0, 0.54, 0.16] },
  b_octaviano_ator: { de: 'octaviano', cores: [[0.4, 0.72, CREME, 330, 0.5, 0.6, 0]], cabeca: 'perucaLoira' },
  b_danilo_mestre: { de: 'danilo', cores: [[0.38, 0.74, VINHO, 104, 0.4, 1.1, 0.02]], cabeca: 'bavaro' },
  b_danilo_viking: { de: 'danilo', cores: [[0.38, 0.74, VINHO, 30, 0.5, 1.15, 0.02]], cabeca: 'elmoCaneca', capa: '#6b4a2c' },
  b_danilo_fugitivo: { de: 'danilo', cores: [[0.38, 0.74, VINHO, 200, 0.6, 1.4, 0.08]], cabeca: 'orelhas' },
  b_lusga_sofrencia: { de: 'lusga', cores: [[0.3, 0.76, RUBRO, 218, 0.45, 0.7, 0.02]], cabeca: 'cowboy' },
  b_lusga_roqueiro: { de: 'lusga', cores: [[0.3, 0.76, RUBRO, 280, 0.12, 0.42, 0]], cabeca: 'moicano' },
  b_lusga_artista: { de: 'lusga', cores: [[0.3, 0.76, RUBRO, 168, 0.5, 0.85, 0.04]], cabeca: 'cartolaMoeda' },
  b_muriludo_competidor: { de: 'muriludo', cores: [[0.4, 0.72, MOSTARDA, 8, 0.66, 0.85, 0]], cabeca: 'faixaCampeao', corpo: ['medalha', 0, 0.55, 0.16] },
  b_muriludo_chef: { de: 'muriludo', cores: [[0.4, 0.72, MOSTARDA, 210, 0.1, 1, 0.4]], cabeca: 'toque' },
  b_muriludo_churrasco: { de: 'muriludo', cores: [[0.4, 0.72, MOSTARDA, 18, 0.5, 0.5, 0]], cabeca: 'boneFogo', corpo: ['avental', 0, 0.6, 0.26] },
  b_pradola_gala: { de: 'pradola', cores: [[0, 0.74, CINZA, 338, 0.6, 0.95, 0.2]], cabeca: 'coracoes' },
  b_pradola_laminas: { de: 'pradola', cores: [[0, 0.74, CINZA, 226, 0.3, 0.5, 0.02]], cabeca: 'bandana' },
  b_pradola_terapeuta: { de: 'pradola', cores: [[0, 0.74, CINZA, 128, 0.28, 0.85, 0.14]], cabeca: 'gorro' },
  b_zelington_tv: { de: 'zelington', cores: [[0.4, 0.98, PRETO, 262, 0.3, 1.2, 0.06]], cabeca: 'tv', atras: 'tvCostas', retrato: [1.04, 0.5, 0.86] },
  b_zelington_dj: { de: 'zelington', cores: [[0.4, 0.98, PRETO, 312, 0.45, 1.3, 0.1]], cabeca: 'boneFone' },
  b_zelington_tecnico: { de: 'zelington', cores: [[0.4, 0.98, PRETO, 24, 0.6, 1.3, 0.16]], cabeca: 'capacete', corpo: ['ferramentas', 0, 0.64, 0.24] },
  b_rodrigo_bochecha: { de: 'rodrigo', cores: [[0.38, 0.69, ESCURO, 228, 0.5, 1.4, 0.14]], cabeca: 'boina' },
  b_octaviano_peruano: { de: 'octaviano', cores: [[0.4, 0.72, CREME, 354, 0.6, 0.6, 0]], cabeca: 'gorro' },
  b_danilo_braco: { de: 'danilo', cores: [[0.38, 0.74, VINHO, 186, 0.5, 1.1, 0.04]], cabeca: 'testeira' },
  b_lusga_palhaco: { de: 'lusga', cores: [[0.3, 0.76, RUBRO, 46, 0.8, 1.2, 0.1]], cabeca: 'moicano' },
  b_muriludo_pirata: { de: 'muriludo', cores: [[0.4, 0.72, MOSTARDA, 352, 0.6, 0.6, 0]], cabeca: 'bandana' },
  b_pradola_grego: { de: 'pradola', cores: [[0, 0.74, CINZA, 42, 0.3, 0.8, 0.4]], cabeca: 'coroaFolha' },
  b_zelington_vampiro: { de: 'zelington', cores: [[0.4, 0.98, PRETO, 276, 0.5, 1.3, 0.12]], cabeca: 'coroa', capa: '#1d1830' },
  b_gato_ninja: { de: 'gato', cores: [[0, 1, PELO, 236, 0.2, 0.62, 0]], cabeca: 'faixaNinja', ladoCabeca: true },
  b_gato_rei: { de: 'gato', cores: [], cabeca: 'coroa', ladoCabeca: true, capa: '#7a1f8f' },
  b_gato_colo: { de: 'gato', cores: [[0, 1, PELO, 336, 0.35, 1, 0.12]], cabeca: 'novelo', ladoCabeca: true },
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
  mago: [['......kk....', '.....kbbk...', '.....kbabk..', '....kbbabk..', '....kbybbk..', '...kbbbabbk.', '...kbbabbbk.', '..kbbbbbybk.', '..kooooooook', 'kkbbbbbbbbbk', '.kkkkkkkkkk.'], { b: '#4a3aa8', a: '#7d6ae0', y: '#ffe27a', o: '#ffb93a', k: K }, 1.25, 0.18],
  // ---- caminhos ----
  pescador: [['...kkkkkkk...', '..kgaggggdk..', '..kgagggggk..', '..kgggwgggk..', '..kvvvvvvvk..', '.kggagggggdk.', 'kggagggggggdk', 'kkkkkkkkkkkkk'], { g: '#4f9f7a', a: '#8fd4b0', d: '#2f6b50', w: '#f4efe2', v: '#7a4fb0', k: K }, 1.25, 0.5],
  testeira: [['kkkkkkkkkkkk.', 'krarrrrrrrrkk', 'kwwwwwwwwwwrk', 'krrrrrrrrrrkr', 'kkkkkkkkkkkkk'], { r: '#d6323c', a: '#ff8a80', w: '#f7f4ea', k: K }, 1.08, 1.05],
  panela: [['.....kkkk......', '...kkmmmmkk....', '..kmammmmmmk...', '..kmammmmmdk...', '..kmammmmmdkkkk', '..kmammmmmdoook', '..kmammmmmdkkkk', '..kmmmmmmmdk...', '..kkkkkkkkkk...', '..kd.d.d.d.k...'], { m: '#a8b2c4', a: '#e6edf7', d: '#6d7890', o: '#3a2a22', k: K }, 1.36, 0.62],
  assadeira: [['kkkkkkkkkk', 'kaammmmmmk', 'kakkkkkkmk', 'kamamammdk', 'kammmmmmdk', 'kamammamdk', 'kmmmmmmddk', 'kkkkkkkkkk'], { m: '#a8b2c4', a: '#e6edf7', d: '#6d7890', k: K }],
  oculosEstrela: [['..k.......k..', '.kyk.....kyk.', 'kyyyk...kyyyk', 'kyppykkkyppyk', '.kyyk...kyyk.', 'kyk.kk.kk.kyk', '.k.........k.'], { y: '#ffcf3a', p: '#d23a7c', k: K }, 0.96, 1.5],
  viseira: [['..kkkkkkkkk..', '.kbabbbbbbbk.', 'kbabbbwbbbbbk', 'kkkkkkkkkkkkk', '.kgggggggggk.', '..kkkkkkkkk..'], { b: '#c22f3d', a: '#ef7480', w: '#f7f4ea', g: '#3d7a4e', k: K }, 1.1, 0.95],
  imprensa: [['...kkkkkkk....', '..kcacccdckk..', '..kcacccdcwwk.', '..kcacccccwrk.', '..kbbbbbbbwwk.', '.kccacccccccdk', 'kcccaccccccccd', 'kkkkkkkkkkkkkk'], { c: '#8a6a4a', a: '#b8946a', d: '#5e452e', b: '#2a1c18', w: '#f7f4ea', r: '#d6323c', k: K }, 1.3, 0.5],
  safari: [['.....kkkk.....', '...kkcaackk...', '..kcaaccccdk..', '..kcaaccccdk..', '..kvvvvvvvvk..', '.kccaccccccdk.', 'kccccccccccddk', 'kkkkkkkkkkkkkk'], { c: '#dcc48c', a: '#f6e8c0', d: '#a88c58', v: '#5d7a3a', k: K }, 1.3, 0.52],
  espelho: [['....kkkkk....', '...kmaammk...', '...kaawamk...', '...kmamamk...', '...kmmmmmk...', 'kkkkkkkkkkkkk', 'kbbbbbbbbbbbk', 'kkkkkkkkkkkkk'], { m: '#a9c4dc', a: '#e6f3ff', w: '#ffffff', b: '#f7f4ea', k: K }, 1.08, 0.8],
  estetoscopio: [['k.....k', 'k.....k', 'k.....k', '.k...k.', '..k.k..', '...k...', '..kmk..', '..kkk..'], { m: '#cfe3ff', k: '#2b3a4e' }],
  panama: [['...kkkkkkk...', '..kwawwwwdk..', '..kwawwwwdk..', '..kwwwwwwwk..', '..kvvvvvvvk..', '.kwwawwwwwdk.', 'kwwawwwwwwwdk', 'kkkkkkkkkkkkk'], { w: '#f4ead0', a: '#fffaf0', d: '#c8b888', v: '#1f7a40', k: K }, 1.32, 0.5],
  cifrao: [['.yyyyy.', 'y.....y', '.y...y.', '..kyk..', '.kyyyk.', '.kykkk.', '.kyyyk.', '.kkkyk.', '.kyyyk.', '..kyk..'], { y: '#ffcf3a', k: K }],
  perucaLoira: [['...kkkkkkkkk...', '.kkyayyyyyyykk.', 'kyyayyyyyyyyyyk', 'kyayyyyyyyyydyk', 'kyayykkkkkyydyk', 'kyyyk.....kydyk', 'kyayk.....kyydk', 'kyyyk.....kyydk', 'kyayk.....kydyk', 'kyyyk.....kyyyk', '.kyyk.....kyyk.', '..kk.......kk..'], { y: '#f2c63a', a: '#fff0a8', d: '#c08a1e', k: K }, 1.36, 0.8],
  bavaro: [['..........wk.', '.........kwrk', '....kkkkkwrk.', '...kgaggkrk..', '..kgaggggdk..', '..kgaggggdk..', '..koooooook..', '.kgagggggggk.', 'kkkkkkkkkkkkk'], { g: '#3d8a4a', a: '#7cc887', d: '#245c30', o: '#e0b04a', w: '#f7f4ea', r: '#d6323c', k: K }, 1.18, 0.42],
  elmoCaneca: [['.www.......www.', 'kwwwkkkkkkkwwwk', 'kyyykmammmkyyyk', 'kyyykmammdkyyyk', 'kyayooooooooyak', 'kyyykmammdkyyyk', 'kkkkkkkkkkkkkkk', '.k...........k.', '.kk.........kk.'], { w: '#fffaf0', y: '#f2b53a', a: '#ffe49a', m: '#9aa8bd', d: '#6d7890', o: '#b0742c', k: K }, 1.5, 0.6],
  orelhas: [['.kk.......kk.', 'kook.....kook', 'koodk...kdook', 'kodddkkkdddok', 'kkkkkkkkkkkkk', 'kbabbbbbbbbbk', 'kkkkkkkkkkkkk'], { o: '#c98a4a', d: '#e8b880', b: '#2f7fd6', a: '#9cd0ff', k: K }, 1.12, 0.72],
  cowboy: [['.....kk.kk.....', '....koakaok....', '....kooooodk...', '...kooaoooodk..', '...kbbbbbbbbk..', 'kk.kooaooooodkk', 'kokkoaooooookok', '.koooooooooook.', '..kkkkkkkkkkk..'], { o: '#a8683a', a: '#d89a62', d: '#70421f', b: '#2a1c18', k: K }, 1.55, 0.42],
  moicano: [['......kk.....', '.....kpak....', '...k.kpak.k..', '..kpkkppkkpk.', '..kpakppkpak.', '...kpappppk..', '...kpppapdk..', '....kppppk...', '....kkkkkk...'], { p: '#ff3fa4', a: '#ffa6d6', d: '#b3186c', k: K }, 0.95, 0.24],
  cartolaMoeda: [['...kkkkkkk...', '..kpappvvpk..', '..kpappvvpk..', '..kpapppppk..', '..krrryrrrk..', '..krryayrrk..', '..kppapyppk..', 'kkkpappppppkk', 'kppaappppppdk', '.kkkkkkkkkkk.'], { p: '#2f6f73', a: '#6cb6b4', d: '#1b4448', r: '#d8434f', v: '#e0b04a', y: '#ffcf3a', k: K }, 1.16, 0.32],
  faixaCampeao: [['...y...y...y..', '..kykkkykkkyk.', '..kyyyyyyyyyk.', 'kkkkkkkkkkkkkk', 'krrwrwrwrwrrrk', 'kkkkkkkkkkkkkk'], { y: '#ffcf3a', r: '#1f5fb0', w: '#f7f4ea', k: K }, 1.12, 0.8],
  medalha: [['b.....b', 'rb...br', '.rb.br.', '..rbr..', '.kkkkk.', 'kyaayyk', 'kyakyyk', 'kyykyyk', 'kyyyydk', '.kkkkk.'], { y: '#ffcf3a', a: '#fff4b8', d: '#c08a1e', r: '#d6323c', b: '#2f7fd6', k: K }],
  toque: [['...kkkkkkk...', '.kkwwwwwwwkk.', 'kwawwwwwwwwdk', 'kwawwwwwwwwdk', 'kwwawwwwwwwdk', '.kwwdwwdwwdk.', '..kwdwwdwdk..', '..kwwwwwwwk..', '..kwwwwwwwk..', '..kkkkkkkkk..'], { w: '#f9f6ee', a: '#ffffff', d: '#cdc8ba', k: K }, 1.22, 0.24],
  boneFogo: [['....kkkkkk.....', '..kkrarrrrkk...', '..krarryrrrrk..', '..krrryoyrrrk..', '..krryoaoyrrkkk', '..krrrrrrrrdddk', '..kkkkkkkkkkkkk'], { r: '#b8242c', a: '#fff0a8', y: '#ff9a3a', o: '#ffcf3a', d: '#7e1c2a', k: K }, 1.26, 0.6],
  avental: [['..kkkkkk..', '..kwwwwk..', '.kwwwwwwk.', 'kwwkwwkwwk', 'kwwwwwwwwk', 'kwwoooowwk', 'kwwwoowwwk', 'kwwwwwwwwk', 'kwwwwwwwdk', 'kkkkkkkkkk'], { w: '#f4efe2', o: '#d6323c', d: '#c8c0a8', k: K }],
  coracoes: [['.......kk.kk.......', 'kk.kk.kppkppk.kk.kk', 'kpkpk.kpapppk.kpkpk', 'kpppk..kpppk..kpppk', '.kpk....kpk....kpk.', '..k......k......k..', '...................'], { p: '#ff4f8a', a: '#ffc2d8', k: K }, 1.4, 0],
  bandana: [['.kkkkkkkkkk....', 'krrarrrrrrrkkk.', 'krwrrrwrrrrrrrk', 'krrrwrrrwrrkrrk', 'kkkkkkkkkkkkrk.', '...........krrk', '............kk.'], { r: '#b8242c', a: '#ef7480', w: '#f7f4ea', k: K }, 1.3, 1.02],
  gorro: [['.....kkk.....', '....kwwwk....', '....kwwwk....', '..kkkkkkkkk..', '.kgagoogaggk.', '.kagoggogagk.', 'kgagoggogaggk', 'kwwkwwkwwkwwk', 'kwwkwwkwwkwwk', 'kkkkkkkkkkkkk'], { g: '#5a9a6a', a: '#a6d8a8', o: '#ff9a7a', w: '#f7f4ea', k: K }, 1.14, 0.45],
  tv: [['..k...........k..', '...k.........k...', '....k.......k....', '.....k.....k.....', 'kkkkkkkkkkkkkkkkk', 'koaoooooooooooodk', 'koskkkkkkkkkksook', 'kokcccccccccckdok', 'kokceecccceeckyok', 'kokceecccceeckook', 'kokcccccccccckyok', 'kokcceccccecckook', 'kokccceeeecccknok', 'kokcccccccccckook', 'kookkkkkkkkkkodok', 'kdddddddddddddddk', 'kkkkkkkkkkkkkkkkk'], { o: '#b0703c', a: '#e0a468', d: '#7a4822', s: '#b0703c', c: '#8df0ff', e: '#103a52', y: '#ffe05a', n: '#ff5a4a', k: K }, 1.72, 0.8],
  tvCostas: [['..k...........k..', '...k.........k...', '....k.......k....', '.....k.....k.....', 'kkkkkkkkkkkkkkkkk', 'koaoooooooooooodk', 'koaddddddddddoodk', 'kooddkdkdkdkdoodk', 'kooddkdkdkdkdoodk', 'kooddkdkdkdkdoodk', 'kooddkdkdkdkdoodk', 'kooddddddddddoodk', 'kooooooyrooooooDk', 'koooooooooooooodk', 'kooooooooooooooDk', 'kdddddddddddddddk', 'kkkkkkkkkkkkkkkkk'], { o: '#8a5429', a: '#b0703c', d: '#5e3518', D: '#5e3518', y: '#ffe05a', r: '#ff5a4a', k: K }, 1.72, 0.8],
  boneFone: [['....kkkkkkk....', '..kkcccccccckk.', '.kckppappppkck.', '.kckpapppppkck.', 'kkkkpppppppkkkk', 'kmmkpppppppkmmk', 'kmmkkkkkkkkkmmk', 'kmmkddddddddmmk', '.kk.kkkkkkkk.kk'], { c: '#4ff0ff', m: '#4ff0ff', p: '#7a2fd0', a: '#b98cff', d: '#451a80', k: K }, 1.32, 0.92],
  capacete: [['......kkkk....', '....kkyyyykk..', '...kyayyyyyyk.', '..kyayykwwkyk.', '..kyayykwwkyk.', '..kyyyyyyyyyk.', '.kkkkkkkkkkkkk', '.kddddddddddk.', '..kkkkkkkkkk..'], { y: '#f2b53a', a: '#ffe49a', w: '#fffbe0', d: '#b87a1e', k: K }, 1.2, 0.55],
  ferramentas: [['kkkkkkkkkkkk', 'kooooyyooook', 'kkkkkkkkkkkk', '.kmk.krk.kbk', '.kmk.krk.kbk', '.kkk.kkk.kkk'], { o: '#7a4822', y: '#ffcf3a', m: '#cfd9e6', r: '#d6323c', b: '#2f7fd6', k: K }],
  faixaNinja: [['kkkkkkkkkkkk..', 'krarrmmrrrrkkk', 'krrrrmmrrrrkrk', 'kkkkkkkkkkkkrk', '............k.'], { r: '#b8242c', a: '#ef7480', m: '#dce6f4', k: K }, 1.16, 1.25],
  coroa: [['k....k....k', 'yk..kyk..ky', 'yyk.kyk.kyy', 'yayyyyyyyyy', 'yarybygyryd', 'yyyyyyyyydd', 'kkkkkkkkkkk'], { y: '#ffcf3a', a: '#fff4b8', d: '#c08a1e', r: '#d6323c', b: '#4a78d8', g: '#3fae5a', k: K }, 0.92, 0.3],
  novelo: [['...kkkkk...', '..kpapppk..', '.kpappappk.', '.kapppapdk.', '.kppappppk.', '.kpapppadk.', '..kppapdk..', '...kkkkkpp.', '.........p.'], { p: '#ff8ab4', a: '#ffd0e0', d: '#c85a86', k: K }, 0.95, 0.3]
};
const guardados = new WeakMap();
// Devolve o quadro vestido: mesma escala do original, com sobra em cima e dos lados para o acessório.
export function vestir(sprite, chave, costas = false) {
  const S = SKINS[chave]; if (!S || !sprite?.canvas) return sprite;
  const k = chave + (costas ? ':c' : ''); let g = guardados.get(sprite.canvas); if (!g) guardados.set(sprite.canvas, g = {}); let v = g[k];
  if (!v) {
    const w = sprite.largura, h = sprite.altura, up = S.cabeca ? Math.ceil(h * 0.3) : 0, lado = S.capa || S.asas || S.cabeca || S.tronco ? Math.ceil(w * 0.45) : 0, tela = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
    const corpo = tela(w, h), cc = corpo.getContext('2d', { willReadFrequently: true }); cc.drawImage(sprite.canvas, 0, 0); const px = cc.getImageData(0, 0, w, h).data, cheio = (x, y) => px[(y * w + x) * 4 + 3] > 60;
    // topo da cabeça: primeira linha com corpo de verdade, e a largura logo abaixo dela
    const de = sprite.cabeca ? Math.floor(w * sprite.cabeca[0]) : S.ladoCabeca ? Math.floor(w * (w > h * 1.15 ? 0.7 : 0.52)) : 0, ate = sprite.cabeca ? Math.ceil(w * sprite.cabeca[1]) : w, linha = y => { let a = -1, b = -1, n = 0; for (let x = de; x < ate; x++) if (cheio(x, y)) { if (a < 0) a = x; b = x; n++; } return { a, b, n }; };
    let topo = 0; while (topo < h - 1 && linha(topo).n < w * 0.05) topo++; let A = w, B = 0; for (let y = topo; y < Math.min(h, topo + h * (S.ladoCabeca ? 0.2 : 0.13)); y++) { const l = linha(y); if (l.n) { A = Math.min(A, l.a); B = Math.max(B, l.b); } }
    tingir(cc, w, h, S.cores); const out = tela(w + lado * 2, h + up), c = out.getContext('2d'), e = Math.max(2, h / 74); c.imageSmoothingEnabled = false;
    const capa = () => { if (!S.capa || (chave === 'socio' && sprite.olha)) return; /* a tira nova já tem capa */ const cx = lado + w / 2, y0 = up + h * 0.4, y1 = up + h * 0.9, m = Math.min(w * 0.42, h * 0.24), M = Math.min(w * 0.62, h * 0.36); for (let y = y0; y < y1; y += e) { const f = (y - y0) / (y1 - y0), l = m + (M - m) * f + (Math.round(f * 14) % 3 ? 0 : e), a = Math.round((cx - l) / e) * e, b = Math.round((cx + l) / e) * e; c.fillStyle = K; c.fillRect(a - e, y, b - a + 2 * e, e + 1); c.fillStyle = S.capa; c.fillRect(a, y, b - a, e + 1); c.fillStyle = 'rgba(0,0,0,.22)'; for (const q of [0.22, 0.52, 0.8]) c.fillRect(a + (b - a) * q, y, e, e + 1); } c.fillStyle = K; c.fillRect(cx - M, y1, M * 2, e); };
    const asas = () => { if (!S.asas) return; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = lado + w / 2 + s * w * (0.42 + i * 0.09), y = up + h * (0.34 + (i ? 0.012 * i * i : 0.05)), l = h * (0.34 - i * 0.035); c.fillStyle = K; c.fillRect(x - w * 0.06 - e, y - e, w * 0.12 + 2 * e, l + 2 * e); c.fillStyle = i % 2 ? S.asas : '#d9d6ee'; c.fillRect(x - w * 0.06, y, w * 0.12, l); } };
    if (!costas) { capa(); asas(); }
    // Peito largo (Gordão Bombado): cada linha do tronco estica a partir do meio.
    if (S.tronco) for (let y = 0; y < h; y++) { const f = y / h, k = 1 + S.tronco * Math.max(0, 1 - Math.abs(f - 0.52) / 0.2); c.drawImage(corpo, 0, y, w, 1, lado + w / 2 - w * k / 2, up + y, w * k, 1); } else c.drawImage(corpo, lado, up);
    if (costas) { capa(); asas(); }
    if (S.gola && !costas) { c.fillStyle = K; c.fillRect(lado + w * 0.2, up + h * 0.405, w * 0.6, e * 4); c.fillStyle = S.gola; c.fillRect(lado + w * 0.2 + e, up + h * 0.405 + e, w * 0.6 - 2 * e, e * 2); }
    if (S.corpo && !costas) { const [d, x, y, larg] = S.corpo, [linhas, cores] = DESENHOS[d], ee = h * larg / linhas[0].length; blocos(c, ee, lado + w / 2 + x * h, up + y * h + linhas.length * ee / 2, linhas, cores); }
    if (S.cabeca && !(costas && S.rosto)) { const [linhas, cores, larg, desce] = DESENHOS[costas && S.atras || S.cabeca], hw = S.ladoCabeca ? Math.min(B - A, (sprite.alturaRef || h) * 0.34) : B - A, ee = hw * larg / linhas[0].length; blocos(c, ee, lado + (A + B) / 2, up + topo + linhas.length * ee * desce, linhas, cores); }
    v = g[k] = { canvas: out, w: out.width, h: out.height, lado, up };
  }
  return { ...sprite, canvas: v.canvas, largura: v.w, altura: v.h, alturaRef: sprite.alturaRef || sprite.altura, ancoraX: (sprite.ancoraX ?? sprite.largura / 2) + v.lado };
}
// Retrato: só as cores da roupa e um selo no canto.
export function vestirRetrato(canvas, chave) {
  const S = SKINS[chave]; if (!S) return; const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; tingir(c, w, h, S.cores, true);
  if (S.cabeca && (S.quem || S.de)) { const [linhas, cores] = DESENHOS[S.cabeca], [larg, x, base] = S.retrato || [0.36, 0.79, 0], e = w * larg / linhas[0].length; c.imageSmoothingEnabled = false; blocos(c, e, w * x, base ? h * base : h * 0.03 + linhas.length * e, linhas, cores); }
}
