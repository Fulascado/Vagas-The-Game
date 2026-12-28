// Desenho animado dos itens da torre. A folha assets/itens_torre.webp tem uma linha por item e 8 quadros por linha (ferramentas/arte/itens.js).
// A chave é o emoji que já vai no item: os itens guardados em saves antigos ganham o desenho sem mudar nada.
import { VERSAO } from './imagens.js?v=54';

export const ITENS_TORRE = ['🍳', '☂️', '🍢', '🔨', '🔧', '🧹', '🏸', '🎸', '🪏', '🔌', '🎬', '🥼', '🧥', '🦺', '🧣', '👘', '👕', '🛡️', '🧻', '🥋', '🦓', '🗝️', '🧿', '🧢', '📿', '🪙', '🕶️', '🪴', '🔔', '🧦', '🪪', '🍱', '⏱️', '📜', '📦', '🎁', '🧳'];
let pediu = false;
// Enquanto a folha não chega, ou se faltar, aparece o emoji. Quando chega, a troca é por CSS, até nas telas já abertas.
export function carregarItensTorre() { if (pediu) return; pediu = true; const i = new Image(), url = `./assets/itens_torre.webp?v=${VERSAO}`, raiz = document.documentElement; i.onload = () => { raiz.style.setProperty('--folha-itens', `url("${new URL(url, location.href)}")`); raiz.classList.add('com-itens'); }; i.onerror = () => { pediu = false; }; i.src = url; }
const MEXE = ['raro', 'epico', 'lendario', 'unico'];
// `grande`: carta de item. Anima mesmo o comum e ganha o brilho da raridade. Na lista, só mexe do raro para cima.
export function iconeTorre(it, grande = false) {
  carregarItensTorre(); const n = ITENS_TORRE.indexOf(it.icone); if (n < 0) return it.icone;
  return `<i class="item-torre ${grande || MEXE.includes(it.raro) || it.lacre ? 'mexe' : ''} ${grande && it.raro ? `r-${it.raro}` : ''}" role="img" aria-label="${it.icone}" style="--linha:${n};--linhas:${ITENS_TORRE.length}"><u>${it.icone}</u></i>`;
}
