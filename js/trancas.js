// Trancas da torre: o que está trancado em cada andar, a conversa antes de abrir e o que tem nas salas.
// torre.d.trancas = { abertas, limpas, quebrados, treino: { tipo: 1 } } • run.mapa.trancas[id] = { aberta, sorte, forca, emperrou }
// O minigame fica em fechadura.js. Falhar nunca fecha um caminho: sempre dá para abrir na força, com prêmio pior.
import { sorteador, semear, gerarItem } from './gerador.js?v=51';
import { CERVEJAS, RAROS, beber, cabeGarrafa, garrafasDe } from './comida.js?v=51';
import { INGREDIENTES } from './masmorra_falas.js?v=51';
import { FECHADURAS, Fechadura, MAOS, grampos, maoDe } from './fechadura.js?v=51';
import * as T from './torre_telas.js?v=51';

const um = l => l[Math.floor(Math.random() * l.length)];
const conta = t => t.d.trancas ||= { abertas: 0, limpas: 0, quebrados: 0, treino: {} };
const perto = t => t.rpg.emCena.includes('pradola');
const doGrupo = t => t.rpg.d.equipe.includes('pradola');

// Que tranca este andar tem. O baú nem sempre tem; a sala trancada tem sempre a dela.
export const trancaDoBau = (chave, andar) => { const r = sorteador(semear(chave, 'tranca')); return r.chance(0.6) ? andar >= 8 && r.chance(0.4) ? 'tetra' : 'cadeado' : null; };
export const trancaDaSala = (chave, andar) => sorteador(semear(chave, 'trancaSala')).chance(Math.min(0.75, 0.1 + andar * 0.07)) ? 'tetra' : 'porta';

const TEXTOS = {
  bau: { nome: 'Baú trancado', abre: ['O cadeado é maior que o baú.', 'Tem um cadeado e um bilhete: “não insista”.', 'O cadeado foi polido. O baú, não.'], forca: ['O Gordão senta no baú. O baú desiste.', 'O Gordão convence o cadeado no ombro. Alguma coisa lá dentro fez “crec”.'] },
  sala: { nome: 'Porta trancada', abre: ['Uma porta sem placa. Do outro lado, silêncio de coisa boa.', 'A porta tem três avisos de “particular” e um de “sério”.', 'Alguém passou a chave por dentro e saiu por outro lugar.'], forca: ['O Gordão entra junto com a porta. Os dois caem do outro lado.', 'O Gordão pede licença com o ombro. A porta dá licença inteira.'] }
};
const DICA_PRADOCA = ['(clic) Deixa eu ver. Isso aqui é hobby. Eu tenho até medalha.', '(clic) Fechadura boa. Bom gosto do Filipo.', '(clic) Me dá dois minutos. Um para abrir, um para admirar.'];
const DICA_GORDAO = ['Na falta do Pradoca, vai de clipe de papel. O roteiro que se vire.', 'O Pradoca faz isso de olho fechado. Eu faço também. Sem querer.'];

// Abre uma tranca. Devolve false quando a turma deixou para lá. `fale` é a fala de quem está presente, de masmorra.js.
export async function destrancar(t, id, tipo, fale) {
  const j = t.jogo, q = t.run.mapa, L = (q.trancas ||= {})[id] ||= {}, X = TEXTOS[id]; if (L.aberta) return true;
  const com = perto(t), d = conta(t), mao = maoDe(d.abertas), op = [];
  if (!L.emperrou) op.push({ id: 'jeito', texto: com ? 'Pradoca, é com você' : 'Tentar com um clipe', nota: com ? `${FECHADURAS[tipo].nome} • ${grampos(true, mao)} grampos • ${MAOS[mao].nome}` : `${FECHADURAS[tipo].nome} • 3 clipes. Com o Pradoca no grupo é bem mais fácil` });
  op.push({ id: 'forca', texto: 'Abrir na força', nota: 'O grupo perde 10% da paciência, e o que tem dentro vem pior' }, { id: 'sair', texto: 'Deixar para lá', nota: 'Dá para voltar depois' });
  const e = await T.telaNpc(t, { nome: X.nome, sprite: com ? 'pradola' : 'rodrigo', abre: L.emperrou ? 'Tem um pedaço de grampo preso lá dentro. Com jeito não abre mais.' : um(X.abre), fala: L.emperrou ? 'Sobrou o ombro.' : um(com ? DICA_PRADOCA : DICA_GORDAO) }, op); j.ui.limpar();
  if (e === 'sair') return false;
  if (e === 'forca') {
    for (const m of t.rpg.d.ativos) t.rpg.d.hp[m] = Math.max(0.1, t.rpg.vida(m) - 0.1); L.aberta = L.forca = 1; L.sorte = -0.5; t.salvar(); j.audio?.impacto?.(); j.audio?.porta?.(); j.vibrar?.(120);
    await fale(t, [['narrador', um(X.forca)], ['pradola', um(['(clic) Tinha uma alternativa.', '(clic) Eu nem vou olhar. Coitada.'])]]); return true;
  }
  const r = await j.abrirMini(new Fechadura(j, { tipo, pradoca: com, longe: doGrupo(t), mao, turma: t.rpg.emCena, ensina: !j.flags.viuFechadura })); if (j.estado !== 'jogando' || !r) return false; j.flags.viuFechadura = true; d.quebrados += r.quebrou;
  if (!r.venceu) { L.emperrou = 1; t.salvar(); j.mostrarAviso('🔒 Acabaram os grampos. Agora só na força.', 3600); return destrancar(t, id, tipo, fale); }
  L.aberta = 1; L.sorte = (r.limpo ? 0.9 : 0.6) + (tipo === 'tetra' ? 0.4 : 0); contar(t, r); t.salvar();
  if (r.limpo) j.mostrarAviso(`🔓 Nenhum grampo quebrado: +${t.ganhar(5 + t.nivel)} 🍃`, 3600); return true;
}
// Cada fechadura aberta pelo Pradoca treina a mão dele.
function contar(t, r) {
  const d = conta(t), antes = maoDe(d.abertas); if (r.limpo) d.limpas++; if (!(t.run ? perto(t) : doGrupo(t))) return; d.abertas++; const M = MAOS[maoDe(d.abertas)]; if (maoDe(d.abertas) > antes) t.jogo.mostrarAviso(`🔑 Pradoca agora é ${M.nome}: ${M.ganho}`, 5600);
}

// ---- salas trancadas. `pecas` = [desenho, deslocamento em x, deslocamento em y] a partir do fundo da sala ----
export const SALAS_TRANCADAS = {
  achados: { nome: 'Achados e Perdidos', pecas: [['estante', -62, 0], ['mala', 14, 8], ['gaiola', 70, 6]], label: 'Mexer nos achados', falas: [['narrador', 'Uma placa: “ACHADOS E PERDIDOS”. Embaixo, menor: “mais achados do que perdidos”.'], ['rodrigo', 'Meu guarda-chuva de 2009!', 'arrepio'], ['narrador', 'Não era o dele. Ele levou mesmo assim.']] },
  camarim: { nome: 'O Camarim', pecas: [['sofa', -34, 6], ['lampiao', 52, 4], ['cama', 86, 40]], label: 'Usar o camarim', falas: [['narrador', 'Sofá, espelho com lâmpadas e um cartão na porta: “ATOR PRINCIPAL”. O nome foi riscado três vezes.'], ['rodrigo', 'Meu camarim. Eu SABIA que eu tinha um camarim.', 'convencido'], ['octaviano', 'Esse sofá é o que eu pedi em março.']] },
  despensa: { nome: 'A Despensa do Filipo', pecas: [['barril', -76, 6], ['panela', 0, 8], ['mesa', 74, 4]], label: 'Encher o isopor', falas: [['narrador', 'Prateleira, barril e um caderno de fiado. O maior devedor é o próprio Filipo.'], ['muriludo', 'Ninguém guarda queijo com tanto carinho sem motivo.'], ['rodrigo', 'O serviço de catering dessa produção estava trancado esse tempo todo?', 'confuso']] },
  adega: { nome: 'A Adega Particular', pecas: [['barril', -78, 6], ['barril', -26, 2], ['mesinha', 52, 12]], label: 'Provar com respeito', falas: [['narrador', 'Fresquinho, escuro e com cheiro de decisão ruim.'], ['danilo', 'Silêncio, por favor. Vocês estão numa igreja.', 'danilo_sommelier'], ['narrador', 'A turma tira o boné. Quem não tinha boné pegou um emprestado para tirar.']] },
  chaves: { nome: 'A Sala das Chaves', pecas: [['estante2', -60, 0], ['pedestal', 14, 12], ['estante2', 74, 0]], label: 'Olhar as chaves', falas: [['narrador', 'Todas as chaves da torre, penduradas e com etiqueta. Inclusive a desta porta.'], ['pradola', '(clic) Eu não quero falar sobre isso.'], ['rodrigo', 'Então essa cena toda era cortada se alguém procurasse a chave?', 'confuso']] }
};
export const salaDoAndar = chave => sorteador(semear(chave, 'qualSala')).um(Object.keys(SALAS_TRANCADAS));

// O prêmio de cada sala. Aberta com jeito, rende mais.
export async function premiarSala(t, qual) {
  const j = t.jogo, r = t.run, L = r.mapa.trancas?.sala || {}, jeito = !L.forca, sorte = L.sorte || 0, item = (extra = 0) => t.criarItem(gerarItem(t.sorteio('sala', extra), t.nivel, { sorte: Math.max(0, 1.2 + sorte + t.sorte()) })).id, ganhos = [`+${t.ganhar(8 + 2 * t.nivel)} 🍃`], achou = [], c = r.comida ||= {}, rr = t.sorteio('salaComida');
  const comida = n => { const l = []; for (let i = 0; i < n; i++) { const f = rr.um(Object.keys(INGREDIENTES)); c[f] = (c[f] || 0) + 1; l.push(INGREDIENTES[f][1]); } ganhos.push(l.join(' ')); };
  if (qual === 'achados') { achou.push(item()); if (jeito) achou.push(item(1)); }
  if (qual === 'camarim') { const k = jeito ? 0.5 : 0.25; t.rpg.curarGrupo(k); ganhos.push(`+${k * 100}% de paciência`); achou.push(item()); }
  if (qual === 'despensa') { comida(jeito ? 6 : 3); if (jeito && rr.chance(0.5)) { const f = rr.um(Object.keys(RAROS)); c[f] = (c[f] || 0) + 1; ganhos.push(`${RAROS[f][1]} raro`); } }
  if (qual === 'adega') {
    beber(r, jeito ? 60 : 30); ganhos.push('menos sede'); const cabe = cabeGarrafa(t.d) - garrafasDe(r), n = Math.min(cabe, jeito ? 2 : 1), G = r.garrafas ||= {}; for (let i = 0; i < n; i++) { const b = rr.um(Object.keys(CERVEJAS)); G[b] = (G[b] || 0) + 1; ganhos.push(`🍾 ${CERVEJAS[b].nome}`); } if (n <= 0) achou.push(item());
  }
  if (qual === 'chaves') { const n = jeito ? 2 : 1; r.dado = (r.dado || 0) + n; ganhos.push(`+${n} no dado do Cleitovisque`); if (jeito) achou.push(item()); }
  t.d.achados = achou; t.salvar(); j.audio?.moeda?.(); j.mostrarAviso(`${SALAS_TRANCADAS[qual].nome}: ${ganhos.join(', ')}`, 5200);
}

// ---- gavetas da biblioteca: treino, sem risco ----
export async function treinar(t) {
  const j = t.jogo, tem = doGrupo(t), d = conta(t);
  for (;;) {
    const mao = maoDe(d.abertas), prox = MAOS[mao + 1], e = await T.telaNpc(t, { nome: 'Gavetas com cadeado', sprite: tem ? 'pradola' : 'cleitovisque', abre: tem ? um(['(clic) Aqui é onde eu treino. O Cleitovisque sabe. Eu acho.', '(clic) Regra do hobby: só abre o que é seu ou o que deixaram abrir. Estas deixaram.']) : 'Estas gavetas estão trancadas desde a inauguração. Podem tentar. A chave eu engoli.', fala: tem ? `${MAOS[mao].nome} • ${d.abertas} aberta${d.abertas === 1 ? '' : 's'}.${prox ? ` Faltam ${prox.de - d.abertas} para ${prox.nome}.` : ''}` : '' },
      [...Object.entries(FECHADURAS).map(([id, F]) => ({ id, texto: F.nome, nota: d.treino[id] ? 'Já aberta. Só para treinar' : tem ? 'A primeira vez conta para a mão do Pradoca' : 'Treino' })), { id: 'sair', texto: 'Agora não', nota: '' }]); j.ui.limpar(); if (e === 'sair') return;
    const r = await j.abrirMini(new Fechadura(j, { tipo: e, pradoca: tem, mao, turma: tem ? t.rpg.emCena : ['rodrigo'], ensina: !j.flags.viuFechadura })); if (j.estado !== 'jogando' || !r) return; j.flags.viuFechadura = true;
    if (r.venceu && !d.treino[e]) { d.treino[e] = 1; contar(t, r); await t.contar('narrador', { cadeado: 'Dentro da gaveta: outro cadeado, menor, com um laço.', porta: 'Dentro da gaveta: um pão de queijo de data desconhecida. O Gordão não perguntou a data.', tetra: 'Dentro da gaveta: a chave da gaveta.' }[e]); } t.salvar();
  }
}
