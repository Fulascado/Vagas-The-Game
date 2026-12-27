// Nome só aparece depois que a turma conhece a pessoa. `save.conhecidos` guarda quem já se apresentou, falou ou brigou.
import { GUIA, tipoDe } from './guia.js?v=49';
import { salvarSave } from './storage.js?v=49';

const DE_CASA = new Set(['rodrigo', 'cinegrafista', 'octaviano', 'esposa', 'caramelo']);
// A mesma pessoa aparece com outros ids em outros cenários.
const MESMA = { esposa_b: 'esposa', diretor: 'octaviano', morgana_lista: 'morgana' };
const FALA_COM = /^Falar com (?:[oa] )?[A-ZÀ-Ú]/; // “Falar com o porteiro” não entrega nome nenhum; “Falar com o Murilo” entrega
// Na torre vale a espécie: quem já brigou com um orc reconhece o próximo.
const chaveDe = p => p.mob ? `mob:${p.mob.dono ? 'dono' : p.spriteId}` : MESMA[p.id] || String(p.id || '').replace(/^f_/, '');

export function conhece(j, p) {
  const k = chaveDe(p); return DE_CASA.has(k) || !!p.follower || j.rpg.d.equipe.includes(k) || !!j.save.conhecidos?.[k];
}
export function conhecer(j, p) {
  const k = chaveDe(typeof p === 'string' ? { id: p } : p); if (!k || k === 'narrador' || DE_CASA.has(k)) return;
  const c = j.save.conhecidos ||= {}; if (!c[k]) { c[k] = 1; salvarSave(j.save); }
}
// Texto do aviso de interação, sem entregar o nome de quem ainda não se apresentou.
export function rotuloDaAcao(j, p) {
  if (p.feito && j.flags[p.feito[0]]) return p.feito[1];
  const t = p.label || (p.prop ? 'Examinar' : 'Falar');
  return FALA_COM.test(t) && !conhece(j, p) ? 'Falar' : t;
}

const PERTO = 190, LONGE = 330;
function pilula(c, x, y, l, a) {
  const r = a / 2; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + l, y, x + l, y + a, r); c.arcTo(x + l, y + a, x, y + a, r); c.arcTo(x, y + a, x, y, r); c.arcTo(x, y, x + l, y, r); c.closePath();
}
function caixa(c, x, y, l, a, cor) {
  c.fillStyle = '#0006'; pilula(c, x + 1, y + 2, l, a); c.fill();
  c.fillStyle = '#121a28ee'; pilula(c, x, y, l, a); c.fill();
  c.strokeStyle = cor; c.lineWidth = 1.2; c.stroke();
}
// O símbolo do tipo vai desenhado, para sair igual em qualquer aparelho.
function selo(c, x, y, tipo, cor) {
  c.fillStyle = cor; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#121a28'; c.lineWidth = 1.5; c.beginPath();
  if (tipo === 'briga') { c.moveTo(x - 2.6, y - 2.6); c.lineTo(x + 2.6, y + 2.6); c.moveTo(x + 2.6, y - 2.6); c.lineTo(x - 2.6, y + 2.6); c.stroke(); }
  else if (tipo === 'loja') { c.rect(x - 2.6, y - 1, 5.2, 3.8); c.fill(); c.beginPath(); c.arc(x, y - 1, 1.8, Math.PI, 0); c.stroke(); }
  else if (tipo === 'missao') { c.fillRect(x - 0.9, y - 3.4, 1.8, 4.2); c.fillRect(x - 0.9, y + 1.8, 1.8, 1.8); }
  else { for (const k of [-2.4, 0, 2.4]) { c.beginPath(); c.arc(x + k, y, 0.9, 0, 7); c.fill(); } }
}
// Placa em cima da cabeça: some com a distância e muda de cor conforme o tipo de gente.
export function desenharNome(j, p, x, y) {
  const eu = p === j.jogador, d = eu ? 0 : Math.hypot((p.x - j.jogador.x) * j.worldW, (p.y - j.jogador.y) * j.worldH), sabe = conhece(j, p);
  const perto = sabe ? PERTO : 120, longe = sabe ? LONGE : 190, alfa = Math.min(1, Math.max(0, (longe - d) / (longe - perto))); if (alfa <= 0.02) return;
  const c = j.ctx, tipo = eu ? 'conversa' : tipoDe(p, j), cor = eu ? '#f6c75b' : GUIA[tipo]?.cor || '#e8edf5'; c.save(); c.globalAlpha *= alfa;
  if (!sabe) { // só um “?” pequeno: tem alguém ali, e vocês não sabem quem é
    caixa(c, x - 8, y - 15, 16, 16, cor); c.fillStyle = cor; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText('?', x, y - 3); c.restore(); return;
  }
  const nome = p.name || ''; c.font = '600 10.5px system-ui'; const selado = !eu, l = c.measureText(nome).width + (selado ? 25 : 16), e = x - l / 2;
  caixa(c, e, y - 15, l, 17, cor); if (selado) selo(c, e + 9, y - 6.5, tipo, cor);
  c.fillStyle = '#fff6df'; c.textAlign = 'left'; c.fillText(nome, e + (selado ? 18 : 8), y - 2.8); c.restore();
}
// Aviso de interação: a tecla numa tampinha dourada, a ação e, embaixo, para que serve.
export function desenharAcao(j, alvo, texto, sobre, x, y) {
  const c = j.ctx, tecla = j.toque ? '' : 'E', cor = GUIA[tipoDe(alvo, j)]?.cor || '#e8edf5'; c.save(); c.textAlign = 'left';
  c.font = '10px system-ui'; const l2 = sobre ? c.measureText(sobre).width : 0; c.font = 'bold 11.5px system-ui'; const l1 = c.measureText(texto).width + (tecla ? 22 : 18), l = Math.max(l1, l2) + 18, a = sobre ? 36 : 22;
  const meia = j.canvas.width / (j.zoomAtual || 1) / 2 - l / 2 - 4; x = Math.max(j.camera.x - meia, Math.min(j.camera.x + meia, x));
  const e = x - l / 2, topo = y - (sobre ? 27 : 12) - (alvo.node ? -18 : 0);
  c.fillStyle = '#0006'; c.beginPath(); c.roundRect?.(e + 1, topo + 2, l, a, 9); c.fill(); c.fillStyle = '#121a28f4'; c.strokeStyle = cor; c.lineWidth = 1.5; c.beginPath(); c.roundRect ? c.roundRect(e, topo, l, a, 9) : c.rect(e, topo, l, a); c.fill(); c.stroke();
  const ini = x - l1 / 2;
  if (tecla) { c.fillStyle = '#ffd36b'; c.beginPath(); c.roundRect ? c.roundRect(ini, topo + 4, 16, 14, 4) : c.rect(ini, topo + 4, 16, 14); c.fill(); c.fillStyle = '#1b2230'; c.fillText(tecla, ini + 4.4, topo + 15); }
  else { c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(ini + 7, topo + 11, 5, 0, 7); c.fill(); c.strokeStyle = '#ffd36b88'; c.beginPath(); c.arc(ini + 7, topo + 11, 7.5, 0, 7); c.stroke(); }
  c.fillStyle = '#fff0bd'; c.fillText(texto, ini + (tecla ? 22 : 18), topo + 15.3);
  if (sobre) { c.font = '10px system-ui'; c.fillStyle = '#b9d4ea'; c.textAlign = 'center'; c.fillText(sobre, x, topo + 29.5); }
  c.restore();
}
