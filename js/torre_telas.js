// Telas da torre. Cada função devolve uma promessa com a escolha do jogador. As regras ficam em torre.js.
import { vitrine } from './papeis_roupas.js?v=54';
import { ITENS, MEMBROS, ESPACOS, TIPOS, GOLPES } from './dados.js?v=54';
import { esc, efeitosTexto, iconeItem, ehToque } from './telas.js?v=54';
import { iconeTorre, carregarItensTorre } from './itens_torre.js?v=54';
import { RARIDADES, MODIFICADORES, FAMILIAS, PORTAS, REGRAS_ANDAR, LIVROS, LACRES, SALAS, NOITE, REGRAS_NOITE, ehChefe } from './gerador.js?v=54';
import { RELIQUIAS, GOLPES_UNICOS } from './provas.js?v=54';
import { SKINS } from './skins.js?v=54';
import { PAGINAS, papelPor } from './papeis.js?v=54';
import { CAMINHOS, PRATELEIRAS, PARA_PODER, prateleiraDe, contarPrateleira, poderesDe } from './builds.js?v=54';

const folhas = n => `<span class="folhas">🍃 ${n}</span>`;
const cor = it => RARIDADES[it.raro]?.cor || LACRES[it.lacre]?.cor || '#c9d1dc';
const raro = it => it.raro ? `<i class="raro" style="color:${cor(it)}">${RARIDADES[it.raro].nome}${it.unico ? ' • cresce com o andar' : it.nivel ? ` • andar ${it.nivel}` : ''}</i>` : '';
const linhaItem = it => `<span class="ic">${iconeItem(it.id)}</span><span><b style="color:${cor(it)}">${esc(it.nome)}</b>${raro(it)}<small>${esc(efeitosTexto(it) || it.desc)}</small></span>`;

// Monta uma tela e espera um clique. `ligar(resolver, redesenhar)` prende os botões.
function abrir(torre, html, ligar) {
  carregarItensTorre(); const root = torre.jogo.ui.root;
  document.querySelector('#avisos')?.replaceChildren(); // aviso antigo não fica por cima da tela
  return new Promise(resolve => {
    let feito = false; const fim = v => { if (feito) return; feito = true; resolve(v); };
    const pintar = () => {
      const rol = root.querySelector('.menu-corpo')?.scrollTop || 0; root.innerHTML = html(); const c = root.querySelector('.menu-corpo'); if (c) c.scrollTop = rol;
      root.querySelectorAll('canvas[data-rosto]').forEach(x => torre.jogo.sprites.retrato(x, { id: x.dataset.rosto, spriteId: x.dataset.rosto }, 'neutro'));
      root.querySelectorAll('button:not([data-op]):not(:disabled)').forEach((b, i) => { if (i < 9) b.dataset.op = i; });
      ligar(fim, pintar, s => [...root.querySelectorAll(s)]);
    };
    pintar();
  });
}
const caixa = (torre, titulo, sub, corpo, rodape = '', classe = '') => `<section class="panel menu-rpg torre ${classe}"><div class="menu-caixa"><header><div><b>${titulo}</b><small>${sub}</small></div>${folhas(torre.d.folhas)}</header><div class="menu-corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}</div></section>`;
const vidas = torre => `<div class="torre-vidas">${torre.rpg.d.ativos.map(id => { const v = torre.rpg.vida(id); return `<div><canvas data-rosto="${id}" width="96" height="96"></canvas><span>${esc(MEMBROS[id].nome)}<i class="vida"><em style="width:${v * 100}%" class="${v > 0.5 ? '' : v > 0.25 ? 'medio' : 'baixo'}"></em></i></span></div>`; }).join('')}</div>`;

// ---------------- recados simples ----------------
export function recado(torre, { icone = '', rosto = '', titulo, texto, botao = 'Continuar' }) {
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card">${rosto ? `<canvas class="torre-rosto" data-rosto="${rosto}" width="96" height="96"></canvas>` : `<div class="torre-icone">${icone}</div>`}<h1>${esc(titulo)}</h1><p class="subtitle">${esc(texto)}</p><button class="primary" data-ok>${esc(botao)}</button></div></section>`, (fim, _, $) => { $('[data-ok]')[0].onclick = () => fim(true); });
}
export function perguntar(torre, { icone, titulo, texto, sim, nao }) {
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card"><div class="torre-icone">${icone}</div><h1>${esc(titulo)}</h1><p class="subtitle">${esc(texto)}</p><div class="opcoes"><button data-nao>${esc(nao)}</button><button data-sim>${esc(sim)}</button></div></div></section>`, (fim, _, $) => { $('[data-sim]')[0].onclick = () => fim(true); $('[data-nao]')[0].onclick = () => fim(false); });
}

// ---------------- início da subida: andar e marmita ----------------
export function telaPartida(torre) {
  const r = torre.rpg, usos = Object.keys(r.d.itens).filter(i => ITENS[i]?.tipo === 'uso'), leva = {}; let andar = 1, noite = false;
  const total = () => Object.values(leva).reduce((t, n) => t + n, 0), caber = () => torre.cabeNaMarmita(andar);
  // Trocou para um andar em que cabe menos: o que sobra volta para a mochila.
  const ajustar = () => { for (const id of Object.keys(leva)) while (leva[id] > 0 && total() > caber()) leva[id]--; };
  return abrir(torre, () => { const partidas = torre.partidas(noite), cabe = caber(); return caixa(torre, '🪜 Preparar a subida', `recorde: andar ${torre.d.recorde}${torre.d.noite.recorde ? ` • noite: ${torre.d.noite.recorde}` : ''} • ${torre.d.subidas} subida${torre.d.subidas === 1 ? '' : 's'}`,
    `${torre.temNoite ? `<div class="torre-chips turno"><button type="button" data-turno="dia" class="${noite ? '' : 'ativa'}">☀️ Torre de dia</button><button type="button" data-turno="noite" class="${noite ? 'ativa' : ''}">🌙 Torre Noturna</button></div>${noite ? `<p class="menu-nota camera">De noite, o andar 1 já bate como o ${NOITE + 1}. Cada andar tem duas regras, os bichos trocam de lugar e os itens são melhores. Vocês entram com cinco itens épicos e livros a mais.</p>` : ''}` : '<p class="menu-nota">🌙 Quem vence o Filipo pode subir de noite.</p>'}${partidas.length > 1 ? `<h3>Começar no andar</h3><div class="torre-chips">${partidas.map(a => `<button type="button" data-andar="${a}" class="${a === andar ? 'ativa' : ''}">${a}</button>`).join('')}</div>${andar > 1 ? '<p class="menu-nota">Começando no alto, vocês ganham três itens da altura e livros a mais, mas sobe menos comida. A bolsa térmica, no balcão do Cleitovisque, aumenta esse limite.</p>' : ''}` : ''}
    <h3>Marmita: ${total()}/${cabe}</h3><p class="menu-nota">Só sobe o que couber na marmita. O resto espera vocês na biblioteca. Toque para pôr; toque em ✕ para tirar.${usos.length ? '' : ' Vocês não têm lanche nenhum, então o Cleitovisque empresta o dele.'}</p>
    <div class="lista-itens">${usos.map(id => `<button type="button" data-por="${id}" ${(leva[id] || 0) >= r.qtd(id) || total() >= cabe ? 'disabled' : ''}><span class="ic">${iconeItem(id)}</span><span><b>${esc(ITENS[id].nome)} ${leva[id] || 0}/${r.qtd(id)}</b><small>${esc(ITENS[id].desc)}</small></span></button>${leva[id] ? `<button type="button" class="tira" data-tirar="${id}">✕ tirar ${esc(ITENS[id].nome)}</button>` : ''}`).join('')}</div>
    <p class="menu-nota">Equipamento da cidade sobe junto e nunca se perde. <b>Item da torre que estiver com vocês se perde na queda.</b></p>`,
    `<button type="button" data-volta>Agora não</button><button type="button" class="primary" data-vai>${noite ? 'Subir de noite' : 'Subir'}</button>`); },
  (fim, pintar, $) => {
    $('[data-turno]').forEach(b => { b.onclick = () => { noite = b.dataset.turno === 'noite'; andar = 1; pintar(); }; });
    $('[data-andar]').forEach(b => { b.onclick = () => { andar = +b.dataset.andar; ajustar(); pintar(); }; });
    $('[data-por]').forEach(b => { b.onclick = () => { leva[b.dataset.por] = (leva[b.dataset.por] || 0) + 1; pintar(); }; }); $('[data-tirar]').forEach(b => { b.onclick = () => { leva[b.dataset.tirar]--; pintar(); }; });
    $('[data-volta]')[0].onclick = () => fim(null); $('[data-vai]')[0].onclick = () => fim({ andar, noite, marmita: leva });
  });
}

// ---------------- o dado do Cleitovisque ----------------
// O número já vem sorteado de masmorra.js. Aqui é só o suspense.
export function telaDado(torre, { alvo, bonus, soma, n, passou, refugio, chama, fala }) {
  let fase = 'espera', mostra = 20; const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, au = torre.jogo.audio;
  return abrir(torre, () => `<section class="panel resultado torre dado-tela ${fase} ${fase === 'fim' ? (passou ? 'passou' : 'falhou') : ''}"><div class="card"><div class="eyebrow">Vocês caíram</div><canvas class="torre-rosto" data-rosto="cleitovisque" width="96" height="96"></canvas><p class="subtitle">${esc(fase === 'fim' ? fala : chama)}</p>
    <div class="dado"><svg viewBox="0 0 120 130" aria-hidden="true"><polygon points="60,4 114,34 114,96 60,126 6,96 6,34"/><path d="M60 4 28 78h64ZM28 78 60 126l32-48M6 34l22 44L6 96M114 34 92 78l22 18"/></svg><b data-n aria-live="polite">${mostra}</b></div>
    <p class="dado-conta">${fase === 'fim' ? (n === 20 ? 'Vinte natural!' : n === 1 ? 'Um natural.' : `${n}${bonus ? ` + ${bonus}` : ''} = <b>${n + bonus}</b> contra <b>${alvo}</b>`) : `Precisa de <b>${alvo}</b> ou mais${bonus ? `, com <b>+${bonus}</b> no dado` : ''}`}</p>
    ${soma.length ? `<p class="achados">${soma.map(([v, t]) => `+${v} ${esc(t)}`).join(' • ')}</p>` : ''}<p class="subiu">${fase === 'fim' ? (passou ? `🔥 Vocês acordam em volta da fogueira: ${esc(refugio)}.` : 'A subida acaba aqui. O que está no baú continua a salvo.') : `Passou: voltam para a fogueira (${esc(refugio)}). Não passou: a torre recomeça do zero.`}</p>
    <button class="primary" data-ok ${fase === 'gira' ? 'disabled' : ''}>${fase === 'fim' ? 'Continuar' : 'Rolar o dado'}</button></div></section>`,
  (fim, pintar, $) => { $('[data-ok]')[0].onclick = () => {
    if (fase === 'fim') { fim(passou); return; } fase = 'gira'; pintar(); let i = 0; const max = quieto ? 1 : 16;
    const gira = () => { if (torre.jogo.estado !== 'jogando') return; if (++i >= max) { mostra = n; fase = 'fim'; pintar(); if (passou) au?.vitoriaBatalha?.(); else au?.beep?.(110, 0.5, 'sawtooth', 0.09); return; } const x = $('[data-n]')[0]; if (x) x.textContent = 1 + Math.floor(Math.random() * 20); au?.beep?.(300 + (i % 4) * 90, 0.03, 'square', 0.04); setTimeout(gira, 45 + i * i * 1.1); }; gira();
  }; });
}

// ---------------- portas ----------------
export function telaPortas(torre, portas, regras, dono) {
  const run = torre.run, a = run.andar;
  const quem = e => `<li><b>${e.chefe ? '👑 ' : e.forca >= 3 ? '💀 ' : ''}${esc(e.nome)}</b><small>${FAMILIAS[e.familia][0]} ${FAMILIAS[e.familia][1]}${(e.mods || []).map(k => ` • ${MODIFICADORES[k].icone} ${esc(MODIFICADORES[k].desc)}`).join('')}</small></li>`;
  const porta = (p, i) => { const P = PORTAS[p.tipo], g = torre.grupoDaPorta(p); return `<button type="button" class="porta porta-${p.tipo}" data-op="${i}" data-porta="${i}"><span class="porta-ic">${P.icone}</span><b>${P.nome}</b><small>${esc(P.desc)}</small>${g[0]?.colosso ? '<em>Quebre as partes: cada uma tira um golpe dele</em>' : ''}${g.length ? `<ul>${g.filter(e => !e.parte).map(quem).join('')}</ul>` : ''}</button>`; };
  return abrir(torre, () => caixa(torre, `${run.noite ? '🌙 ' : ''}Andar ${a}${ehChefe(a) ? ' 👑' : ''}${run.noite ? ' da noite' : ''}`, `sala ${run.sala + 1} de ${SALAS}`,
    `${regras.map((regra, i) => `<p class="torre-regra ${i ? 'noite' : regra.bom ? 'boa' : ''}"><b>${regra.icone} ${esc(regra.nome)}</b> ${esc(regra.desc)}</p>`).join('')}${dono ? `<p class="torre-regra dono"><b>👣 Passos pesados</b> O Dono da Torre está neste andar. ${torre.d.dono.vida < 1 ? `Ele ainda está machucado: ${Math.ceil(torre.d.dono.vida * 100)}% da vida.` : 'Ninguém sabe em qual sala.'}</p>` : ''}${vidas(torre)}<div class="portas n${portas.length}">${portas.map(porta).join('')}</div>
     ${run.livros.length ? `<p class="menu-nota torre-livros">📚 ${[...new Set(run.livros)].map(k => { const n = run.livros.filter(x => x === k).length; return `<span title="${esc(LIVROS[k].desc)}">${esc(LIVROS[k].desc.replace(/\.$/, ''))}${n > 1 ? ` x${n}` : ''}</span>`; }).join('')}${poderesDe(run.livros).map(P => `<span title="${esc(P.poder.desc)}">${P.icone} ${esc(P.poder.nome)}</span>`).join('')}</p>` : ''}`,
    '<button type="button" data-menu>🎒 Grupo, itens e equipamento</button>', `torre-portas ${run.noite ? 'de-noite' : ''}`),
  (fim, _, $) => { $('[data-porta]').forEach(b => { b.onclick = () => fim(+b.dataset.porta); }); $('[data-menu]')[0].onclick = () => fim('menu'); });
}
// O menu de sempre, por cima da torre.
export function menuGrupo(torre, aba = 'equip') { const j = torre.jogo; return new Promise(r => { j.menuAberto = false; const fechar = () => { j.fecharTela = null; j.ui.limpar(); r(); }; j.fecharTela = fechar; j.ui.abrirMenuGrupo(j, aba, fechar); }); }

// ---------------- item achado: vestir na hora ----------------
export function telaAchado(torre, id) {
  const it = ITENS[id], r = torre.rpg; if (!it) return Promise.resolve();
  if (it.lacre) return recado(torre, { icone: iconeTorre(it, true), titulo: it.nome, texto: `${it.desc} Só o Cleitovisque sabe abrir: custa ${LACRES[it.lacre].preco} folhas na biblioteca. Se vocês caírem antes, já era.`, botao: 'Levar fechado' });
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card carta-item" style="--raro:${cor(it)}"><div class="eyebrow">${RARIDADES[it.raro].nome} • ${ESPACOS[it.espaco].toLowerCase()} • andar ${it.nivel}</div><div class="torre-icone">${iconeTorre(it, true)}</div><h1>${esc(it.nome)}</h1><p class="efeitos">${efeitosTexto(it).split(' • ').map(e => `<span>${esc(e)}</span>`).join('')}</p><p class="subtitle">${esc(it.desc)}</p>
    <div class="opcoes">${r.d.ativos.map(m => { const atual = ITENS[r.equipDe(m)[it.espaco]]; return `<button type="button" data-veste="${m}">Vestir: ${esc(MEMBROS[m].nome)}<small>${atual ? `no lugar de ${esc(atual.nome)}: ${esc(efeitosTexto(atual))}` : 'espaço vazio'}</small></button>`; }).join('')}
    <button type="button" class="primary" data-guarda>Levar na mochila</button><button type="button" data-recicla>Reciclar por ${torre.valor(id)} 🍃</button></div></div></section>`,
  (fim, _, $) => {
    $('[data-veste]').forEach(b => { b.onclick = () => { r.equipar(b.dataset.veste, id); torre.jogo.audio?.tocarSomEquipar(); fim(); }; });
    $('[data-guarda]')[0].onclick = () => fim(); $('[data-recicla]')[0].onclick = () => { torre.reciclar(id); torre.jogo.audio?.moeda?.(); fim(); };
  });
}
// ---------------- prêmio com escolha: três na mesa, um vai embora com a turma ----------------
export function telaPremio(torre, { fala, chefe, ops, troca, nada }) {
  const r = torre.rpg; let virou = false; // só a primeira vez tem a virada das cartas
  const carta = (d, i) => {
    const it = d.k === 'item' ? d.def : null, c = it || d.def?.raro || d.def?.lacre ? cor(d.def) : '#d9b66a', forca = Object.keys(RARIDADES).indexOf(it?.raro || d.def?.raro), hoje = d.quem && ITENS[r.equipDe(d.quem)[it.espaco]];
    return `<button type="button" class="porta premio ${forca >= 2 ? 'brilha' : ''} ${forca >= 4 ? 'lenda' : ''}" style="--raro:${c};--vez:${i}" data-op="${i}" data-premio="${i}"><span class="porta-ic">${it || d.k === 'lacre' ? iconeTorre(d.def, true) : d.icone}</span><b>${esc(it ? it.nome : d.nome)}</b><small class="tipo">${it ? `${RARIDADES[it.raro].nome} • ${ESPACOS[it.espaco].toLowerCase()}` : 'Ajuda'}</small>
      ${it ? `<ul>${efeitosTexto(it).split(' • ').map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : `<small>${esc(d.desc)}</small>`}${d.quem ? `<em>${d.caminho ? CAMINHOS[d.quem][r.caminho(d.quem)]?.icone || '⭐' : TIPOS[MEMBROS[d.quem].tipo].icone} Combina com ${esc(d.caminho || MEMBROS[d.quem].nome)}</em><small class="hoje">${hoje ? `hoje usa ${esc(hoje.nome)} (${esc(efeitosTexto(hoje))})` : 'hoje não usa nada aqui'}</small>` : ''}</button>`;
  };
  return abrir(torre, () => { const novo = !virou; virou = true; return caixa(torre, chefe ? '👑 Prêmio de chefe' : '🎁 Escolham um prêmio', 'vocês levam um, os outros dois ficam', `<p class="menu-nota">${esc(fala)}</p><div class="portas n3 premios-mesa ${novo ? 'vira' : ''}">${ops.map(carta).join('')}</div>`,
    `${troca ? `<button type="button" data-op="3" data-troca ${torre.d.folhas < troca ? 'disabled' : ''}>🔄 Ver outros três • ${troca} 🍃</button>` : ''}<button type="button" data-op="4" data-nada>Nenhum: levar ${nada} 🍃</button>`, 'torre-premio'); },
  (fim, _, $) => {
    $('[data-premio]').forEach(b => { b.onclick = () => { torre.jogo.audio?.beep?.(620, 0.12, 'triangle', 0.08); fim(+b.dataset.premio); }; });
    if ($('[data-troca]')[0]) $('[data-troca]')[0].onclick = () => fim('troca'); $('[data-nada]')[0].onclick = () => fim('nada');
  });
}
export function escolherItem(torre, itens, titulo) {
  return abrir(torre, () => caixa(torre, `🔁 ${esc(titulo)}`, 'o que volta tem uma raridade acima', `<div class="lista-itens">${itens.map(({ id, membro }) => `<button type="button" data-id="${id}">${linhaItem(ITENS[id])}${membro ? `<em>com ${esc(MEMBROS[membro].nome)}</em>` : ''}</button>`).join('')}</div>`, '<button type="button" data-volta>Deixa para lá</button>'),
    (fim, _, $) => { $('[data-id]').forEach(b => { b.onclick = () => fim(b.dataset.id); }); $('[data-volta]')[0].onclick = () => fim(null); });
}

// ---------------- livros e golpes ----------------
// De que prateleira é o livro, quantos já leram dela e com o caminho de quem combina.
function prateleira(torre, k) {
  const p = prateleiraDe(k); if (!p) return ''; const P = PRATELEIRAS[p], n = contarPrateleira(torre.run.livros, p) + 1, r = torre.rpg;
  const quem = r.emCena.map(m => CAMINHOS[m]?.[r.caminho(m)]).filter(c => c?.tema === p).map(c => c.nome);
  return `<em class="prateleira ${n === PARA_PODER ? 'solta' : ''}">${P.icone} Prateleira ${P.nome} ${Math.min(n, PARA_PODER)}/${PARA_PODER}${n === PARA_PODER ? `<br>solta <b>${esc(P.poder.nome)}</b>: ${esc(P.poder.desc)}` : n > PARA_PODER ? '<br>poder já ligado' : ''}${quem.length ? `<br>combina com ${esc(quem.join(', '))}` : ''}</em>`;
}
export function telaLivros(torre, ids, faltam = 1, venceu = 0) {
  return abrir(torre, () => caixa(torre, venceu ? `Andar ${venceu} vencido!` : '📚 Escolha um livro', venceu ? 'o Cleitovisque separou três livros' : `vale até o fim da subida${faltam > 1 ? ` • faltam ${faltam}` : ''}`,
    `<div class="portas n3">${ids.map((k, i) => `<button type="button" class="porta livro ${LIVROS[k].risco ? 'risco' : ''}" data-op="${i}" data-k="${k}"><span class="porta-ic">${LIVROS[k].icone}</span><b>${esc(LIVROS[k].nome)}</b><small>${esc(LIVROS[k].desc)}</small>${LIVROS[k].risco ? '<em>tem um porém</em>' : ''}${prateleira(torre, k)}</button>`).join('')}</div>${poderesDe(torre.run.livros).map(P => `<p class="menu-nota poder">${P.icone} <b>${esc(P.poder.nome)}</b> ligado até o fim da subida: ${esc(P.poder.desc)}</p>`).join('') || `<p class="menu-nota">Três livros da mesma prateleira soltam um poder que dura até o fim da subida.</p>`}`),
    (fim, _, $) => { $('[data-k]').forEach(b => { b.onclick = () => { torre.jogo.audio?.beep?.(520, 0.1, 'triangle', 0.08); fim(b.dataset.k); }; }); });
}
export function telaGolpe(torre, g) {
  const r = torre.rpg;
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card carta-item" style="--raro:${RARIDADES[g.raro].cor}"><div class="eyebrow">Golpe ${RARIDADES[g.raro].nome.toLowerCase()} • vale nesta subida</div><div class="torre-icone">${g.icone}</div><h1>${esc(g.nome)}</h1><p class="efeitos">${g.tipo ? `<span>${TIPOS[g.tipo].icone} ${TIPOS[g.tipo].nome}</span>` : ''}${g.pot ? `<span>Força ${(g.pot * (g.vezes || 1)).toFixed(1)}</span>` : ''}<span>Espera ${g.recarga} rodadas</span></p><p class="subtitle">${esc(g.desc)}</p>
    <div class="opcoes">${r.d.ativos.map(m => { const meus = torre.golpesDaSubida(m); return `<button type="button" data-m="${m}">Ensinar: ${esc(MEMBROS[m].nome)}<small>ataque ${r.stats(m).atk.toFixed(0)}${meus.length >= 2 ? ` • esquece ${esc(GOLPES[meus[0]].nome)}` : ''}</small></button>`; }).join('')}<button type="button" data-nada>Ninguém aprende</button></div></div></section>`,
  (fim, _, $) => { $('[data-m]').forEach(b => { b.onclick = () => { torre.jogo.audio?.tocarSomEquipar(); fim(b.dataset.m); }; }); $('[data-nada]')[0].onclick = () => fim(null); });
}
export function telaNpc(torre, n, opcoes) {
  return abrir(torre, () => `<section class="battle-choice-screen escolha torre"><div class="battle-choice-card"><h2>${esc(n.nome)}</h2><div class="battle-opening"><canvas class="battle-face" data-rosto="${n.sprite}" width="96" height="96"></canvas><p>${esc(n.abre)}<br><br>${esc(n.fala)}</p></div>${n.def ? `<div class="torre-oferta">${linhaItem(n.def)}</div>` : ''}<div class="battle-options">${opcoes.map((o, i) => `<button type="button" data-op="${i}" data-id="${o.id}" ${o.trava ? 'disabled' : ''}>${ehToque() ? '' : `<kbd>${i + 1}</kbd>`}<span>${esc(o.texto)}<small>${esc(o.trava ? 'faltam folhas' : o.nota)}</small></span></button>`).join('')}</div><small>Vocês têm ${torre.d.folhas} folhas.</small></div></section>`,
    (fim, _, $) => { $('[data-id]').forEach(b => { b.onclick = () => fim(b.dataset.id); }); });
}

// ---------------- biblioteca: baú, balcão e banca ----------------
export function telaBau(torre) {
  let sel = null;
  return abrir(torre, () => {
    const d = torre.d, meus = torre.carregados(), e = torre.proximoEspaco(), cheio = d.bau.length >= d.espacos;
    const vazios = Array.from({ length: Math.max(0, d.espacos - d.bau.length) }, () => '<div class="vaga">espaço livre</div>').join('');
    return caixa(torre, '🧰 Baú do bibliotecário', `${d.bau.length}/${d.espacos} espaços • o que está aqui nunca se perde`,
      `<h3>No baú</h3><div class="lista-itens">${d.bau.map(id => `<button type="button" data-pega="${id}">${linhaItem(ITENS[id])}<em>pegar</em></button>`).join('')}${vazios}</div>
       ${e ? `<button type="button" class="compra" data-compra ${e.pode ? '' : 'disabled'}>+1 espaço no baú • ${e.preco} 🍃${e.falta ? ` <small>precisa vencer o andar ${e.andar}</small>` : ''}</button>` : '<p class="menu-nota">O baú está do maior tamanho que passa na porta.</p>'}
       <h3>Com vocês ${torre.run ? '(se perde na queda)' : ''}</h3><div class="lista-itens">${meus.map(({ id, membro }) => `<div class="par ${sel === id ? 'aberto' : ''}"><button type="button" data-guarda="${id}" ${cheio ? 'disabled' : ''}>${linhaItem(ITENS[id])}<em>${cheio ? 'baú cheio' : 'guardar'}${membro ? `<br>com ${esc(MEMBROS[membro].nome)}` : ''}</em></button><button type="button" class="tira" data-recicla="${id}">${sel === id ? 'Toque de novo para confirmar' : `♻️ reciclar por ${torre.valor(id)} 🍃`}</button></div>`).join('') || '<p class="vazio">Nenhum item da torre por enquanto. Eles estão lá em cima, com alguém batendo.</p>'}</div>`,
      '<button type="button" data-menu>🧤 Equipar</button><button type="button" class="primary" data-ok>Fechar o baú</button>');
  }, (fim, pintar, $) => {
    const som = () => torre.jogo.audio?.tocarSomEquipar(), depois = () => { sel = null; torre.salvar(); pintar(); };
    $('[data-guarda]').forEach(b => { b.onclick = () => { torre.guardar(b.dataset.guarda); som(); depois(); }; }); $('[data-pega]').forEach(b => { b.onclick = () => { torre.pegar(b.dataset.pega); som(); depois(); }; });
    $('[data-recicla]').forEach(b => { b.onclick = () => { if (sel !== b.dataset.recicla) { sel = b.dataset.recicla; pintar(); return; } torre.reciclar(sel); torre.jogo.audio?.moeda?.(); depois(); }; });
    const c = $('[data-compra]')[0]; if (c) c.onclick = () => { if (torre.comprarEspaco()) torre.jogo.audio?.moeda?.(); depois(); };
    $('[data-menu]')[0].onclick = async () => { await menuGrupo(torre); pintar(); }; $('[data-ok]')[0].onclick = () => fim();
  });
}
const papelResumo = t => { const P = papelPor(t.papeis.d.busca), n = Object.keys(t.papeis.d.tem).length; return P ? t.papeis.completo(P.id) ? `${esc(P.nome)}: falta o ensaio. ${esc(P.ensaio[2])} na mesma subida.` : `Procurando ${esc(P.nome)}: ${t.papeis.paginas(P.id)} de ${PAGINAS} páginas.` : `${n ? `${n} ${n > 1 ? 'papéis' : 'papel'} conquistado${n > 1 ? 's' : ''}. ` : ''}${t.papeis.algum ? 'Escolham um roteiro para procurar lá em cima.' : 'Aprendam duas habilidades do mesmo ramo para procurar um papel.'}`; };
export function telaBalcao(torre, fala) {
  return abrir(torre, () => {
    const d = torre.d, e = torre.proximoEspaco(), m = torre.proximaMarmita(), termica = torre.proximaTermica(), c = torre.proximaCarteirinha(), aula = torre.proximaAula(), run = torre.run;
    const linha = (k, ic, nome, desc, o, extra = '') => `<button type="button" data-c="${k}" ${o?.pode ? '' : 'disabled'}><span class="ic">${ic}</span><span><b>${nome}</b><small>${desc}</small></span><em>${o ? `${o.preco} 🍃${extra}` : 'no máximo'}</em></button>`;
    const nl = torre.lacrados().length;
    return caixa(torre, 'Cleitovisque', 'bibliotecário, ascensorista e testemunha', `<div class="torre-fala"><canvas data-rosto="cleitovisque" width="96" height="96"></canvas><p>“${esc(fala)}”</p></div>
      <div class="lista-itens"><button type="button" data-lacres ${nl ? '' : 'disabled'}><span class="ic">📦</span><span><b>Abrir item lacrado</b><small>${nl ? `Vocês têm ${nl}.` : 'Eles caem dos guardiões e dos chefes.'}</small></span><em>${nl ? 'ver' : ''}</em></button>${run ? linha('cha', '🍵', 'Chá completo', run.cha ? 'Só um por andar. É regra da chaleira.' : 'Recupera toda a paciência do grupo.', { pode: !run.cha && d.folhas >= torre.precoCha(), preco: torre.precoCha() }) : ''}
      <button type="button" data-papeis><span class="ic">🎬</span><span><b>Roteiros da turma</b><small>${papelResumo(torre)}</small></span><em>ver</em></button>
      ${linha('aula', '🎓', `Aula de reforço ${d.estudo}/12`, 'Para sempre: +4% de ataque e de paciência dentro da torre.', aula)}
      ${linha('espaco', '🧰', `Baú maior: ${d.espacos} → ${d.espacos + 1}`, e?.falta ? `Precisa vencer o andar ${e.andar}.` : 'Mais um item que não se perde.', e)}
      ${linha('marmita', '🍱', `Marmita: ${torre.cabeNaMarmita()}${m ? ` → ${m.cabe}` : ''}`, 'Quantos lanches da cidade sobem junto.', m)}
      ${linha('termica', '🧊', `Bolsa térmica: ${torre.cabeNaTermica}${termica ? ` → ${termica.cabe}` : ''}`, 'Quantos lanches sobem quando vocês começam do andar 6 em diante. Nunca passa do tamanho da marmita.', termica)}
      ${linha('carteirinha', '💳', 'Carteirinha da biblioteca', `Comece toda subida com ${c ? c.livros + 1 : 3} livros.`, c)}</div>
      <p class="menu-nota">Folhas 🍃 vêm dos inimigos e de item reciclado. Ficam com vocês entre uma subida e outra, mas quem cai perde metade das que ganhou na subida.</p>
      <p class="menu-nota">Subidas: ${d.subidas} • recorde: andar ${d.recorde} • Filipo derrotado: ${d.vitorias}x${d.noite.recorde ? ` • noite: andar ${d.noite.recorde}` : ''} • provas: ${Object.keys(d.provas).length}/8</p>`, '<button type="button" class="primary" data-ok>Tchau, Cleitovisque</button>');
  }, (fim, pintar, $) => {
    const faz = { aula: () => torre.comprarAula(), espaco: () => torre.comprarEspaco(), marmita: () => torre.comprarMarmita(), termica: () => torre.comprarTermica(), carteirinha: () => torre.comprarCarteirinha(), cha: () => torre.tomarCha() };
    $('[data-papeis]')[0].onclick = async () => { await menuGrupo(torre, 'habs'); pintar(); }; const lc = $('[data-lacres]')[0]; if (lc) lc.onclick = async () => { await telaLacres(torre); pintar(); };
    $('[data-c]').forEach(b => { b.onclick = () => { if (faz[b.dataset.c]()) { torre.jogo.audio?.moeda?.(); torre.salvar(); } pintar(); }; }); $('[data-ok]')[0].onclick = () => fim();
  });
}
// Escolher o pacote e quem encosta nele. O tipo de golpe da pessoa puxa o resultado.
export async function telaLacres(torre) {
  for (;;) {
    const l = torre.lacrados(); if (!l.length) return;
    const id = await abrir(torre, () => caixa(torre, '📦 Itens lacrados', 'o selo é do Filipo; a tesoura é do Cleitovisque', `<div class="lista-itens">${l.map(i => { const it = ITENS[i], L = LACRES[it.lacre]; return `<button type="button" data-id="${i}" ${torre.d.folhas < L.preco ? 'disabled' : ''}><span class="ic">${iconeTorre(it)}</span><span><b style="color:${L.cor}">${esc(it.nome)}</b><small>andar ${it.nivel} • sai ${RARIDADES[L.min].nome} ou melhor</small><small class="bio">${esc(it.desc)}</small></span><em>${L.preco} 🍃</em></button>`; }).join('')}</div>`, '<button type="button" class="primary" data-ok>Voltar</button>'), (fim, _, $) => { $('[data-id]').forEach(b => { b.onclick = () => fim(b.dataset.id); }); $('[data-ok]')[0].onclick = () => fim(null); });
    if (!id) return;
    const quem = await abrir(torre, () => caixa(torre, 'Quem encosta no pacote?', 'metade das vezes o item sai feito para o tipo dessa pessoa', `<div class="lista-itens">${torre.rpg.d.ativos.map(m => `<button type="button" data-m="${m}"><canvas data-rosto="${m}" width="96" height="96"></canvas><span><b>${esc(MEMBROS[m].nome)}</b><small>${TIPOS[MEMBROS[m].tipo].icone} ${TIPOS[MEMBROS[m].tipo].nome}</small></span></button>`).join('')}</div>`, '<button type="button" data-volta>Escolher outro pacote</button>'), (fim, _, $) => { $('[data-m]').forEach(b => { b.onclick = () => fim(b.dataset.m); }); $('[data-volta]')[0].onclick = () => fim(null); });
    if (!quem) continue; const it = torre.abrirLacre(id, quem); if (it) { torre.jogo.audio?.vitoriaBatalha?.(); torre.salvar(); await telaAchado(torre, it.id); torre.salvar(); }
  }
}
export function telaBanca(torre) {
  return abrir(torre, () => { const l = torre.bancaDoAndar(); return caixa(torre, '🛒 Estante de achados', 'muda a cada andar', `<div class="lista-itens">${l.map((o, i) => { const it = o.uso ? { ...ITENS[o.uso], id: o.uso } : o.def; return `<button type="button" data-i="${i}" ${o.vendido || torre.d.folhas < o.preco ? 'disabled' : ''}>${linhaItem(it)}<em>${o.vendido ? 'levado' : `${o.preco} 🍃`}</em></button>`; }).join('')}</div>`, '<button type="button" class="primary" data-ok>Fechar</button>'); },
    (fim, pintar, $) => { $('[data-i]').forEach(b => { b.onclick = async () => { const o = torre.comprarDaBanca(+b.dataset.i); torre.jogo.audio?.moeda?.(); torre.salvar(); if (o?.item) await telaAchado(torre, o.item.id); pintar(); }; }); $('[data-ok]')[0].onclick = () => fim(); });
}

// ---------------- provas ----------------
const premioTexto = p => [p.skin && `${SKINS[p.skin].icone} visual ${SKINS[p.skin].nome}`, p.golpe && `${GOLPES_UNICOS[p.golpe].icone} golpe ${GOLPES_UNICOS[p.golpe].nome} (${MEMBROS[GOLPES_UNICOS[p.golpe].de].nome})`, p.item && `${iconeTorre({ ...RELIQUIAS[p.item], raro: 'unico' })} ${RELIQUIAS[p.item].nome}`].filter(Boolean);
export function telaProvas(torre, provas) {
  const feitas = provas.filter(p => torre.d.provas[p.id]).length;
  return abrir(torre, () => caixa(torre, '📋 Quadro de provas', `${feitas}/${provas.length} vencidas • o que se ganha aqui nunca se perde`, `<p class="menu-nota">Cada prova tem uma condição e um prêmio que só existe nela. Tentar é de graça. Vencer de novo rende folhas e um item lacrado.</p>
    <div class="lista-itens provas">${provas.map((p, i) => { const abre = torre.provaAberta(p), feita = torre.d.provas[p.id], falta = p.id === 'camera' && !torre.rpg.d.equipe.includes('cinegrafista'); return `<button type="button" data-i="${i}" class="${feita ? 'feita' : ''}" ${abre && !falta ? '' : 'disabled'}><span class="ic">${abre ? p.icone : '🔒'}</span><span><b>${esc(p.nome)}</b><small>${abre ? esc(p.cond) : `Abre quando vocês vencerem o andar ${p.recorde}.`}</small>${abre ? `<small class="bio">${premioTexto(p.premio).map(esc).join(' • ')}</small>` : ''}</span><em>${feita ? `✓ ${feita}x` : abre ? 'tentar' : ''}</em></button>`; }).join('')}</div>`, '<button type="button" class="primary" data-ok>Voltar</button>'),
  (fim, _, $) => { $('[data-i]').forEach(b => { b.onclick = async () => { const p = provas[+b.dataset.i]; fim(await perguntar(torre, { icone: p.icone, titulo: p.nome, texto: `“${p.fala}” ${p.cond} O grupo entra descansado, com o equipamento da cidade e as relíquias.`, sim: 'Começar', nao: 'Agora não' }) ? p : await telaProvas(torre, provas)); }; }); $('[data-ok]')[0].onclick = () => fim(null); });
}
export function escolherPessoa(torre, titulo, ids) {
  return abrir(torre, () => caixa(torre, esc(titulo), 'o resto fica torcendo', `<div class="lista-itens">${ids.map(m => { const st = torre.rpg.stats(m); return `<button type="button" data-m="${m}"><canvas data-rosto="${m}" width="96" height="96"></canvas><span><b>${esc(MEMBROS[m].nome)}</b><small>${TIPOS[MEMBROS[m].tipo].icone} ${TIPOS[MEMBROS[m].tipo].nome} • ❤ ${st.hp} • ⚔ ${st.atk.toFixed(0)}</small></span></button>`; }).join('')}</div>`, '<button type="button" data-volta>Voltar</button>'),
    (fim, _, $) => { $('[data-m]').forEach(b => { b.onclick = () => fim(b.dataset.m); }); $('[data-volta]')[0].onclick = () => fim(null); });
}
// Prêmio que só existe uma vez: visual, golpe ou relíquia.
export function telaUnico(torre, n) {
  const j = torre.jogo, onde = { visual: 'Visual novo', golpe: 'Golpe único', item: 'Relíquia' }[n.classe], quem = MEMBROS[n.classe === 'visual' ? n.quem : n.de]?.nome;
  j.audio?.vitoriaBatalha?.();
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card carta-item unico" style="--raro:${RARIDADES.unico.cor}"><div class="eyebrow">${onde}${quem ? ` • ${esc(quem)}` : ''}</div>${n.classe === 'visual' ? '<canvas class="prova-roupa" width="260" height="240"></canvas>' : `<div class="torre-icone">${n.classe === 'item' ? iconeTorre({ ...n, raro: 'unico' }, true) : n.icone}</div>`}<h1>${esc(n.nome)}</h1>${n.classe === 'item' ? `<p class="efeitos">${efeitosTexto(n).split(' • ').map(e => `<span>${esc(e)}</span>`).join('')}</p>` : ''}<p class="subtitle">${esc(n.desc)}</p><p class="subiu">${{ visual: 'Vista na aba 👕 Visual do menu, em qualquer capítulo.', golpe: 'Vale em toda subida e em toda prova, para sempre.', item: 'Entra com vocês em toda subida, cresce com o andar e nunca se perde.' }[n.classe]}</p>
    <div class="opcoes">${n.classe === 'visual' ? '<button type="button" data-veste>Vestir agora</button>' : ''}<button type="button" class="primary" data-ok>Guardar</button></div></div></section>`,
  (fim, _, $) => { const c = $('.prova-roupa')[0]; if (c) j.sprites.desenhar(c.getContext('2d'), { id: n.quem, skin: n.skin }, 130, 226, 'parado', 'baixo', 0, n.quem === 'gato' ? 120 : 172); $('[data-ok]')[0].onclick = () => fim(); const v = $('[data-veste]')[0]; if (v) v.onclick = () => { j.save.visual.usa[n.quem] = n.skin; j.audio?.tocarSomEquipar(); fim(); }; });
}

// ---------------- papéis: roteiro completo, papel conquistado e segunda parte ----------------
export function telaPapel(torre, tipo, P) {
  const j = torre.jogo, fim2 = P.final.golpe ? GOLPES[P.final.golpe] : P.final, pode = tipo === 'papel'; j.audio?.vitoriaBatalha?.();
  const txt = {
    roteiro: ['Roteiro encadernado', `O Cleitovisque costura as cinco páginas. Agora falta o ensaio: <b>${esc(P.ensaio[2])}</b>, tudo na mesma subida.`, 'Se caírem antes, o roteiro fica. Só o ensaio recomeça.'],
    papel: ['Papel conquistado', `${esc(P.resumo)}<br><b>${esc(P.efeito)}</b><br>Golpe novo: ${GOLPES[P.golpe].icone} <b>${esc(GOLPES[P.golpe].nome)}</b>. ${esc(GOLPES[P.golpe].desc)}<br><i>Em troca: ${esc(P.perde)}.</i>`, 'Vale só na torre. Vençam um chefe vestindo este papel para abrir a segunda parte.'],
    final: ['Segunda parte', `${fim2.icone} <b>${esc(fim2.nome)}</b><br>${esc(fim2.desc)}`, 'O papel está completo.']
  }[tipo];
  return abrir(torre, () => `<section class="panel resultado torre"><div class="card carta-item unico" style="--raro:${RARIDADES.unico.cor}"><div class="eyebrow">${txt[0]} • ${esc(P.quem)}</div><canvas class="prova-roupa" width="260" height="240"></canvas><h1>${P.icone} ${esc(P.nome)}</h1><p class="subtitle">${txt[1]}</p><p class="subiu">${txt[2]}</p>
    <div class="opcoes">${pode ? '<button type="button" data-veste>Vestir agora</button>' : ''}<button type="button" class="primary" data-ok>${pode ? 'Depois eu visto' : 'Continuar'}</button></div></div></section>`,
  (fim, _, $) => { vitrine($('.prova-roupa')[0], j.sprites, { id: P.m, skin: `b_${P.id}` }, 130, 230, P.m === 'gato' ? 130 : 176); $('[data-ok]')[0].onclick = () => fim(); const v = $('[data-veste]')[0]; if (v) v.onclick = () => { torre.papeis.vestir(P.m, P.k); j.audio?.tocarSomEquipar(); torre.salvar(); fim(); }; });
}

// ---------------- fim da subida ----------------
export function telaFim(torre, f) {
  const caiu = f.como === 'queda';
  return abrir(torre, () => `<section class="panel resultado ${caiu ? 'derrota' : 'vitoria'} torre"><div class="card"><div class="eyebrow">${f.noite ? '🌙 Noite • ' : ''}${caiu ? `Queda no andar ${f.andar}` : 'Descida com dignidade'}</div><h1>${caiu ? 'A TORRE GANHOU' : 'VOCÊS DESCERAM'}</h1><p class="subtitle">${caiu ? 'O elevador da biblioteca passou na hora e pescou todo mundo.' : `Andar ${f.andar} vencido. O Cleitovisque carimba a ficha de vocês.`}</p>
    <div class="premios"><div><small>Vencidos</small><b>${f.vencidos}</b></div><div><small>Folhas da subida</small><b>${f.folhas - f.perdidas}</b></div><div><small>Recorde${f.noite ? ' da noite' : ''}</small><b>${f.noite ? torre.d.noite.recorde : torre.d.recorde}</b></div></div>
    ${f.itens ? `<p class="achados">${caiu ? 'Ficou lá em cima' : `Reciclado por ${f.recicladas} 🍃`}: ${f.nomes.slice(0, 5).map(esc).join(', ')}${f.nomes.length > 5 ? ` e mais ${f.nomes.length - 5}` : ''}</p>` : ''}${caiu && f.perdidas ? `<p class="achados">Metade das folhas da subida voou: -${f.perdidas} 🍃</p>` : ''}${f.paginas ? `<p class="achados">📜 ${f.paginas} página${f.paginas > 1 ? 's soltas ficaram' : ' solta ficou'} no andar. As encadernadas estão a salvo.</p>` : ''}${torre.d.bau.length ? `<p class="subiu">🧰 No baú, a salvo: ${torre.d.bau.map(id => esc(ITENS[id].nome)).join(', ')}</p>` : ''}
    <button class="primary" data-ok>Voltar para a biblioteca</button></div></section>`, (fim, _, $) => { $('[data-ok]')[0].onclick = () => fim(); });
}
export { REGRAS_ANDAR, REGRAS_NOITE };
