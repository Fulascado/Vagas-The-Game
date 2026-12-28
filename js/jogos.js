// Minijogos dos golpes: cada golpe tem um que combina com ele. A marreta, a faca, o foco, as setas e os outros antigos continuam em battle.js.
//
// DO_GOLPE diz qual minijogo cada golpe usa: [tipo, opções]. Golpe que não está aqui usa o do tipo dele (DO_TIPO).
// JOGOS tem as regras e o desenho dos novos:
//   prepara(c, x)     começa: `c` é o comando da vez, `x` traz { f: folga da árvore, longo, inimigo, amigo, rosto(q), au }
//   toca / solta / seta  o que o jogador fez. Devolver true encerra e dá a nota
//   passo(c, dt, t)   anda a cada quadro. Devolver true encerra
//   nota(c, t, fim)   'critico' | 'bom' | 'fraco'. `fim` é true quando o tempo acabou
//   desenha(g, c, agora, t)  numa tela de 360 x 112
// `setas`: quais direções o jogo usa. Sem setas, a tela inteira é o botão.
import { preparar, faca } from './golpes_tela.js?v=54';
import { CONVERSAS, CORTES, SILENCIOS } from './jogos_falas.js?v=54';

export const DO_GOLPE = {
  // Gordão
  direto: ['cortafala', { texto: 'venda' }], paisagem: ['silencio', { cena: 'paisagem' }], nargas: ['segurar', { cena: 'nargas' }], barrigada: ['segurar', { cena: 'barriga' }], randandan: ['segurar', { cena: 'motor' }],
  baforada: ['segurar', { cena: 'nargas' }], murro: ['barra'], deixa_comigo: ['olhar', { cena: 'chamar' }], cortina: ['colarinho', { arte: ['fumaca', 'puxar', 'soltar no ponto'], dica: 'Toque para puxar. Toque de novo para soltar a fumaça no ponto.' }],
  aneis: ['pendulo', { cena: 'anel' }], supino: ['mastigar', { arte: ['🏋️', 'repetições'], dica: 'BORA! Toque o mais rápido que der!' }], serie: ['mastigar', { arte: ['💪', 'repetições'], dica: 'Só mais uma! E mais uma! Toque sem parar!' }],
  tampa: ['bote', { arte: ['🥊'], dica: 'Espere o “!”... e meta a tampa na frente.' }], justa: ['segurar', { cena: 'carrinho' }], autografo: ['carimbo', { cena: 'autografo' }], gu_barriga: ['segurar', { cena: 'barriga' }],
  birra: ['mastigar', { arte: ['😭', 'berros'], dica: 'Esperneia! Toque sem parar até alguém ceder!' }], bola_quadrada: ['brinde', { cena: 'cubo' }], bochechada: ['segurar', { cena: 'bochecha' }],
  // Cinegrafista
  filmar: ['foco'], luz: ['olhar', { cena: 'luz' }], zoom: ['segurar', { cena: 'lente' }], replay: ['mastigar', { arte: ['⏪', 'voltas'], dica: 'Rebobina! Toque o mais rápido que der!' }], camera_escondida: ['silencio', { cena: 'escondida' }],
  legenda: ['conversa', { cena: 'legenda' }], acao: ['cortafala', { texto: 'acao' }], flagra: ['olhar', { cena: 'luz' }], capa: ['conversa', { cena: 'manchete' }], lenta: ['pendulo', { cena: 'lenta' }], narracao: ['silencio', { cena: 'narracao' }], gu_corte: ['foco'],
  // Octaviano
  historia: ['memoria'], novela: ['memoria'], gu_cartola: ['memoria'], documentario: ['silencio', { cena: 'documentario' }], laudo: ['carimbo', { cena: 'laudo' }], peruca: ['bumerangue'], atestado: ['conversa', { cena: 'consulta' }], placebo: ['conversa', { cena: 'consulta' }],
  choro: ['segurar', { cena: 'lagrima' }], cirurgia: ['sintonia', { dica: 'Mão firme! Segure o bisturi dentro do risco.', arte: ['🔪'] }], piramide: ['empilhar'], ultimo: ['conversa', { cena: 'final' }],
  zampona: ['ritmo'], ceviche: ['pedido', { cena: 'ceviche' }], lhama: ['bote', { arte: ['🦙'], dica: 'Espere a lhama mirar... e solte no “!”.' }],
  // Danilo
  espuma: ['cadencia', { cena: 'garrafa' }], harmonizar: ['conversa', { cena: 'harmonizar' }], palestra: ['pendulo', { cena: 'slide' }], litrinho: ['brinde', { cena: 'copo' }], barril_rolando: ['alvos', { cena: 'boliche' }], olha_cachorro: ['cortafala', { texto: 'cachorro' }],
  barril: ['colarinho', { dica: 'Toque para servir. Toque de novo para parar no colarinho.' }], canecada: ['brinde', { cena: 'caneca' }], saque: ['alvos', { cena: 'saque' }], caramelo: ['bote', { arte: ['🐕'], dica: 'Espere o cachorro olhar... e assobie no “!”.' }], matilha: ['alvos', { cena: 'matilha' }],
  queda_braco: ['mastigar', { arte: ['💪', 'empurrões'], dica: 'Cotovelo na mesa! Toque o mais rápido que der!' }], cade_braco: ['alvos', { cena: 'braco' }], bandeja: ['sintonia', { arte: ['🍽️'], dica: 'Uma mão só! Mantenha a bandeja no meio e não derrame.' }],
  // Lusga
  dedilhado: ['ritmo'], acorde: ['roleta', { cena: 'acorde' }], serenata: ['segurar', { cena: 'nota' }], sofrencia: ['pendulo', { cena: 'isqueiro' }], riff: ['ritmo'], repente: ['conversa', { cena: 'repente' }], solo: ['ritmo'], gu_solo: ['ritmo'], quebra: ['barra'], chapeu: ['alvos', { cena: 'chapeu' }], karaoke: ['ritmo'],
  torta: ['olhar', { cena: 'torta' }], fusca: ['alvos', { cena: 'fusca' }], piada: ['conversa', { cena: 'piada' }],
  // Murilo
  mordida: ['mastigar'], batata: ['alvos', { cena: 'batata' }], lanche: ['dividir'], combo: ['pedido', { cena: 'lanche' }], arroto: ['segurar', { cena: 'arroto' }], pimenta: ['cadencia', { cena: 'pimenta' }], engole: ['mastigar', { arte: ['😮', 'goles'] }], rodizio: ['mastigar', { arte: ['🍖', 'mordidas'] }],
  podrao: ['pedido', { cena: 'lanche' }], espeto: ['alvos', { cena: 'espeto' }], alcool: ['segurar', { cena: 'fogo' }],
  abordagem: ['bote', { arte: ['⚔️'], dica: 'Espere o navio encostar... e pule no “!”.' }], canhao: ['segurar', { cena: 'canhao' }], papagaio: ['cortafala', { texto: 'papagaio' }],
  // Pradoca
  canivete: ['cadarco'], piscada: ['olhar', { cena: 'piscada' }], conselho: ['conversa', { cena: 'conselho' }], laranja: ['corte'], telefone: ['pedido', { cena: 'telefone' }], abraco: ['brinde', { cena: 'abraco' }], cantada: ['conversa', { cena: 'cantada' }], beijo: ['alvos', { cena: 'beijo' }],
  salada: ['frutas'], sessao: ['conversa', { cena: 'conselho' }], cobertor: ['cadencia', { cena: 'croche' }], gu_rasante: ['bumerangue', { cena: 'voo' }],
  raio_olimpo: ['sintonia', { arte: ['⚡'], dica: 'Aponte para o céu! Segure o raio dentro da faixa.' }], ambrosia: ['brinde', { cena: 'ambrosia' }], lira: ['ritmo'],
  // Zelington
  tubo: ['segurar', { cena: 'volts' }], chiadao: ['sintonia'], faixa: ['batida'], tvcabeca: ['sintonia'], gu_saturno: ['sintonia'], scratch: ['cadencia', { cena: 'disco' }], solda: ['fios'], canal: ['roleta', { cena: 'canal' }], drop: ['batida'], baile: ['batida'], gambiarra: ['fios'], pausa: ['cortafala', { texto: 'pausa' }],
  mordidinha: ['silencio', { cena: 'licenca' }], desfile: ['cadencia', { cena: 'passarela' }], purpurina: ['alvos', { cena: 'purpurina' }],
  // Gato
  arranhao: ['bote'], gu_furia: ['bote'], julgar: ['olhar', { cena: 'gato' }], ronrom: ['cadencia', { cena: 'carinho' }], rasteira: ['pendulo', { cena: 'passo' }], cinco_manha: ['silencio', { cena: 'relogio' }], presente: ['olhar', { cena: 'presente' }], bolapelo: ['alvos', { cena: 'pelo' }], telhado: ['silencio', { cena: 'telhado' }],
  copo: ['segurar', { cena: 'copo' }], paozinho: ['cadencia', { cena: 'pao' }], dormiu: ['pendulo', { cena: 'sono' }]
};
// Golpe aprendido na torre não tem dono fixo: o minijogo segue o tipo do golpe, não a pessoa.
const DO_TIPO = { marra: ['barra'], labia: ['cortafala', { texto: 'venda' }], flash: ['foco'], zoeira: ['cadencia', { cena: 'garrafa' }], musica: ['ritmo'], fofura: ['bote'], gula: ['mastigar'], charme: ['olhar', { cena: 'piscada' }], chiado: ['sintonia'] };
const DE_APOIO = { 'Roda de Chimarrão': ['brinde', { cena: 'copo' }], 'Abraço Coletivo': ['brinde', { cena: 'abraco' }], 'Discurso de Vestiário': ['cortafala', { texto: 'discurso' }], 'Faxina Geral': ['cadencia', { cena: 'faxina' }] };
export const SEM_JOGO = new Set(['setevidas', 'bis']); // golpes que saem na hora
export function jogoDo(id, g) { return SEM_JOGO.has(id) ? null : DO_GOLPE[id] || (g.tipo ? DO_TIPO[g.tipo] : DE_APOIO[g.nome]) || null; }

// ================= desenho comum =================
const TAU = Math.PI * 2, K = '#101722', OURO = '#ffd34e', AZUL = '#3f7fae', VERDE = '#9dffbf', VERM = '#ff9d8f', CREME = '#fffbe8';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), um = l => l[Math.floor(Math.random() * l.length)], sorte = (a, b) => a + Math.random() * (b - a), misturar = l => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const nota = (v, ouro, boa) => v >= ouro ? 'critico' : v >= boa ? 'bom' : 'fraco';
const caixa = (g, x, y, l, a, r, cor, borda = 0) => { if (borda) { g.fillStyle = K; g.beginPath(); g.roundRect(x - borda, y - borda, l + borda * 2, a + borda * 2, r + borda); g.fill(); } g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, l, a, r); g.fill(); };
const bola = (g, x, y, r, cor, borda = 0) => { if (borda) { g.fillStyle = K; g.beginPath(); g.arc(x, y, r + borda, 0, TAU); g.fill(); } g.fillStyle = cor; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const texto = (g, s, x, y, tam, cor = '#fff', al = 'center', borda = 4) => { g.font = `900 ${tam}px 'DM Mono', monospace`; g.textAlign = al; g.textBaseline = 'middle'; if (borda) { g.lineWidth = borda; g.strokeStyle = K; g.strokeText(s, x, y); } g.fillStyle = cor; g.fillText(s, x, y); g.textBaseline = 'alphabetic'; };
const figura = (g, e, x, y, tam, giro = 0) => { g.save(); g.translate(x, y); g.rotate(giro); g.font = `${tam}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(e, 0, 0); g.restore(); };
// Rosto de quem está na luta, numa moldura.
function rosto(g, img, x, y, l, borda = '#54698a') { caixa(g, x, y, l, l, 9, '#22304a', 3); if (img) { g.save(); g.beginPath(); g.roundRect(x, y, l, l, 9); g.clip(); g.drawImage(img, x, y, l, l); g.restore(); } g.strokeStyle = borda; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, l, l, 9); g.stroke(); }
const tempo = (g, k, y = 108) => { g.fillStyle = '#17212c'; g.fillRect(20, y, 320, 4); g.fillStyle = k > 0.75 ? '#ff7b5c' : '#f2a03d'; g.fillRect(20, y, 320 * clamp(1 - k), 4); };
// Selo do resultado, no fim de todos eles.
const FIM = { critico: [OURO, 'PERFEITO!'], bom: ['#cfe9ff', 'BOA!'], fraco: [VERM, 'XI...'] };
function selo(g, c, agora, x = 180, y = 24, falas = {}) { if (!c.fim) return; const k = clamp((agora - c.fim.em) / 130), [cor, t] = FIM[c.fim.q]; g.save(); g.translate(x, y); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.rotate(-0.05); g.globalAlpha = k; texto(g, falas[c.fim.q] || t, 0, 0, 20, cor, 'center', 6); g.restore(); }

export const JOGOS = {};

// ================= conversa: ler a situação e escolher a resposta =================
JOGOS.conversa = {
  setas: ['esquerda', 'cima', 'direita'], html: true,
  prepara(c, x) {
    const C = CONVERSAS[c.cena], vistas = x.vistas[c.cena] ||= []; if (vistas.length > C.cenas.length - 4) vistas.splice(0, vistas.length - 2);
    let i; do i = Math.floor(Math.random() * C.cenas.length); while (vistas.includes(i)); vistas.push(i);
    const [situacao, ...r] = C.cenas[i]; Object.assign(c, { situacao, icone: C.icone, quem: C.quem === 'aliado' ? x.amigo : x.inimigo, ritmo: 7600 * Math.sqrt(x.f), espera: 350 });
    c.opcoes = misturar(r.map((t, k) => ({ texto: t, vale: 2 - k }))).map((o, k) => ({ ...o, lado: ['esquerda', 'cima', 'direita'][k] })); c.certa = c.opcoes.find(o => o.vale === 2).lado; c.dica = C.dica;
  },
  seta(c, d, t) { if (t < c.espera) return false; c.resposta = d; return true; },
  nota(c) { const o = c.opcoes.find(o => o.lado === c.resposta), v = o ? o.vale : 0; c.reacao = um(CONVERSAS[c.cena].reage[o ? 2 - v : 3]); return ['fraco', 'bom', 'critico'][v]; },
  mostra: 1250
};

// ================= segurar: aperta, segura e solta no ponto =================
const MEDIDOR = [128, 214]; // onde começa e quanto mede a régua
const CENAS_SEGURAR = {
  bochecha: { dica: 'Segure para encher as bochechas. Solte antes de ficar roxo.', ms: 1350, passou: 'MURCHOU...', certo: 'PRRRRR!', desenha(g, c, n, agora) {
    const t = n > 0.8 ? Math.sin(agora / 16) * 2 : 0, k = c.fim ? 1 - clamp((agora - c.fim.em) / 220) : 1, r = 8 + n * 21 * k; rosto(g, c.x.rosto(c.x.eu), 30 + t, 26, 60, '#ff8fa0'); for (const s of [-1, 1]) { bola(g, 60 + t + s * (17 + r * 0.55), 68, r, '#f0a878', 2.5); bola(g, 60 + t + s * (17 + r * 0.6), 71, r * 0.58, `hsl(${350 - n * 70} 75% 66%)`); }
    if (c.fim && !c.passou) for (let i = 0; i < 6; i++) { const v = clamp((agora - c.fim.em) / 480 - i * 0.05); g.globalAlpha = 1 - v; bola(g, 66 + v * 52, 80 + Math.sin(i * 2) * 14 * v, 4 + v * 5, '#dff3ff'); g.globalAlpha = 1; } } },
  canhao: { dica: 'Segure o fósforo no pavio. Solte quando o fogo chegar no dourado.', ms: 1300, passou: 'ESTOUROU AQUI!', certo: 'FOGO!', desenha(g, c, n, agora) {
    g.save(); g.translate(48, 72); g.rotate(-0.42); caixa(g, -24, -15, 66, 30, 13, '#3a4154', 3.5); caixa(g, 34, -18, 12, 36, 4, '#54607a', 3); g.restore(); bola(g, 46, 92, 15, '#7a4a24', 3.5); bola(g, 46, 92, 5, '#c9973a', 2);
    const x = 8 + n * 22, y = 34 + n * 22; if (!c.fim) { g.strokeStyle = '#e8d9b0'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(31, 57); g.stroke(); if (c.segurando) for (let i = 0; i < 5; i++) bola(g, x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14, 2.6, i % 2 ? OURO : '#ff7b3a'); else figura(g, '🔥', x, y - 6, 18); }
    else if (!c.passou) { const v = clamp((agora - c.fim.em) / 380); figura(g, '🍗', 84 + v * 60, 50 - v * 40, 30, v * 5); g.globalAlpha = 1 - v; bola(g, 94, 46, 12 + v * 16, '#dfe6f0'); g.globalAlpha = 1; } } },
  nargas: { dica: 'Segure para puxar e solte no dourado. Passou, tosse.', ms: 1500, passou: 'COF COF!', certo: 'AAAH...', desenha(g, c, n, agora) {
    caixa(g, 40, 78, 38, 26, 10, '#3f7fae', 3); g.fillStyle = '#8fd0ff'; g.fillRect(46, 84 - 0, 26, 6); caixa(g, 54, 34, 10, 44, 4, '#c9973a', 3); caixa(g, 46, 24, 26, 12, 5, '#5b3a1c', 3); bola(g, 59, 22, 4 + n * 3, n > 0 ? '#ff7b3a' : '#7a3a1c');
    g.strokeStyle = K; g.lineWidth = 8; g.beginPath(); g.moveTo(76, 88); g.bezierCurveTo(100, 96, 96, 58, 112, 60); g.stroke(); g.strokeStyle = '#8f2430'; g.lineWidth = 4; g.stroke();
    if (c.segurando) for (let i = 0; i < 5; i++) { const k = (agora / 420 + i / 5) % 1; bola(g, 48 + i * 6, 100 - k * 16, 2.4, '#dff3ff'); }
    if (c.fim) for (let i = 0; i < 9; i++) { const k = clamp((agora - c.fim.em) / 900 - i * 0.03); g.globalAlpha = (1 - k) * 0.8; bola(g, 114 + k * (60 + i * 16), 58 - Math.sin(i * 2.1) * 26 * k, 6 + k * 13, '#e8eef2'); g.globalAlpha = 1; } } },
  barriga: { dica: 'Segure para encher a barriga. Solte antes de o botão voar.', ms: 1350, passou: 'O BOTÃO!', certo: 'BÓIN!', desenha(g, c, n, agora) {
    const r = 17 + n * 21, v = c.fim ? clamp((agora - c.fim.em) / 160) * 20 : 0, tr = n > 0.85 ? Math.sin(agora / 14) * 1.5 : 0; bola(g, 58 + v + tr, 62, r, '#2f3f5c', 3); bola(g, 54 + v + tr, 56, r * 0.72, '#3f5478'); g.fillStyle = '#8b5a34'; caixa(g, 58 + v - r - 1, 62 + r * 0.55, r * 2 + 2, 7, 3, '#6b3f1e', 2);
    if (c.fim?.q === 'fraco' && c.passou) { const k = clamp((agora - c.fim.em) / 500); bola(g, 58 + k * 70, 62 - Math.sin(k * 3) * 40, 5, '#fff', 2); } else bola(g, 58 + v + tr + r * 0.6, 62, 4.5, '#ffe28a', 2); } },
  motor: { dica: 'Segure para acelerar. Solte no vermelho bonito, antes de fundir.', ms: 1250, passou: 'FUNDIU!', certo: 'RANDANDAN!', desenha(g, c, n, agora) {
    bola(g, 60, 66, 38, '#17212c', 4); for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + i * 0.175); g.strokeStyle = i > 5 ? '#ff7b5c' : '#cfd9e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(60 + Math.cos(a) * 28, 66 + Math.sin(a) * 28); g.lineTo(60 + Math.cos(a) * 35, 66 + Math.sin(a) * 35); g.stroke(); }
    const a = Math.PI * (0.8 + n * 1.4) + (n > 0 ? Math.sin(agora / 18) * 0.04 : 0); g.strokeStyle = '#ff4a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 66); g.lineTo(60 + Math.cos(a) * 30, 66 + Math.sin(a) * 30); g.stroke(); bola(g, 60, 66, 6, '#cfd9e6'); if (c.segurando) for (let i = 0; i < 4; i++) { const k = (agora / 260 + i / 4) % 1; g.globalAlpha = 1 - k; bola(g, 22 - k * 16, 98 - i * 3, 3 + k * 7, '#9aa6b5'); g.globalAlpha = 1; } } },
  carrinho: { dica: 'Segure para pegar embalo. Solte antes da gôndola.', ms: 1400, passou: 'A GÔNDOLA!', certo: 'POR BRAULIOS!', desenha(g, c, n, agora) {
    const x = 26 + n * 46, r = agora / 60 * (c.segurando ? 1 : 0); g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 12, 44); g.lineTo(x, 50); g.lineTo(x + 6, 80); g.lineTo(x + 40, 80); g.lineTo(x + 46, 52); g.lineTo(x + 2, 52); g.stroke(); g.strokeStyle = '#cfd9e6'; g.lineWidth = 4; g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + 4 + i * 10, 53); g.lineTo(x + 6 + i * 9, 79); g.stroke(); }
    for (const w of [12, 36]) { bola(g, x + w, 92, 7, '#54698a', 3); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w, 92); g.lineTo(x + w + Math.cos(r) * 6, 92 + Math.sin(r) * 6); g.stroke(); } if (c.segurando) for (let i = 0; i < 4; i++) { g.fillStyle = '#ffffff66'; g.fillRect(x - 26 - ((agora / 4 + i * 13) % 20), 56 + i * 9, 14, 2.5); } } },
  lente: { dica: 'Segure para dar zoom. Solte quando o rosto encher a tela.', ms: 1500, passou: 'SÓ O NARIZ!', certo: 'CORTA!', desenha(g, c, n, agora) {
    caixa(g, 18, 18, 88, 78, 8, '#22304a', 4); g.save(); g.beginPath(); g.roundRect(18, 18, 88, 78, 8); g.clip(); const l = 34 + n * 78, img = c.x.rosto(c.x.inimigo); if (img) g.drawImage(img, 62 - l / 2, 57 - l / 2, l, l); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; for (const [a, b] of [[24, 24], [100, 24], [24, 90], [100, 90]]) { g.beginPath(); g.moveTo(a, b + (b < 50 ? 10 : -10)); g.lineTo(a, b); g.lineTo(a + (a < 60 ? 10 : -10), b); g.stroke(); } if (agora % 900 < 520) bola(g, 98, 30, 4, '#ff3b3b'); } },
  lagrima: { dica: 'Segure a lágrima no olho. Solte quando ela pesar.', ms: 1700, passou: 'FALTOU OLHO!', certo: 'UMA SÓ...', desenha(g, c, n, agora) {
    g.fillStyle = K; g.beginPath(); g.ellipse(60, 46, 42, 26, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(60, 46, 38, 22, 0, 0, TAU); g.fill(); bola(g, 60, 46, 15, '#6b4a2a'); bola(g, 60, 46, 7, K); bola(g, 65, 41, 4, '#fff'); g.fillStyle = '#d79a72'; g.fillRect(16, 16, 88, 12 + n * 6); g.fillStyle = K; g.fillRect(18, 27 + n * 6, 84, 4);
    const d = c.fim ? clamp((agora - c.fim.em) / 380) ** 2 * 44 : 0, r = 2 + n * 9; g.fillStyle = '#8fd0ff'; g.beginPath(); g.moveTo(84, 60 + d - r * 1.6); g.quadraticCurveTo(84 + r * 1.4, 62 + d + r * 0.4, 84, 62 + d + r); g.quadraticCurveTo(84 - r * 1.4, 62 + d + r * 0.4, 84, 60 + d - r * 1.6); g.fill(); bola(g, 82, 61 + d + r * 0.3, r * 0.25, '#fff'); } },
  nota: { dica: 'Segure a nota até o fim da frase. Nem mais, nem menos.', ms: 1900, passou: 'DESAFINOU!', certo: 'LÁÁÁÁÁ!', desenha(g, c, n, agora) {
    g.strokeStyle = '#8292ad'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14, 40 + i * 11); g.lineTo(112, 40 + i * 11); g.stroke(); } g.strokeStyle = '#d59bff'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= n * 84; i += 3) { const y = 62 + Math.sin(i / 7 + agora / 90) * (3 + n * 6); i ? g.lineTo(20 + i, y) : g.moveTo(20, y); } g.stroke(); figura(g, '🌹', 24 + n * 84, 60, 24, Math.sin(agora / 200) * 0.2); } },
  arroto: { dica: 'Segure para juntar ar. Solte antes de sair sozinho.', ms: 1300, passou: 'ESCAPOU!', certo: 'BUUURP!', desenha(g, c, n, agora) {
    const t = n > 0.8 ? Math.sin(agora / 16) * 2 : 0; rosto(g, c.x.rosto(c.x.eu), 28 + t, 30, 62, '#ff8a3c'); g.globalAlpha = 0.5 * n; bola(g, 59 + t, 66, 34, '#ff5a3a'); g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const k = (agora / 500 + i / 6) % 1; if (c.segurando) bola(g, 34 + i * 10, 102 - k * 12, 2 + n * 2, '#ffe28a'); } if (c.fim && !c.passou) for (let i = 0; i < 4; i++) { const k = clamp((agora - c.fim.em) / 500 - i * 0.12); g.globalAlpha = 1 - k; g.strokeStyle = '#9be07a'; g.lineWidth = 5; g.beginPath(); g.arc(92, 62, 10 + k * 60, -0.6, 0.6); g.stroke(); g.globalAlpha = 1; } } },
  fogo: { dica: 'Segure a garrafa virada. Solte antes de o fogo subir por ela.', ms: 1150, passou: 'A SOBRANCELHA!', certo: 'FUUUUSH!', desenha(g, c, n, agora) {
    caixa(g, 20, 86, 76, 16, 5, '#4a5468', 3); for (let i = 0; i < 6; i++) { const a = 14 + n * 34 + Math.sin(agora / 70 + i * 2) * 5, x = 28 + i * 12; g.fillStyle = '#ff5a2a'; g.beginPath(); g.moveTo(x - 9, 88); g.quadraticCurveTo(x - 6, 88 - a * 0.6, x, 88 - a); g.quadraticCurveTo(x + 6, 88 - a * 0.6, x + 9, 88); g.fill(); g.fillStyle = OURO; g.beginPath(); g.moveTo(x - 4, 88); g.quadraticCurveTo(x, 88 - a * 0.7, x + 4, 88); g.fill(); } figura(g, '🧴', 88, 26, 28, c.segurando ? -2 : -0.5); if (c.segurando) { g.strokeStyle = '#8fd0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(76, 32); g.lineTo(62, 78); g.stroke(); } } },
  volts: { dica: 'Segure para carregar o tubo. Solte com a carga no dourado.', ms: 1250, passou: 'QUEIMOU O FUSÍVEL!', certo: 'ZZZAP!', desenha(g, c, n, agora) {
    caixa(g, 22, 34, 74, 56, 8, '#8a6a4a', 4); caixa(g, 28, 40, 50, 44, 10, n > 0 ? `hsl(${190 - n * 30} 80% ${30 + n * 40}%)` : '#17212c', 2); for (const y of [48, 60]) bola(g, 87, y, 3.5, '#e8d9b0', 1); g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(56, 34); g.lineTo(40, 14); g.moveTo(60, 34); g.lineTo(78, 14); g.stroke();
    if (n > 0.1) { g.strokeStyle = '#8df0ff'; g.lineWidth = 2.5; for (let i = 0; i < 1 + n * 4; i++) { g.beginPath(); let x = 53, y = 62; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * 26; y += (Math.random() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } } } },
  copo: { dica: 'Segure para empurrar o copo. Solte bem na beirada, olhando no olho.', ms: 1500, passou: 'CAIU SOZINHO...', certo: 'CRÁS!', desenha(g, c, n, agora) {
    caixa(g, 10, 82, 78, 10, 3, '#8c6239', 3); g.fillStyle = '#5a3a20'; g.fillRect(16, 92, 8, 18); const q = c.fim && (c.fim.q !== 'fraco' || c.passou) ? clamp((agora - c.fim.em) / 380) : 0, x = 26 + n * 58 + q * 14, y = 66 + q * q * 48; g.save(); g.translate(x, y); g.rotate(q * 1.7); caixa(g, -9, -15, 18, 30, 3, '#dff3ffcc', 2.5); g.fillStyle = '#fff'; g.fillRect(-7, -4, 14, 17); g.restore(); if (!q) figura(g, '🐾', x - 24, 68, 22, 0.5); if (q >= 1) texto(g, '✶', x, 104, 22, '#dff3ff'); } }
};
JOGOS.segurar = {
  segura: true,
  prepara(c, x) { const C = CENAS_SEGURAR[c.cena]; Object.assign(c, { ms: C.ms * sorte(1.1, 1.4), zona: sorte(0.66, 0.84), larg: 0.085 * x.f, nivel: 0, ritmo: 4600, dica: C.dica }); },
  toca(c) { if (!c.segurando) { c.segurando = performance.now(); c.x.au?.beep?.(200, 0.05, 'triangle', 0.05); } return false; },
  solta(c) { return !!c.segurando; },
  passo(c) { if (c.segurando) c.nivel = ((performance.now() - c.segurando) / c.ms) ** 1.25; c.som = (c.som || 0) + 1; if (c.segurando && c.som % 7 === 0) c.x.au?.beep?.(180 + c.nivel * 420, 0.04, 'triangle', 0.035); if (c.nivel >= 1) { c.passou = true; return true; } return false; },
  nota(c) { if (!c.segurando || c.passou) return 'fraco'; const e = Math.abs(c.nivel - c.zona); return e <= c.larg * 0.42 ? 'critico' : e <= c.larg * 1.25 ? 'bom' : 'fraco'; },
  desenha(g, c, agora) {
    const C = CENAS_SEGURAR[c.cena], n = clamp(c.nivel), [x, L] = MEDIDOR; C.desenha(g, c, n, agora);
    caixa(g, x, 56, L, 24, 8, '#17212c', 4); const z = x + c.zona * L; g.fillStyle = AZUL; g.fillRect(z - c.larg * 1.25 * L, 56, Math.min(x + L, z + c.larg * 1.25 * L) - (z - c.larg * 1.25 * L), 24); g.fillStyle = OURO; g.fillRect(z - c.larg * 0.42 * L, 52, c.larg * 0.84 * L, 32); g.fillStyle = '#ff7b5c'; g.fillRect(x + L - 5, 56, 5, 24);
    g.fillStyle = '#ffffff55'; g.fillRect(x, 62, n * L, 12); caixa(g, x + n * L - 3.5, 50, 7, 36, 3, '#fff', 2); if (!c.segurando) texto(g, 'SEGURE...', x + L / 2, 100, 14, '#ffe5a0'); else if (!c.fim) texto(g, 'SOLTE NO DOURADO', x + L / 2, 100, 14, '#ffe5a0'); selo(g, c, agora, x + L / 2, 28, { critico: C.certo, fraco: c.passou ? C.passou : 'FRAQUINHO...' });
  }
};

// ================= olhar: o alvo olha para todo lado. A hora é quando ele olha para VOCÊ =================
const CENAS_OLHAR = {
  piscada: { dica: 'Pisque só quando ele olhar para você.', critico: '“É... é comigo?”', bom: '“Hein?”', fraco: 'Piscou para o poste.' }, luz: { dica: 'Acenda a luz bem na hora em que ele olhar para a câmera.', critico: 'MINHA VISTA!', bom: 'AI!', fraco: 'Iluminou a parede.' },
  chamar: { dica: 'Bata no peito quando ele olhar para você.', critico: 'VEM NI MIM!', bom: 'AQUI, Ó!', fraco: 'Ele nem viu.' }, gato: { dica: 'Encare quando ele olhar. Não antes. Gato não tem pressa.', critico: '...', bom: 'HUM.', fraco: 'Ele estava olhando o celular.' }, presente: { dica: 'Solte o presente quando ele estiver olhando. Sem plateia não vale.', critico: '“Isso é PRA MIM?”', bom: '“O que é isso?”', fraco: 'Ninguém viu. Que desperdício.' },
  torta: { dica: 'Jogue a torta quando ele olhar bem para você.', critico: 'SPLOFT!', bom: 'PLAF!', fraco: 'Acertou a parede. Era de limão.' }
};
JOGOS.olhar = {
  prepara(c, x) {
    c.lista = []; let t = 500; const n = 2 + Math.floor(Math.random() * 3), lados = [[-1, 0], [1, 0], [0, -0.8], [0, 0.8], [-0.8, -0.5], [0.8, -0.5], [0.8, 0.5]]; let ant = null;
    for (let i = 0; i < n; i++) { let l; do l = um(lados); while (l === ant); ant = l; const d = sorte(330, 620); c.lista.push([t, l]); t += d; } c.sinal = t; c.janela = 620 * x.f; c.lista.push([t, [0, 0]]); c.ritmo = t + c.janela; c.dica = CENAS_OLHAR[c.cena].dica;
  },
  toca(c, t) { c.quando = t; return true; },
  nota(c, t, fim) { if (fim || c.quando === undefined || c.quando < c.sinal) return 'fraco'; return c.quando - c.sinal <= c.janela * 0.5 ? 'critico' : 'bom'; },
  desenha(g, c, agora, t) {
    const T = c.fim ? c.quando ?? c.ritmo : t, C = CENAS_OLHAR[c.cena], para = c.lista.filter(l => l[0] <= T).pop()?.[1] || [0, -0.9], ja = T >= c.sinal, o = c.olho ||= [0, -0.9]; o[0] += (para[0] - o[0]) * 0.35; o[1] += (para[1] - o[1]) * 0.35;
    rosto(g, c.x.rosto(c.x.inimigo), 14, 26, 74, ja ? VERDE : '#54698a');
    const pisca = c.cena === 'gato' ? 0.18 : 0; for (const x of [160, 250]) { g.fillStyle = K; g.beginPath(); g.ellipse(x, 58, 42, 33, 0, 0, TAU); g.fill(); g.fillStyle = ja ? '#fffdf0' : '#e8edf4'; g.beginPath(); g.ellipse(x, 58, 37, 28, 0, 0, TAU); g.fill(); bola(g, x + o[0] * 18, 58 + o[1] * 13, 15, ja ? '#2c8f5b' : '#5b3a1c'); if (c.cena === 'gato') { g.fillStyle = K; g.beginPath(); g.ellipse(x + o[0] * 18, 58 + o[1] * 13, 4, 12, 0, 0, TAU); g.fill(); } else bola(g, x + o[0] * 18, 58 + o[1] * 13, 7, K); bola(g, x + o[0] * 18 + 5, 53 + o[1] * 13, 3.5, '#fff'); g.fillStyle = '#d79a72'; g.beginPath(); g.ellipse(x, 58, 40, 31, 0, Math.PI * (1.12 - pisca), Math.PI * (1.88 + pisca)); g.fill(); }
    if (ja && !c.fim) { const k = 1 + Math.sin(agora / 50) * 0.12; g.save(); g.translate(205, 14); g.scale(k, k); texto(g, '!', 0, 6, 30, VERDE, 'center', 6); g.restore(); }
    if (c.fim) { if (c.fim.q !== 'fraco' && c.cena === 'piscada') figura(g, '💘', 205, 58, 40, Math.sin(agora / 100) * 0.2); if (c.fim.q !== 'fraco' && c.cena === 'luz') { g.fillStyle = `rgba(255,246,200,${0.85 - clamp((agora - c.fim.em) / 600) * 0.7})`; g.fillRect(100, 20, 220, 80); } selo(g, c, agora, 206, 100, C); }
  },
  mostra: 700
};

// ================= silêncio: o certo é não fazer nada até o sinal =================
JOGOS.silencio = {
  prepara(c, x) { const S = SILENCIOS[c.cena], n = 3 + Math.floor(Math.random() * 2), l = c.cena === 'relogio' ? S.falsos.slice(-n) : misturar(S.falsos).slice(0, n); let t = 450; c.lista = l.map(s => { const r = [t, s]; t += sorte(420, 760); return r; }); c.sinal = t; c.janela = 640 * x.f; c.ritmo = t + c.janela; c.dica = S.dica; },
  toca(c, t) { c.quando = t; return true; },
  nota(c, t, fim) { if (fim || c.quando === undefined || c.quando < c.sinal) return 'fraco'; return c.quando - c.sinal <= c.janela * 0.5 ? 'critico' : 'bom'; },
  desenha(g, c, agora, t) {
    const S = SILENCIOS[c.cena], T = c.fim ? c.quando ?? c.ritmo : t, ja = T >= c.sinal, f = c.lista.filter(l => l[0] <= T).pop(); rosto(g, c.x.rosto(['documentario', 'narracao', 'relogio', 'telhado', 'paisagem'].includes(c.cena) ? c.x.eu : c.x.inimigo), 14, 24, 66, ja ? VERDE : '#54698a'); figura(g, S.icone, 80, 92, 24);
    caixa(g, 104, 26, 240, 60, 10, ja ? '#1f6b45' : '#17212c', 4); if (!ja) { g.save(); g.globalAlpha = 0.8; for (let i = 0; i < 24; i++) { const a = 3 + Math.abs(Math.sin(agora / 160 + i * 1.7)) * 5; g.fillStyle = '#54698a'; g.fillRect(114 + i * 9.4, 76 - a, 4, a); } g.restore(); }
    if (ja) { const k = 1 + Math.sin(agora / 45) * 0.06; g.save(); g.translate(224, 56); g.scale(k, k); texto(g, S.sinal, 0, 0, 32, VERDE, 'center', 6); g.restore(); }
    else if (f) { const k = clamp((T - f[0]) / 90), v = c.cena === 'relogio' ? 0 : Math.sin(f[0]) * 0.07; g.save(); g.translate(224, 50); g.rotate(v); g.scale(1.3 - 0.3 * k, 1.3 - 0.3 * k); let tam = 26; g.font = `900 ${tam}px 'DM Mono', monospace`; while (g.measureText(f[1]).width > 220 && tam > 12) g.font = `900 ${--tam}px 'DM Mono', monospace`; texto(g, f[1], 0, 0, tam, c.cena === 'relogio' ? '#ff7b5c' : '#ffb3a3', 'center', 5); g.restore(); }
    if (c.fim?.q === 'fraco' && !ja) { let tam = 15; texto(g, S.falhou, 224, 100, tam, VERM); } else selo(g, c, agora, 224, 100);
  },
  mostra: 700
};

// ================= corta a fala: a frase vai saindo, e a palavra dourada é a hora =================
JOGOS.cortafala = {
  prepara(c, x) {
    let t = 350; c.palavras = um(CORTES[c.texto]).split(' ').map(p => { const alvo = p.startsWith('*'), s = alvo ? p.slice(1) : p, r = { s, alvo, t }; t += 110 + s.length * 26 + (/[.,!?]$/.test(s) ? 170 : 0) + sorte(-25, 45); if (alvo) { c.sinal = r.t; c.janela = (420 + s.length * 14) * x.f; t = Math.max(t, r.t + c.janela * 0.8); } return r; }); c.ritmo = c.sinal + c.janela;
    c.dica = { acao: 'Aperte na hora do “AÇÃO”.', cachorro: 'Aponte na hora certa: na palavra dourada!', pausa: 'Pause no meio da frase, na palavra dourada.', discurso: 'Bata na mesa quando sair a palavra dourada.' }[c.texto] || 'Corte a conversa na palavra dourada. Antes disso, é falta de educação.';
  },
  toca(c, t) { c.quando = t; return true; },
  nota(c, t, fim) { if (fim || c.quando === undefined || c.quando < c.sinal) return 'fraco'; return c.quando - c.sinal <= c.janela * 0.55 ? 'critico' : 'bom'; },
  desenha(g, c, agora, t) {
    const T = c.fim ? c.quando ?? c.ritmo : t, meu = c.texto !== 'venda' && c.texto !== 'pausa', ja = T >= c.sinal; rosto(g, c.x.rosto(meu ? c.x.eu : c.x.inimigo), 12, 30, 62, ja ? OURO : '#54698a');
    caixa(g, 92, 12, 258, 88, 10, CREME, 3); g.fillStyle = CREME; g.beginPath(); g.moveTo(93, 52); g.lineTo(80, 60); g.lineTo(93, 68); g.fill();
    g.font = "800 15px 'DM Mono', monospace"; g.textAlign = 'left'; g.textBaseline = 'middle'; let x = 102, y = 26; for (const p of c.palavras) { if (p.t > T) break; const l = g.measureText(p.s + ' ').width; if (x + l > 346) { x = 102; y += 19; } if (p.alvo) { g.fillStyle = OURO; g.beginPath(); g.roundRect(x - 3, y - 10, l - 2, 20, 5); g.fill(); } g.fillStyle = p.alvo ? '#8a2f10' : '#2a2113'; g.fillText(p.s, x, y); x += l; } g.textBaseline = 'alphabetic';
    if (c.fim) { const falas = { venda: { critico: 'JÁ TENHO, VALEU!', bom: 'Já tenho...', fraco: ja ? 'Ele vendeu.' : 'Calma, ele nem falou!' }, pausa: { critico: 'CLIC!', bom: 'clic', fraco: 'Pausou o comercial.' }, acao: { critico: 'AÇÃO!', bom: 'ação...', fraco: 'Corta! De novo!' }, cachorro: { critico: 'ALI!!!', bom: 'Ali, ó', fraco: 'Que cachorro?' }, discurso: { critico: 'É ISSO!', bom: 'Vamo', fraco: 'Alguém tossiu.' } }[c.texto]; selo(g, c, agora, 222, 92, falas); }
  },
  mostra: 700
};

// ================= carimbo: passa papel bom e papel ruim, e só um dos dois leva carimbo =================
const CENAS_CARIMBO = { laudo: { sim: ['🤒', '🤕', '🤧', '🥴'], nao: ['😀', '😎'], dica: 'Carimbe só quem está com cara de doente.', marca: 'GRAVE', cor: '#c0392b' }, autografo: { sim: ['🤩', '😍', '🥹'], nao: ['🧾', '🚔'], dica: 'Assine só a foto dos fãs. Boleto e multa, não.', marca: 'COM AMOR', cor: '#2b5fc0' } };
JOGOS.carimbo = {
  prepara(c, x) { const C = CENAS_CARIMBO[c.cena], n = x.longo ? 5 : 4, bons = misturar(Array.from({ length: n }, (_, i) => i < n - 2 || (i === n - 2 && Math.random() < 0.5))); let t = 900; c.papeis = bons.map(b => { const p = { b, e: um(b ? C.sim : C.nao), t }; t += sorte(520, 700); return p; }); c.jan = 175 * x.f; c.ritmo = c.papeis.at(-1).t + 420; c.dica = C.dica; },
  toca(c, t) { c.bate = performance.now(); const p = c.papeis.filter(p => !p.foi).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (p && Math.abs(p.t - t) <= c.jan) { p.foi = 1; p.em = c.bate; c.x.au?.impacto?.(); } else { c.erros = (c.erros || 0) + 1; c.x.au?.beep?.(150, 0.06, 'square', 0.06); } return false; },
  passo() { return false; },
  nota(c) { const certos = c.papeis.filter(p => !!p.foi === p.b).length - (c.erros || 0) * 0.5; return nota(certos / c.papeis.length, 0.99, 0.6); },
  desenha(g, c, agora, t) {
    const C = CENAS_CARIMBO[c.cena], T = c.fim ? c.ritmo : t; caixa(g, 0, 84, 360, 22, 4, '#3b4b66', 0); g.fillStyle = '#54698a'; for (let i = 0; i < 13; i++) g.fillRect(((i * 30 - T / 5) % 390 + 390) % 390 - 30, 88, 14, 4); g.fillStyle = '#ffd34e33'; g.fillRect(180 - c.jan * 0.2, 30, c.jan * 0.4, 74);
    for (const p of c.papeis) { const x = 180 + (p.t - T) * 0.2; if (x < -40 || x > 400) continue; caixa(g, x - 21, 40, 42, 52, 3, CREME, 2.5); figura(g, p.e, x, 59, 24); g.fillStyle = '#b9ad8c'; for (const y of [76, 82]) g.fillRect(x - 14, y, 28, 2.4); if (p.foi) { g.save(); g.translate(x, 72); g.rotate(-0.25); g.strokeStyle = C.cor; g.lineWidth = 2.5; g.strokeRect(-23, -8, 46, 16); texto(g, C.marca, 0, 1, C.marca.length > 6 ? 8 : 12, C.cor, 'center', 0); g.restore(); if (!p.b) texto(g, '✗', x, 32, 20, VERM); } else if (T > p.t + c.jan && p.b) texto(g, '✗', x, 32, 20, VERM); }
    const k = c.bate ? clamp((agora - c.bate) / 160) : 1, d = Math.sin(k * Math.PI) * 30; caixa(g, 171, 0 + d, 18, 22, 6, '#8b3f2a', 3); caixa(g, 160, 20 + d, 40, 12, 3, '#54698a', 3); selo(g, c, agora, 180, 24);
  }
};

// ================= alvos: três lugares, e só um está pronto =================
const CENAS_ALVOS = {
  batata: { bom: '😮', ruim: '😐', tiro: '🍟', dica: 'Jogue a batata em quem estiver de boca aberta.' }, beijo: { bom: '😍', ruim: '🙄', tiro: '💋', dica: 'Mande o beijo para quem está apaixonado.' }, boliche: { bom: '🎳', ruim: '🧹', tiro: '🛢️', dica: 'Role o barril onde estiverem os pinos.' }, saque: { bom: '💰', ruim: '🧾', tiro: '🪓', dica: 'Leve o dinheiro. Deixe as contas.' },
  matilha: { bom: '🦴', ruim: '🧼', tiro: '🐕', dica: 'Solte o cachorro onde tem osso. Banho, não.' }, chapeu: { bom: '🤑', ruim: '😴', tiro: '🎩', dica: 'Passe o chapéu para quem está com a carteira aberta.' }, espeto: { bom: '😋', ruim: '🥗', tiro: '🍢', dica: 'Sirva quem está com fome. O da salada, não.' }, pelo: { bom: '😲', ruim: '😎', tiro: '🧶', dica: 'Mire em quem está de olho aberto. Óculos protege.' },
  braco: { bom: '💪', ruim: '🍗', tiro: '👀', dica: 'Procure o braço! Aquilo ali é só uma coxa de frango.' }, fusca: { bom: '🤡', ruim: '🧳', tiro: '🚗', dica: 'Abra a porta que tem palhaço. Mala não luta.' }, purpurina: { bom: '😍', ruim: '🧄', tiro: '✨', dica: 'Purpurina em quem quer brilhar. No alho, jamais.' }
};
const LADOS3 = ['esquerda', 'cima', 'direita'];
JOGOS.alvos = {
  setas: LADOS3, mira: true,
  prepara(c, x) { let t = 450, ant = -1; c.vezes = Array.from({ length: x.longo ? 4 : 3 }, () => { let i; do i = Math.floor(Math.random() * 3); while (i === ant); ant = i; const v = { i, t, dura: 820 * x.f }; t += v.dura + 160; return v; }); c.ritmo = t; c.dica = CENAS_ALVOS[c.cena].dica; },
  seta(c, d, t) { const v = c.vezes.find(v => !v.foi && t >= v.t && t < v.t + v.dura); if (!v) return false; v.foi = LADOS3.indexOf(d) === v.i ? 2 : -1; v.d = LADOS3.indexOf(d); v.em = performance.now(); if (v.foi > 0 && t - v.t > v.dura * 0.62) v.foi = 1; c.x.au?.beep?.(v.foi > 0 ? 700 + v.i * 110 : 160, 0.07, v.foi > 0 ? 'triangle' : 'square', 0.08); if (c.vezes.every(v => v.foi)) { c.acaba = t + 220; } return false; },
  passo(c, dt, t) { return !!c.acaba && t > c.acaba; },
  nota(c) { return nota(c.vezes.reduce((s, v) => s + Math.max(0, v.foi || 0), 0) / (2 * c.vezes.length), 0.85, 0.45); },
  desenha(g, c, agora, t) {
    const C = CENAS_ALVOS[c.cena], v = !c.fim && c.vezes.find(v => t >= v.t && t < v.t + v.dura); for (let i = 0; i < 3; i++) { const x = 70 + i * 110, bom = v && v.i === i, sobe = v ? clamp((t - v.t) / 110) : 0, dono = v || null; caixa(g, x - 42, 10, 84, 68, 12, bom && !v.foi ? '#2c5f45' : '#22304a', 3.5); if (dono) { figura(g, bom ? C.bom : C.ruim, x, 46 + (1 - sobe) * 26, 38); } texto(g, ['◀', '▲', '▶'][i], x, 92, 15, '#8292ad'); }
    for (const q of c.vezes) if (q.em) { const k = (agora - q.em) / 260; if (k < 1) { const x = 70 + q.d * 110; figura(g, C.tiro, 180 + (x - 180) * k, 104 - (104 - 44) * k - Math.sin(k * Math.PI) * 18, 28, k * 5); } else if (k < 2.6) texto(g, q.foi > 0 ? (q.foi === 2 ? 'NA MOSCA' : 'pegou') : 'errou', 70 + q.d * 110, 22, 13, q.foi === 2 ? OURO : q.foi > 0 ? '#cfe9ff' : VERM); }
    c.vezes.forEach((q, i) => bola(g, 180 - (c.vezes.length - 1) * 8 + i * 16, 107, 4, q.foi === 2 ? OURO : q.foi === 1 ? '#8fd0ff' : q.foi ? VERM : t > q.t + q.dura ? VERM : '#54698a', 1.5)); selo(g, c, agora, 180, 46);
  }
};

// ================= roleta: para onde parou é o que sai =================
const CENAS_ROLETA = { acorde: { dica: 'Pare no acorde que você quer. O dourado é pequeno por um motivo.', faixas: [[0.36, '#8f3a3a', 'RUÍDO'], [0.3, AZUL, 'ACORDE'], [0.22, '#2c8f5b', 'BONITO'], [0.12, OURO, 'SOLO']] } };
JOGOS.roleta = {
  prepara(c, x) {
    const C = CENAS_ROLETA[c.cena]; c.faixas = C ? misturar(C.faixas.map(([l, cor, n], i) => ({ l, cor, n, i }))) : c.x.canais.map((k, i) => ({ l: 1 / c.x.canais.length, cor: ['#8f3a3a', '#c98a1c', '#8f3a7a', '#2c5f8f', '#b4520e', '#2c8f5b'][i % 6], n: k.icone, i }));
    if (C && x.f > 1) for (const f of c.faixas) f.l *= f.i === 3 ? x.f : f.i === 0 ? 1 - (x.f - 1) * 0.35 : 1; const s = c.faixas.reduce((t, f) => t + f.l, 0); let a = 0; for (const f of c.faixas) { f.l /= s; f.a = a; a += f.l; } c.vel = C ? 0.00098 : 0.0007; c.ang = Math.random(); c.ritmo = 5200; c.dica = C?.dica || 'Pare no canal certo: 📰 enfraquece, 🐤 cura, 💔 confunde, 🤼 bate mais, 🍲 queima, 🛒 rende contos.';
  },
  toca(c) { c.parou = true; return true; }, passo(c, dt) { if (!c.parou) c.ang = (c.ang + c.vel * dt * 1000) % 1; const i = c.faixas.findIndex(f => c.ang >= f.a && c.ang < f.a + f.l); if (i !== c.em) { c.em = i; c.x.au?.beep?.(520, 0.02, 'square', 0.03); } return false; },
  nota(c, t, fim) { const f = c.faixas.find(f => c.ang >= f.a && c.ang < f.a + f.l) || c.faixas[0]; c.saiu = f.i; if (c.cena === 'acorde') return fim ? 'fraco' : 'bom'; return fim ? 'fraco' : Math.abs(c.ang - f.a - f.l / 2) < f.l * 0.24 ? 'critico' : 'bom'; },
  desenha(g, c, agora) {
    const x0 = 180, y0 = 122, R = 104; for (const f of c.faixas) { const a = Math.PI + f.a * Math.PI, b = a + f.l * Math.PI; g.fillStyle = K; g.beginPath(); g.moveTo(x0, y0); g.arc(x0, y0, R + 3, a, b); g.fill(); g.fillStyle = f.cor; g.beginPath(); g.moveTo(x0, y0); g.arc(x0, y0, R, a + 0.012, b - 0.012); g.fill(); const m = (a + b) / 2, r = R * 0.76; g.save(); g.translate(x0 + Math.cos(m) * r, y0 + Math.sin(m) * r); if (c.cena === 'canal') figura(g, f.n, 0, 0, 24); else { g.rotate(m + Math.PI / 2); texto(g, f.n, 0, 0, f.l < 0.15 ? 11 : 13, f.i === 3 ? '#5a3300' : '#fff', 'center', f.i === 3 ? 0 : 3); } g.restore(); }
    const p = Math.PI + c.ang * Math.PI; g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0 - 8); g.lineTo(x0 + Math.cos(p) * R * 0.98, y0 + Math.sin(p) * R * 0.98); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); bola(g, x0, 112, 15, '#8b5a34', 3); if (c.fim) { const f = c.faixas.find(f => f.i === c.saiu); texto(g, c.cena === 'canal' ? 'CLIC!' : ['BLÉM...', 'RÉ MENOR', 'QUE BONITO', 'SOLO HISTÓRICO!'][f.i], 180, 90, 18, f.i === 3 ? OURO : '#fff', 'center', 6); }
  },
  mostra: 620
};

// ================= pêndulo: apertar cada vez que passa no meio =================
const CENAS_PENDULO = {
  slide: { e: '🌿', dica: 'Balance o lúpulo: aperte cada vez que ele passar no meio. Eles vão dormindo.', olhos: true }, anel: { e: '⭕', dica: 'Aperte cada vez que o anel passar no meio. Olha... o... anel...', olhos: true }, lenta: { e: '🎥', dica: 'Gire a manivela no meio do balanço. Beeem devagar.' }, isqueiro: { e: '🔥', dica: 'Balance o isqueiro com a plateia: aperte no meio.' }, passo: { e: '👟', dica: 'Passe por baixo quando o pé estiver bem no meio.' }, sono: { e: '😴', dica: 'Embale o sono: aperte cada vez que ele passar no meio.', olhos: true }
};
JOGOS.pendulo = {
  prepara(c, x) { c.n = x.longo ? 4 : 3; c.vai = c.cena === 'lenta' ? 980 : 760; c.jan = 190 * x.f; c.passadas = Array.from({ length: c.n }, (_, i) => ({ t: 500 + c.vai * (i + 0.5), v: null })); c.ritmo = 500 + c.vai * c.n + 120; c.dica = CENAS_PENDULO[c.cena].dica; },
  toca(c, t) { const p = c.passadas.filter(p => p.v === null).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (!p) return false; const e = Math.abs(p.t - t); if (e > c.jan * 1.5) { c.erros = (c.erros || 0) + 1; c.x.au?.beep?.(150, 0.05, 'square', 0.05); return false; } p.v = e <= c.jan * 0.45 ? 2 : e <= c.jan ? 1 : 0; p.em = performance.now(); c.x.au?.beep?.([392, 330, 294, 262][c.passadas.indexOf(p)], 0.16, 'triangle', 0.09); return c.passadas.every(p => p.v !== null); },
  nota(c) { return nota((c.passadas.reduce((s, p) => s + (p.v || 0), 0) - (c.erros || 0)) / (2 * c.n), 0.8, 0.45); },
  desenha(g, c, agora, t) {
    const C = CENAS_PENDULO[c.cena], T = clamp((c.fim ? c.tFim : t) - 500, 0, c.vai * c.n) / c.vai, lado = Math.cos(T * Math.PI), a = lado * 0.95, x = 180 + Math.sin(a) * 84, y = 4 + Math.cos(a) * 76, perto = Math.abs(lado) < 0.3; g.fillStyle = perto ? '#ffd34e44' : '#8fd0ff22'; g.beginPath(); g.moveTo(180, 4); g.arc(180, 4, 104, Math.PI / 2 - 0.26, Math.PI / 2 + 0.26); g.fill(); g.strokeStyle = '#ffffff55'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(180, 10); g.lineTo(180, 106); g.stroke(); g.setLineDash([]);
    g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.moveTo(180, 4); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#e8d9b0'; g.lineWidth = 2.5; g.stroke(); bola(g, x, y, 19, perto ? OURO : '#5b7196', 3); figura(g, C.e, x, y + 1, 26, -a);
    const certas = c.passadas.filter(p => p.v).length / c.n, img = c.x.rosto(c.x.inimigo); for (const px of [14, 288]) { rosto(g, img, px, 30, 58, '#54698a'); if (C.olhos && certas) { g.fillStyle = `rgba(16,23,34,${certas * 0.55})`; g.fillRect(px, 30, 58, 58); texto(g, 'z'.repeat(Math.ceil(certas * 3)), px + 38, 26 - Math.sin(agora / 250) * 3, 16, '#cfe3ff'); } } c.passadas.forEach((p, i) => bola(g, 180 - (c.n - 1) * 9 + i * 18, 107, 4.5, p.v === 2 ? OURO : p.v === 1 ? '#8fd0ff' : p.v === 0 || T * c.vai + 500 > p.t + c.jan * 1.5 ? VERM : '#54698a', 1.5)); selo(g, c, agora, 180, 56);
  }
};

// ================= batida: duas músicas correndo em velocidades diferentes. Solte quando elas colarem =================
JOGOS.batida = {
  prepara(c, x) { c.passo_ = 34; c.dif = sorte(0.55, 0.8) * (Math.random() < 0.5 ? 1 : -1); c.larg = 4.2 * x.f; c.t0 = sorte(1500, 2600); c.ritmo = 5200; c.dica = 'Espere as batidas de cima e de baixo colarem. Aí solta!'; },
  fora(c, t) { const p = c.passo_; let d = ((t - c.t0) * c.dif * 0.04) % p; if (d > p / 2) d -= p; if (d < -p / 2) d += p; return d; },
  toca() { return true; }, nota(c, t, fim) { if (fim) return 'fraco'; const e = Math.abs(this.fora(c, t)); return e <= c.larg * 0.55 ? 'critico' : e <= c.larg * 1.6 ? 'bom' : 'fraco'; },
  passo(c, dt, t) { const b = Math.floor(t / 480); if (b !== c.b) { c.b = b; c.x.au?.beep?.(90, 0.09, 'sine', 0.12); } return false; },
  desenha(g, c, agora, t) {
    const T = c.fim ? c.tFim : t, d = this.fora(c, T), cola = Math.abs(d) <= c.larg * 1.6, anda = T * 0.05; for (const [y, x] of [[30, 34], [84, 34], [30, 326], [84, 326]]) { bola(g, x, y, 23, '#0d1420', 3); for (const r of [18, 13]) { g.strokeStyle = '#33435c'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } bola(g, x, y, 7, y < 50 ? '#ff6fa3' : '#7df0ff'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(T / 300) * 20, y + Math.sin(T / 300) * 20); g.stroke(); }
    caixa(g, 66, 12, 228, 40, 5, '#17212c', 3); caixa(g, 66, 62, 228, 40, 5, '#17212c', 3); g.save(); g.beginPath(); g.rect(66, 8, 228, 100); g.clip(); for (let i = -2; i < 10; i++) { const x = 66 + ((i * c.passo_ - anda) % (c.passo_ * 12) + c.passo_ * 12) % (c.passo_ * 12) - c.passo_, forte = 1; for (const [y, cor, dx] of [[32, '#ff6fa3', 0], [82, '#7df0ff', d]]) { g.fillStyle = cor; g.fillRect(x + dx - 3, y - 17, 6, 34 * forte); g.globalAlpha = 0.45; for (let k = 1; k < 5; k++) { const a = 13 - k * 2.6; g.fillRect(x + dx + k * 5, y - a, 3, a * 2); } g.globalAlpha = 1; } if (cola) { g.fillStyle = '#ffd34e'; g.fillRect(x - 1, 50, 3, 14); } } g.restore(); if (cola && !c.fim) texto(g, 'COLOU!', 180, 57, 13, OURO); selo(g, c, agora, 180, 57, { critico: 'TUM TUM TUM!', fraco: 'ATRAVESSOU...' });
  }
};

// ================= cadência: vai e volta no ritmo certo. Nem devagar, nem correndo =================
const CENAS_CADENCIA = {
  garrafa: { passo: 170, n: 10, e: '🍾', dica: 'Sacode! ◀ ▶ bem rápido, sem perder o ritmo.', pressa: 'MAIS DEVAGAR!', calma: 'MAIS FORÇA!', certo: 'POC!' }, pimenta: { passo: 210, n: 8, e: '🌶️', dica: 'Bata no fundo do vidro: ◀ ▶ num ritmo só.', pressa: 'VAI CAIR TUDO!', calma: 'NÃO SAIU NADA', certo: 'ARDEU!' }, disco: { passo: 230, n: 8, e: '💿', dica: 'Para frente e para trás: ◀ ▶ no ritmo do disco.', pressa: 'VAI RISCAR!', calma: 'PERDEU O TEMPO', certo: 'WIKI WIKI!' },
  carinho: { passo: 400, n: 6, e: '🐱', dica: 'Carinho com calma: ◀ ▶ devagar. Se apressar, ele morde.', pressa: 'ELE VAI MORDER!', calma: 'ELE QUER MAIS', certo: 'RONRON...' }, pao: { passo: 360, n: 6, e: '🐾', dica: 'Amasse o pãozinho: uma pata ◀, outra pata ▶. Com calma.', pressa: 'TÁ RASGANDO!', calma: 'ACORDA!', certo: 'FOFINHO!' }, croche: { passo: 320, n: 8, e: '🧶', dica: 'Um ponto para cá ◀, um ponto para lá ▶. Sem pular.', pressa: 'DEU NÓ!', calma: 'SOLTOU O PONTO', certo: 'QUE PONTO!' }, faxina: { passo: 240, n: 8, e: '🧽', dica: 'Esfregue: ◀ ▶ no ritmo.', pressa: 'TÁ ESPIRRANDO!', calma: 'AINDA TEM MANCHA', certo: 'BRILHOU!' },
  passarela: { passo: 330, n: 8, e: '👠', dica: 'Um pé ◀, outro pé ▶, no ritmo da passarela. Queixo erguido.', pressa: 'SEM CORRER, DIVA!', calma: 'A MÚSICA NÃO ESPERA', certo: 'ARRASOU!' }
};
JOGOS.cadencia = {
  setas: ['esquerda', 'direita'],
  prepara(c, x) { const C = CENAS_CADENCIA[c.cena]; c.idas = []; c.folga = 0.36 * x.f; c.ritmo = 900 + C.passo * C.n * 1.75; c.dica = C.dica; },
  toca(c, t) { return this.seta(c, c.lado === 'esquerda' ? 'direita' : 'esquerda', t); }, // sem direção (espaço): alterna sozinho
  seta(c, d, t) { if (d === c.lado || !['esquerda', 'direita'].includes(d)) return false; const C = CENAS_CADENCIA[c.cena]; if (c.lado) { const v = (t - c.ult) / C.passo; c.idas.push(Math.abs(v - 1) <= c.folga ? 1 : 0); c.aviso = v < 1 - c.folga ? C.pressa : v > 1 + c.folga ? C.calma : ''; c.x.au?.beep?.(c.aviso ? 170 : d === 'esquerda' ? 330 : 392, 0.05, 'triangle', 0.07); } c.lado = d; c.ult = t; c.em = performance.now(); return c.idas.length >= C.n; },
  nota(c) { return nota(c.idas.reduce((a, b) => a + b, 0) / CENAS_CADENCIA[c.cena].n, 0.82, 0.45); },
  desenha(g, c, agora, t) {
    const C = CENAS_CADENCIA[c.cena], k = c.em ? clamp((agora - c.em) / Math.min(150, C.passo * 0.7)) : 1, s = c.lado === 'direita' ? 1 : c.lado === 'esquerda' ? -1 : 0; c.xv = (c.xv || 0) + (s * 62 - (c.xv || 0)) * 0.4; const x = 180 + c.xv; g.strokeStyle = '#33435c'; g.lineWidth = 8; g.beginPath(); g.moveTo(108, 54); g.lineTo(252, 54); g.stroke(); for (const q of [-1, 1]) { const vez = c.lado ? s !== q : true, p = c.ult !== undefined && vez ? clamp((t - c.ult) / C.passo) : vez ? 0.5 + Math.sin(agora / 160) * 0.5 : 0; bola(g, 180 + q * 96, 54, 23, vez ? '#4a3b16' : '#22304a', 3); if (vez && !c.fim) { g.strokeStyle = p >= 1 - c.folga ? OURO : '#8fd0ff'; g.lineWidth = 4; g.beginPath(); g.arc(180 + q * 96, 54, 25, -Math.PI / 2, -Math.PI / 2 + TAU * p); g.stroke(); } texto(g, q < 0 ? '◀' : '▶', 180 + q * 96, 55, 20, vez ? OURO : '#8292ad'); }
    figura(g, C.e, x, 52 - Math.sin(k * Math.PI) * 6, 46, s * 0.35 * (1 - k * 0.4)); if (c.cena === 'garrafa' && c.idas.length) for (let i = 0; i < c.idas.length; i++) { const z = (agora / 300 + i * 0.37) % 1; bola(g, x - 14 + (i * 7) % 28, 30 - z * 22, 2 + (i % 3), '#fff6d8'); }
    for (let i = 0; i < C.n; i++) { const v = c.idas[i]; caixa(g, 180 - C.n * 9 + i * 18, 92, 13, 9, 3, v === undefined ? '#33435c' : v ? OURO : VERM, 1.5); } if (c.aviso && !c.fim) texto(g, c.aviso, 180, 14, 14, VERM); selo(g, c, agora, 180, 16, { critico: C.certo }); if (!c.fim) tempo(g, t / c.ritmo);
  }
};

// ================= pedido: decorar o que foi pedido, com uma mudança em cima da hora =================
const CENAS_PEDIDO = { lanche: { itens: ['🥩', '🧀', '🥬', '🥓'], dica: 'Monte na ordem do pedido. Cuidado: o cliente sempre muda de ideia.', certo: 'SAIU UM!', errou: 'NÃO ERA ESSE' }, telefone: { itens: ['2', '5', '7', '9'], dica: 'Decore o número e dite de volta. Um dígito errado e já era.', certo: 'ANOTADO!', errou: 'CAIU NA PIZZARIA' }, ceviche: { itens: ['🐟', '🍋', '🧅', '🌶️'], dica: 'Decore a receita da vovó e repita na ordem.', certo: 'RIQUÍSIMO!', errou: 'A VOVÓ VIU ISSO' } };
const ORDEM4 = ['esquerda', 'cima', 'baixo', 'direita'];
JOGOS.pedido = {
  setas: ORDEM4, rotulos: c => CENAS_PEDIDO[c.cena].itens,
  prepara(c, x) { const n = x.longo ? 4 : 3; c.seq = Array.from({ length: n + (c.cena === 'telefone' ? 1 : 0) }, () => Math.floor(Math.random() * 4)); for (let i = 1; i < c.seq.length; i++) if (c.seq[i] === c.seq[i - 1]) c.seq[i] = (c.seq[i] + 1 + Math.floor(Math.random() * 3)) % 4; c.feitas = 0; c.troca = c.cena === 'lanche' ? Math.floor(Math.random() * n) : -1; if (c.troca >= 0) { c.antes = c.seq[c.troca]; c.seq[c.troca] = (c.antes + 1 + Math.floor(Math.random() * 3)) % 4; } c.muda = 900; c.mostra_ = (c.cena === 'lanche' ? 1900 : 1500) * Math.sqrt(x.f); c.ritmo = c.mostra_ + 3200 * Math.sqrt(x.f); c.dica = CENAS_PEDIDO[c.cena].dica; },
  seta(c, d, t) { if (t < c.mostra_) return false; const i = ORDEM4.indexOf(d); if (i !== c.seq[c.feitas]) { c.errou = i; return true; } c.feitas++; c.em = performance.now(); c.x.au?.beep?.(480 + c.feitas * 110, 0.07, 'triangle', 0.08); return c.feitas >= c.seq.length; },
  nota(c, t) { return c.feitas < c.seq.length ? (c.feitas >= c.seq.length - 1 ? 'bom' : 'fraco') : t - c.mostra_ < (c.ritmo - c.mostra_) * 0.62 ? 'critico' : 'bom'; },
  desenha(g, c, agora, t) {
    const C = CENAS_PEDIDO[c.cena], T = c.fim ? c.tFim : t, ve = T < c.mostra_, n = c.seq.length, L = 42, x0 = 180 - n * L / 2, mudou = c.troca >= 0 && T >= c.muda; caixa(g, x0 - 12, 10, n * L + 24, 58, 6, CREME, 3); g.fillStyle = '#b9ad8c'; for (let i = 0; i < n * 3; i++) g.fillRect(x0 - 8 + i * L / 3 + 4, 14, 6, 2);
    for (let i = 0; i < n; i++) { const x = x0 + L * i + L / 2, feita = i < c.feitas, it = C.itens[c.troca === i && !mudou ? c.antes : c.seq[i]], cor = '#2a2113', novo = c.troca === i && mudou && ve; if (novo) { g.fillStyle = OURO; g.beginPath(); g.arc(x, 41, 19 + Math.sin(agora / 70) * 2, 0, TAU); g.fill(); } if (ve || feita || c.fim) c.cena === 'telefone' ? texto(g, it, x, 42, 28, cor, 'center', 0) : figura(g, it, x, 41, 27); else texto(g, '?', x, 42, 26, i === c.feitas ? '#c0392b' : '#b9ad8c', 'center', 0); if (feita) texto(g, '✓', x + 13, 56, 14, '#2c8f5b', 'center', 3); }
    texto(g, ve ? mudou ? '“Ih, troca esse aqui!”' : c.cena === 'telefone' ? 'Decore...' : 'Pedido saindo...' : c.fim ? '' : 'Agora é com você!', 180, 88, 14, mudou && ve ? OURO : '#ffe5a0'); selo(g, c, agora, 180, 88, { critico: C.certo, fraco: C.errou }); if (!c.fim) tempo(g, ve ? 0 : (T - c.mostra_) / (c.ritmo - c.mostra_));
  }
};

// ================= empilhar: três andares, cada um em cima do outro =================
JOGOS.empilhar = {
  prepara(c, x) { c.andar = 0; c.pilha = [{ x: 180, l: 118 }]; c.blocos = [92, 66, 40]; c.x0 = 0; c.f = x.f; c.ritmo = 9000; c.dica = 'Empilhe os sócios: aperte quando o bloco estiver bem em cima do outro.'; },
  onde(c, t) { return 180 + Math.sin((t - (c.t0 || 0)) / (360 - c.andar * 50) + (c.andar % 2 ? Math.PI : 0) - Math.PI / 2) * 108; },
  toca(c, t) { const x = this.onde(c, t), b = c.pilha.at(-1), e = Math.abs(x - b.x), l = c.blocos[c.andar]; if (e > b.l / 2 + 6) { c.caiu = { x, l, y: 78 - c.andar * 25, em: performance.now() }; return true; } const v = e <= 6 * c.f ? 2 : e <= 20 * c.f ? 1 : 0; c.pontos = (c.pontos || 0) + v; c.pilha.push({ x: v === 2 ? b.x : x, l, v }); c.andar++; c.t0 = t; c.x.au?.beep?.(260 + c.andar * 130, 0.08, 'square', 0.08); return c.andar >= 3; },
  nota(c) { return c.andar < 2 ? 'fraco' : nota((c.pontos || 0) / 6, 0.8, 0.34); },
  desenha(g, c, agora, t) {
    const COR = ['#8a6420', '#c98a1c', '#f2b53a', '#ffe49a'], N = ['OTÁRIOS', 'SÓCIOS', 'AMIGOS', 'EU']; c.pilha.forEach((b, i) => { caixa(g, b.x - b.l / 2, 86 - i * 25, b.l, 22, 4, COR[i], 3); texto(g, N[i], b.x, 98 - i * 25, i === 3 ? 12 : 11, '#3a2408', 'center', 0); if (i && b.v === 2) texto(g, '★', b.x + b.l / 2 + 12, 98 - i * 25, 14, OURO); });
    if (!c.fim && c.andar < 3) { const x = this.onde(c, t), l = c.blocos[c.andar], y = 86 - (c.andar + 1) * 25; g.strokeStyle = '#ffffff44'; g.setLineDash([4, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(c.pilha.at(-1).x, 4); g.lineTo(c.pilha.at(-1).x, y + 22); g.stroke(); g.setLineDash([]); caixa(g, x - l / 2, y, l, 22, 4, COR[c.andar + 1], 3); texto(g, N[c.andar + 1], x, y + 12, 11, '#3a2408', 'center', 0); } if (c.caiu) { const k = clamp((agora - c.caiu.em) / 420); g.save(); g.translate(c.caiu.x, c.caiu.y + k * k * 60); g.rotate(k * 1.4); caixa(g, -c.caiu.l / 2, -10, c.caiu.l, 22, 4, VERM, 3); g.restore(); } selo(g, c, agora, 62, 30, { critico: 'RENDA EXTRA!', fraco: 'DESABOU!' });
  }
};

// ================= bumerangue: acertar na ida e pegar na volta =================
JOGOS.bumerangue = {
  prepara(c, x) { c.f = x.f; c.fase = 'mira'; c.ritmo = 6500; c.vai = 620; c.dica = c.cena === 'voo' ? 'Mergulhe quando ele estiver na mira. Aperte de novo na volta, para pousar.' : 'Jogue quando ele passar na mira. Aperte de novo para pegar a peruca na volta.'; c.w = sorte(520, 700); c.ph = Math.random() * 6; },
  alvo(c, t) { return 56 + Math.sin(t / c.w * 1.5 + c.ph) * 34; },
  toca(c, t) { if (c.fase === 'mira') { const e = Math.abs(this.alvo(c, t) - 56); c.ida = e <= 9 * c.f ? 2 : e <= 21 * c.f ? 1 : 0; c.t0 = t; c.y0 = this.alvo(c, t); c.fase = 'voa'; c.volta = c.vai * 2.35; c.x.au?.deslize?.(300, 900, 0.25, 'sine', 0.06); return false; } if (t - c.t0 < c.vai) return false; const e = Math.abs(t - c.t0 - c.volta); c.pego = e <= 105 * c.f ? 2 : e <= 230 * c.f ? 1 : 0; return true; },
  passo(c, dt, t) { return c.fase === 'voa' && t - c.t0 > c.volta + 300; }, nota(c) { return nota(((c.ida || 0) + (c.pego || 0)) / 4, 0.75, 0.5); },
  desenha(g, c, agora, t) {
    const T = c.fim ? c.tFim : t, voo = c.cena === 'voo', y = c.fase === 'mira' ? this.alvo(c, T) : c.y0; g.strokeStyle = '#8fd0ff'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(70, 56); g.lineTo(290, 56); g.stroke(); g.setLineDash([]); for (const [r, cor] of [[24, '#ffffff33'], [11, '#ffd34e66']]) bola(g, 306, 56, r, cor); rosto(g, c.x.rosto(c.x.inimigo), 281, y - 25, 50, c.fase !== 'mira' && c.ida ? OURO : '#54698a'); rosto(g, c.x.rosto(c.x.eu), 10, 32, 48, '#54698a');
    let x = 74, py = 56, gira = 0; if (c.fase === 'voa') { const k = (T - c.t0); gira = k / 60; if (k < c.vai) { x = 74 + (k / c.vai) * 218; py = 56 - Math.sin(k / c.vai * Math.PI) * 14; } else { const q = (k - c.vai) / (c.volta - c.vai); x = 292 - q * 218; py = 56 + Math.sin(clamp(q) * Math.PI) * 34; } } if (c.fase === 'voa') { g.strokeStyle = OURO; g.lineWidth = 3; g.beginPath(); g.arc(74, 56, 17 + Math.sin(agora / 80) * 2, 0, TAU); g.stroke(); }
    if (voo) figura(g, '🪽', x, py, 28, gira * 0.1); else { g.save(); g.translate(x, py); g.rotate(gira); g.fillStyle = K; g.beginPath(); g.ellipse(0, 0, 18, 12, 0, Math.PI, 0); g.lineTo(16, 7); g.lineTo(-18, 7); g.fill(); g.fillStyle = '#4a2f1c'; g.beginPath(); g.ellipse(0, 0, 15, 9.5, 0, Math.PI, 0); g.lineTo(13, 4); g.lineTo(-15, 4); g.fill(); g.strokeStyle = '#7a5230'; g.lineWidth = 2; for (const q of [-8, -1, 6]) { g.beginPath(); g.moveTo(q, -6); g.lineTo(q + 2, 3); g.stroke(); } g.restore(); }
    if (c.fase === 'voa' && !c.fim) texto(g, T - c.t0 < c.vai ? ['PASSOU LONGE', 'RASPOU', 'NA TESTA!'][c.ida] : 'PEGA A VOLTA!', 180, 98, 15, T - c.t0 < c.vai ? ['#ff9d8f', '#cfe9ff', OURO][c.ida] : '#ffe5a0'); selo(g, c, agora, 180, 98, { critico: voo ? 'POUSO PERFEITO!' : 'PLOFT! E VOLTOU!', bom: c.pego ? 'BOA!' : 'CADÊ A PERUCA?', fraco: 'VOOU LONGE...' });
  }
};

// ================= brinde: duas coisas se aproximam. Apertar quando encostarem =================
const CENAS_BRINDE = { copo: { a: '🥃', b: '🥃', dica: 'Aperte quando os copos se encostarem. Dois brindes!', certo: 'TIM-TIM!', errou: 'DERRAMOU' }, caneca: { a: '🍺', b: null, dica: 'Desça a caneca bem na hora em que ele chegar perto. Duas vezes!', certo: 'CLONC!', errou: 'ACERTOU O AR' }, abraco: { a: '🫲', b: '🫱', dica: 'Feche o abraço quando os braços se encontrarem. Duas vezes!', certo: 'APERTADO!', errou: 'ABRAÇOU O NADA' }, ambrosia: { a: '🍷', b: '🍷', dica: 'Brinde com os deuses quando as taças se encostarem. Duas vezes!', certo: 'EVOÉ!', errou: 'MOLHOU A TOGA' }, cubo: { a: '🧊', b: null, dica: 'Solte a bola quadrada quando ele chegar perto. Duas vezes!', certo: 'TÓC!', errou: 'ELA NÃO ROLA' } };
JOGOS.brinde = {
  prepara(c, x) { c.f = x.f; c.vezes = []; let t = 520; for (let i = 0; i < 2; i++) { const d = sorte(620, 1050); c.vezes.push({ t0: t, t: t + d, d, v: null }); t += d + 480; } c.ritmo = t; c.dica = CENAS_BRINDE[c.cena].dica; },
  toca(c, t) { const v = c.vezes.find(v => v.v === null); if (!v) return false; const e = Math.abs(t - v.t); if (t < v.t0) return false; v.v = e <= 62 * c.f ? 2 : e <= 160 * c.f ? 1 : 0; v.em = performance.now(); if (v.v) { c.x.au?.beep?.(1320, 0.22, 'triangle', 0.12); c.x.au?.beep?.(1760, 0.3, 'triangle', 0.07); } else c.x.au?.beep?.(150, 0.1, 'square', 0.07); return c.vezes.every(v => v.v !== null); },
  nota(c) { return nota(c.vezes.reduce((s, v) => s + (v.v || 0), 0) / 4, 0.75, 0.45); },
  desenha(g, c, agora, t) {
    const C = CENAS_BRINDE[c.cena], T = c.fim ? c.tFim : t, v = c.vezes.find(v => T < v.t + 330) || c.vezes[1], k = (T - v.t0) / v.d, dist = clamp(k < 1 ? (1 - clamp(k)) ** 1.3 : (k - 1) * 0.9, 0, 1) * 96, bate = v.em ? agora - v.em : 999; g.fillStyle = '#ffd34e22'; g.fillRect(150, 14, 60, 82); if (C.b) { figura(g, C.a, 180 - 19 - dist, 54, 44, bate < 160 ? 0.3 : 0.08); figura(g, C.b, 180 + 19 + dist, 54, 44, bate < 160 ? -0.3 : -0.08); } else { rosto(g, c.x.rosto(c.x.inimigo), 180 - 28 + dist * 1.4, 34, 56, bate < 260 && v.v ? OURO : '#54698a'); figura(g, C.a, 150 - (bate < 160 ? 0 : 26), 40 + (bate < 160 ? 10 : 0), 44, bate < 160 ? 0.9 : -0.2); }
    if (bate < 420 && v.v) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, q = bate / 420; bola(g, 180 + Math.cos(a) * 60 * q, 50 + Math.sin(a) * 40 * q, 4 * (1 - q), OURO); } if (bate < 420) texto(g, v.v ? C.certo : C.errou, 180, 14, 16, v.v === 2 ? OURO : v.v ? '#cfe9ff' : VERM); c.vezes.forEach((q, i) => bola(g, 170 + i * 20, 106, 4.5, q.v === 2 ? OURO : q.v === 1 ? '#8fd0ff' : q.v === 0 ? VERM : '#54698a', 1.5)); if (c.fim) selo(g, c, agora, 180, 90);
  }
};

// ================= dividir: cortar o lanche no meio, no olho =================
JOGOS.dividir = {
  prepara(c, x) { c.f = x.f; c.l = sorte(120, 200); c.xs = sorte(40, 320 - c.l); c.pos = 0; c.vel = sorte(1050, 1300); c.ritmo = 5200; c.dica = 'Corte o lanche bem no meio. No olho, sem régua.'; },
  onde: (c, t) => 24 + (1 - Math.cos(t / c.vel * Math.PI)) / 2 * 312, toca(c, t) { c.cortou = this.onde(c, t); c.parte = clamp((c.cortou - c.xs) / c.l); return true; },
  nota(c, t, fim) { if (fim || c.parte === undefined) return 'fraco'; const e = Math.abs(c.parte - 0.5); return e <= 0.045 * c.f ? 'critico' : e <= 0.15 * c.f ? 'bom' : 'fraco'; },
  desenha(g, c, agora, t) {
    caixa(g, 14, 82, 332, 16, 6, '#7a5230', 3); const k = c.fim ? clamp((agora - c.fim.em) / 200) * 11 : 0; const pao = (x0, x1, dx) => { if (x1 - x0 < 2) return; g.save(); g.beginPath(); g.rect(x0 + dx - (x0 === c.xs ? 6 : 0), 0, x1 - x0 + 12 * (x1 === c.xs + c.l ? 0.5 : 0) + (x0 === c.xs ? 6 : 0), 112); g.clip(); g.translate(dx, 0); const X = c.xs, L = c.l; caixa(g, X, 34, L, 22, 12, '#d9963f', 3); g.fillStyle = '#f0bb6a'; g.fillRect(X + 10, 37, L - 20, 5); g.fillStyle = '#fff2cf'; for (let i = 0; i < L / 16; i++) g.fillRect(X + 12 + i * 15, 44 + (i % 2) * 4, 4, 2.4); caixa(g, X + 2, 56, L - 4, 6, 3, '#7cc04a', 0); caixa(g, X + 2, 61, L - 4, 5, 2, '#ffd34e', 0); caixa(g, X + 1, 65, L - 2, 8, 3, '#8a4a26', 0); caixa(g, X, 72, L, 11, 6, '#d9963f', 2); g.restore(); };
    if (c.fim && c.parte > 0 && c.parte < 1) { pao(c.xs, c.cortou, -k); pao(c.cortou, c.xs + c.l, k); const p = Math.round(c.parte * 100); texto(g, `dele ${Math.max(p, 100 - p)}%`, p >= 50 ? (c.xs + c.cortou) / 2 - k : (c.cortou + c.xs + c.l) / 2 + k, 106, 13, OURO); texto(g, `seu ${Math.min(p, 100 - p)}%`, p >= 50 ? (c.cortou + c.xs + c.l) / 2 + k : (c.xs + c.cortou) / 2 - k, 106, 13, '#cfe9ff'); } else pao(c.xs, c.xs + c.l, 0);
    const x = c.cortou ?? this.onde(c, t), d = c.fim ? 34 * (1 - clamp((agora - c.fim.em - 120) / 200)) : 0; faca(g, x, 26 + d, 0); selo(g, c, agora, 180, 16, { critico: 'MEIO A MEIO!', bom: 'QUASE JUSTO', fraco: 'QUE METADE É ESSA?' });
  },
  mostra: 800
};

// ================= frutas: cortar no ar, menos a cebola =================
JOGOS.frutas = {
  prepara(c, x) { const n = 5, ceb = 1 + Math.floor(Math.random() * 4), F = misturar(['🍓', '🍌', '🥝', '🍍', '🍉', '🍇']); let t = 800; c.jan = 165 * x.f; c.lista = Array.from({ length: n }, (_, i) => { const p = { e: i === ceb ? '🧅' : F[i], ruim: i === ceb, t, x: sorte(110, 250), v: null }; t += sorte(520, 740); return p; }); c.ritmo = c.lista.at(-1).t + 420; c.dica = 'Corte cada fruta quando ela chegar na linha. A cebola, NÃO.'; },
  toca(c, t) { c.zas = performance.now(); const p = c.lista.filter(p => p.v === null).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (!p || Math.abs(p.t - t) > c.jan * 1.3) { c.erros = (c.erros || 0) + 1; return false; } const e = Math.abs(p.t - t); p.v = p.ruim ? -1 : e <= c.jan * 0.5 ? 2 : 1; p.em = c.zas; c.x.au?.ruido?.(0.08, 6500, 0.2); return false; },
  passo() { return false; }, nota(c) { const boas = c.lista.filter(p => !p.ruim); return nota((boas.reduce((s, p) => s + (p.v || 0), 0) - (c.lista.some(p => p.v === -1) ? 2.5 : 0) - (c.erros || 0) * 0.5) / (boas.length * 2), 0.78, 0.42); },
  desenha(g, c, agora, t) {
    const T = c.fim ? c.tFim : t; g.strokeStyle = '#ffd34e88'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(20, 36); g.lineTo(340, 36); g.stroke(); g.setLineDash([]); for (const p of c.lista) { const k = (T - p.t) / 760; if (k < -1 || k > 1.1) continue; const y = 36 + k * k * 96, q = p.em ? clamp((agora - p.em) / 420) : 0; if (p.v > 0) { for (const l of [-1, 1]) { g.save(); g.translate(p.x + l * (6 + q * 34), y + q * q * 60); g.beginPath(); g.rect(l < 0 ? -30 : 0, -30, 30, 60); g.clip(); figura(g, p.e, 0, 0, 38, l * q); g.restore(); } texto(g, p.v === 2 ? 'ZIP!' : 'zip', p.x, 14, 15, p.v === 2 ? OURO : '#cfe9ff'); } else { figura(g, p.e, p.x, y, 38, k * 1.4); if (p.v === -1) texto(g, 'ARDEU O OLHO!', p.x, 14, 13, VERM); } } if (c.zas && agora - c.zas < 170) { const q = (agora - c.zas) / 170; g.globalAlpha = 1 - q; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(30, 48); g.quadraticCurveTo(180, 30 - 8 * (1 - q), 330, 28); g.quadraticCurveTo(180, 38 + 5 * (1 - q), 30, 48); g.fill(); g.globalAlpha = 1; } caixa(g, 140, 98, 80, 16, 8, '#cfe3ff', 3); selo(g, c, agora, 180, 74, { critico: 'SALADA PRONTA!', fraco: 'VIROU SUCO' });
  }
};

// ================= cadarço: um corte em cada tênis (a conta é a mesma da laranja) =================
export function desenharCadarco(cv, c0, agora) {
  const c = preparar(cv), X = p => 32 + p * 296, cortes = c0.cortes, riscos = c0.riscos || []; caixa(c, 0, 92, 360, 20, 0, '#33435c');
  c0.zonas.forEach((z, i) => {
    const x = X(z), foi = cortes[i] > 0, vez = i === cortes.length, bo = c0.faixas.boa * 296, ou = c0.faixas.ouro * 296; c.fillStyle = K; c.beginPath(); c.moveTo(x - 50, 96); c.lineTo(x - 50, 56); c.quadraticCurveTo(x - 32, 46, x - 14, 52); c.quadraticCurveTo(x + 14, 72, x + 46, 74); c.quadraticCurveTo(x + 56, 82, x + 54, 96); c.fill(); c.fillStyle = i ? '#c0392b' : '#2b5fc0'; c.beginPath(); c.moveTo(x - 46, 88); c.lineTo(x - 46, 59); c.quadraticCurveTo(x - 30, 50, x - 16, 56); c.quadraticCurveTo(x + 12, 76, x + 42, 78); c.quadraticCurveTo(x + 50, 82, x + 50, 88); c.fill(); caixa(c, x - 48, 87, 100, 8, 3, '#fff');
    if (!foi && vez) { c.fillStyle = '#8fd0ff44'; c.fillRect(x - bo, 18, bo * 2, 74); c.fillStyle = '#ffd34e88'; c.fillRect(x - ou, 18, ou * 2, 74); }
    c.strokeStyle = K; c.lineWidth = 8; const laco = () => { c.beginPath(); if (foi) { c.moveTo(x - 6, 62); c.quadraticCurveTo(x - 26, 70, x - 30, 88); c.moveTo(x + 6, 64); c.quadraticCurveTo(x + 22, 74, x + 30, 90); } else { c.moveTo(x, 58); c.bezierCurveTo(x - 34, 26, x - 36, 66, x, 58); c.bezierCurveTo(x + 34, 26, x + 36, 66, x, 58); c.moveTo(x, 58); c.lineTo(x - 12, 78); c.moveTo(x, 58); c.lineTo(x + 12, 80); } c.stroke(); }; laco(); c.strokeStyle = CREME; c.lineWidth = 4; laco(); if (!foi) bola(c, x, 58, 5, CREME, 2);
  });
  riscos.forEach((r, i) => { const k = (agora - r.em) / 700; if (k < 1) texto(c, ['errou', 'clic', 'CLIC!'][cortes[i]], X(r.pos), 16, 16, [VERM, '#cfe9ff', OURO][cortes[i]]); }); const u = riscos.at(-1), k = u ? (agora - u.em) / 170 : 9; faca(c, X(c0.fim ? c0.fim.pos : c0.pos), 18 + (k < 1 ? Math.sin(k * Math.PI) * 34 : 0), k < 1 ? -0.1 : Math.sin(agora / 90) * 0.05);
}

// ================= fios: ligar cada cor na saída certa =================
const FIO = ['#ff5a4a', '#5ab0ff', '#ffd34e'];
JOGOS.fios = {
  setas: LADOS3,
  prepara(c, x) { c.saidas = misturar([0, 1, 2]); c.seq = Array.from({ length: x.longo ? 4 : 3 }, () => Math.floor(Math.random() * 3)); for (let i = 1; i < c.seq.length; i++) if (c.seq[i] === c.seq[i - 1]) c.seq[i] = (c.seq[i] + 1) % 3; c.feitas = 0; c.erros = 0; c.ritmo = (1500 + c.seq.length * 780) * Math.sqrt(x.f); c.dica = 'Ligue o fio da vez na saída da mesma cor.'; },
  seta(c, d, t) { const i = LADOS3.indexOf(d); if (c.saidas[i] !== c.seq[c.feitas]) { c.erros++; c.ruim = performance.now(); c.x.au?.ruido?.(0.12, 4200, 0.12); return c.erros >= 2; } (c.ligou ||= []).push([c.seq[c.feitas], i, performance.now()]); c.feitas++; c.x.au?.beep?.(500 + c.feitas * 120, 0.07, 'square', 0.06); return c.feitas >= c.seq.length; },
  nota(c, t) { return c.feitas < c.seq.length ? c.feitas >= c.seq.length - 1 && c.erros < 2 ? 'bom' : 'fraco' : !c.erros && t < c.ritmo * 0.72 ? 'critico' : 'bom'; },
  desenha(g, c, agora, t) {
    caixa(g, 8, 14, 344, 84, 8, '#3b4b2f', 3); g.strokeStyle = '#5d7a44'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20 + i * 60, 18); g.lineTo(20 + i * 60, 40); g.lineTo(44 + i * 60, 60); g.stroke(); } c.saidas.forEach((k, i) => { const x = 80 + i * 100; caixa(g, x - 24, 66, 48, 26, 5, '#17212c', 3); bola(g, x, 79, 9, FIO[k], 2); texto(g, ['◀', '▲', '▶'][i], x + 34, 80, 13, '#cfe3ff'); });
    for (const [k, i, em] of c.ligou || []) { g.strokeStyle = K; g.lineWidth = 9; const x = 80 + i * 100; g.beginPath(); g.moveTo(180, 24); g.quadraticCurveTo(x, 34, x, 72); g.stroke(); g.strokeStyle = FIO[k]; g.lineWidth = 5; g.stroke(); if (agora - em < 260) for (let j = 0; j < 6; j++) bola(g, x + Math.cos(j) * (agora - em) / 9, 74 + Math.sin(j * 2) * (agora - em) / 12, 2.6, '#fff2a8'); }
    if (!c.fim && c.feitas < c.seq.length) { const treme = c.ruim && agora - c.ruim < 200 ? Math.sin(agora / 12) * 4 : 0; bola(g, 180 + treme, 28, 15 + Math.sin(agora / 110) * 1.5, FIO[c.seq[c.feitas]], 4); g.strokeStyle = FIO[c.seq[c.feitas]]; g.lineWidth = 5; g.beginPath(); g.moveTo(180 + treme, 42); g.quadraticCurveTo(190, 52, 180 + Math.sin(agora / 200) * 10, 58); g.stroke(); c.seq.slice(c.feitas + 1).forEach((k, i) => bola(g, 226 + i * 20, 28, 6, FIO[k], 2)); tempo(g, t / c.ritmo, 104); } selo(g, c, agora, 180, 36, { critico: 'SEGUROU!', fraco: 'DEU CURTO!' });
  }
};
export function desenharJogo(cv, c, agora) { const J = JOGOS[c.tipo], g = preparar(cv); g.imageSmoothingEnabled = true; J.desenha(g, c, agora, agora - c.inicio); }

// ================= quem merece ter o nome gritado =================
// A faixa com o rosto e o nome é só para o golpe especial de cada um: a assinatura da história, os da torre no segundo grau e as relíquias. O resto sai sem anúncio.
const GRITA = new Set(['zoom', 'randandan', 'peruca', 'barril_rolando', 'sofrencia', 'combo', 'laranja', 'tvcabeca', 'cinco_manha', 'aneis', 'serie', 'justa', 'capa', 'narracao', 'cirurgia', 'ultimo', 'saque', 'matilha', 'quebra', 'bis', 'rodizio', 'alcool', 'beijo', 'cobertor', 'baile', 'bola_quadrada', 'ceviche', 'cade_braco', 'fusca', 'canhao', 'ambrosia', 'desfile', 'pausa', 'telhado', 'dormiu']);
export const ehEspecial = (id, g) => GRITA.has(id) || id.startsWith('gu_') || g?.raro === 'lendario';
