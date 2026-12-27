// Roupas dos papéis da torre: arte pronta em tiras (assets/papeis), com pontos marcados para as animações (papeis_fx.js).
// Enquanto a tira não chega, quem chama usa a roupa simples de skins.js.
import { VERSAO } from './imagens.js?v=51';
import { PAPEIS_ARTE } from './papeis_arte.js?v=51';
import { posesDe } from './poses.js?v=51';

const TIRAS = {}, chaves = new WeakMap(), avisar = new Set();
// Expressões na ordem em que os retratos foram gravados na tira.
const EXPRESSOES = {
  rodrigo: ['neutro', 'cafe', 'confuso', 'bravo', 'convencido', 'arrepio'], cinegrafista: ['camera_gravando', 'camera_tedio', 'camera_rindo', 'camera_focado'],
  octaviano: ['octaviano_inocente', 'octaviano_rindo', 'octaviano_manipulador', 'octaviano_nervoso'], danilo: ['danilo_medroso', 'danilo_meme', 'danilo_sommelier', 'danilo_aliviado'],
  lusga: ['lusga_normal', 'lusga_rindo', 'lusga_esperto', 'lusga_nervoso'], muriludo: ['murilo_normal', 'murilo_rindo', 'murilo_nervoso', 'murilo_encantado'],
  pradola: ['pradoca_normal', 'pradoca_rindo', 'pradoca_galante', 'pradoca_coracao'], zelington: ['zel_normal', 'zel_rindo', 'zel_sonhando', 'zel_nervoso'], gato: ['neutro']
};

export const temArte = skin => !!PAPEIS_ARTE[skin];
export const artePronta = skin => !!TIRAS[skin]?.pronta;
// Começa a baixar a tira. `aoChegar` serve para telas que desenham uma vez só.
export function pedirArte(skin, aoChegar) {
  if (!temArte(skin)) return false;
  if (artePronta(skin)) return true;
  if (aoChegar) avisar.add([skin, aoChegar]);
  if (!TIRAS[skin]) {
    const i = new Image(), t = TIRAS[skin] = { imagem: i, pronta: false, quadros: {} };
    i.onload = () => { t.pronta = true; for (const a of [...avisar]) if (a[0] === skin) { avisar.delete(a); a[1](); } };
    i.onerror = () => setTimeout(() => { if (!t.pronta) delete TIRAS[skin]; }, 4000);
    i.src = `./assets/papeis/${skin.slice(2)}.webp?v=${VERSAO}`;
  }
  return false;
}

function quadro(skin, k) {
  const t = TIRAS[skin], m = PAPEIS_ARTE[skin][k]; if (!t?.pronta || !m) return null;
  if (!t.quadros[k]) { const c = document.createElement('canvas'); c.width = m[1]; c.height = m[2]; c.getContext('2d').drawImage(t.imagem, m[0], t.imagem.naturalHeight - m[2], m[1], m[2], 0, 0, m[1], m[2]); t.quadros[k] = c; }
  return t.quadros[k];
}

// Todos os quadros de andar de uma pessoa, na ordem da folha dela.
function andar(sprites, id) {
  if (id === 'rodrigo') return sprites.porLinha[0]; if (id === 'cinegrafista') return sprites.porLinha[3];
  if (id === 'octaviano') return sprites.octaviano?.sprites; const l = sprites.folhaExtra(id)?.sprites; return id === 'gato' ? l?.slice(0, 4) : l;
}
function nomeDoQuadro(sprites, id, canvas) {
  if (!chaves.has(canvas)) { andar(sprites, id)?.forEach((f, i) => chaves.set(f.canvas, `a${i}`)); posesDe(id)?.forEach((f, i) => chaves.set(f.canvas, `l${i}`)); }
  return chaves.get(canvas);
}

// Troca o quadro limpo pelo quadro vestido. null = ainda não dá.
export function vestirPapel(sprites, id, sprite, skin) {
  if (!pedirArte(skin)) return null;
  const k = nomeDoQuadro(sprites, id, sprite.canvas), arte = k && quadro(skin, k); if (!arte) return null;
  const [, w, h, h0, sobra, fx] = PAPEIS_ARTE[skin][k], e = h0 / sprite.altura;
  return { ...sprite, canvas: arte, largura: w, altura: h, alturaRef: (sprite.alturaRef || sprite.altura) * e, ancoraX: (sprite.ancoraX ?? sprite.largura / 2) * e + sobra, fx, pose: k, papel: skin };
}
export function retratoPapel(canvas, id, skin, expressao) {
  if (!pedirArte(skin)) return false;
  const arte = quadro(skin, `r${Math.max(0, EXPRESSOES[id]?.indexOf(expressao) ?? 0)}`); if (!arte) return false;
  const c = canvas.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(arte, 0, 0, canvas.width, canvas.height); return true;
}

// Boneco parado numa tela de menu: redesenha enquanto a tela existir, para o detalhe da roupa se mexer.
export function vitrine(canvas, sprites, pessoa, x, y, altura) {
  const c = canvas.getContext('2d'), pinta = () => { c.clearRect(0, 0, canvas.width, canvas.height); sprites.desenhar(c, pessoa, x, y, 'parado', 'baixo', 0, altura); }; pinta();
  if (temArte(pessoa.skin)) { const relogio = setInterval(() => { if (!canvas.isConnected) clearInterval(relogio); else if (canvas.offsetParent) pinta(); }, 90); }
}
