// Prêmio com escolha: depois de luta forte, guardião, baú que morde e chefe, a turma vê três prêmios e leva um.
// run.escolhas = [{ tipo, sorte, min, andar, chave, trocas, ops }]. A fila fica no save: fechar o jogo no meio não perde nem troca o prêmio.
// Um dos três sempre combina com alguém do grupo: com o caminho (build) da pessoa ou, sem caminho, com o tipo de golpe dela.
import { sorteador, semear, gerarItem, gerarGolpe, gerarLacrado, melhorar, sortearRaridade, RARIDADES } from './gerador.js?v=54';
import { ITENS, MEMBROS } from './dados.js?v=54';
import { CAMINHOS } from './builds.js?v=54';
import { CERVEJAS, RAROS, cabeGarrafa, garrafasDe } from './comida.js?v=54';
import { INGREDIENTES } from './masmorra_falas.js?v=54';
import * as T from './torre_telas.js?v=54';

const TIPOS_COM_ESCOLHA = { forte: 1.2, guardiao: 0.8, mimico: 2.6, chefe: 3 };
export const temEscolha = tipo => tipo in TIPOS_COM_ESCOLHA;

// O que cada tema de caminho gosta de vestir.
const GOSTO = {
  porrada: ['atk', 'crit', 'raiva', 'execucao', 'primeiro', 'contra'],
  cuidado: ['cura', 'regen', 'hp', 'imune', 'coragemInicial'],
  muralha: ['def', 'hp', 'espinhos', 'reduzArea', 'janela'],
  truque: ['sorte', 'zoom', 'zoomCrit', 'janela', 'queima', 'erva', 'interrompe']
};
const ESPACOS_TORRE = ['mao', 'corpo', 'trambique'], DEGRAU = Object.keys(RARIDADES);
const peso = it => !it ? -1 : !it.raro ? 0 : 1 + DEGRAU.indexOf(it.raro) * 2 + (it.nivel || 0) * 0.6;
// O espaço em que a pessoa está mais mal vestida.
const espacoFraco = (t, m) => { const e = t.rpg.equipDe(m); return ESPACOS_TORRE.map(k => [k, peso(ITENS[e[k]])]).sort((a, b) => a[1] - b[1])[0][0]; };

// ---- montar os três ----
function sobMedida(t, r, E) {
  const ativos = t.rpg.d.ativos, com = ativos.filter(m => CAMINHOS[m]?.[t.rpg.caminho(m)]), quem = r.um(com.length ? com : ativos), C = com.length ? CAMINHOS[quem][t.rpg.caminho(quem)] : null;
  let raro = E.min || sortearRaridade(r, E.andar, E.sorte); if (raro === 'comum') raro = melhorar(raro); // precisa de dois efeitos para combinar com alguém
  const def = gerarItem(r, E.andar, { raro, espaco: espacoFraco(t, quem), gosto: C ? { efeitos: GOSTO[C.tema] } : { tipo: MEMBROS[quem].tipo } });
  return { k: 'item', def, quem, caminho: C?.nome || null };
}
// O terceiro prêmio muda conforme o que está faltando para a turma.
const OUTROS = {
  lacre: { icone: d => d.def.icone, nome: d => d.def.nome, desc: () => 'Fechado. O Cleitovisque abre na biblioteca e sai um item bom.', peso: () => 5, faz: (t, r, E) => ({ def: gerarLacrado(r, E.andar, E.andar >= 5 ? 2 : 1) }) },
  golpe: { icone: () => '🥋', nome: d => `Aula de ${d.def.nome}`, desc: d => `Golpe novo para uma pessoa, até o fim da subida. ${d.def.desc}`, peso: () => 4, faz: (t, r, E) => ({ def: gerarGolpe(r, E.andar, { raro: E.sorte > 2 ? 'epico' : null }) }) },
  cura: { icone: () => '🛋️', nome: () => 'Dez Minutos de Sofá', desc: () => 'O grupo recupera 40% da paciência agora.', peso: t => { const l = t.rpg.d.ativos, v = l.reduce((s, m) => s + t.rpg.vida(m), 0) / l.length; return v < 0.4 ? 14 : v < 0.65 ? 6 : 0; } },
  lanches: { icone: () => '🥡', nome: () => 'Sacola do Vizinho', desc: d => `${d.l.map(i => ITENS[i].nome).join(', ')}. O nome na sacola está borrado.`, peso: () => 3, faz: (t, r) => ({ l: Array.from({ length: 3 }, () => t.sortearLanche(r)) }) },
  despensa: { mapa: 1, icone: () => '🧺', nome: () => 'Cesta Sem Dono', desc: d => `Para a panela: ${d.l.map(f => (INGREDIENTES[f] || RAROS[f]).slice(0, 2).reverse().join(' ')).join(', ')}.`, peso: () => 3, faz: (t, r) => ({ l: [...r.varios(Object.keys(INGREDIENTES), 4), r.um(Object.keys(RAROS))] }) },
  garrafa: { mapa: 1, icone: () => '🍾', nome: d => `Garrafa de ${CERVEJAS[d.b].nome}`, desc: () => 'Gelada. Ninguém pergunta como ficou gelada aqui dentro.', peso: t => garrafasDe(t.run) >= cabeGarrafa(t.d) ? 0 : t.run.sede > 60 ? 6 : 2, faz: (t, r) => ({ b: r.um(Object.keys(CERVEJAS)) }) },
  dado: { mapa: 1, icone: () => '🎲', nome: () => 'Dado com Lábia', desc: () => '+2 no dado do Cleitovisque, para quando vocês caírem.', peso: t => (t.run.dado || 0) < 3 ? 3 : 0 }
};
function sortear(t, E) {
  const r = sorteador(semear(E.chave, 'escolha', E.trocas)), item = espaco => ({ k: 'item', def: gerarItem(r, E.andar, { sorte: E.sorte, raro: E.min && r.chance(0.3) ? melhorar(E.min) : E.min, espaco }) });
  const meu = sobMedida(t, r, E), livre = item(r.um(ESPACOS_TORRE.filter(e => e !== meu.def.espaco)));
  // Chefe solta três itens. Nas outras lutas o terceiro é uma ajuda.
  if (E.tipo === 'chefe') return r.varios([meu, livre, item(r.um(ESPACOS_TORRE))], 3);
  const k = r.peso(Object.entries(OUTROS).filter(([, o]) => !o.mapa || t.run.modo === 'mapa').map(([id, o]) => [id, o.peso(t)]));
  return r.varios([meu, livre, { k, ...OUTROS[k].faz?.(t, r, E) }], 3);
}
export function prepararEscolha(t, tipo, { sorte = 0, min = null, chave }) {
  const E = { tipo, sorte: TIPOS_COM_ESCOLHA[tipo] + sorte, min, andar: t.nivel, chave, trocas: 0 }; E.ops = sortear(t, E); (t.run.escolhas ||= []).push(E);
}

// ---- escolher ----
const precoTroca = E => (5 + 2 * E.andar) * (E.tipo === 'chefe' ? 2 : 1), valorNada = E => Math.round((6 + 2 * E.andar) * (E.tipo === 'chefe' ? 2.5 : 1));
const ABRE = {
  forte: ['O bicho deixou cair três coisas. Só dá tempo de pegar uma.', 'Duas dessas já têm dono. Ninguém disse quais.'],
  guardiao: ['Estava debaixo da raiz. A raiz solta uma e segura as outras.', 'O guardião guardava isso. Mal, mas guardava.'],
  mimico: ['Sobraram três coisas entre os dentes. A boca está fechando.', 'O baú cuspiu. É para escolher com o olho, não com a mão.'],
  chefe: ['O chefe estava sentado em cima disso o tempo todo.', 'Três caixas de veludo e uma regra: leva uma. A regra está assinada pelo Filipo.']
};
const verOutro = (d, O = OUTROS[d.k]) => ({ icone: O.icone(d), nome: O.nome(d), desc: O.desc(d) });
export async function escolherPremios(t) {
  await t.papeis.mostrar();
  while (t.run?.escolhas?.length) {
    const E = t.run.escolhas[0], fala = ABRE[E.tipo][E.chave % ABRE[E.tipo].length];
    const e = await T.telaPremio(t, { fala, chefe: E.tipo === 'chefe', ops: E.ops.map(d => d.k === 'item' ? d : { ...d, ...verOutro(d) }), troca: E.trocas ? null : precoTroca(E), nada: valorNada(E) });
    if (t.jogo.estado !== 'jogando' || t.run?.escolhas?.[0] !== E) return;
    if (e === 'troca') { if (!E.trocas && t.pagar(precoTroca(E))) { E.trocas++; E.ops = sortear(t, E); t.salvar(); } continue; }
    if (E.ops[e]?.k === 'golpe') { // só sai da fila depois que alguém aprende
      const g = E.ops[e].def, quem = await T.telaGolpe(t, g); if (!quem) continue; t.aprender(quem, g); t.run.escolhas.shift(); t.salvar(); continue;
    }
    t.run.escolhas.shift(); if (e === 'nada') { t.ganhar(valorNada(E), false); t.jogo.audio?.moeda?.(); } else levar(t, E.ops[e]); t.salvar();
  }
}
function levar(t, d) {
  const j = t.jogo, r = t.run, c = r.comida ||= {}, aviso = x => j.mostrarAviso(x, 3600);
  if (d.k === 'item' || d.k === 'lacre') { t.d.achados = [...(t.d.achados || []), t.criarItem(d.def).id]; return; }
  j.audio?.moeda?.();
  if (d.k === 'cura') { t.rpg.curarGrupo(0.4); aviso('O grupo recupera 40% da paciência.'); }
  else if (d.k === 'lanches') { for (const i of d.l) t.rpg.dar(i, 1); aviso(`Na mochila: ${d.l.map(i => ITENS[i].nome).join(', ')}`); }
  else if (d.k === 'despensa') { for (const f of d.l) c[f] = (c[f] || 0) + 1; aviso('A cesta inteira foi para o isopor.'); }
  else if (d.k === 'garrafa') { const G = r.garrafas ||= {}; G[d.b] = (G[d.b] || 0) + 1; aviso(`🍾 ${CERVEJAS[d.b].nome} no isopor.`); }
  else if (d.k === 'dado') { r.dado = (r.dado || 0) + 2; aviso('+2 no dado do Cleitovisque.'); }
}
