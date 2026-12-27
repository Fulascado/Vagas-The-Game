// Telas próprias dos golpes do Pradoca (faca na laranja) e do Gordão (marreta de parque). A conta do acerto continua em battle.js.
const TAU = Math.PI * 2, K = '#101722', clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function preparar(cv) {
  const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = Math.max(2, Math.round(r.width * k)), H = Math.max(2, Math.round(r.height * k)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); const u = Math.min(W / 360, H / 112); c.translate((W - 360 * u) / 2, (H - 112 * u) / 2); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; return c;
}
// ---- duas laranjas na tábua: uma para cada corte, e a linha pontilhada diz onde ----
const X = p => 32 + p * 296, CY = 60, R = 40;
function laranja(c, cx) {
  c.fillStyle = '#b4520e'; c.beginPath(); c.arc(cx, CY, R, 0, TAU); c.fill(); c.fillStyle = '#f08a1c'; c.beginPath(); c.arc(cx - 1, CY - 2, R - 4, 0, TAU); c.fill(); c.fillStyle = '#ffae3c'; c.beginPath(); c.ellipse(cx - 9, CY - 12, R - 19, R - 24, -0.5, 0, TAU); c.fill(); c.fillStyle = '#ffd79a'; c.beginPath(); c.ellipse(cx - 15, CY - 19, 7, 4, -0.6, 0, TAU); c.fill();
  c.fillStyle = '#c9690f'; for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = Math.sqrt(i / 26) * R * 0.86; c.fillRect(cx + Math.cos(a) * r, CY + Math.sin(a) * r, 2, 2); }
  c.fillStyle = '#5b3a1c'; c.fillRect(cx + 2, CY - R - 3, 4, 7); c.fillStyle = '#5d9a35'; c.beginPath(); c.ellipse(cx + 13, CY - R, 10, 4.5, -0.35, 0, TAU); c.fill();
}
function miolo(c, x, h, k) { c.save(); c.translate(x, CY); for (const [r, co] of [[1, '#fff0cf'], [0.86, '#ffb64a']]) { c.fillStyle = co; c.beginPath(); c.ellipse(0, 0, 11 * k * r, h * r, 0, 0, TAU); c.fill(); } c.strokeStyle = '#fff0cf'; c.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 9 * k, Math.sin(a) * h * 0.82); c.stroke(); } c.restore(); }
export function faca(c, x, y, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = K; c.beginPath(); c.moveTo(-7, 4); c.lineTo(8, 4); c.lineTo(8, -44); c.lineTo(-7, -44); c.fill(); c.fillStyle = '#d8323a'; c.beginPath(); c.roundRect(-5, -43, 11, 30, 4); c.fill(); c.fillStyle = '#ff7b74'; c.fillRect(-3, -40, 2, 23); c.fillStyle = '#fff'; c.fillRect(1, -33, 4, 1.6); c.fillRect(2.2, -34.6, 1.6, 4.8);
  c.fillStyle = K; c.beginPath(); c.moveTo(-6, -14); c.lineTo(7, -14); c.lineTo(7, 14); c.lineTo(0, 29); c.lineTo(-6, 20); c.fill(); c.fillStyle = '#cfd9e6'; c.beginPath(); c.moveTo(-4, -12); c.lineTo(5, -12); c.lineTo(5, 13); c.lineTo(0, 25); c.lineTo(-4, 18); c.fill(); c.fillStyle = '#fff'; c.fillRect(-3, -11, 3, 28); c.restore();
}
export function desenharFaca(cv, c0, agora) {
  const c = preparar(cv), cortes = c0.cortes, riscos = c0.riscos || [];
  c.fillStyle = '#5a3a20'; c.beginPath(); c.roundRect(6, 74, 348, 34, 8); c.fill(); c.fillStyle = '#7a5230'; c.beginPath(); c.roundRect(6, 72, 348, 30, 8); c.fill(); c.fillStyle = '#8c6239'; for (let i = 0; i < 5; i++) c.fillRect(20 + i * 66, 78 + (i % 3) * 7, 48, 2);
  // Corte certo abre a laranja ao meio; o errado só arranha a casca.
  c0.zonas.forEach((z, i) => {
    const cx = X(z) + (i ? -7 : 7);
    const r = riscos[i], x = r && X(r.pos), h = r ? Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) : 0; if (!r || !cortes[i] || h < 6) { laranja(c, cx); return; }
    const k = clamp((agora - r.em) / 240), abre = 9 * k * (2 - k);
    for (const l of [-1, 1]) { c.save(); c.translate(l * abre, l > 0 ? 2 * k : 0); c.translate(x, CY + R); c.rotate(l * 0.13 * k); c.translate(-x, -CY - R); c.save(); c.beginPath(); if (l < 0) c.rect(cx - 70, 0, x - cx + 70, 130); else c.rect(x, 0, 90, 130); c.clip(); laranja(c, cx); c.restore(); if (l > 0) miolo(c, x, h, k); c.restore(); }
  });
  c0.zonas.forEach((z, i) => {
    const x = X(z), feito = i < cortes.length, vez = i === cortes.length, bo = c0.faixas.boa * 296, ou = c0.faixas.ouro * 296; if (feito) return;
    c.save(); c.globalAlpha = vez ? 1 : 0.45; c.fillStyle = '#8fd0ff55'; c.fillRect(x - bo, 20, bo * 2, 84); c.fillStyle = '#ffd34ea0'; c.fillRect(x - ou, 20, ou * 2, 84); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x, 20); c.lineTo(x, 104); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.font = '900 13px system-ui'; c.textAlign = 'center'; c.fillText(i + 1, x, 15); c.restore();
  });
  riscos.forEach((r, i) => {
    const k = (agora - r.em) / 300, x = X(r.pos), nota = cortes[i];
    if (!nota) { c.strokeStyle = '#6b3208'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 5, 44); c.lineTo(x + 3, 54); c.lineTo(x - 2, 62); c.stroke(); }
    if (k < 1) { if (nota) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = nota === 2 ? '#fff2a8' : '#fff'; c.beginPath(); c.moveTo(x - 1, 2); c.quadraticCurveTo(x + 7 * (1 - k), 56, x, 110); c.quadraticCurveTo(x - 7 * (1 - k), 56, x - 1, 2); c.fill(); c.fillStyle = '#ffb64a'; for (let j = 0; j < 9; j++) { const a = j * 2.4; c.beginPath(); c.arc(x + Math.cos(a) * k * 34, CY - 10 + Math.sin(a) * k * 26 + k * k * 24, 3 * (1 - k * 0.6), 0, TAU); c.fill(); } c.restore(); } }
    if (k < 2.2) { c.save(); c.globalAlpha = clamp(2.2 - k); c.font = '900 15px "DM Mono", monospace'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = K; const t = ['errou', 'zip', 'ZIP!'][nota], y = 18 - Math.min(1, k) * 3, tx = i ? 326 : 36; c.strokeText(t, tx, y); c.fillStyle = ['#ff9d8f', '#cfe9ff', '#ffe05a'][nota]; c.fillText(t, tx, y); c.restore(); }
  });
  const ult = riscos.at(-1), k = ult ? (agora - ult.em) / 170 : 9, desce = k < 1 ? Math.sin(k * Math.PI) * 46 : 0; faca(c, X(c0.fim ? c0.fim.pos : c0.pos), 26 + desce, k < 1 ? -0.1 : Math.sin(agora / 90) * 0.05);
}
// ---- marreta de parque: o peso corre pelo trilho; no dourado, o sino toca ----
export function desenharMarreta(cv, c0, agora) {
  const c = preparar(cv), f = c0.fim, x0 = 76, L = 222, px = p => x0 + p * L, k = f ? clamp((agora - f.em) / 180) : 0, boa = c0.faixas.boa * L, ou = c0.faixas.ouro * L, z = px(c0.zona), bom = f && f.q !== 'fraco', critico = f?.q === 'critico';
  // Trilho com lâmpadas, como a torre do parque deitada.
  c.fillStyle = K; c.beginPath(); c.roundRect(x0 - 14, 30, L + 28, 52, 10); c.fill(); c.fillStyle = '#8f2430'; c.beginPath(); c.roundRect(x0 - 10, 34, L + 20, 44, 8); c.fill(); c.fillStyle = '#17212c'; c.fillRect(x0, 44, L, 24);
  c.fillStyle = '#3f7fae'; c.fillRect(Math.max(x0, z - boa), 44, Math.min(x0 + L, z + boa) - Math.max(x0, z - boa), 24); c.fillStyle = '#ffd34e'; c.fillRect(z - ou, 40, ou * 2, 32); c.fillStyle = '#fff6c8'; c.fillRect(z - 1, 40, 2, 32);
  for (let i = 0; i < 15; i++) { const on = (i + Math.floor(agora / (critico ? 60 : 160))) % 3 === 0; c.fillStyle = on ? '#fff2a8' : '#b9762e'; for (const y of [38, 74.5]) { c.beginPath(); c.arc(x0 + 4 + i * (L - 8) / 14, y, 2.1, 0, TAU); c.fill(); } }
  // Peso com a cara de quem não queria estar ali.
  const p = px(f ? f.pos : c0.pos); c.fillStyle = K; c.beginPath(); c.roundRect(p - 9, 38, 18, 36, 5); c.fill(); c.fillStyle = f ? (bom ? '#9dffbf' : '#ff9d8f') : '#fff'; c.beginPath(); c.roundRect(p - 6.5, 40.5, 13, 31, 4); c.fill(); c.fillStyle = K; c.fillRect(p - 3.5, 50, 2.4, 3.4); c.fillRect(p + 1.2, 50, 2.4, 3.4); c.fillRect(p - 3, 59, 6, 1.8);
  // Sino.
  const toca = critico && k >= 1 ? Math.sin((agora - f.em) / 26) * 0.28 : 0; c.save(); c.translate(328, 34); c.rotate(toca); c.fillStyle = K; c.beginPath(); c.arc(0, 22, 21, Math.PI, 0); c.lineTo(24, 36); c.lineTo(-24, 36); c.fill(); c.fillStyle = '#f2b53a'; c.beginPath(); c.arc(0, 22, 18, Math.PI, 0); c.lineTo(20, 33); c.lineTo(-20, 33); c.fill(); c.fillStyle = '#ffe49a'; c.fillRect(-11, 10, 5, 18); c.fillStyle = K; c.beginPath(); c.arc(0, 39, 5, 0, TAU); c.fill(); c.restore();
  // Marreta: levantada enquanto o peso corre, desce quando a pessoa aperta.
  const a = f ? -1.05 + 1.35 * (k * k) : -1.05 + Math.sin(agora / 130) * 0.06; c.save(); c.translate(14, 92); c.rotate(a); if (c0.golpe === 'quebra') { c.rotate(0.8); c.font = '66px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('🎸', 34, 0); c.textBaseline = 'alphabetic'; c.restore(); } else { c.fillStyle = K; c.fillRect(-2, -5, 56, 10); c.fillStyle = '#a8713c'; c.fillRect(0, -3, 52, 6); c.fillStyle = K; c.beginPath(); c.roundRect(38, -21, 27, 42, 6); c.fill(); c.fillStyle = '#4a5468'; c.beginPath(); c.roundRect(41, -18, 21, 36, 4); c.fill(); c.fillStyle = '#7a869c'; c.fillRect(44, -15, 5, 30); c.restore(); }
  c.fillStyle = K; c.beginPath(); c.roundRect(44, 98, 34, 11, 4); c.fill(); c.fillStyle = '#d8323a'; c.beginPath(); c.roundRect(46, 98 + (f ? 4 * k : 0), 30, 7, 3); c.fill();
  if (f && k >= 1) { const t = clamp((agora - f.em - 180) / 250); c.save(); c.globalAlpha = 1 - t * 0.6; c.strokeStyle = '#ffe49a'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { const g = Math.PI + i / 6 * Math.PI; c.beginPath(); c.moveTo(61 + Math.cos(g) * (10 + t * 12), 97 + Math.sin(g) * (10 + t * 12)); c.lineTo(61 + Math.cos(g) * (18 + t * 20), 97 + Math.sin(g) * (18 + t * 20)); c.stroke(); } c.restore(); c.font = '900 19px "DM Mono", monospace'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = K; const m = { critico: 'DÉÉÉM!', bom: 'TUM!', fraco: 'pof.' }[f.q]; c.strokeText(m, 190, 24); c.fillStyle = { critico: '#ffe05a', bom: '#cfe9ff', fraco: '#ff9d8f' }[f.q]; c.fillText(m, 190, 24); }
}
