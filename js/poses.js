// Poses de luta da turma: assets/luta/<id>.webp, uma tira com oito quadros, todos olhando para a DIREITA.
// 0 parado • 1 respirando • 2 e 3 manias • 4 preparando • 5 golpe • 6 apanhou • 7 vitória
// Cada quadro: [x, largura, altura, pé na horizontal, chão, onde fica a cabeça (só quando tem algo mais alto que ela)].
import { VERSAO } from './imagens.js?v=49';
const TIRAS = {
  rodrigo: { altura: 318, q: [[0,212,318,88.3,317.5],[214,199,308,83.3,307.5],[415,199,318,86.8,318.0],[616,192,318,97.0,317.5],[810,262,320,164.5,320.5,[0.5,0.9]],[1074,303,293,132.4,293.0],[1379,248,310,124.0,310.5],[1629,310,321,157.2,321.0]] },
  octaviano: { altura: 298, q: [[0,150,298,65.6,298.5],[152,150,298,65.4,298.0],[304,142,296,49.9,296.5],[448,154,294,57.0,294.5],[604,202,292,79.9,292.5],[808,252,288,109.0,288.5],[1062,158,276,79.0,276.5],[1222,140,301,54.1,301.0]] },
  danilo: { altura: 309, q: [[0,188,309,74.1,309.0],[190,188,309,74.3,309.0],[380,167,319,72.6,319.0],[549,162,319,88.8,319.0,[0.1,1]],[713,225,309,71.6,309.0],[940,325,309,77.3,309.0],[1267,262,330,131.0,330.0],[1531,220,320,77.6,319.5,[0,0.66]]] },
  lusga: { altura: 334, q: [[0,159,334,93.3,334.5],[161,158,332,91.9,332.5],[321,230,328,80.3,327.5],[553,180,328,89.3,327.5],[735,245,318,96.4,318.0,[0.22,0.75]],[982,254,314,129.8,314.0],[1238,209,298,104.5,298.5],[1449,253,334,92.2,334.5,[0.02,0.34]]] },
  muriludo: { altura: 326, q: [[0,177,326,67.0,325.5],[179,178,326,66.9,325.5],[359,160,319,85.9,319.0],[521,172,326,81.0,325.5,[0.15,0.85]],[695,210,298,68.6,298.5],[907,248,304,108.0,304.0],[1157,238,322,119.0,321.5,[0,0.52]],[1397,258,325,126.8,325.0,[0.28,0.72]]] },
  pradola: { altura: 300, q: [[0,160,300,68.5,300.0],[162,137,301,75.0,301.0],[301,196,300,67.7,300.0],[499,138,298,60.7,298.5],[639,180,290,94.0,289.5,[0.22,0.85]],[821,268,282,73.6,282.0],[1091,238,300,119.0,300.5,[0.1,0.72]],[1331,156,301,61.8,301.0]] },
  zelington: { altura: 320, q: [[0,163,320,89.7,319.5],[165,185,307,89.8,307.0],[352,255,316,138.2,315.5],[609,176,319,93.2,319.0],[787,240,306,90.4,306.5],[1029,306,305,88.8,305.0],[1337,245,306,122.5,305.5,[0.4,1]],[1584,201,318,94.1,318.0,[0,0.68]]] },
  gato: { altura: 246, q: [[0,198,246,78.4,245.5],[200,225,240,113.0,240.5],[427,220,214,71.3,214.0,[0.5,1]],[649,251,130,110.3,130.0,[0.55,0.95]],[902,294,156,185.7,156.5,[0.62,1]],[1198,320,198,70.2,198.5,[0.62,1]],[1520,272,246,136.0,245.5,[0.5,1]],[1794,183,246,78.2,245.5]] },
};
const abertas = {};
export const temPoses = id => !!TIRAS[id];
// Devolve os oito quadros, ou null enquanto a imagem não chega (aí a luta usa o boneco de andar).
export function posesDe(id) {
  if (!TIRAS[id]) return null;
  if (!(id in abertas)) {
    abertas[id] = null; const i = new Image(); i.onerror = () => { setTimeout(() => delete abertas[id], 4000); };
    i.onload = () => { const T = TIRAS[id]; abertas[id] = T.q.map(([x, w, h, ax, chao, cabeca]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, 0, w, h, 0, 0, w, h); return { canvas: c, largura: w, altura: h, alturaRef: T.altura, ancoraX: ax, sobra: h - chao, cabeca }; }); };
    i.src = `./assets/luta/${id}.webp?v=${VERSAO}`;
  }
  return abertas[id];
}

// Golpes que não combinam com a arma da pose 5 usam outro quadro. null = boneco de andar.
const OUTRO = {
  rodrigo: { paisagem: 3, barrigada: null, gu_barriga: null, randandan: 7 }, octaviano: { documentario: 2, laudo: 2 }, danilo: { palestra: 2 }, muriludo: { batata: 7 },
  pradola: { piscada: 3 }, zelington: { chiadao: 2 }, gato: { julgar: 7 }
};
const MANIA = { rodrigo: [2, 3], octaviano: [2, 3], danilo: [2, 3], lusga: [2, 3], muriludo: [2, 3], pradola: [2, 3], zelington: [2, 3], gato: [2, 3] };
// Qual quadro mostrar agora. `p` é a pose calculada em movimento.js.
export function quadroDe(s, q, p, agora) {
  if (p.caido) return 6;
  const a = s.animacao, t = a?.de === q ? agora - a.inicio : -1e9;
  if (a?.de === q && t < a.dura) {
    const id = a.golpe, troca = OUTRO[q.id]; if (a.estilo.modo === 'apoio') return 2; if (a.pose !== undefined) return a.pose; if (troca && id in troca) return troca[id];
    return t < a.contato * (a.estilo.modo === 'corpo' ? 1 : 0.55) ? 4 : t < a.contato + 190 ? 5 : a.estilo.modo === 'corpo' ? 0 : t < a.contato + 260 ? 5 : 0;
  }
  if (q.apanhouEm && agora >= q.apanhouEm && agora - q.apanhouEm < 420) return 6;
  if (s.fim === 'vitoria') return 7;
  if (['aviso', 'finta', 'dodge'].includes(s.fase)) return 0;
  // Parado: respira e, de vez em quando, faz a mania dele. Quem está escolhendo golpe fica em guarda.
  const v = agora + (q.semente || 0) * 3, volta = 8200 + (q.semente || 0) % 2600, k = v % volta;
  if (k < 1500 && !(s.fase === 'escolha' && s.aliados[s.vez] === q)) return MANIA[q.id][Math.floor(v / volta) % 2];
  return Math.floor(v / 720) % 2;
}
