// Comida e bebida na torre: as contas. As telas ficam em cozinha.js e banquete.js, a arte em comida_arte.js, e os nomes dos pratos em masmorra_falas.js.
//
// Durante a subida (run): barriga 0–100 (cheia é bom) • sede 0–100 (cheia é ruim) • prato, pratoEst, pratoNivel, tempero, bebida • chope { tipo, est } • garrafas { tipo: n }
// Para sempre (torre.d): receitas { prato: melhor estrela } • dominio { prato: estrelas somadas } • notas { prato: melhor nota da mesa }
import { PRATOS, INGREDIENTES, TEMPEROS, TAMBEM_CAI } from './masmorra_falas.js?v=54';

export const FORCA_ESTRELA = [1, 1, 1.25, 1.5]; // quanto rende o efeito do prato com 0, 1, 2 e 3 estrelas
export const NOME_EF = { hpPct: 'de paciência', atkPct: 'de ataque', def: 'de defesa', crit: 'de crítico', janela: 'de tempo para desviar', roubaVida: 'do dano volta como paciência', cura: 'de cura feita', regen: 'de paciência por rodada', espinhos: 'da pancada devolvida', zoom: 'de Zoom', sorte: 'de sorte no desvio' };
const numero = v => `${v > 0 ? '+' : '−'}${String(Math.abs(Math.round(v * 1000) / 10)).replace('.', ',')}%`;
export const linhasDe = ef => Object.entries(ef || {}).filter(([, v]) => v).map(([k, v]) => `${numero(v)} ${NOME_EF[k] || k}`);
export const juntar = (...l) => { const s = {}; for (const ef of l) for (const [k, v] of Object.entries(ef || {})) s[k] = (s[k] || 0) + v; return s; };
const vezes = (ef, n) => Object.fromEntries(Object.entries(ef || {}).map(([k, v]) => [k, v * n]));

// ================= pratos: jeito de fazer, o que atrapalha e a cerveja que combina =================
// modo: 'panela' (jogar e mexer) • 'grelha' (virar no ponto) • 'frigideira' (jogar para o alto) • 'gelado' (chacoalhar)
export const DETALHES = {
  'planta+planta': ['gelado', { atkPct: -0.03 }, 'trigo'], 'papelada+planta': ['frigideira', { janela: -0.02 }, 'pilsen'], 'assombracao+planta': ['panela', { atkPct: -0.03 }, 'trigo'], 'planta+vampiro': ['panela', { janela: -0.03 }, 'azeda'], 'maquina+planta': ['frigideira', { def: -0.03 }, 'ipa'],
  'papelada+papelada': ['frigideira', { janela: -0.03 }, 'pilsen'], 'assombracao+papelada': ['gelado', { hpPct: -0.03 }, 'azeda'], 'papelada+vampiro': ['grelha', { janela: -0.02 }, 'stout'], 'maquina+papelada': ['panela', { janela: -0.03 }, 'pilsen'], 'assombracao+assombracao': ['gelado', { def: -0.03 }, 'azeda'],
  'assombracao+vampiro': ['gelado', { atkPct: -0.02 }, 'azeda'], 'assombracao+maquina': ['gelado', { def: -0.03 }, 'stout'], 'vampiro+vampiro': ['grelha', { crit: -0.03 }, 'pilsen'], 'maquina+vampiro': ['grelha', { hpPct: -0.03 }, 'ipa'], 'maquina+maquina': ['panela', { hpPct: -0.03 }, 'stout'],
  'carne+carne': ['grelha', { janela: -0.05 }, 'ipa'], 'carne+planta': ['frigideira', { crit: -0.02 }, 'trigo'], 'carne+papelada': ['grelha', { janela: -0.03 }, 'pilsen'], 'assombracao+carne': ['gelado', { hpPct: -0.02 }, 'azeda'], 'carne+vampiro': ['grelha', { janela: -0.03 }, 'stout'], 'carne+maquina': ['frigideira', { def: -0.04 }, 'ipa'],
  'batata+batata': ['frigideira', { crit: -0.03 }, 'pilsen'], 'assombracao+batata': ['frigideira', { atkPct: -0.03 }, 'azeda'], 'batata+carne': ['panela', { janela: -0.03 }, 'stout'], 'batata+cebola': ['frigideira', { atkPct: -0.02 }, 'trigo'],
  'batata+linguica': ['frigideira', { janela: -0.04 }, 'pilsen'], 'batata+maquina': ['frigideira', { hpPct: -0.03 }, 'ipa'], 'batata+ovo': ['frigideira', { crit: -0.02 }, 'trigo'], 'batata+papelada': ['panela', { janela: -0.03 }, 'pilsen'],
  'batata+peixe': ['frigideira', { def: -0.03 }, 'pilsen'], 'batata+planta': ['gelado', { atkPct: -0.02 }, 'trigo'], 'batata+queijo': ['grelha', { janela: -0.03 }, 'stout'], 'batata+vampiro': ['grelha', { crit: -0.02 }, 'azeda'],
  'cebola+cebola': ['panela', { atkPct: -0.03 }, 'stout'], 'assombracao+cebola': ['gelado', { hpPct: -0.03 }, 'azeda'], 'carne+cebola': ['frigideira', { janela: -0.03 }, 'ipa'], 'cebola+linguica': ['frigideira', { janela: -0.03 }, 'pilsen'],
  'cebola+maquina': ['frigideira', { def: -0.03 }, 'ipa'], 'cebola+ovo': ['frigideira', { atkPct: -0.02 }, 'trigo'], 'cebola+papelada': ['gelado', { hpPct: -0.02 }, 'pilsen'], 'cebola+peixe': ['panela', { atkPct: -0.03 }, 'trigo'],
  'cebola+planta': ['gelado', { atkPct: -0.02 }, 'trigo'], 'cebola+queijo': ['grelha', { janela: -0.03 }, 'azeda'], 'cebola+vampiro': ['grelha', { def: -0.03 }, 'stout'], 'linguica+linguica': ['grelha', { janela: -0.05 }, 'ipa'],
  'assombracao+linguica': ['grelha', { def: -0.03 }, 'azeda'], 'carne+linguica': ['grelha', { janela: -0.05 }, 'ipa'], 'linguica+maquina': ['grelha', { hpPct: -0.03 }, 'stout'], 'linguica+ovo': ['frigideira', { janela: -0.03 }, 'stout'],
  'linguica+papelada': ['frigideira', { janela: -0.03 }, 'pilsen'], 'linguica+peixe': ['panela', { def: -0.03 }, 'trigo'], 'linguica+planta': ['panela', { crit: -0.02 }, 'pilsen'], 'linguica+queijo': ['grelha', { janela: -0.04 }, 'ipa'],
  'linguica+vampiro': ['grelha', { janela: -0.03 }, 'stout'], 'peixe+peixe': ['panela', { atkPct: -0.03 }, 'trigo'], 'assombracao+peixe': ['gelado', { hpPct: -0.03 }, 'azeda'], 'carne+peixe': ['grelha', { def: -0.03 }, 'stout'],
  'maquina+peixe': ['frigideira', { hpPct: -0.03 }, 'ipa'], 'ovo+peixe': ['gelado', { atkPct: -0.02 }, 'azeda'], 'papelada+peixe': ['panela', { crit: -0.03 }, 'pilsen'], 'peixe+planta': ['gelado', { atkPct: -0.03 }, 'trigo'],
  'peixe+queijo': ['grelha', { crit: -0.02 }, 'pilsen'], 'peixe+vampiro': ['frigideira', { def: -0.03 }, 'azeda'], 'queijo+queijo': ['panela', { janela: -0.04 }, 'azeda'], 'assombracao+queijo': ['gelado', { atkPct: -0.03 }, 'stout'],
  'carne+queijo': ['grelha', { janela: -0.04 }, 'ipa'], 'maquina+queijo': ['frigideira', { janela: -0.03 }, 'pilsen'], 'ovo+queijo': ['panela', { atkPct: -0.02 }, 'trigo'], 'papelada+queijo': ['grelha', { crit: -0.03 }, 'pilsen'],
  'planta+queijo': ['gelado', { atkPct: -0.02 }, 'trigo'], 'queijo+vampiro': ['grelha', { janela: -0.03 }, 'ipa'], 'ovo+ovo': ['frigideira', { crit: -0.03 }, 'trigo'], 'assombracao+ovo': ['panela', { atkPct: -0.03 }, 'azeda'],
  'carne+ovo': ['frigideira', { janela: -0.03 }, 'ipa'], 'maquina+ovo': ['gelado', { def: -0.03 }, 'stout'], 'ovo+papelada': ['frigideira', { atkPct: -0.02 }, 'pilsen'], 'ovo+planta': ['frigideira', { crit: -0.02 }, 'trigo'],
  'ovo+vampiro': ['gelado', { hpPct: -0.02 }, 'stout']
};
export const MODOS = { panela: ['Na panela', 'Jogar tudo e mexer no ponto do fogo'], grelha: ['Na grelha', 'Virar cada pedaço quando dourar'], frigideira: ['Na frigideira', 'Jogar para o alto e aparar no tempo'], gelado: ['No gelo', 'Chacoalhar no ritmo'] };
export const modoDe = k => DETALHES[k]?.[0] || 'panela';

// Ingrediente raro: só cai do bicho certo e só entra como tempero.
export const RAROS = {
  tomate: ['Tomate Brigão', '🍅', { espinhos: 0.12 }], cogumelo: ['Chapéu do Gerente', '🍄', { regen: 0.02 }], slime: ['Gelatina Falante', '🍮', { janela: 0.07 }],
  mimico: ['Língua de Baú', '👅', { sorte: 0.1 }], minotauro: ['Rabada do Labirinto', '🍖', { atkPct: 0.06 }], dragao: ['Pimenta de Dragão', '🌶️', { crit: 0.06 }],
  livro: ['Massa Folheada', '📖', { def: 0.04 }], espantalho: ['Milho do Espantalho', '🌽', { hpPct: 0.06 }], morcego: ['Asinha de Morcego', '🍗', { roubaVida: 0.02 }], esqueleto: ['Ossobuco Fitness', '🦴', { cura: 0.1 }]
};
export const nomeDe = f => (INGREDIENTES[f] || RAROS[f])?.[0] || f;
export const temperoDe = f => TEMPEROS[f] || RAROS[f]?.[2] || {};
export const ehRaro = f => !!RAROS[f];

// ================= nível da receita: cada estrela tirada nela conta =================
export const DEGRAUS = [0, 3, 7, 12, 18];
export const nivelDe = xp => DEGRAUS.filter(v => (xp || 0) >= v).length;
export const xpDe = (d, k) => d.dominio?.[k] ?? d.receitas?.[k] ?? 0; // save da versão 44 só tinha a melhor estrela
export const progresso = xp => { const n = nivelDe(xp), a = DEGRAUS[n - 1], b = DEGRAUS[n]; return b === undefined ? 1 : ((xp || 0) - a) / (b - a); };
const FORCA_NIVEL = n => 1 + 0.08 * ((n || 1) - 1);

// ================= cervejas =================
// A rodada na taverna vale até o próximo refúgio. A garrafa acompanha uma refeição.
export const CERVEJAS = {
  pilsen: { nome: 'Pilsen da Raiz', cor: '#f2c23c', espuma: '#fffbe8', ef: { janela: 0.07 }, desc: 'Leve, gelada e sem opinião.' },
  trigo: { nome: 'Trigo do Duende', cor: '#e8a94a', espuma: '#fff6dc', ef: { hpPct: 0.07 }, desc: 'Turva. Como o contrato dele.' },
  ipa: { nome: 'IPA do Dragão', cor: '#d9752c', espuma: '#ffeccc', ef: { atkPct: 0.08, def: -0.02 }, desc: 'Amarga e orgulhosa disso.' },
  stout: { nome: 'Stout do Porão', cor: '#3a2018', espuma: '#e6c79c', ef: { def: 0.05, janela: -0.03 }, desc: 'Dá para mastigar.' },
  azeda: { nome: 'Azeda do Conde', cor: '#d8506a', espuma: '#ffe4ea', ef: { crit: 0.06 }, desc: 'O Danilo diz que é de propósito.' }
};
export const HARMONIA = 0.25; // prato com a cerveja certa rende isto a mais
export const pedeCerveja = k => DETALHES[k]?.[2] || 'pilsen';

// ================= paladar: o que cada um ama e o que cada um engole =================
export const PALADAR = { // [o que ama], [o que não gosta]
  rodrigo: [['carne', 'linguica'], []], danilo: [['vampiro', 'cebola'], ['assombracao']], octaviano: [['papelada', 'ovo'], ['maquina']], lusga: [['planta', 'cebola'], ['papelada']], muriludo: [['carne', 'batata'], ['planta']],
  pradola: [['assombracao', 'peixe'], ['vampiro', 'cebola']], zelington: [['maquina', 'batata'], ['planta']], gato: [['carne', 'peixe'], ['planta']], cinegrafista: [['papelada', 'queijo'], ['maquina']]
};
const AMA = { atkPct: 0.04, hpPct: 0.04 }, ODEIA = { atkPct: -0.03 };
export function gostoDe(id, k, est = 1) { const [ama, odeia] = PALADAR[id] || [[], []], g = (k || '').split('+'); return g.some(f => ama.includes(f)) ? 'ama' : g.some(f => odeia.includes(f)) ? (est === 3 ? 'engole' : 'odeia') : 'ok'; }
// O que a pessoa diz do prato. Quem ama ou odeia um ingrediente com fala própria comenta ele, e não a comida em geral.
export function falasDe(id, k, g) { const t = PORQUE[id] || {}, l = (k || '').split('+').filter(f => t[f] && (g === 'ama' ? PALADAR[id][0] : g === 'ok' ? [] : PALADAR[id][1]).includes(f)); return l.length ? l.flatMap(f => t[f]) : COMENTARIOS[id]?.[g] || COMENTARIOS[id]?.ok || ['Hm.']; }
// Comida que alimenta o caminho (build) de cada um: [ingrediente, efeito só para a pessoa]. O outro ingrediente da mesma família também serve (TAMBEM_CAI).
export const DIETA = {
  rodrigo_fumante: ['planta', { cura: 0.15 }], rodrigo_bombado: ['carne', { atkPct: 0.08 }], rodrigo_cavaleiro: ['papelada', { def: 0.05 }], rodrigo_gala: ['assombracao', { crit: 0.06 }],
  cinegrafista_diretor: ['maquina', { zoom: 0.1 }], cinegrafista_paparazzi: ['papelada', { crit: 0.06 }], cinegrafista_documentarista: ['planta', { cura: 0.1 }],
  octaviano_medico: ['planta', { cura: 0.15 }], octaviano_golpista: ['papelada', { atkPct: 0.08 }], octaviano_ator: ['vampiro', { janela: 0.08 }],
  danilo_mestre: ['vampiro', { cura: 0.15 }], danilo_viking: ['carne', { atkPct: 0.08 }], danilo_fugitivo: ['maquina', { janela: 0.08 }],
  lusga_sofrencia: ['assombracao', { cura: 0.15 }], lusga_roqueiro: ['maquina', { atkPct: 0.08 }], lusga_artista: ['planta', { crit: 0.06 }],
  muriludo_competidor: ['carne', { roubaVida: 0.03 }], muriludo_chef: ['vampiro', { cura: 0.15 }], muriludo_churrasco: ['carne', { atkPct: 0.08 }],
  pradola_gala: ['assombracao', { crit: 0.06 }], pradola_laminas: ['carne', { crit: 0.07 }], pradola_terapeuta: ['planta', { cura: 0.15 }],
  zelington_tv: ['maquina', { crit: 0.06 }], zelington_dj: ['maquina', { atkPct: 0.08 }], zelington_tecnico: ['papelada', { def: 0.05 }],
  rodrigo_bochecha: ['ovo', { def: 0.05 }], octaviano_peruano: ['peixe', { cura: 0.15 }], danilo_braco: ['carne', { atkPct: 0.08 }], lusga_palhaco: ['queijo', { crit: 0.06 }], muriludo_pirata: ['peixe', { atkPct: 0.08 }], pradola_grego: ['queijo', { def: 0.05 }], zelington_vampiro: ['assombracao', { roubaVida: 0.03 }],
  gato_ninja: ['assombracao', { janela: 0.08 }], gato_rei: ['carne', { crit: 0.06 }], gato_colo: ['vampiro', { cura: 0.15 }]
};
export function dietaDe(rpg, id, k) { const c = rpg.caminho(id), D = c && DIETA[`${id}_${c}`]; return D && (k || '').split('+').some(f => f === D[0] || f === TAMBEM_CAI[D[0]]) ? D[1] : null; }

// ================= barriga e sede =================
export const barrigaDe = r => r?.barriga ?? 70;
export const sedeDe = r => r?.sede ?? 0;
// Faixas da barriga, da mais cheia para a mais vazia. `curto` é o que aparece no canto da tela e no alto da luta.
const FAIXAS = [
  [75, { nome: 'Barriga cheia', curto: '+8% força', ef: { hpPct: 0.08, atkPct: 0.08, regen: 0.01 }, tom: 'bom' }], [40, { nome: 'Sem fome', curto: '', ef: {}, tom: '' }],
  [20, { nome: 'Com fome', curto: '−12% força', ef: { atkPct: -0.12, janela: -0.05 }, tom: 'medio' }], [1, { nome: 'Roncando', curto: '−22% força', ef: { atkPct: -0.22, janela: -0.1, cura: -0.25 }, tom: 'baixo' }],
  [-1, { nome: 'Vendo pastel', curto: '−30% força', ef: { atkPct: -0.3, janela: -0.12, cura: -0.4 }, tom: 'baixo', cansa: 0.08 }]
];
const SEDES = [[80, { nome: 'Sede de sábado', curto: '−8% crítico', ef: { crit: -0.08, janela: -0.1, atkPct: -0.08 }, tom: 'baixo' }], [45, { nome: 'Boca seca', curto: '−5% crítico', ef: { crit: -0.05, janela: -0.06 }, tom: 'medio' }], [-1, { nome: 'Sem sede', curto: '', ef: {}, tom: '' }]];
export const estadoBarriga = r => FAIXAS.find(([v]) => barrigaDe(r) >= v)[1];
export const estadoSede = r => SEDES.find(([v]) => sedeDe(r) >= v)[1];
const limite = v => Math.max(0, Math.min(100, v));
// A subida rápida, por cartas, não tem refúgio: lá não existe fome nem sede.
export const temMesa = r => !!r && r.modo !== 'rapida';
export function depoisDeLutar(t, tipo, rodadas = 3) {
  const r = t.run; if (!temMesa(r)) return; const antes = [estadoBarriga(r).nome, estadoSede(r).nome], calma = confraria(t.d) >= 1 ? 0.8 : 1;
  r.barriga = limite(barrigaDe(r) - ({ chefe: 13, guardiao: 9, forte: 9 }[tipo] || 6) * calma); r.sede = limite(sedeDe(r) + 2 + Math.min(6, Math.max(0, rodadas - 1)));
  // Barriga no zero: lutar em jejum cansa todo mundo.
  const cansa = estadoBarriga(r).cansa; if (cansa) { for (const m of t.rpg.d.ativos) t.rpg.d.hp[m] = Math.max(0.1, t.rpg.vida(m) - cansa); if (antes[0] === estadoBarriga(r).nome) t.jogo.mostrarAviso('🍖 Lutar em jejum cansa: o grupo perde 8% da paciência.', 3600); }
  avisar(t, antes);
}
export function andou(t) { const r = t.run; if (!r) return; const antes = [estadoBarriga(r).nome, estadoSede(r).nome]; r.barriga = limite(barrigaDe(r) - 8 * (confraria(t.d) >= 1 ? 0.8 : 1)); avisar(t, antes); }
export function encher(r, v) { r.barriga = limite(barrigaDe(r) + v); }
export function beber(r, v) { r.sede = limite(sedeDe(r) - v); }
const RONCO = {
  'Com fome': '🍖 A barriga da turma roncou: −12% de força e menos tempo para desviar. Procurem uma panela.', Roncando: '🍖 A turma ronca mais alto que os bichos: −22% de força, e as curas rendem menos.',
  'Vendo pastel': '🍖 O Murilo está vendo pastel na parede. −30% de força, e cada luta cansa o grupo. COMAM.', 'Barriga cheia': '🍖 Barriga cheia: +8% de força e de paciência, e o grupo se recupera um pouco por rodada.',
  'Boca seca': '🍺 Bateu a sede: −5% de crítico e menos tempo para desviar. Isso é caso de taverna.', 'Sede de sábado': '🍺 Sede de sábado. O Danilo está vendo caneca em tudo. Achem uma taverna.'
};
// Etiquetas do alto da luta, para ninguém apanhar sem saber por quê.
export function etiquetasDaMesa(r) { if (!temMesa(r)) return ''; return [['🍖', estadoBarriga(r)], ['🍺', estadoSede(r)]].filter(([, e]) => e.curto).map(([ic, e]) => `<span class="luta-evento mesa-${e.tom}">${ic} <b>${e.nome}</b> <small>${e.curto}</small></span>`).join(''); }
// Andando com fome, de vez em quando alguém reclama. `agora` em ms.
const RONCOS = { medio: ['(rooonc)', 'Alguém trouxe lanche?', 'Isso foi um bicho ou foi o Gordão?', 'Eu comeria esse tapete.'], baixo: ['(ROOOOONC)', 'Eu vi um pastel. Ele acenou.', 'Aquela parede parece queijo.', 'Meu estômago pediu demissão.'] };
let proximoRonco = 0;
export function roncar(j, agora) {
  const r = j.torre?.run, tom = temMesa(r) && estadoBarriga(r).tom; if (!RONCOS[tom]) { proximoRonco = agora + 9000; return; } if (agora < proximoRonco || j.textoFlutuante) return;
  proximoRonco = agora + (tom === 'baixo' ? 17000 : 28000); const l = RONCOS[tom]; j.textoFlutuante = { texto: l[Math.floor(Math.random() * l.length)], inicio: agora }; j.audio?.beep?.(70, 0.34, 'sawtooth', 0.05); window.setTimeout(() => j.audio?.beep?.(54, 0.26, 'sawtooth', 0.05), 210);
}
// Come sem cozinhar: um ingrediente cru engana a fome, e só.
export const CRU = 14;
export function comerCru(r, f) { if (!r.comida?.[f]) return false; if (!--r.comida[f]) delete r.comida[f]; encher(r, CRU); return true; }
function avisar(t, antes) { const r = t.run, agora = [estadoBarriga(r).nome, estadoSede(r).nome]; agora.forEach((n, i) => { if (n !== antes[i] && RONCO[n]) t.jogo.mostrarAviso(RONCO[n], 4600); }); }

// ================= o que tudo isso faz na luta =================
export function efeitoDoPrato(r) {
  if (!PRATOS[r?.prato]) return null; const k = r.prato, f = (FORCA_ESTRELA[r.pratoEst] || 1) * FORCA_NIVEL(r.pratoNivel) * (r.bebida && r.bebida === pedeCerveja(k) ? 1 + HARMONIA : 1);
  // Prato servido antes da versão 45 não tem nível guardado: continua sem o lado ruim que ele não tinha.
  return juntar(vezes(PRATOS[k][2], f), r.pratoNivel ? contraDe(k, r.pratoEst) : null, temperoDe(r.tempero));
}
export const contraDe = (k, est) => vezes(DETALHES[k]?.[1], est === 3 ? 0.5 : 1);
export const ajudaDe = (k, est, nivel, bebida) => vezes(PRATOS[k][2], (FORCA_ESTRELA[est] || 1) * FORCA_NIVEL(nivel) * (bebida && bebida === pedeCerveja(k) ? 1 + HARMONIA : 1));
export const efeitoDoChope = r => r?.chope ? vezes(CERVEJAS[r.chope.tipo]?.ef, [1, 0.8, 1, 1.25][r.chope.est || 2]) : null;
export const efeitoDoGosto = g => g === 'ama' ? AMA : g === 'odeia' ? ODEIA : null;
export function efeitosDaMesa(t, id) {
  const r = t.run; if (!temMesa(r)) return []; const l = [efeitoDoPrato(r), efeitoDoChope(r), estadoBarriga(r).ef, estadoSede(r).ef];
  if (id === 'danilo') l.push(estadoSede(r).ef); // com sede, o Danilo sofre em dobro
  if (r.prato && r.pratoNivel) l.push(efeitoDoGosto(gostoDe(id, r.prato, r.pratoEst)), dietaDe(t.rpg, id, r.prato));
  return l.filter(ef => ef && Object.keys(ef).length).map(ef => ({ ef }));
}

// ================= Confraria: o clube que janta junto todo mês =================
export const DEGRAUS_CONFRARIA = [[7, 'Estômago Treinado', 'a barriga esvazia 20% mais devagar'], [14, 'Isopor da Confraria', 'cabe uma garrafa a mais'], [21, 'Mesa Cativa', 'todo prato sai com pelo menos 2 estrelas'], [40, 'Fornecedor de Confiança', 'cada luta rende um ingrediente a mais']];
export const receitasDe = d => Object.keys(d.receitas || {}).filter(k => PRATOS[k]).length;
export const confraria = d => DEGRAUS_CONFRARIA.filter(([n]) => receitasDe(d) >= n).length;
export const cabeGarrafa = d => confraria(d) >= 2 ? 3 : 2;
export const garrafasDe = r => Object.values(r?.garrafas || {}).reduce((a, b) => a + b, 0);
export function servir(t, p) {
  const r = t.run, d = t.d, c = r.comida ||= {}, xpAntes = xpDe(d, p.prato), antes = confraria(d), novo = !d.receitas?.[p.prato];
  for (const f of p.usa) if (!--c[f]) delete c[f];
  const est = Math.max(p.est, confraria(d) >= 3 ? 2 : 1); (d.dominio ||= {})[p.prato] = xpAntes + est; (d.receitas ||= {})[p.prato] = Math.max(d.receitas[p.prato] || 0, est);
  const nivel = nivelDe(d.dominio[p.prato]); Object.assign(r, { prato: p.prato, pratoAndar: r.andar, pratoEst: est, pratoNivel: nivel, tempero: p.tempero, bebida: null }); encher(r, [0, 45, 60, 80][est]);
  return { ...p, est, novo, xpAntes, xp: d.dominio[p.prato], nivelAntes: nivelDe(xpAntes), nivel, subiu: confraria(d) > antes ? DEGRAUS_CONFRARIA[confraria(d) - 1] : null };
}
// Nota que cada um dá no fim da janta, de 0 a 10.
export function notaDe(id, k, est, harmonizou) { const g = gostoDe(id, k, est), sorte = Math.round(Math.random() * 2) / 2; return Math.max(1, Math.min(10, [0, 5, 7, 8.5][est] + (g === 'ama' ? 1.5 : g === 'odeia' ? -2.5 : g === 'engole' ? -0.5 : 0) + (harmonizou ? 0.5 : 0) + (id === 'rodrigo' ? 0.5 : 0) + sorte - 0.5)); }

// ================= falas da mesa =================
export const COMENTARIOS = {
  rodrigo: { ama: ['Quem fez a comida desse filme merece um prêmio. E um aumento. E outro prato.', 'Eu não choro. Isso é gordura saindo pelo olho.', 'Corta! Não, continua. Eu quero mais uma tomada. E mais um pedaço.'], ok: ['Comida cenográfica boa é essa que dá pra comer.', 'Eu comeria de novo. Eu vou comer de novo.', 'Nota dez pela quantidade. A qualidade a gente vê depois.'] },
  danilo: { ama: ['Alho! Isso é petisco de boteco raiz. Cadê a gelada?', 'Fechei os olhos e ouvi um garçom de regata.'], ok: ['Comida boa é a que dá sede. Essa deu.', 'Tem notas de fumaça, terra e perigo.'], odeia: ['Está aguado. Eu sei o que é aguado. Eu sou profissional.', 'Falta corpo. Falta álcool, principalmente.'], engole: ['Eu ia reclamar. Aí provei. Continuo sem cerveja, mas calado.'] },
  octaviano: { ama: ['Eu conheço o chef. Ele aprendeu comigo, em Paris.', 'Tem carimbo. Comida com procedência é outra coisa.'], ok: ['Já comi melhor em Viena. Mentira. Nunca fui a Viena.', 'Eu daria cinco estrelas, se me pagassem quatro.'], odeia: ['Isto tem gosto de motor. Eu sei porque já vendi um pra comer.', 'Como médico, eu proíbo. Como Octaviano, eu repito.'], engole: ['Gosto de motor. De motor importado.'] },
  lusga: { ama: ['Verdinho... Isso dá uma música. Em dó. Dó de quem não comeu.', 'Tem gosto de casa de vó. De vó hippie.'], ok: ['Comeria ouvindo Raça Negra.', 'Tá gostoso, tá triste, tá perfeito.'], odeia: ['Tem gosto de fila de banco, mano.', 'Mastiguei um protocolo. Ele resistiu.'], engole: ['Tem gosto de fila de banco... mas é a fila preferencial.'] },
  muriludo: { ama: ['EU POSSO COMER O PRATO? O prato mesmo, a louça.', 'Quem não for terminar levanta a mão. Agora abaixa. Já comi.'], ok: ['Bom. Quando sai o segundo turno?', 'Tá aprovado. Eu aprovo tudo, mas esse eu aprovo rindo.'], odeia: ['Tem folha. Por que tem folha? O que a folha fez pra gente?', 'Eu como. Mas quero que conste em ata.'], engole: ['Tinha folha e eu nem percebi. Me enganaram. Obrigado.'] },
  pradola: { ama: ['Geladinho... igual ao coração de quem não me respondeu.', 'Se alguém me fizesse isso num primeiro encontro, eu casava.'], ok: ['Comida boa cura quase tudo. Quase.', 'Eu dividiria com alguém. Com uma pessoa só.'], odeia: ['Alho, gente? E se eu encontrar alguém hoje?', 'Pronto. Mais um sábado sem beijo.'], engole: ['Fiquei com bafo e não me arrependo.'] },
  zelington: { ama: ['Isso aqui pega até canal de fora.', 'Grave encorpado, agudo crocante. Mixagem perfeita.'], ok: ['Sinal bom. Sem chiado.', 'Eu rebobinava e comia de novo.'], odeia: ['Mato no prato é interferência.', 'Perdi o sinal na segunda garfada.'], engole: ['Era mato, mas em alta definição.'] },
  gato: { ama: ['Miau. (Tradução: ele aceita. Pela primeira vez.)', '(O gato lambe o prato e olha para o seu.)'], ok: ['(O gato cheira, pensa e empurra o copo da mesa.)', 'Miau. (Tradução: já comeu pior. Em casa.)'], odeia: ['(O gato enterra o prato com a pata.)'], engole: ['(O gato finge que não gostou. O prato está vazio.)'] },
  cinegrafista: { ama: ['Ninguém toca! Deixa eu filmar primeiro. ...Pronto. Era só o meu.', 'Essa luz, esse vapor... eu devia ter feito gastronomia.'], ok: ['Ficou bem no enquadramento. E no estômago.'], odeia: ['Na câmera estava melhor.'], engole: ['Na câmera estava melhor. Mas não muito.'] }
};
// Falas para um ingrediente certo.
const PORQUE = {
  rodrigo: { linguica: ['Isso é carne com figurino. E que figurino.', 'Um metro e meio de linguiça. O orçamento desse filme é uma loucura.'] },
  danilo: { cebola: ['Cebola na chapa é o perfume oficial do boteco.', 'Se tivesse balcão, eu já estava encostado nele.'] },
  octaviano: { ovo: ['Ovo de gárgula? Já vendi. A dúzia vinha com onze.', 'Eu ensinei esse ovo a ficar assim.'] },
  lusga: { cebola: ['Chorei. Foi a cebola. Foi a cebola e 2009.', 'Essa cebola me entende.'] },
  muriludo: { batata: ['Batata. A amiga que nunca me abandonou.', 'Eu contei as batatas. Tinha para todo mundo. Tinha.'] },
  pradola: { peixe: ['Peixe com vista para o mar. Falta o mar. Falta a companhia também.', 'Eu também sou de peixes. Isso é canibalismo?'], cebola: ['Cebola, gente. Ou é bafo ou é choro. Hoje é os dois.'], vampiro: ['Alho, gente? E se eu encontrar alguém hoje?'] },
  zelington: { batata: ['Batata crocante. Dá para samplear essa mordida.', 'Crec. Crec. Alguém gravou esse crec?'] },
  gato: { peixe: ['Miau. (Tradução: até que enfim alguém leu o cardápio certo.)', '(O gato comeu o peixe. O seu também.)'] },
  cinegrafista: { queijo: ['Olha esse fio de queijo. Ninguém corta. Nem a cena, nem o queijo.', 'Close no queijo. Mais perto. Encostei. Está quente.'] }
};
export const BRINDES = [[['danilo', 'Senhores, isto não é uma parada. Isto é uma reunião da Confraria.', 'danilo_sommelier'], ['rodrigo', 'Ata da reunião: bebemos.', 'cafe']], [['octaviano', 'Um brinde a quem está pagando!', 'octaviano_manipulador'], ['rodrigo', 'Quem está pagando?', 'confuso'], ['octaviano', 'Um brinde!']], [['pradola', 'À gente. Que nunca acertou um lugar de primeira.'], ['rodrigo', 'E nunca saiu com fome.', 'convencido']], [['muriludo', 'Tem porção? Não estou pedindo. Estou perguntando pedindo.', 'murilo_rindo'], ['danilo', 'Líquido também é porção.', 'danilo_sommelier']], [['lusga', 'Esse aqui é por todos os bares que fecharam.'], ['zelington', 'E pelos que a gente fechou.', 'zel_rindo']], [['rodrigo', 'Todo mês a gente escolhe um lugar novo. Esse mês capricharam no cenário.', 'convencido'], ['danilo', 'E o chope é de verdade. Eu testei. Quatro vezes.', 'danilo_sommelier']]];

// Dois medidores no canto da tela, só dentro da torre.
export function hudDaMesa(r) { const b = estadoBarriga(r), s = estadoSede(r), um = (icone, v, e, cls) => `<i class="${cls} ${e.tom}" title="${e.nome}"><span>${icone}</span><u><em style="width:${v}%"></em></u><small>${e.nome}</small>${e.curto ? `<b>${e.curto}</b>` : ''}</i>`; return `<div class="hud-mesa" role="button" tabindex="-1" data-mesa title="Beliscar um ingrediente">${um('🍖', barrigaDe(r), b, 'barriga')}${um('🍺', sedeDe(r), s, 'sede')}</div>`; }
