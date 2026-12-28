// Movimento do combate: pés no chão, jeito de cada um ficar parado, corrida até o alvo, impacto, clarão e som.
// Só desenha e toca som. Nenhuma conta de dano mora aqui; battle.js diz quem bateu em quem.
import { TIPOS } from './dados.js?v=54';
import { temPoses, posesDe, quadroDe, quadroInimigo } from './poses.js?v=54';

const TAU = Math.PI * 2, K = '#101722';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t), sorte = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const calmo = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const COR = { marra: '#ffb04a', labia: '#8fd0ff', flash: '#fff6d8', zoeira: '#ffd34e', musica: '#d59bff', fofura: '#ffb3cf', gula: '#ff8a3c', charme: '#ff6fa3', chiado: '#7df0ff' };
const GRITO = { marra: 'TUM!', labia: 'HEIN?!', flash: 'CLIC!', zoeira: 'TSSS!', musica: 'RÉÉÉ!', fofura: 'ZAP!', gula: 'NHAC!', charme: 'UAU!', chiado: 'KSSSH!' };
// modo: corpo (corre até o alvo), longe (joga alguma coisa), onda (pega todo mundo), chuva (cai do céu), apoio (não machuca).
const ESTILO = {
  direto: { modo: 'corpo', grito: 'PÁ!' }, paisagem: { modo: 'onda', grito: '...', marca: 'nada' }, barrigada: { modo: 'corpo', grito: 'BÓIN!', barriga: true }, randandan: { modo: 'onda', grito: 'RANDANDAN!' }, gu_barriga: { modo: 'corpo', grito: 'BÓÓÓIN!', barriga: true },
  filmar: { modo: 'flash' }, luz: { modo: 'flash', grito: 'AI, A VISTA!' }, zoom: { modo: 'flash', grito: 'CORTA!' },
  historia: { modo: 'longe', icone: '💬' }, documentario: { modo: 'onda', grito: 'SHHH!' }, laudo: { modo: 'longe', icone: '📋', grito: 'CARIMBO!' }, peruca: { modo: 'longe', icone: 'peruca', grito: 'PLOFT!' },
  espuma: { modo: 'jato' }, palestra: { modo: 'onda', grito: 'ZZZ...' }, dedilhado: { modo: 'longe', icone: '🎵' }, acorde: { modo: 'longe', icone: '🎶', grito: 'BLÉM!' }, sofrencia: { modo: 'onda', grito: 'BUÁÁÁ!' },
  mordida: { modo: 'corpo', marca: 'dente' }, batata: { modo: 'chuva', icone: '🍟', grito: 'CROC!' },
  canivete: { modo: 'corpo', marca: 'corte', grito: 'CLIC!' }, piscada: { modo: 'longe', icone: '💘' }, laranja: { modo: 'corpo', marca: 'corte', grito: 'ZIP ZIP!' },
  tubo: { modo: 'raio' }, chiadao: { modo: 'onda' }, tvcabeca: { modo: 'raio' }, arranhao: { modo: 'corpo', marca: 'garra' }, julgar: { modo: 'onda', grito: '...', marca: 'nada' }
};
const DE_PERTO = new Set(['marra', 'gula', 'fofura', 'charme']);
export function estiloDo(id, g) {
  if (!g.pot) return { modo: 'apoio', icone: g.icone };
  const e = ESTILO[id] || g.estilo || (g.alvo === 'todos' ? { modo: 'onda' } : DE_PERTO.has(g.tipo) ? { modo: 'corpo' } : { modo: 'longe', icone: TIPOS[g.tipo]?.icone });
  return { marca: g.tipo === 'fofura' ? 'garra' : g.tipo === 'gula' ? 'dente' : 'estrela', grito: GRITO[g.tipo], icone: g.icone, cor: COR[g.tipo], tipo: g.tipo, ...e };
}
const CONTATO = { corpo: 270, longe: 340, jato: 260, raio: 220, onda: 280, chuva: 360, flash: 180, apoio: 180 };
export const ABERTURA = 620; // duração da faixa com o rosto, antes dos golpes fortes

// Começa um golpe. Devolve quanto falta para encostar no alvo: dano, número, clarão e som esperam por isso.
export function golpear(s, de, estilo, alvos, extra = {}) {
  const abre = extra.nome && !calmo() ? ABERTURA : 0, agora = performance.now(), contato = CONTATO[estilo.modo];
  if (abre) s.faixa = { quem: de, nome: extra.nome, icone: extra.icone, cor: estilo.cor || '#c9a2ff', inicio: agora, aliado: !de.def };
  s.animacao = { de, inicio: agora + abre, contato, dura: contato + (estilo.modo === 'corpo' ? 430 : 300), estilo, alvos: [...alvos], golpe: extra.golpe, crit: !!extra.crit, fraco: !!extra.fraco, vezes: extra.vezes || 1, pose: extra.pose };
  return abre + contato;
}
export function anunciar(s, e, esp) { if (!calmo()) s.faixa = { quem: e, nome: esp.nome, icone: esp.icone, cor: '#b276ff', inicio: performance.now(), aliado: false }; }
export function clarao(s, cor, ms, quando = performance.now()) { s.clarao = { cor, ms, inicio: quando }; }

// ---- som de cada tipo de golpe ----
export function som(au, estilo, crit) {
  if (!au?.beep) return; const t = (ms, fn) => setTimeout(fn, ms);
  ({
    marra() { au.deslize(190, 48, 0.2, 'square', 0.17); au.ruido(0.1, 500, 0.2); },
    labia() { [520, 610, 470, 700].forEach((f, i) => t(i * 45, () => au.beep(f, 0.05, 'square', 0.07))); },
    flash() { au.beep(1900, 0.03, 'square', 0.09); au.ruido(0.12, 5200, 0.14); t(90, () => au.deslize(2400, 5200, 0.35, 'sine', 0.03)); },
    zoeira() { au.ruido(0.34, 4200, 0.16); au.deslize(420, 900, 0.18, 'sine', 0.06); },
    musica() { [196, 247, 330, 392].forEach((f, i) => t(i * 28, () => au.beep(f, 0.4, 'sawtooth', 0.055))); },
    fofura() { [0, 70, 140].forEach(ms => t(ms, () => au.ruido(0.06, 3600, 0.17))); },
    gula() { [0, 90].forEach(ms => t(ms, () => { au.ruido(0.07, 1100, 0.22); au.beep(150, 0.05, 'square', 0.1); })); },
    charme() { au.beep(784, 0.1, 'triangle', 0.09); t(80, () => au.beep(1175, 0.2, 'triangle', 0.09)); },
    chiado() { au.ruido(0.38, 5000, 0.2); au.deslize(1500, 90, 0.3, 'sawtooth', 0.08); }
  })[estilo.tipo || 'marra']?.();
  if (estilo.marca === 'corte') { au.ruido(0.07, 6500, 0.2); au.deslize(3000, 1300, 0.09, 'square', 0.05); }
  if (crit) { au.critico(); au.impacto(); }
}
export const somCorrida = (au, estilo) => { if (estilo.modo === 'corpo') au?.ruido?.(0.16, 900, 0.07); else if (estilo.modo !== 'apoio') au?.deslize?.(240, 620, 0.16, 'sine', 0.05); };
export const somFaixa = au => { au?.deslize?.(180, 980, 0.3, 'sawtooth', 0.07); setTimeout(() => au?.beep?.(1318, 0.24, 'square', 0.06), 280); };

// ---- jeito de cada um ficar parado. Só estica, inclina e vira o boneco: o pé fica onde está ----
const onda = (t, p, f = 0) => Math.sin(t / p + f), pico = (t, ciclo, dura, f = 0) => { const k = (t + f) % ciclo; return k < dura ? Math.sin(k / dura * Math.PI) : 0; };
const JEITO = {
  rodrigo: t => ({ sy: 1 + onda(t, 620) * 0.013 + pico(t, 7200, 900) * 0.035, sx: 1 + onda(t, 620) * 0.012 - pico(t, 7200, 900) * 0.02, rot: onda(t, 1900) * 0.008 }), // respira fundo, com a barriga
  octaviano: t => ({ sy: 1 + onda(t, 300) * 0.011, rot: onda(t, 760) * 0.016, vira: (t % 5200) > 4500 }), // não para quieto, confere quem está atrás
  danilo: t => ({ dx: pico(t, 3400, 700) * onda(t, 17) * 0.9, sy: 1 + onda(t, 230) * 0.012 - pico(t, 3400, 700) * 0.04, vira: (t % 6800) > 6100 }), // treme
  lusga: t => ({ rot: onda(t, 520) * 0.038, sy: 1 + Math.abs(onda(t, 520)) * 0.012 }), // balança no ritmo
  muriludo: t => { const m = (t % 4200) < 1500 ? Math.max(0, onda(t, 75)) * 0.022 : 0; return { sy: 1 + onda(t, 480) * 0.01 - m, sx: 1 + m * 0.8 }; }, // mastiga
  pradola: t => ({ rot: onda(t, 1250) * 0.028, dx: onda(t, 1250) * 1.4, sy: 1 + onda(t, 560) * 0.01 }), // joga o peso de uma perna para a outra
  zelington: t => ({ sy: 1 - Math.max(0, onda(t, 80)) ** 3 * 0.026, rot: onda(t, 160) * 0.006 }), // cabeça no grave
  cinegrafista: t => ({ rot: onda(t, 1500) * 0.01 }),
  gato: t => ({ sy: 1 + onda(t, 700) * 0.018 - pico(t, 5600, 420) * 0.09, sx: 1 + pico(t, 5600, 420) * 0.06, vira: (t % 9400) > 8200 })
};
function parado(q, agora) {
  const f = (q.semente ??= Math.random() * 6000), t = agora + f, j = JEITO[q.id]?.(t); if (j) return j;
  const v = 430 + (f % 5) * 60; return { sy: 1 + onda(t, v) * 0.014, sx: 1 - onda(t, v) * 0.008, rot: onda(t, v * 2.3) * 0.014 };
}

// Onde e como o boneco está agora, em pixels do palco. dx: para o lado; chao: quanto o pé andou no chão; dy negativo: pulo.
export function pose(s, q, aliado, x, y, tam, w, h, u, agora) {
  const lado = aliado ? 1 : -1, p = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, corre: false, bate: false, vira: false, frente: false, chao: 0, alfa: 1 }, a = s.animacao;
  const caiu = q.hp <= 0 ? clamp((agora - (q.apanhouEm || q.caiuEm || 0)) / 420, -1) : -1;
  if (caiu >= 0) {
    if (aliado) { const k = clamp(caiu), quica = Math.abs(Math.sin(k * Math.PI * 1.5)) * (1 - k); p.rot = -Math.PI / 2 * suave(k); p.dy = -quica * 26 * u - k * tam * 0.12; p.dx = -k * tam * 0.1; p.caido = true; }
    else if (sentaNoFim(q)) { const k = agora - q.caiuEm; p.dx = clamp(k / 260) * 16 * u; p.dy = -Math.sin(clamp(k / 260) * Math.PI) * 14 * u; p.alfa = 1 - suave(clamp((k - 1500) / 600)); }
    else { const k = clamp((agora - q.caiuEm) / 700); p.dx = k * 74 * u; p.dy = -Math.sin(k * Math.PI) * 40 * u; p.rot = k * 1.25; p.alfa = 1 - suave(k); }
    return p;
  }
  const t = a?.de === q ? agora - a.inicio : -1;
  if (a?.de === q && t < a.dura) {
    const c = a.contato, m = a.estilo.modo;
    if (t < 0) { p.sy = 0.95; p.sx = 1.04; p.dx = Math.sin(agora / 18) * 0.8 * u; return p; } // juntando força enquanto a faixa passa
    if (m === 'corpo') {
      const alvo = a.alvos[0] || q, longeX = alvo.x * w - lado * ((alvo.tam || 88) * 0.3 + 26) * u - x, longeY = alvo.y * h + 3 * u - y, arma = c * 0.26; p.frente = true;
      if (t < arma) { const k = t / arma; p.dx = -lado * 11 * u * k; p.sy = 1 - 0.07 * k; p.sx = 1 + 0.05 * k; p.rot = -lado * 0.1 * k; }
      else if (t < c) { const k = ((t - arma) / (c - arma)) ** 1.5; p.dx = longeX * k; p.chao = longeY * k; p.corre = true; p.rot = lado * 0.13; p.rastro = 1; }
      else if (t < c + 130) { const k = 1 - (t - c) / 130, b = a.estilo.barriga; p.dx = longeX + lado * 15 * u * k; p.chao = longeY; p.bate = true; p.rot = lado * (b ? -0.16 : 0.24) * k; p.sx = 1 + (b ? 0.24 : 0.12) * k; p.sy = 1 - 0.06 * k; }
      else { const k = clamp((t - c - 130) / (a.dura - c - 130)), v = 1 - suave(k); p.dx = longeX * v; p.chao = longeY * v; p.dy = -Math.sin(k * Math.PI) * 30 * u; p.rot = -lado * 0.1 * Math.sin(k * Math.PI); if (k > 0.86) { p.sy = 0.94; p.sx = 1.05; } }
    } else if (m === 'apoio') { const k = clamp(t / a.dura); p.dy = -Math.sin(clamp(k * 1.6) * Math.PI) * 16 * u; p.sy = 1 + Math.sin(k * Math.PI) * 0.05; }
    else if (m === 'onda' || m === 'chuva') {
      if (t < c * 0.4) { const k = t / (c * 0.4); p.sy = 1 - 0.09 * k; p.sx = 1 + 0.06 * k; }
      else if (t < c) { p.dy = -Math.sin((t - c * 0.4) / (c * 0.6) * Math.PI) * 34 * u; p.sy = 1.05; p.sx = 0.97; p.bate = true; }
      else { const k = clamp((t - c) / 160); p.sy = 0.9 + 0.1 * k; p.sx = 1.07 - 0.07 * k; p.bate = k < 1; }
    } else {
      const solta = c * (m === 'longe' ? 0.35 : 0.8);
      if (t < solta) { const k = t / solta; p.dx = -lado * 9 * u * k; p.rot = -lado * 0.14 * k; p.sy = 1 - 0.03 * k; }
      else { const k = clamp((t - solta) / (a.dura - solta)), v = (1 - k) ** 2; p.dx = lado * 20 * u * v; p.rot = lado * 0.17 * v; p.bate = k < 0.6; }
    }
    return p;
  }
  const doi = q.apanhouEm ? agora - q.apanhouEm : 999;
  if (doi >= 0 && doi < 340) { const k = (1 - doi / 340) ** 2, peso = tam > 125 * u ? 0.45 : 1; p.dx = -lado * 26 * u * k * peso; p.rot = -lado * 0.26 * k * peso; p.sx = 1 - 0.07 * k; p.dy = -Math.sin(Math.min(1, doi / 200) * Math.PI) * 9 * u * peso; p.pisca = doi < 230 && Math.floor(doi / 45) % 2 === 1; return p; }
  const foge = q.desviouEm ? agora - q.desviouEm : 999;
  if (foge >= 0 && foge < 460) { const k = foge / 460, b = Math.sin(k * Math.PI); p.dx = -lado * 40 * u * b; p.dy = -Math.sin(Math.min(1, k * 1.8) * Math.PI) * 24 * u; p.rot = -lado * 0.2 * b; p.rastro = 1; return p; }
  // Adversário avisando: encolhe devagar. Na hora do verde, vem para cima.
  const at = s.ataque; if (!aliado && at?.e === q && ['aviso', 'finta', 'dodge'].includes(s.fase)) {
    if (s.fase === 'aviso') { p.dx = 9 * u + Math.sin(agora / 26) * 1.1 * u; p.sy = 0.95; p.sx = 1.04; p.rot = 0.07; }
    else { p.dx = -16 * u; p.rot = -0.12; p.sy = 1.03; p.bate = true; } return p;
  }
  if (s.fim === 'vitoria' && aliado) { const k = Math.abs(Math.sin(agora / 170 + (q.semente || 0))); p.dy = -k * 13 * u; p.sy = 0.96 + k * 0.05; return p; }
  Object.assign(p, parado(q, agora)); p.dx *= u; return p;
}

// Desenha o boneco com os pés presos no ponto (x, y) e a sombra que encolhe quando ele pula.
export function sombra(c, x, y, tam, p, u) { const alto = clamp(-p.dy / (70 * u)); c.save(); c.globalAlpha *= p.alfa; c.fillStyle = `rgba(0,0,0,${0.5 - alto * 0.22})`; const r = tam * (0.33 - alto * 0.1); c.beginPath(); c.ellipse(x, y + u, r, r * 0.23, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(0,0,0,${0.35 * (1 - alto)})`; c.beginPath(); c.ellipse(x, y, r * 0.6, r * 0.13, 0, 0, TAU); c.fill(); c.restore(); }
// O Filipo não voa longe quando perde: ele senta. Os outros bichos dão a cambalhota de sempre.
const sentaNoFim = q => q.pessoa?.spriteId === 'filipo' && !!posesDe('filipo');
export const TEMPO_CAIDO = q => sentaNoFim(q) ? 2100 : 700;
export function boneco(c, sp, q, aliado, x, y, tam, p, u, agora, s) {
  const id = aliado ? q.id : q.pessoa?.spriteId, n = s && temPoses(id) && posesDe(id) ? (aliado ? quadroDe(s, q, p, agora) : quadroInimigo(s, q, p, agora, id)) : null; if (n !== null) p.vira = false; // as poses já olham para onde precisam
  const olha = (aliado ? 'direita' : 'esquerda'), dir = p.vira ? (aliado ? 'esquerda' : 'direita') : olha, modo = p.corre ? 'andar' : p.bate ? (aliado ? 'andar' : 'atacar') : 'parado', quadro = p.corre ? Math.floor(agora / 55) % 4 : p.bate ? 1 : 0;
  const um = (dx, alfa) => { c.save(); c.globalAlpha *= alfa * p.alfa * (p.pisca ? 0.4 : 1); c.translate(x + dx, y); c.rotate(p.rot || 0); c.scale(p.sx || 1, p.sy || 1); sp.desenhar(c, q.pessoa, 0, 0, n ?? modo, dir, quadro, tam); c.restore(); };
  if (p.rastro && !calmo()) for (const [d, a] of [[34, 0.16], [17, 0.3]]) um((aliado ? -1 : 1) * d * u, a);
  um(0, 1);
}
// Sinais pequenos que só cada um tem: nota do Lusga, migalha do Murilo, brilho do canivete, luz da câmera.
export function detalhe(c, q, x, y, tam, u, agora) {
  const t = agora + (q.semente || 0); c.save();
  if (q.id === 'lusga') { const k = (t % 2600) / 2600; if (k < 0.6) { c.globalAlpha = Math.sin(k / 0.6 * Math.PI) * 0.9; c.fillStyle = '#e3bcff'; c.font = `800 ${13 * u}px system-ui`; c.fillText('♪', x + tam * 0.28 + Math.sin(k * 9) * 4 * u, y - tam * (0.72 + k * 0.4)); } }
  if (q.id === 'muriludo' && t % 4200 < 1500) { c.fillStyle = '#e8b860'; for (let i = 0; i < 3; i++) { const k = ((t / 420) + i / 3) % 1; c.fillRect(x + (4 + i * 5) * u, y - tam * 0.62 + k * tam * 0.5, 2 * u, 2 * u); } }
  if (q.id === 'pradola') { const k = pico(t, 3100, 420); if (k > 0) { const a = x + tam * 0.2, b = y - tam * 0.34, r = 9 * u * k; c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(a - r, b); c.lineTo(a + r, b); c.moveTo(a, b - r); c.lineTo(a, b + r); c.stroke(); } }
  if (q.id === 'danilo' && t % 3400 < 700) { c.fillStyle = '#9fdcff'; const k = (t % 3400) / 700; c.beginPath(); c.arc(x - tam * 0.22 - k * 7 * u, y - tam * 0.9 - Math.sin(k * Math.PI) * 6 * u, 2.4 * u, 0, TAU); c.fill(); }
  if (q.id === 'cinegrafista' && t % 1000 < 560) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x + tam * 0.1, y - tam * 1.03, 3 * u, 0, TAU); c.fill(); }
  c.restore();
}

// ---- efeitos por cima dos bonecos ----
const estrela = (c, x, y, r, n, dentro, giro = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = giro + i * Math.PI / n, k = i % 2 ? dentro : 1; c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } c.closePath(); };
function impacto(c, a, x, y, k, u, n) {
  const e = a.estilo, cor = e.cor || '#fff', s = 1 - (1 - k) ** 3, some = clamp((1 - k) * 2.2), forca = a.crit ? 1.35 : a.fraco ? 0.6 : 1;
  c.save(); c.globalAlpha = some; c.lineCap = 'round';
  if (e.marca === 'corte') {
    for (let i = 0; i < Math.max(2, a.vezes); i++) { const q = clamp(k * 3.4 - i * 0.42); if (!q) continue; const g = i % 2 ? 0.7 : -0.62, r = 58 * u * forca; c.save(); c.translate(x, y + (i - 1) * 7 * u); c.rotate(g); for (const [w, co] of [[9, cor], [4, '#fff']]) { c.fillStyle = co; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -w * u, -r + 2 * r * q, 0); c.quadraticCurveTo(0, w * u, -r, 0); c.fill(); } c.restore(); }
  } else if (e.marca === 'garra') { for (let i = 0; i < 3; i++) { const q = clamp(k * 3.2 - i * 0.2), ox = (i - 1) * 17 * u; for (const [w, co] of [[8, '#d6336c'], [3.5, '#fff']]) { c.strokeStyle = co; c.lineWidth = w * u; c.beginPath(); c.moveTo(x + 20 * u + ox, y - 36 * u); c.quadraticCurveTo(x + 14 * u + ox, y - 36 * u + 40 * u * q, x + 20 * u + ox - 34 * u * q, y - 36 * u + 72 * u * q); c.stroke(); } } }
  else if (e.marca === 'dente') { const f = clamp(k * 3), ab = (1 - f) * 34 * u; for (const v of [-1, 1]) { c.fillStyle = '#fff'; c.strokeStyle = K; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(x - 38 * u, y + v * (26 * u + ab)); for (let i = 0; i <= 6; i++) c.lineTo(x + (-38 + i * 12.7) * u, y + v * ((i % 2 ? 2 : 17) * u + ab)); c.lineTo(x + 38 * u, y + v * (26 * u + ab)); c.closePath(); c.fill(); c.stroke(); } }
  else if (e.marca !== 'nada') { const r = (18 + 40 * s) * u * forca; c.fillStyle = K; estrela(c, x, y, r + 5 * u, 9, 0.52, 0.3); c.fill(); c.fillStyle = cor; estrela(c, x, y, r, 9, 0.52, 0.3); c.fill(); c.fillStyle = '#fff'; estrela(c, x, y, r * 0.56, 8, 0.5, 0.1); c.fill(); }
  // Lasca voando e poeira no pé.
  for (let i = 0; i < (a.crit ? 14 : 8); i++) { const g = sorte(i + n * 9) * TAU, d = (24 + sorte(i + 40) * 66) * u * s * forca, px = x + Math.cos(g) * d, py = y + Math.sin(g) * d * 0.8 + k * k * 26 * u; c.fillStyle = i % 3 ? cor : '#fff'; c.fillRect(px, py, (5 - 3 * k) * u, (5 - 3 * k) * u); }
  c.restore();
  if (e.grito && n === 0) { const z = Math.min(1, k * 5), tam = (a.crit ? 27 : 20) * u * (1.5 - 0.5 * z); c.save(); c.globalAlpha = some; c.translate(x + 40 * u, y + 20 * u); c.rotate(-0.13); c.textAlign = 'left'; c.font = `900 ${tam}px 'DM Mono', monospace`; c.lineWidth = 6 * u; c.lineJoin = 'round'; c.strokeStyle = K; c.strokeText(e.grito, 0, 0); c.fillStyle = cor; c.fillText(e.grito, 0, 0); c.restore(); }
}
export function poeira(c, x, y, k, u, lado = 1) { c.save(); for (let i = 0; i < 5; i++) { c.globalAlpha = 0.42 * (1 - k); c.fillStyle = '#e6dcc8'; c.beginPath(); c.arc(x - lado * (8 + i * 8 + k * 26) * u, y - (2 + sorte(i) * 8 + k * 10) * u, (3 + sorte(i + 2) * 4 + k * 6) * u, 0, TAU); c.fill(); } c.restore(); }

function peruca(c, u) { for (const [r, co] of [[17, K], [14, '#7a4a24'], [8, '#a86c38']]) { c.fillStyle = co; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; c.lineTo(Math.cos(a) * r * u, Math.sin(a) * r * u); } for (let i = 0; i <= 6; i++) c.lineTo((r - i * r / 3) * u, (i % 2 ? r * 0.75 : r * 0.25) * u); c.fill(); } }
export function desenharFx(c, s, w, h, u, agora) {
  const a = s.animacao; if (!a) return; const t = agora - a.inicio, e = a.estilo, C = a.contato, lado = a.de.def ? -1 : 1; if (t < 0 || t > C + 520) return;
  const cor = e.cor || '#ffcf6a', X0 = a.de.x * w + lado * 24 * u, Y0 = a.de.y * h - (a.de.id === 'gato' ? 26 : (a.de.tam || 90) * 0.55) * u, onde = q => [q.x * w, q.y * h - (q.def?.colosso || q.def?.parte ? 0 : (q.tam || 88) * 0.48) * u];
  if (t < C) {
    const k = t / C;
    if (e.modo === 'corpo' && k > 0.26) poeira(c, a.de.x * w, a.de.y * h, (k - 0.26) / 0.74, u, lado);
    if (e.modo === 'longe' && k > 0.35) for (const q of a.alvos) { const [x, y] = onde(q), v = (k - 0.35) / 0.65, px = X0 + (x - X0) * v, py = Y0 + (y - Y0) * v - Math.sin(v * Math.PI) * 46 * u; c.save(); c.translate(px, py); c.rotate(lado * v * 7); c.font = `${27 * u}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (e.icone === 'peruca') peruca(c, u); else c.fillText(e.icone, 0, 0); c.restore(); }
    if (e.modo === 'chuva') { c.save(); c.font = `${23 * u}px system-ui`; c.textAlign = 'center'; for (const [n, q] of a.alvos.entries()) for (let i = 0; i < 7; i++) { const [x, y] = onde(q), v = clamp(k * 1.35 - sorte(i + n * 7) * 0.35); if (v) c.fillText(e.icone, x + (sorte(i + 20) - 0.5) * 86 * u, y * v - (1 - v) * 20 * u); } c.restore(); }
  }
  if (e.modo === 'raio' && t > C * 0.7 && t < C + 240) for (const q of a.alvos) { const [x, y] = onde(q); for (const [lw, co] of [[9, cor], [3, '#fff']]) { c.save(); c.strokeStyle = co; c.lineWidth = lw * u; c.lineJoin = 'round'; c.globalAlpha = 1 - clamp((t - C) / 240); c.beginPath(); c.moveTo(X0, Y0); for (let i = 1; i < 8; i++) c.lineTo(X0 + (x - X0) * i / 8, Y0 + (y - Y0) * i / 8 + (sorte(i + Math.floor(agora / 45)) - 0.5) * 44 * u); c.lineTo(x, y); c.stroke(); c.restore(); } }
  if (e.modo === 'jato' && t < C + 220) for (const q of a.alvos) { const [x, y] = onde(q), k = clamp(t / C), some = 1 - clamp((t - C) / 220); c.save(); for (let i = 0; i < 34; i++) { const v = (i / 34) * k, r = (4 + v * 15 * sorte(i + 3)) * u; c.globalAlpha = some * 0.92; c.fillStyle = i % 4 ? '#fff6dc' : '#f2b53a'; c.beginPath(); c.arc(X0 + (x - X0) * v, Y0 + (y - Y0) * v + (sorte(i + Math.floor(agora / 60)) - 0.5) * 34 * u * v, r, 0, TAU); c.fill(); } c.restore(); }
  if (e.modo === 'flash' && t < C + 260) { const k = clamp(t / (C + 260)); c.save(); c.globalCompositeOperation = 'lighter'; for (const q of a.alvos) { const [x, y] = onde(q); c.globalAlpha = Math.sin(k * Math.PI) * 0.6; c.fillStyle = '#fff4c8'; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(x - 30 * u, y - 54 * u); c.lineTo(x + 30 * u, y + 54 * u); c.fill(); } c.restore(); }
  if (e.modo === 'onda' && t > C * 0.8) { const k = clamp((t - C * 0.8) / 520); c.save(); for (let i = 0; i < 3; i++) { const r = clamp(k * 1.3 - i * 0.16); if (!r) continue; c.globalAlpha = (1 - r) * 0.9; c.strokeStyle = i % 2 ? '#fff' : cor; c.lineWidth = (10 - i * 2) * u * (1 - r * 0.5); c.beginPath(); c.arc(X0, Y0, r * w * 0.8, -0.62 + (lado < 0 ? Math.PI : 0), 0.62 + (lado < 0 ? Math.PI : 0)); c.stroke(); } c.restore(); }
  if (e.modo === 'apoio') { const k = clamp(t / 620), todos = a.alvos.length ? a.alvos : [a.de]; for (const q of todos) { const x = q.x * w, y = q.y * h; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#9dffbf'; c.lineWidth = 4 * u * (1 - k) + 1; c.beginPath(); c.ellipse(x, y, (18 + k * 46) * u, (6 + k * 13) * u, 0, 0, TAU); c.stroke(); c.font = `${15 * u}px system-ui`; c.textAlign = 'center'; for (let i = 0; i < 4; i++) c.fillText(e.icone || '✨', x + (sorte(i + 5) - 0.5) * 62 * u, y - (12 + (k + sorte(i) * 0.3) * 90) * u); c.restore(); } return; }
  if (t >= C) { const k = (t - C) / 460; if (k < 1) a.alvos.forEach((q, n) => { if (a.poupou?.includes(q)) return; const [x, y] = onde(q); impacto(c, a, x, y, k, u, n); }); }
}

// Riscos de velocidade nas bordas no crítico, e o clarão que some aos poucos (um pulso só, para não cansar a vista).
export function desenharClarao(c, s, w, h, u, agora) {
  const f = s.clarao; if (!f) return; const t = agora - f.inicio; if (t < 0) return; if (t > f.ms) { s.clarao = null; return; } const k = 1 - t / f.ms, manso = calmo();
  if (f.riscos && !manso) { c.save(); c.globalAlpha = k * 0.8; c.fillStyle = f.cor; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + sorte(i) * 0.12, r = Math.hypot(w, h) * 0.56, d = r * (0.52 + sorte(i + Math.floor(t / 50)) * 0.25); c.beginPath(); c.moveTo(w / 2 + Math.cos(a - 0.018) * r, h / 2 + Math.sin(a - 0.018) * r); c.lineTo(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); c.lineTo(w / 2 + Math.cos(a + 0.018) * r, h / 2 + Math.sin(a + 0.018) * r); c.fill(); } c.restore(); }
  c.save(); c.globalAlpha = k * k * (manso ? 0.15 : f.forca || 0.6); c.fillStyle = f.cor; c.fillRect(0, 0, w, h); c.restore();
}

// Faixa com o rosto e o nome do golpe, antes dos golpes fortes.
export function desenharFaixa(c, s, w, h, u, agora, motor) {
  const f = s.faixa; if (!f) return; const t = (agora - f.inicio) / ABERTURA; if (t >= 1) { s.faixa = null; return; }
  const k = clamp(t * 6) * clamp((1 - t) * 6), alt = 92 * u, y = h * 0.44 - alt / 2, L = f.aliado ? 1 : -1; c.save();
  c.fillStyle = `rgba(6,8,18,${0.55 * k})`; c.fillRect(0, 0, w, h);
  c.beginPath(); const m = alt / 2 * k, cy = y + alt / 2; c.moveTo(0, cy - m + 12 * u); c.lineTo(w, cy - m - 12 * u); c.lineTo(w, cy + m - 12 * u); c.lineTo(0, cy + m + 12 * u); c.closePath(); c.fillStyle = K; c.fill(); c.save(); c.clip();
  c.globalAlpha = 0.5; c.fillStyle = f.cor; for (let i = 0; i < 22; i++) { const v = ((sorte(i) + (agora / 900) * (0.7 + sorte(i + 9)) * L) % 1 + 1) % 1; c.fillRect(v * (w + 200 * u) - 100 * u, y - 14 * u + sorte(i + 3) * (alt + 28 * u), (60 + sorte(i + 5) * 120) * u, (2 + sorte(i + 7) * 5) * u); } c.globalAlpha = 1;
  const r = motor.retratoGrande(f.quem), tam = alt * 1.25, px = (f.aliado ? w * 0.17 : w * 0.83) - tam / 2 - L * (1 - clamp(t * 5)) * 130 * u + L * t * 14 * u; if (r) c.drawImage(r, px, cy - tam / 2, tam, tam); c.restore();
  c.strokeStyle = f.cor; c.lineWidth = 4 * u * k; c.beginPath(); c.moveTo(0, cy - m + 12 * u); c.lineTo(w, cy - m - 12 * u); c.moveTo(0, cy + m + 12 * u); c.lineTo(w, cy + m - 12 * u); c.stroke();
  const txt = f.nome.toUpperCase(), larg = w - tam - w * 0.1; let fs = 27; do { c.font = `900 ${fs * u}px 'DM Mono', monospace`; fs -= 1; } while (c.measureText(txt).width > larg && fs > 9);
  c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; const tx = (f.aliado ? w * 0.17 + tam / 2 + (w - w * 0.17 - tam / 2) / 2 : (w * 0.83 - tam / 2) / 2) + L * (1 - clamp(t * 5)) * 90 * u; c.lineWidth = 5 * u; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.strokeText(txt, tx, cy); c.fillStyle = '#fff'; c.fillText(txt, tx, cy); c.restore();
}

