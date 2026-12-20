// Carrega as artes. No celular usa as versões leves de assets/leve (geradas por ferramentas/gerar_leve.py)
// e nunca deixa folhas gigantes paradas na memória: era isso que fazia NPC sumir e a página recarregar sozinha.
import { ehToque } from './telas.js?v=27';
export const VERSAO = '27';
export const LEVE = ehToque();
let manifesto = null;

async function lerManifesto() {
  if (!LEVE) return {};
  manifesto ||= fetch(`./assets/leve/manifesto.json?v=${VERSAO}`).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  return manifesto;
}

function carregar(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Não foi possível carregar ${src}`));
    img.src = src;
  });
}

// `assets/x.png` -> versão leve se ela foi feita a partir do arquivo atual; senão, o original.
export async function carregarArte(caminho) {
  const limpo = caminho.split('?')[0], nome = limpo.split('/').pop(), m = (await lerManifesto())[nome];
  if (m) {
    try {
      // Trocou a arte original e esqueceu de gerar a leve? O tamanho não bate e vale o original.
      const tam = Number((await fetch(`${limpo}?v=${VERSAO}`, { method: 'HEAD' })).headers.get('content-length'));
      if (!tam || tam === m.bytes) return await carregar(`./assets/leve/${m.arquivo}?v=${VERSAO}`);
    } catch { /* sem a leve, segue com o original */ }
  }
  return carregar(`${limpo}?v=${VERSAO}`);
}

// Fundo pronto para desenhar. No celular vira um canvas no tamanho necessário e a imagem original é liberada.
export async function carregarFundo(caminho) {
  const img = await carregarArte(caminho);
  if (!LEVE || img.width <= 1920) return img;
  const c = document.createElement('canvas'); c.width = 1920; c.height = Math.round(1920 * img.height / img.width);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); img.src = '';
  return c;
}

// Reduz em etapas de metade, com suavização: é o que tira o serrilhado de uma arte grande em tela pequena.
export function reduzir(fonte, w0, h0, w, h) {
  let atual = fonte, cw = w0, ch = h0;
  while (cw / 2 >= w && ch / 2 >= h) { const c = novo(Math.round(cw / 2), Math.round(ch / 2)); pintar(c, atual, cw, ch); atual = c; cw = c.width; ch = c.height; }
  const c = novo(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); pintar(c, atual, cw, ch); return c;
}
function novo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function pintar(c, src, w, h) { const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h, 0, 0, c.width, c.height); }
