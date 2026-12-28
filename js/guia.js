// Explica o que cada coisa da rua faz. Lê as ações da própria cena, então lugar novo já nasce explicado.
import { MISSOES, INIMIGOS, FORCAS } from './dados.js?v=54';

export const GUIA = {
  missao: { nome: 'Missão', icone: '!', cor: '#ffce4a', texto: 'Faz a história ou uma missão andar. Comece por aqui.' },
  briga: { nome: 'Encrenca', icone: '⚔', cor: '#ff6a5c', texto: 'Se chegar perto, ele vem falar com você. Dá para encarar ou tentar desviar.' },
  loja: { nome: 'Loja', icone: '🛒', cor: '#57b6ff', texto: 'Compra e vende com contos: lanches, cura e equipamentos.' },
  minigame: { nome: 'Minigame', icone: '🎮', cor: '#c58bff', texto: 'Um joguinho rápido. Ganhar dá contos, XP ou item.' },
  descanso: { nome: 'Descanso', icone: '❤', cor: '#5fd68a', texto: 'Recupera a paciência do grupo, que é a vida de vocês.' },
  conversa: { nome: 'Conversa', icone: '?', cor: '#e8edf5', texto: 'Só papo. A primeira vez costuma dar um pouco de XP.' },
  curiosidade: { nome: 'Curiosidade', icone: '?', cor: '#9fb0c6', texto: 'Objeto para examinar. Às vezes esconde contos ou um item. Nunca é obrigatório.' },
  lugar: { nome: 'Lugar', icone: '★', cor: '#f6c75b', texto: 'Leva para outra cena.' }
};
export const NA_LUTA = [
  ['🎮', '#ffe28a', 'Cada golpe, um jeito', 'O minijogo combina com o golpe: cantada é escolher a frase, conselho é escutar o amigo, laranja é faca. A linha em cima do quadro diz o que fazer. Golpe de cura também tem o dele: capriche e ele cura mais.'],
  ['👊', '#fffbe8', 'Balão do adversário', 'Mostra em quem ele vai bater nesta rodada. 💥 pega todo mundo, 🦇 pode rogar praga, 💘 pode encantar, 🔁 repete os mesmos alvos e 🔥 é de quem está furioso.'],
  ['🗿', '#ffce66', 'Dá para responder', 'A Cara de Paisagem puxa os golpes para o Gordão. Atordoar 💫 cancela o ataque. Derrubar quem ia bater também.'],
  ['📣', '#ffd84a', 'Deu Moral!', 'Crítico na fraqueza dá uma ação extra por rodada, e você escolhe quem age.'],
  ['🙈', '#ff8a5c', 'Pagou Mico', 'Golpe errado em cima de quem resiste dá um ataque a mais para ele.'],
  ['🥱', '#aab4c1', 'Essa eu já ouvi', 'Fortes e chefes enjoam depois de apanhar duas vezes na mesma fraqueza. Troque o tipo de golpe por um tempo.'],
  ['⚠️', '#e6d2ff', 'Golpe especial', 'Quase todo adversário tem um especial e avisa antes, com balão roxo e uma barra roxa embaixo da vida. Bata forte para esvaziar a barra e cortar o golpe. Atordoar 💫 e Água Benta também cortam, e Chinelo ou Laço equipados ajudam a esvaziar a barra. Na segunda fase eles avisam mais vezes.'],
  ['🎥', '#ffe28a', 'Câmera', 'O Cinegrafista filma de fora: não ocupa vaga e ninguém acerta ele. O botão da câmera, ao lado do Zoom, dá uma ação de graça por rodada: cegar alguém ou soltar o Zoom Dramático. Se ninguém pedir nada, ele só filma e o Zoom sobe.'],
  ['🎒', '#c9f7d6', 'Item grátis', 'O primeiro item da mochila em cada rodada não gasta a vez. O segundo gasta.'],
  ['🔥', '#ffb08a', 'Estados', '♨️ Queimado perde vida no fim da rodada (Pomada, Babador). 😵 Zonzo tem menos tempo para desviar. 😭 Chorando bate mais fraco. 🐻 Preso perde a vez. Chiclete e o Conselho do Pradola limpam quase tudo.'],
  ['🧄', '#fff3c4', 'Vampiro tem medo', 'Alho equipado aumenta o dano em vampiros e impede que eles suguem a sua vida. Água Benta arremessada queima vampiro e corta o especial dele.'],
  ['🌿', '#b4f58a', 'Estados da torre', '🌿 Erva-daninha dói mais a cada rodada. 🌱 Enraizado não faz esquiva perfeita. 🍄 Mofado se cura pela metade. 🎯 Marcado leva 30% a mais. Pomada tira os 🌿 e 🍄, Chiclete tira os 🌱 e 🎯, e o Conselho do Pradoca tira todos.'],
  ['🏺', '#ffc9a0', 'Colosso', 'Chefe gigante da torre. Toque na cabeça, no braço ou no corpo para mirar. Quebrar o braço-escudo tira a proteção do corpo, quebrar o braço forte acaba com o golpe mais pesado, e quebrar a cabeça deixa ele tonto. Cada parte quebrada rende prêmio.'],
  ['🎥', '#ffd9a0', 'Se o Gordão cair', 'Na torre, o resto do grupo segue lutando, e a queda só vem quando ninguém fica de pé. O Guaraná Ressuscita-Defunto levanta quem caiu. Na história, sem o Gordão a luta acaba.'],
  ['🧾', '#ddd2ff', 'Dono da Torre', 'Invade lutas do andar 3 em diante e fica 4 rodadas. Dá para fugir (85%), aguentar até ele ir embora ou bater: a vida que ele perde não volta, nem em outra subida.'],
  ['🪖', '#cfd6e2', 'Inimigo modificado', 'Na torre, o ícone em cima do inimigo diz o truque dele: 🪖 escudo, 🌵 espinhos, 🍀 se cura (fogo impede), 🧨 explode ao cair, 💎 bate forte e quebra fácil. A porta avisa antes.'],
  ['🎬', '#ffd34e', 'Papéis da torre', 'As builds de cada um só existem na torre. Aprenda duas habilidades do mesmo ramo, escolha o roteiro na aba Habilidades, junte 5 páginas (guardião, forte, chefe, sala trancada e segredo) e passe no ensaio na mesma subida. Vencer um chefe vestindo o papel abre a segunda parte. Os adversários crescem um pouco para cada papel vestido.'],
  ['📋', '#ff8ad8', 'Provas e noite', 'O quadro da biblioteca tem oito provas com condição e prêmio único: visual, golpe ou relíquia, que nunca se perdem. Depois de vencer o Filipo, dá para subir de noite: duas regras por andar, inimigos mais fortes e itens melhores.']
];
// Nome que cabe na plaquinha do mapa da cidade.
export const NOME_CURTO = { 'Casa do Gordão': 'Casa', 'Oz Cervejaria Nota Mil': 'Oz', 'Calçaralho Urbanoide': 'Calçadão', 'Rua Augusta': 'Augusta', 'Avenida da Arena': 'Arena', 'O Casarão': 'Casarão', 'Estação do Trem': 'Estação', 'Laje da Bia': 'Laje' };
const JOGOS = { trono: 'segurar a onda', sinuca: 'sinuca', danca: 'dancinha', pesca: 'pesca', hamburguer: 'montar hambúrguer', touro: 'touro mecânico', cantada: 'máquina de cantadas', cofre: 'abrir o cofre', duelo: 'duelo de DJ', antena: 'sintonizar a TV' };

const lidos = new WeakMap();
// Vasculha as ações de uma pessoa ou objeto uma única vez e guarda o resumo.
function ler(p) {
  const raiz = p.acaoCutscene || p.conversas; if (!raiz) return { flags: new Set() };
  if (lidos.has(raiz)) return lidos.get(raiz);
  const r = { flags: new Set(), loja: false, jogo: null, cura: false, cena: false, luta: false };
  const anda = o => {
    if (Array.isArray(o)) { o.forEach(anda); return; }
    if (!o || typeof o !== 'object') return;
    if (o.acao === 'set_flag' && o.valor !== false) r.flags.add(o.chave);
    for (const f of o.flagsVitoria || []) r.flags.add(f);
    if (o.acao === 'loja') r.loja = true;
    if (o.acao === 'minigame') r.jogo ||= o.id;
    if (o.acao === 'curar' || o.acao === 'hub') r.cura = true;
    if (o.acao === 'trocar_cena') r.cena = true;
    if (o.acao === 'batalha') r.luta = true;
    Object.values(o).forEach(anda);
  };
  anda(raiz); lidos.set(raiz, r); return r;
}
// Flags que ainda faltam nas missões abertas, mais as que abrem uma missão nova.
function pendentes(j) {
  const f = j.flags, r = new Set();
  for (const m of Object.values(MISSOES)) {
    if (f[m.feita] || (m.cap && m.cap !== j.capitulo)) continue;
    if (m.inicio && !f[m.inicio]) { r.add(m.inicio); continue; }
    r.add(m.feita); for (const [fl] of m.etapas) if (fl && !f[fl]) r.add(fl);
  }
  return r;
}
export function tipoDe(p, j) {
  if (p.guia) return p.guia; // o lugar já diz o que é
  if (p.adversario && j.combate?.aceitaAbordagem(p)) return 'briga';
  // No mapa, o lugar com pista da história também ganha o “!”.
  if (p.node) return p.status === 'liberado' && /^(pista|liberado)/i.test(p.statusLabel || '') ? 'missao' : 'lugar';
  if (p.missao) return 'missao';
  if (p.porta) return 'lugar';
  if (p.feito && j.flags[p.feito[0]]) return p.prop ? 'curiosidade' : 'conversa'; // `feito: [flag, rótulo]`: já resolvido
  const l = ler(p);
  if (j._pendAte !== j.relogioGuia) { j._pend = pendentes(j); j._pendAte = j.relogioGuia; }
  for (const f of l.flags) if (j._pend.has(f) && !j.flags[f]) return 'missao';
  if (p.loja || l.loja) return 'loja';
  if (l.jogo) return 'minigame';
  if (l.cura && !l.luta) return 'descanso';
  if (l.cena && p.prop) return 'lugar';
  return p.prop ? 'curiosidade' : 'conversa';
}
// Uma linha curta para o aviso que aparece ao chegar perto.
export function explicar(p, j) {
  const t = tipoDe(p, j);
  if (p.sobre) return p.sobre;
  if (p.porta) return '';
  if (p.node) return (p.statusLabel || '').replace(/^./, c => c.toUpperCase());
  if (p === j.mapa?.guia?.(j)) return '❗ Missão';
  if (t === 'briga') { const d = INIMIGOS[p.id]; if (!d) return 'Encrenca'; const f = FORCAS[d.forca || 1]; return `${f[0]} ${f[1]} • nível ${nivelDe(d, j.capitulo)}`; }
  if (t === 'missao') return '❗ Missão';
  if (t === 'loja') return '🛒 Loja';
  if (t === 'minigame') return `🎮 Minigame: ${JOGOS[ler(p).jogo] || 'surpresa'}`;
  if (t === 'lugar') return '🚪 Leva para outro lugar';
  if (t === 'descanso') return '❤ Dá para recuperar o grupo';
  return t === 'curiosidade' ? '🔎 Curiosidade (opcional)' : '💬 Conversa (opcional)';
}
// “💪 Forte • nível 6 (vocês: 4)”, com a cor de quanto isso preocupa.
export function avisoForca(def, j) {
  const [ic, nome] = FORCAS[def.forca || 1], n = nivelDe(def, j.capitulo), meu = j.rpg.d.nivel, falta = n - meu;
  return `<em class="forca ${falta >= 2 ? 'perigo' : falta >= 1 ? 'atento' : 'ok'}">${ic} ${nome} • nível ${n} <small>(vocês: ${meu}${falta >= 2 ? ', cuidado!' : ''})</small></em>`;
}
// Quem anda pela cidade inteira fica mais forte a cada capítulo.
export const nivelDe = (def, cap) => def.rua ? (def.nivel || 1) + Math.max(0, (cap || 2) - 2) * 4 : def.nivel || 1;
