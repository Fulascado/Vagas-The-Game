// A enrolação do Octaviano: cada seta é um pedaço de uma mentira. Depois das setas, o adversário
// desconfia e pergunta sobre UM dos pedaços. Responder igual ao que ele contou dá crítico.
// Cada parte tem { pergunta, opcoes: [ícone, como sai na história, como sai na resposta] }.
const parte = (pergunta, ...opcoes) => ({ pergunta, opcoes });

const TEMAS = {
  historia: { partes: [
    parte('Peraí. QUEM?', ['👵', 'Minha sogra', 'A sogra'], ['🦷', 'Meu dentista', 'O dentista'], ['🔑', 'O porteiro', 'O porteiro'], ['🤡', 'Um palhaço', 'O palhaço'], ['🦆', 'Um pato', 'O pato'], ['👮', 'Um guarda', 'O guarda']),
    parte('Fez O QUÊ?', ['🐊', 'comprou um jacaré', 'Comprou jacaré'], ['🚌', 'perdeu um ônibus', 'Perdeu ônibus'], ['🌵', 'casou com um cacto', 'Casou com cacto'], ['🎺', 'engoliu uma corneta', 'Engoliu corneta'], ['🚽', 'alugou uma privada', 'Alugou privada']),
    parte('Mas ONDE foi isso?', ['🏢', 'no elevador', 'No elevador'], ['🧖', 'na sauna', 'Na sauna'], ['🎂', 'num aniversário', 'No aniversário'], ['🛒', 'no mercado', 'No mercado'], ['🏖️', 'na praia', 'Na praia']),
    parte('E acabou COMO?', ['🏆', 'e ganhou um troféu', 'Com troféu'], ['🧾', 'e pediu nota fiscal', 'Com nota fiscal'], ['😴', 'e dormiu em pé', 'Dormindo em pé'], ['👏', 'e foi aplaudido', 'Com aplausos'])
  ] },
  laudo: { antes: 'O senhor está com', partes: [
    parte('Eu estou com O QUÊ?', ['👻', 'alma gripada', 'Alma gripada'], ['🦵', 'joelho tímido', 'Joelho tímido'], ['👃', 'nariz vencido', 'Nariz vencido'], ['🧠', 'ideia encravada', 'Ideia encravada'], ['🦶', 'chulé interno', 'Chulé interno']),
    parte('Mas por causa de QUÊ?', ['🧾', 'de tanto boleto', 'Boleto'], ['👟', 'de dormir de tênis', 'Dormir de tênis'], ['🥟', 'por falta de pastel', 'Falta de pastel'], ['📱', 'de ouvir áudio longo', 'Áudio longo'], ['🐦', 'por praga de pombo', 'Praga de pombo']),
    parte('E o remédio é QUAL?', ['🥤', 'Tome caldo de cana', 'Caldo de cana'], ['🛏️', 'Fique deitado', 'Ficar deitado'], ['🧦', 'Troque de meia', 'Trocar de meia'], ['🎤', 'Cante no karaokê', 'Karaokê'], ['🧄', 'Cheire um alho', 'Cheirar alho']),
    parte('Até QUANDO, doutor?', ['🎄', 'até o Natal', 'Até o Natal'], ['⚽', 'até o fim do jogo', 'Fim do jogo'], ['🌧️', 'até chover', 'Até chover'], ['🍌', 'até a banana amadurecer', 'Banana madura'])
  ], ponto: 1 },
  documentario: { antes: 'É um filme sobre', partes: [
    parte('Um filme sobre O QUÊ?', ['🐌', 'um caracol', 'Um caracol'], ['🧱', 'um tijolo', 'Um tijolo'], ['🤫', 'o silêncio', 'O silêncio'], ['🚦', 'um semáforo', 'Um semáforo'], ['🥚', 'um ovo cozido', 'Um ovo']),
    parte('E dura QUANTO?', ['🕘', 'que dura nove horas', 'Nove horas'], ['⚡', 'que dura quatro segundos', 'Quatro segundos'], ['📅', 'que dura três feriados', 'Três feriados'], ['♾️', 'que não acaba', 'Não acaba']),
    parte('Mas QUEM paga isso?', ['🥖', ', pago pela padaria', 'A padaria'], ['🐈', ', pago por um gato', 'Um gato'], ['⛪', ', pago pela quermesse', 'A quermesse'], ['🦷', ', pago por um dentista', 'Um dentista'], ['👽', ', pago por um ET', 'Um ET']),
    parte('E passa ONDE?', ['🚇', 'e só passa no metrô', 'No metrô'], ['🧊', 'e só passa na geladeira', 'Na geladeira'], ['💇', 'e só passa no salão', 'No salão'], ['🛸', 'e só passa em Marte', 'Em Marte'])
  ] },
  peruca: { antes: 'Esta peruca era', partes: [
    parte('Era DE QUEM?', ['🐩', 'de um poodle', 'De um poodle'], ['🎤', 'de um cantor', 'De um cantor'], ['🧙', 'de um mago', 'De um mago'], ['🐴', 'de um cavalo', 'De um cavalo'], ['👵', 'da minha avó', 'Da avó']),
    parte('E ela faz O QUÊ?', ['🦷', ', morde', 'Morde'], ['⚡', ', dá choque', 'Dá choque'], ['🎵', ', canta baixinho', 'Canta baixinho'], ['💤', ', ronca', 'Ronca'], ['💃', ', dança', 'Dança']),
    parte('E come O QUÊ?', ['🧀', 'e só come queijo', 'Queijo'], ['🍝', 'e só come macarrão', 'Macarrão'], ['🧴', 'e só bebe xampu', 'Xampu'], ['🍌', 'e só come banana', 'Banana'], ['🧦', 'e só come meia', 'Meia']),
    parte('E voa QUANDO?', ['🌕', ', mas voa na lua cheia', 'Lua cheia'], ['🎂', ', mas voa em aniversário', 'Aniversário'], ['🌬️', ', mas voa quando venta', 'Quando venta'], ['😡', ', mas voa quando está brava', 'Quando brava'])
  ] }
};
const CAIU = ['Ah, tá. Faz sentido.', 'Nossa. Me arrepiei.', 'Agora eu acredito em tudo.', 'Coitado. Que história.', 'Eu ia jurar que era mentira!'];
const DUVIDOU = ['Ué. Não foi isso que você falou.', 'Mudou a história, hein?', 'Hmmm. Sei não.', 'Você gaguejou.'];
const TRAVOU = ['Você travou, amigo?', 'Esse silêncio foi estranho.'];
const um = l => l[Math.floor(Math.random() * l.length)];
export const LADOS = ['esquerda', 'cima', 'direita'];

// Uma mentira nova, com um pedaço por seta.
export function inventar(golpe, n) {
  const tema = TEMAS[golpe] || TEMAS.historia, partes = tema.partes.slice(0, n).map(p => ({ p, op: um(p.opcoes) }));
  return { antes: tema.antes || '', ponto: tema.ponto, partes, icones: partes.map(x => x.op[0]) };
}
// O que já foi contado, até o pedaço `ate`.
export function contada(m, ate) {
  if (!ate) return '';
  const t = m.partes.slice(0, ate).map((x, i) => (m.ponto === i - 1 ? '. ' : i && x.op[1][0] !== ',' ? ' ' : '') + x.op[1]).join('');
  return `${m.antes ? `${m.antes} ` : ''}${t}${ate < m.partes.length ? '...' : '.'}`;
}
// A desconfiança: três respostas, uma por lado, e só uma bate com a história.
export function desconfiar(m) {
  const { p, op } = um(m.partes), outras = p.opcoes.filter(o => o !== op).sort(() => Math.random() - 0.5).slice(0, 2);
  const lista = [op, ...outras].sort(() => Math.random() - 0.5);
  return { pergunta: p.pergunta, certa: LADOS[lista.indexOf(op)], opcoes: lista.map((o, i) => ({ lado: LADOS[i], icone: o[0], texto: o[2] })) };
}
export const reacao = (acertou, tempoAcabou) => um(acertou ? CAIU : tempoAcabou ? TRAVOU : DUVIDOU);
