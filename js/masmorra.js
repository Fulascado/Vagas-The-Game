// A masmorra: os andares da torre em que o grupo anda de verdade, e os refúgios entre eles.
// O mapa sai de masmorra_mapa.js, as falas de masmorra_falas.js e a arte de masmorra_arte.js. As contas de luta, livro e baú continuam em torre.js.
//
// run.modo = 'mapa' | 'rapida'. No modo mapa:
// run.mapa = { tipo: 'andar' | 'refugio', trancas: veja trancas.js, qual, volta, feitos: {}, vistos: [], salas: [], papos, ordem: [], aceita, achados, n, dono }
// run.fogo = { andar, mapa } • run.voltas • run.dado • run.comida = { ingrediente: n } • barriga, sede, prato, chope e garrafas: veja comida.js
import { conhecer } from './nomes.js?v=54';
import { querVisitar, visitar, depoisDaLuta } from './filipo.js?v=54';
import { ITENS, MEMBROS } from './dados.js?v=54';
import { pedirPoses } from './poses.js?v=54';
import { sorteador, semear, gerarItem, gerarNpc, melhorar, SALAS, REGRAS_ANDAR, REGRAS_NOITE } from './gerador.js?v=54';
import { carregarItensTorre } from './itens_torre.js?v=54';
import { sortearMapa, mapaRefugio, temaDo, T as LADO } from './masmorra_mapa.js?v=54';
import { LUGARES, medidaDe, carregarArteMasmorra } from './masmorra_arte.js?v=54';
import { repintarChao, brilho } from './ruas.js?v=54';
import { Cozinha } from './cozinha.js?v=54';
import { Mesa, Chope, cartaoReceita, caderno } from './banquete.js?v=54';
import { escolherPremios } from './premios.js?v=54';
import { BRINDES, CERVEJAS, CRU, DETALHES, RAROS, ajudaDe, andou, barrigaDe, beber, cabeGarrafa, comerCru, confraria, efeitoDoChope, encher, estadoBarriga, estadoSede, garrafasDe, juntar, linhasDe, nivelDe, nomeDe, receitasDe, roncar, sedeDe, servir, temperoDe, xpDe } from './comida.js?v=54';
import { GENTE, PAPOS, MISSOES_ANDAR, ACONTECIMENTOS, SEGREDOS, REFUGIOS, PROSAS, CASOS, INGREDIENTES, TAMBEM_CAI, PRATOS, DO_COZINHEIRO, DE_MESTRE, DADO } from './masmorra_falas.js?v=54';
import { SALAS_TRANCADAS, destrancar, premiarSala } from './trancas.js?v=54';
import * as T from './torre_telas.js?v=54';

const PARADAS = { 2: 'boteco', 5: 'feira', 7: 'acampamento', 0: 'boteco' };
const refugioDepois = a => PARADAS[a % 10];
const proximaParada = a => { while (!refugioDepois(a)) a++; return a; };
const novoAndar = r => ({ tipo: 'andar', volta: r.voltas || 0, feitos: {}, vistos: [], salas: [], papos: 0, ordem: [], achados: 0, n: 0 });
const novoRefugio = qual => ({ tipo: 'refugio', qual, feitos: {}, vistos: [], salas: [], papos: 0, n: 0 });

// ---- entra no jogo ----
export function instalarMasmorra(dados) {
  carregarArteMasmorra(repintarChao);
  for (const [id, [name, sprite]] of Object.entries(GENTE)) dados.personagens[id] ||= { id, name, spriteId: sprite, faceId: sprite, palette: sprite };
  dados.cenas.masmorra = { titulo: 'Torre do Filipo', musica: 'biblioteca', palcoBatalha: './assets/palco_batalha_torre.png', mapa: { grande: true, interior: true, w: 960, h: 540, npcs: [], props: [], doors: [], objetos: [], colliders: [], pracas: [], ruas: [], avenidas: [], playerStart: { x: 0.5, y: 0.5 } } };
}
function missaoDo(t) { const r = t.run, l = MISSOES_ANDAR[temaDo(r.andar, r.semente, r.lugares)]; return l[semear(r.semente, 'missao', r.andar, r.mapa.volta) % l.length]; }
function eventoDo(t, tema) { const r = t.run, l = ACONTECIMENTOS.filter(e => !e.lugar || e.lugar === tema); return l[semear(r.semente, 'evento', r.andar, r.mapa.volta) % l.length]; }
const PECA_EVENTO = { livro_fala: 'pedestal', arvore: 'tomateiro', espelho: 'poco', telefone: 'orelhao', cochilo: 'cogumelo_azul', confissao: 'orgao', coral: 'partitura', cova_aberta: 'cova', velorio: 'caixao', fila: null, fiscal: null };

// Monta o lugar em que a subida parou. Devolve false quando não há nada para montar: aí o jogo volta para a biblioteca.
export function montarMasmorra(j) {
  const t = j.torre, r = t?.run, q = r?.mapa, cena = j.dados.cenas.masmorra; if (!q || !cena) return false;
  let m; if (q.tipo === 'refugio') {
    const R = REFUGIOS[q.qual]; m = mapaRefugio(q.qual, Object.keys(t.d.amigos || {}).sort((a, b) => t.d.amigos[b] - t.d.amigos[a])); cena.titulo = R.nome; cena.musica = R.musica;
    if (r.fogo?.andar === r.andar) trocarPeca(m, 'fogueira', 'fogueira');
    if (q.qual === 'feira' && q.feitos.caso) desmascarar(m.npcs);
  } else {
    carregarItensTorre(); const a = t.andar(), missao = missaoDo(t); m = sortearMapa(r.semente, r.andar, q.volta, { portas: a.portas, chefe: a.portas[2][0].tipo === 'chefe', dono: a.dono !== null, noite: !!r.noite, missao, lugares: r.lugares }); (t.d.lugares ||= {})[m.tema] = 1;
    m.missao = missao; m.acontecimento = eventoDo(t, m.tema); cena.titulo = `Andar ${r.andar} • ${m.nomeDoAndar}`; cena.musica = LUGARES[m.tema].musica;
    if (m.evento) porEvento(t, m);
    for (const n of m.npcs) if (n.id === 'morador') { const g = gerarNpc(sorteador(n.porta.semente + 1), t.nivel); Object.assign(n, { name: g.nome.split(' ')[0], spriteId: g.sprite, faceId: g.sprite, palette: g.sprite }); }
    m.npcs = m.npcs.filter(n => n.tipo !== 'prosa' || !m.npcs.some(o => o.id === 'morador' && o.spriteId === GENTE[n.id][1])); m.npcs = m.npcs.filter(n => !(n.tipo === 'porta' && q.feitos[n.id])); porMobs(t, m);
    m.folhas = m.folhas.filter(f => !q.feitos[f.id]); if (q.feitos.segredo) abrirPassagem(m); if (q.feitos.sala) abrirSala(m, q.feitos.sala_fundo);
    for (const o of m.objetos) if (o.id === 'bau' && q.feitos.bau) o.pinta = 'bau_aberto'; else if (/^achar_/.test(o.id) && q.feitos[o.id]) o.some = true;
    if (q.feitos.guardiao) trocarPeca(m, 'escada', 'escada');
    m.objetos = m.objetos.filter(o => !o.some); m.props = m.props.filter(p => !(q.feitos[p.id] && ['achar', 'porta', 'evento'].includes(p.tipo)));
  }
  m.q = q; m.guia = guiaMasmorra; m.porCima = porCima; m.tick = tick; m.tregua = performance.now() + 2500; m.neblina = {}; cena.mapa = m; return true;
}
// Descoberto o fiscal, cai a fantasia de vendedor de meia.
function desmascarar(npcs) { for (const n of npcs) if (n.id === 'banca_c') n.spriteId = n.faceId = n.palette = 'fiscal'; }
function trocarPeca(m, id, peca) { const o = m.objetos.find(o => o.id === id); if (o) { o.pinta = peca; [o.l, o.a] = medidaDe(peca); } }
function porEvento(t, m) {
  const e = m.acontecimento, { x, y } = m.evento, base = { id: 'evento', tipo: 'evento', label: 'Ver o que é', x: x / m.w, y: y / m.h, interactable: true, alcance: 80, altura: 84, missao: true }; if (t.run.mapa.feitos.evento) return;
  if (e.id === 'fiscal') { m.npcs.push({ ...base, id: 'pedala', eventoDe: true }); return; } if (e.id === 'fila') { for (let i = 0; i < 3; i++) m.npcs.push({ id: `fila_${i}`, name: 'Na fila', semRotulo: true, spriteId: ['duende', 'orc', 'esqueleto'][i], x: (x - 34 + i * 34) / m.w, y: y / m.h, tipo: 'evento', label: 'Ver a fila', interactable: true, missao: i === 1, alcance: 74 }); return; }
  const id = PECA_EVENTO[e.id] || 'pedestal'; if (id === 'orelhao') m.objetos.push({ id: 'orelhao', x, y, l: 46, a: 86, nome: '', base: y, alpha: 1 }); else { const [l, a] = medidaDe(id); m.objetos.push({ id: 'evento', pinta: id, x, y, l, a, nome: '', base: y, alpha: 1 }); } m.luzes.push([x, y - 30, 120]); m.props.push({ ...base, y: (y + 4) / m.h });
}
function porMobs(t, m) {
  pedirPoses(m.mobs.flatMap(b => t.run.mapa.feitos[b.parado ? 'guardiao' : b.id] ? [] : t.grupoDaPorta(b.porta).map(e => e.sprite)));
  for (const b of m.mobs) {
    if (t.run.mapa.feitos[b.parado ? 'guardiao' : b.id]) continue; const g = t.grupoDaPorta(b.porta), e = g[0];
    m.npcs.push({ id: b.id, mob: b, tipo: 'mob', name: b.dono ? 'Tem alguém seguindo este aqui' : g.length > 1 && !b.parado ? `${e.nome} +${g.length - 1}` : e.nome, spriteId: e.sprite, faceId: e.sprite, palette: 'vaso', skin: e.skin, altura: e.chefe ? 104 : b.tipo === 'guardiao' ? 82 : b.tipo === 'forte' ? 74 : 60, corpo: 22, x: b.x / m.w, y: b.y / m.h, interactable: true, label: 'Encarar', alcance: 58, guia: 'briga', sobre: b.parado ? '👹 Guarda a escada' : '⚔ De costas, dá para pegar de surpresa' });
  }
}
function abrirPassagem(m) {
  const g = m.planta.g; for (let i = 0; i < g.length; i++) if (g[i] === 2) g[i] = 1; m.props = m.props.filter(p => p.id !== 'segredo');
  const [x, y] = m.segredo.fundo; m.objetos.push({ id: 'achado_secreto', pinta: 'mesinha', x, y: y + 14, l: 98, a: 74, nome: '', base: y + 14, alpha: 1 }); m.luzes.push([x, y - 10, 150]); m.props.push({ id: 'achado_secreto', tipo: 'achadoSecreto', label: 'Olhar o cantinho', x: x / m.w, y: (y + 22) / m.h, interactable: true, alcance: 70, altura: 70 });
}
// A porta sai da frente e a sala aparece com o que tem dentro.
function abrirSala(m, vazia = false) {
  const g = m.planta.g, { fundo: [x, y], qual, meia } = m.sala, S = SALAS_TRANCADAS[qual], k = meia > 1 ? 1 : 0.62; for (let i = 0; i < g.length; i++) if (g[i] === 3) g[i] = 1; m.props = m.props.filter(p => p.id !== 'sala'); m.objetos = m.objetos.filter(o => o.id !== 'sala'); if (m.neblina) m.neblina.tela = null;
  for (const [i, [id, dx, dy]] of S.pecas.entries()) { if (meia < 2 && i === 1) continue; const [l, a] = medidaDe(id); m.objetos.push({ id: `sala_${i}`, pinta: id, x: x + dx * k, y: y + dy, l, a, nome: '', base: y + dy, alpha: 1 }); } m.luzes.push([x, y + 10, 190]);
  if (!vazia) m.props.push({ id: 'sala_fundo', tipo: 'sala', label: S.label, sobre: '🎁 Faz tempo que ninguém entra aqui', x: x / m.w, y: (y + 26) / m.h, interactable: true, alcance: 84, altura: 80 });
}

// ---- entrou no lugar: livros da partida, nome do andar, chegada no refúgio ----
export function entrouMasmorra(j) {
  const t = j.torre, r = t.run, q = r.mapa, m = j.mapa; revelar(j);
  const nome = q.tipo === 'refugio' ? REFUGIOS[q.qual] : null, regra = REGRAS_ANDAR[t.andar().regra], extra = REGRAS_NOITE[t.andar().regraNoite];
  if (r.pendentes > 0 || t.d.achados?.length || r.escolhas?.length || !q.chegou) agir(j, async () => {
    while (r.pendentes > 0) { t.lerLivro(await T.telaLivros(t, t.opcoesLivro(r.pendentes), r.pendentes)); r.pendentes--; t.salvar(); }
    await achados(t); if (q.chegou) return; q.chegou = true;
    if (nome) await fale(t, nome.chegada);
    else if (!j.flags.viuMasmorra) { j.flags.viuMasmorra = true; await fale(t, [['rodrigo', 'Ué. Cadê as portas?', 'confuso'], ['narrador', 'O corredor se abre. Tem teto, tem canto escuro, tem barulho de folha andando. E a escada está em algum lugar lá na frente.'], ['rodrigo', 'Olha o tamanho desse estúdio.', 'convencido']]); }
    if (!nome && !j.flags.viuFome) { j.flags.viuFome = true; await fale(t, [['rodrigo', 'Gente. Tá batendo uma fome.', 'arrepio'], ['danilo', 'E uma sede. Não de água. De água eu nunca tive.', 'danilo_sommelier'], ['narrador', 'Lutar e subir esvazia a barriga e aumenta a sede. Barriga cheia dá força. Barriga vazia tira, e tira muito. Barriga se resolve cozinhando na fogueira ou na panela de um andar. A sede, só na taverna.'], ['rodrigo', 'Bicho que cair a gente cozinha. É assim que as produtoras grandes fazem.', 'convencido']]); }
    t.salvar();
  });
  j.mostrarAviso(nome ? `${nome.nome}: ${nome.sub}` : `ANDAR ${r.andar} • ${m.nomeDoAndar}`, 4200); if (!nome) for (const x of [regra, extra]) if (x) j.mostrarAviso(`${x.icone || '📜'} ${x.nome}: ${x.desc}`, 5200);
}
// Toda ação passa por aqui: trava o jogo, roda e destrava, do mesmo jeito que as telas da torre.
function agir(j, fn) { if (j.cutsceneAtiva) return; j.cutscene.executar([{ acao: 'torre', tela: fn }]); }
const presente = (t, id) => id === 'rodrigo' || !MEMBROS[id] || t.rpg.emCena.includes(id);
// Fala de quem está junto. Quem ficou em casa não aparece só para comentar.
async function fale(t, falas) { for (const [quem, texto, expr] of falas) if (presente(t, quem)) await t.contar(quem, texto, expr); }
async function escolher(t, quem, texto, opcoes, nome) {
  const j = t.jogo, ator = j.encontrarPersonagem(quem) || { ...(j.dados.personagens[quem] || {}), id: quem }, i = await new Promise(ok => { const rosto = j.ui.mostrarEscolhas(nome || ator.name || 'Escolha', texto, opcoes.map(o => ({ texto: o })), ok); j.sprites.retrato(rosto, ator, j.sprites.expressao(ator, texto)); });
  j.ui.limpar(); return i;
}
// Página de roteiro escondida no andar (papeis.js).
function avisarPagina(t, onde) { const x = t.papeis.achar(onde, t.sorteio('papel', onde)); if (x) t.jogo.mostrarAviso(x, 5200); }
async function achados(t) { await escolherPremios(t); for (const id of [...(t.d.achados || [])]) { if (t.d.itens[id]) await T.telaAchado(t, id); t.d.achados = t.d.achados.filter(x => x !== id); t.salvar(); } }

// ---- andando pelo andar ----
const TAM = 5; // o mapinha revela pedaços de 5 por 5 ladrilhos
function revelar(j) {
  const q = j.torre.run.mapa, m = j.mapa, u = Math.floor(j.jogador.x * m.w / LADO / TAM), v = Math.floor(j.jogador.y * m.h / LADO / TAM); if (m.neblina.em === v * 64 + u) return; m.neblina.em = v * 64 + u;
  const antes = q.vistos.length; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (v + a) * 64 + u + b; if (v + a >= 0 && u + b >= 0 && !q.vistos.includes(k)) q.vistos.push(k); } if (q.vistos.length !== antes) m.neblina.tela = null;
}
const reta = (m, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 20); for (let i = 1; i < n; i++) if (m.solido(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
// O elevador do refúgio abre a porta para quem chega perto.
function portaDoElevador(j, m, X, Y) {
  const e = m.objetos.find(o => o.id === 'elevador'), perto = !!e && Math.hypot(e.x - X, e.y + 26 - Y) < 118; if (!e || perto === !!m.elevadorAberto) return;
  m.elevadorAberto = perto; trocarPeca(m, 'elevador', perto ? 'elevador_aberto' : 'elevador'); j.audio?.[perto ? 'claquete' : 'trinco']?.();
}
// `m.q` é o andar que está na tela. `run.mapa` já pode ser o próximo enquanto a troca de cena não acontece.
function tick(j, dt, agora) {
  const t = j.torre, m = j.mapa, q = m.q; if (!t?.run || t.run.mapa !== q || !j.livre) return;
  const X = j.jogador.x * m.w, Y = j.jogador.y * m.h; revelar(j); roncar(j, agora); if (q.tipo === 'refugio') { portaDoElevador(j, m, X, Y); return; } let perto = false;
  for (const f of m.folhas) if (!f.foi && Math.hypot(f.x - X, f.y - Y) < 30) { f.foi = true; q.feitos[f.id] = 1; const v = t.ganhar(f.v); j.audio?.moeda?.(); j.textoFlutuante = { texto: `+${v} 🍃`, inicio: agora }; }
  m.folhas = m.folhas.filter(f => !f.foi);
  for (const n of j.npcs) {
    const b = n.mob; if (!b) continue; const x = n.x * m.w, y = n.y * m.h, d = Math.hypot(X - x, Y - y), livre = agora > (m.tregua || 0);
    if (d < 280) perto = true;
    if (b.parado) { if (d < 44 && livre) { encarar(j, n, false); return; } continue; }
    // Viu o grupo: corre atrás por um tempo, um pouco mais devagar que o Gordão. Se perder de vista, desiste.
    if (livre && !n.caca && d < 165 && agora > (n.cansou || 0) && reta(m, x, y, X, Y)) { n.caca = agora + 3600; j.definirEmote(n, '!', agora, 900); j.audio?.beep?.(330, 0.08, 'square', 0.05); }
    let alvo = null, v = 0; if (n.caca) { if (agora > n.caca || d > 330 || !livre) { n.caca = 0; n.cansou = agora + 3800; j.definirEmote(n, '💤', agora, 900); } else { alvo = [X, Y]; v = 152; } }
    if (!alvo) { if (!n.rumo || agora > n.rumo[2]) { const s = m.salas.find(s => s.c === b.sala), raio = b.ronda || 190, tx = Math.max(s.x0 * LADO + 24, Math.min(s.x1 * LADO + 24, b.x + (Math.random() - 0.5) * raio * 2)), ty = Math.max(s.y0 * LADO + 40, Math.min(s.y1 * LADO + 24, b.y + (Math.random() - 0.5) * raio * 1.4)); n.rumo = [tx, ty, agora + 1800 + Math.random() * 2600]; } alvo = n.rumo; v = 54; }
    const dx = alvo[0] - x, dy = alvo[1] - y, k = Math.hypot(dx, dy); if (k > 5) { n.direcao = { x: dx, y: dy }; if (!j.deslocar(n, dx / k * v * dt, dy / k * v * dt) && !n.caca) n.rumo[2] = Math.min(n.rumo[2], agora + 300); }
    if (livre && d < 34) { encarar(j, n, false); return; }
  }
  // Sala nova: às vezes a turma tem o que comentar.
  const s = m.salas.find(s => X >= s.x0 * LADO && X < (s.x1 + 1) * LADO && Y >= s.y0 * LADO && Y < (s.y1 + 1) * LADO);
  if (s && !q.salas.includes(s.c)) { q.salas.push(s.c); if (querVisitar(t)) m.visita = agora + 800; else if (q.salas.length > 1 && q.papos < 3 && (Math.random() < 0.55 || q.salas.length - q.papos * 3 > 3)) m.papo = agora + 700; }
  if (m.visita && agora > m.visita && !perto) { m.visita = m.papo = 0; agir(j, () => visitar(t, fale, escolher)); return; }
  if (m.papo && agora > m.papo && !perto) { m.papo = 0; const p = papo(t); if (p) { q.papos++; agir(j, () => fale(t, p.falas)); } }
}
function papo(t) {
  const feitos = t.d.papos ||= [], podem = PAPOS.filter(p => (!p.lugar || p.lugar === t.jogo.mapa.tema) && p.quem.every(x => presente(t, x))); let l = podem.filter(p => !feitos.includes(p.id)); if (!l.length) { t.d.papos = []; l = podem; } if (!l.length) return null;
  const p = l[Math.floor(Math.random() * l.length)]; t.d.papos.push(p.id); return p;
}

// ---- brigas ----
function encarar(j, n, surpresa) { j.mapa.tregua = performance.now() + 1e9; agir(j, async t => { try { await encontro(t, n, surpresa); } finally { j.mapa.tregua = performance.now() + 2600; } }); }
async function encontro(t, n, surpresa) {
  const j = t.jogo, q = t.run.mapa, b = n.mob, g = t.grupoDaPorta(b.porta); q.n++; q.dono = !!b.dono; if (surpresa) for (const e of g) e.hp = Math.round(e.hp * 0.85);
  document.querySelector('#avisos')?.replaceChildren(); // o nome do andar não fica por cima da briga
  conhecer(j, n); const res = await t.lutar(g, b.tipo); if (t.run) q.dono = false; if (!await sobrou(t, res)) return; await depoisDaLuta(t, res, fale);
  if (res === 'fuga') { n.cansou = performance.now() + 7000; n.caca = 0; return; }
  q.feitos[b.parado ? 'guardiao' : b.id] = 1; sumir(j, n.id); colher(t, g); t.salvar(); await achados(t);
  if (t.run.viuDono && !j.flags.falouDono) { j.flags.falouDono = true; await t.cenas('dono'); }
  if (b.parado) { trocarPeca(j.mapa, 'escada', 'escada'); j.audio?.porta?.(); j.mostrarAviso('🪜 As raízes soltam a escada. O caminho está livre.', 4200); }
}
// Depois de qualquer luta. Devolve false quando a subida acabou ou voltou para a fogueira.
async function sobrou(t, res) {
  if (t.jogo.estado !== 'jogando') return false; if (res === 'derrota') { await cair(t); return false; }
  if (res === 'fuga') await T.recado(t, { icone: '🏃', titulo: 'Correram na hora certa', texto: 'O bicho fica parado, sem entender. Dá tempo de escolher outro caminho.' }); return true;
}
function colher(t, grupo) {
  const c = t.run.comida ||= {}, l = [], junta = f => { c[f] = (c[f] || 0) + 1; l.push((INGREDIENTES[f] || RAROS[f]).slice(0, 2).reverse().join(' ')); }, da = f => junta(Math.random() < 0.5 ? TAMBEM_CAI[f] : f);
  for (const e of grupo) if (TAMBEM_CAI[e.familia] && Math.random() < 0.7) da(e.familia); if (Math.random() < 0.45) da('carne'); if (confraria(t.d) >= 4) junta(['batata', 'cebola', 'linguica', 'peixe', 'queijo', 'ovo'][Math.floor(Math.random() * 6)]);
  for (const e of grupo) if (RAROS[e.sprite] && Math.random() < 0.5) junta(e.sprite); if (l.length) t.jogo.mostrarAviso(`Para a panela: ${l.join(', ')}`, 3600);
}

// ---- mexer nas coisas ----
export function interagirMasmorra(j, p) {
  const t = j.torre, m = j.mapa; if (!t?.run?.mapa) return true;
  if (p.mob) { const v = p.direcao || { x: 0, y: 1 }, costas = !p.caca && !p.mob.parado && ((j.jogador.x - p.x) * m.w * v.x + (j.jogador.y - p.y) * m.h * v.y) < 0; if (costas) j.mostrarAviso('👻 Pelas costas! Eles começam com 15% menos paciência.', 2600); encarar(j, p, costas); return true; }
  const fn = ACOES[p.eventoDe ? 'evento' : p.tipo]; if (fn) agir(j, () => fn(t, p, m)); return true;
}
const guardarFeito = (t, id) => { t.run.mapa.feitos[id] = 1; t.salvar(); };
const sumir = (j, id) => { j.props = j.props.filter(p => p.id !== id); j.mapa.props = j.mapa.props.filter(p => p.id !== id); j.npcs = j.npcs.filter(p => p.id !== id); j.mapa.npcs = j.mapa.npcs.filter(p => p.id !== id); j.mapa.objetos = j.mapa.objetos.filter(o => o.id !== id); };
async function premiarMissao(t, quem) {
  const r = t.run, q = r.mapa; q.feitos.missao = 1; r.dado = (r.dado || 0) + 1; (t.d.amigos ||= {})[quem] = (t.d.amigos[quem] || 0) + 1; const f = t.ganhar(10 + 3 * t.nivel); t.d.achados = [t.criarItem(gerarItem(t.sorteio('missao'), t.nivel, { sorte: 1.8 + t.sorte() })).id]; t.salvar();
  t.jogo.mostrarAviso(`Missão cumprida: +${f} 🍃 e +1 no dado do Cleitovisque`, 4600); await achados(t);
}
const ACOES = {
  async escada(t) {
    const j = t.jogo; if (!t.run.mapa.feitos.guardiao) { await fale(t, [['rodrigo', 'Tá amarrada de raiz. E tem gente na frente olhando feio.', 'confuso']]); return; }
    const falta = missaoAberta(t) ? ' A missão deste andar ainda não acabou, e ela fica para trás.' : ''; if (!await T.perguntar(t, { icone: '🪜', titulo: `Subir para o andar ${t.run.andar + 1}?`, texto: `O andar muda de lugar assim que vocês saem.${falta}`, sim: 'Subir', nao: 'Ainda não' })) return; j.audio?.porta?.(); await subir(t);
  },
  async porta(t, p) {
    const j = t.jogo, q = t.run.mapa; if (p.porta.tipo === 'cozinha') { if (!await cozinhaDoAndar(t) || j.estado !== 'jogando') return; guardarFeito(t, p.id); j.props = j.props.filter(x => x !== p); j.mapa.props = j.mapa.props.filter(x => x.id !== p.id); return; }
    if (p.tranca && (!await destrancar(t, p.id, p.tranca, fale) || j.estado !== 'jogando')) return;
    q.n++; const antes = t.run.livros.length, res = await t.entrar({ ...p.porta, sorte: q.trancas?.[p.id]?.sorte }); if (!await sobrou(t, res)) return; if (res === 'fuga') return; if ((p.id === 'altar' || p.id === 'sonho') && t.run.livros.length === antes) return;
    guardarFeito(t, p.id); if (p.id === 'bau') { trocarPeca(j.mapa, 'bau', 'bau_aberto'); j.props = j.props.filter(x => x !== p); j.mapa.props = j.mapa.props.filter(x => x.id !== p.id); } else if (p.id === 'cozinha' || p.id === 'altar' || p.id === 'sonho') { j.props = j.props.filter(x => x !== p); j.mapa.props = j.mapa.props.filter(x => x.id !== p.id); } else sumir(j, p.id); await achados(t);
  },
  async missao(t) {
    const j = t.jogo, q = t.run.mapa, M = j.mapa.missao; if (q.feitos.missao) { await prosa(t, M.quem); return; }
    if (!q.aceita) { await fale(t, M.pede); q.aceita = 1; t.salvar(); if (M.tipo === 'ordem' || q.achados < M.n) return; }
    if (M.tipo === 'achar' ? q.achados >= M.n : q.feitos.ordem) { await fale(t, M.fim); await premiarMissao(t, M.quem); } else await fale(t, M.falta);
  },
  async achar(t, p) { const j = t.jogo, q = t.run.mapa, M = j.mapa.missao; q.achados++; guardarFeito(t, p.id); sumir(j, p.id); j.audio?.moeda?.(); j.mostrarAviso(`${M.icone} ${M.coisa} ${q.achados}/${M.n}${q.aceita ? '' : '. Alguém deve estar procurando isto.'}`, 3200); if (q.aceita && q.achados === M.n) j.mostrarAviso(`Isso é tudo. Levem para ${GENTE[M.quem][0]}.`, 3600); },
  async ordem(t, p) {
    const j = t.jogo, q = t.run.mapa, M = j.mapa.missao; if (!q.aceita) { await fale(t, [['narrador', `${p.label}. Está esperando alguma coisa. Deve ter alguém neste andar que sabe o quê.`]]); return; } if (q.feitos.ordem || q.ordem.includes(p.n)) return;
    if (M.ordem[q.ordem.length] === p.n) { q.ordem.push(p.n); j.audio?.beep?.(440 + q.ordem.length * 140, 0.16, 'triangle', 0.1); if (q.ordem.length === M.ordem.length) { guardarFeito(t, 'ordem'); j.audio?.vitoriaBatalha?.(); j.mostrarAviso(`Tudo no lugar. Falem com ${GENTE[M.quem][0]}.`, 3600); } else j.mostrarAviso(`${p.label}: certo. ${q.ordem.length}/${M.ordem.length}`); }
    else { q.ordem = []; j.audio?.beep?.(130, 0.25, 'sawtooth', 0.08); j.mostrarAviso(`${p.label}? Não. Tudo apagou.`); } t.salvar();
  },
  async evento(t) {
    const j = t.jogo, e = j.mapa.acontecimento; await fale(t, e.falas); const i = await escolher(t, 'rodrigo', 'O que a turma faz?', e.op.map(o => o[0]), 'Gordão'), [, texto, efeito] = e.op[i]; await fale(t, [['narrador', texto]]);
    efeitoDe(t, efeito); guardarFeito(t, 'evento'); if (e.id === 'fiscal') sumir(j, 'pedala'); else if (e.id === 'fila') for (let k = 0; k < 3; k++) sumir(j, `fila_${k}`); else j.props = j.props.filter(p => p.id !== 'evento'); await achados(t);
  },
  async segredo(t, p, m) { t.jogo.audio?.porta?.(); await fale(t, [['rodrigo', 'Essa parede é de isopor. Quer ver?', 'convencido'], ['narrador', 'Não era de isopor. Mas abriu.']]); abrirPassagem(m); t.jogo.props = t.jogo.props.filter(x => x !== p); t.jogo.props.push(t.jogo.criarProp(m.props[m.props.length - 1])); repintarChao(); guardarFeito(t, 'segredo'); },
  async trancada(t, p, m) {
    const j = t.jogo; if (!await destrancar(t, 'sala', p.tranca, fale) || j.estado !== 'jogando') return; j.audio?.porta?.(); abrirSala(m); j.props = j.props.filter(x => x !== p); j.props.push(j.criarProp(m.props[m.props.length - 1])); repintarChao(); guardarFeito(t, 'sala'); j.mostrarAviso(`🚪 ${SALAS_TRANCADAS[m.sala.qual].nome}`, 3600);
  },
  async sala(t, p, m) {
    const S = SALAS_TRANCADAS[m.sala.qual]; await fale(t, S.falas); if (t.run.mapa.feitos.sala_fundo) return; guardarFeito(t, 'sala_fundo'); t.jogo.props = t.jogo.props.filter(x => x !== p); m.props = m.props.filter(x => x.id !== p.id); await premiarSala(t, m.sala.qual); avisarPagina(t, 'sala'); await achados(t);
  },
  async achadoSecreto(t, p, m) {
    const j = t.jogo, l = SEGREDOS[m.tema], r = t.run; await fale(t, [['narrador', l[semear(r.semente, 'segredo', r.andar) % l.length][0]]]); if (r.mapa.feitos.achadoSecreto) return; guardarFeito(t, 'achadoSecreto'); t.d.segredos = (t.d.segredos || 0) + 1; r.dado = (r.dado || 0) + 1; const f = t.ganhar(15 + 3 * t.nivel);
    t.d.achados = [t.criarItem(gerarItem(t.sorteio('segredo'), t.nivel, { sorte: 2.5 + t.sorte() })).id]; j.mostrarAviso(`Segredo ${t.d.segredos}: +${f} 🍃 e +1 no dado`, 4200); avisarPagina(t, 'segredo'); await achados(t);
  },
  // ---- refúgio ----
  prosa: (t, p) => prosa(t, p.id),
  async pista(t, p) {
    const q = t.run.mapa, C = CASOS[q.qual]; if (!q.feitos.casoAberto) { await fale(t, [['narrador', `${GENTE[p.id][0]} cumprimenta com a cabeça e volta para o que estava fazendo.`]]); return; } await fale(t, C.pistas[p.id]); (q.pistas ||= {})[p.id] = 1; t.salvar(); if (!q.feitos.caso && Object.keys(q.pistas).length === 3) t.jogo.mostrarAviso(`Já deu para pensar. Falem com ${GENTE[C.quem][0]}.`, 3600);
  },
  async vendedor(t, p) {
    const j = t.jogo, r = t.run, q = r.mapa, C = CASOS[q.qual], s = GENTE[p.id][1], preco = t.precoCha(), n = { nome: GENTE[p.id][0], sprite: s, abre: { boteco: 'O que vai ser? Tem o que tem.', feira: 'Olha, mas olha de lado.', acampamento: 'Senta. Aqui ninguém tem pressa.' }[q.qual], fala: '' };
    for (;;) {
      const op = []; if (!q.feitos.caso) op.push({ id: 'caso', texto: q.feitos.casoAberto ? 'Eu sei a resposta' : 'Está tudo bem por aqui?', nota: C.nome });
      if (q.qual === 'boteco') op.push({ id: 'pf', texto: `Prato feito • ${preco} 🍃`, nota: 'O grupo recupera toda a paciência', trava: r.cha || t.d.folhas < preco }, { id: 'chope', texto: `Rodada de chope • ${precoChope(t)} 🍃`, nota: q.feitos.chope ? 'A torneira precisa descansar' : 'Mata a sede da turma e dá um efeito', trava: !!q.feitos.chope || t.d.folhas < precoChope(t) }, { id: 'garrafa', texto: `Garrafa para viagem • ${precoGarrafa(t)} 🍃`, nota: 'Para acompanhar a janta' }, { id: 'banca', texto: 'Ver o que tem na prateleira', nota: 'Lanches e achados' });
      if (q.qual === 'feira') op.push({ id: 'rolo', texto: `Pacote sem nome • ${rolo(t)} 🍃`, nota: 'Metade do preço. Às vezes é fumaça', trava: (q.rolos || 0) >= 4 || t.d.folhas < rolo(t) }, { id: 'chope', texto: `Chope de procedência • ${precoChope(t)} 🍃`, nota: q.feitos.chope ? 'O barril sumiu. Ele também' : 'Mata pouco mais da metade da sede', trava: !!q.feitos.chope || t.d.folhas < precoChope(t) }, { id: 'garrafa', texto: `Garrafa para viagem • ${precoGarrafa(t)} 🍃`, nota: 'Para acompanhar a janta' }, { id: 'banca', texto: 'Ver a banca', nota: 'Preço de vitrine, item garantido' });
      if (q.qual === 'acampamento') op.push({ id: 'troca', texto: 'Trocar um item', nota: 'Volta outro, uma raridade acima. Uma vez', trava: !!q.feitos.troca || !trocaveis(t).length }, { id: 'banca', texto: 'Ver o que sobrou na roda', nota: 'Achados do bando' });
      op.push({ id: 'papo', texto: 'Jogar conversa fora', nota: 'De graça' }, { id: 'sair', texto: 'Depois a gente volta', nota: '' }); n.fala = `Vocês têm ${t.d.folhas} 🍃.`;
      const e = await T.telaNpc(t, n, op); j.ui.limpar(); if (e === 'sair') return;
      if (e === 'papo') await prosa(t, p.id); else if (e === 'chope') { await rodada(t, s, q.qual === 'boteco' ? 1 : 0.6); if (j.estado !== 'jogando') return; } else if (e === 'garrafa') await garrafas(t, s); else if (e === 'pf') { t.tomarCha(); j.audio?.goleCafe?.(); n.abre = 'Limparam até o desenho do prato. Assim que eu gosto.'; }
      else if (e === 'banca') await T.telaBanca(t); else if (e === 'caso') { if (await caso(t, C)) return; }
      else if (e === 'rolo') { t.pagar(rolo(t)); q.rolos = (q.rolos || 0) + 1; q.n++; const rr = t.sorteio('rolo', q.rolos); if (rr.chance(0.28)) await T.recado(t, { icone: '💨', titulo: 'Era fumaça', texto: rr.um(['O pacote estava cheio de ar. “Ar de altitude”, explica o Seu Rolo. “É mais fino.”', 'Dentro tem um tijolo com um bilhete: “tijolo”. Honesto, pelo menos.', 'O pacote abre e sai um pombo. O pombo tem recibo.']) }); else { t.d.achados = [t.criarItem(gerarItem(rr, t.nivel, { sorte: 1.6 + t.sorte() })).id]; await achados(t); } }
      else if (e === 'troca') { const id = await T.escolherItem(t, trocaveis(t), 'O que vocês dão em troca?'); if (id) { const v = t.d.itens[id].raro; t.destruir(id); t.vestirTraje(); guardarFeito(t, 'troca'); t.d.achados = [t.criarItem(gerarItem(t.sorteio('trocaBrisa'), t.nivel, { raro: melhorar(v) })).id]; await achados(t); } } t.salvar();
    }
  },
  fogueira: t => fogueira(t),
  async elevador(t) { if (await T.perguntar(t, { icone: '🛗', titulo: 'Descer até a biblioteca?', texto: 'O refúgio espera por vocês. Lá embaixo dá para guardar itens no baú, abrir pacote e trocar o grupo. A escada da biblioteca traz de volta para cá.', sim: 'Descer', nao: 'Ficar' })) t.jogo.cutscene.proxima = 'biblioteca'; },
  async subirDoRefugio(t) { const r = t.run, apagada = r.fogo?.andar !== r.andar ? ' A fogueira daqui ainda está apagada: sem ela, uma queda não volta para cá.' : ''; if (!await T.perguntar(t, { icone: '🪜', titulo: `Subir para o andar ${r.andar}?`, texto: `O próximo refúgio fica depois do andar ${proximaParada(r.andar)}.${apagada}`, sim: 'Subir', nao: 'Descansar mais' })) return; proximoAndar(t); }
};
const rolo = t => 8 + 2 * t.nivel, trocaveis = t => t.carregados().filter(c => !t.d.itens[c.id].lacre);
function efeitoDe(t, e) {
  const j = t.jogo, r = t.run, aviso = x => j.mostrarAviso(x, 3400);
  if (e === 'folhas') aviso(`+${t.ganhar(8 + 2 * t.nivel)} 🍃`); else if (e === 'cura') { t.rpg.curarGrupo(0.4); aviso('O grupo recupera 40% da paciência.'); } else if (e === 'dado') { r.dado = (r.dado || 0) + 1; aviso('O dado do Cleitovisque ficou do lado de vocês: +1.'); }
  else if (e === 'cansa') { for (const m of t.rpg.d.ativos) t.rpg.d.hp[m] = Math.max(0.1, t.rpg.vida(m) - 0.12); aviso('O grupo perde 12% da paciência.'); } else if (e === 'item') t.d.achados = [t.criarItem(gerarItem(t.sorteio('evento'), t.nivel, { sorte: 1 + t.sorte() })).id];
  else if (e === 'comida') { const c = r.comida ||= {}, rr = t.sorteio('comida'); for (let i = 0; i < 2; i++) { const f = rr.um(Object.keys(INGREDIENTES)); c[f] = (c[f] || 0) + 1; } aviso('Dois ingredientes para a panela.'); }
}
export async function prosa(t, id) { const l = PROSAS[id]; if (!l) return; const n = (t.d.prosas ||= {})[id] || 0; t.d.prosas[id] = n + 1; await fale(t, l[n % l.length]); }
async function caso(t, C) {
  const q = t.run.mapa; if (!q.feitos.casoAberto) { await fale(t, C.abre); guardarFeito(t, 'casoAberto'); return true; }
  const i = await escolher(t, C.quem, C.nome, C.opcoes.map(o => o[0])); if (!C.opcoes[i][1]) { await fale(t, C.errado); return true; } if (C.quem === 'seu_rolo') { desmascarar(t.jogo.npcs); desmascarar(t.jogo.mapa.npcs); } await fale(t, C.certo); guardarFeito(t, 'caso'); await premiarMissao(t, C.quem); return true;
}

// ---- fogueira: ponto de volta, descanso e panela ----
async function fogueira(t) {
  const j = t.jogo, r = t.run, cozinheiro = presente(t, 'muriludo') ? 'muriludo' : 'rodrigo';
  for (;;) {
    const acesa = r.fogo?.andar === r.andar, c = r.comida || {}, total = Object.values(c).reduce((a, b) => a + b, 0), op = [];
    if (!acesa) op.push({ id: 'acender', texto: 'Acender e descansar', nota: 'Vira o ponto de volta e recupera toda a paciência' });
    op.push({ id: 'cozinhar', texto: `Cozinhar (${total} ingrediente${total === 1 ? '' : 's'})`, nota: r.prato ? `Prato atual: ${PRATOS[r.prato][0]} ${'★'.repeat(r.pratoEst || 1)}` : 'Dois ingredientes viram um prato que vale até o próximo refúgio', trava: total < 2 }, { id: 'caderno', texto: 'Abrir o Caderno da Confraria', nota: `${receitasDe(t.d)} de ${Object.keys(PRATOS).length} receitas` }, { id: 'papo', texto: 'Ficar um pouco olhando o fogo', nota: 'A turma conversa' }, { id: 'sair', texto: 'Levantar', nota: '' });
    const e = await T.telaNpc(t, { nome: acesa ? 'Fogueira acesa' : 'Fogueira apagada', sprite: cozinheiro, abre: acesa ? 'Se a torre derrubar vocês, o dado pode trazer todo mundo de volta para cá.' : 'Tem lenha seca e lugar para todo mundo sentar.', fala: '' }, op); j.ui.limpar();
    if (e === 'sair') return;
    if (e === 'acender') { r.fogo = { andar: r.andar }; t.rpg.curarGrupo(1); trocarPeca(j.mapa, 'fogueira', 'fogueira'); j.audio?.vitoriaBatalha?.(); t.salvar(); await fale(t, [['narrador', 'O fogo pega de primeira. Todo mundo finge que não estava com frio.'], ['rodrigo', 'Pronto. Se der ruim, a gente regrava a partir daqui.', 'convencido']]); }
    if (e === 'papo') { const p = papo(t); if (p) await fale(t, p.falas); }
    if (e === 'cozinhar') { const comeu = await cozinhar(t); if (j.estado !== 'jogando') return; if (comeu) { const l = r.pratoEst === 3 ? DE_MESTRE : DO_COZINHEIRO; await fale(t, [[cozinheiro, l[Math.floor(Math.random() * l.length)]]]); } }
    if (e === 'caderno') { await caderno(t); j.ui.limpar(); }
  }
}
// Cozinha inteira: minigame, cartão da receita com a bebida e a turma comendo junta. Devolve false quando ninguém cozinhou.
async function cozinhar(t) {
  const j = t.jogo, r = t.run, quem = presente(t, 'muriludo') ? 'muriludo' : 'rodrigo', turma = t.rpg.emCena, chef = t.rpg.caminho('muriludo') === 'chef';
  const feito = await j.abrirMini(new Cozinha(j, { comida: r.comida || {}, cozinheiro: quem, turma, livro: t.d, ajuda: quem !== 'muriludo' ? 0 : chef ? 0.1 : 0.06, previa: (k, tempero) => linhasDe(juntar(ajudaDe(k, 1, nivelDe(xpDe(t.d, k))), temperoDe(tempero))).join(', ') }));
  if (!feito || j.estado !== 'jogando') return false;
  const p = servir(t, feito); t.salvar(); const bebida = await cartaoReceita(t, p); if (j.estado !== 'jogando') return true;
  if (bebida) { if (!--r.garrafas[bebida]) delete r.garrafas[bebida]; r.bebida = bebida; } t.salvar(); j.audio?.goleCafe?.();
  const lugar = r.mapa?.tipo === 'refugio' ? REFUGIOS[r.mapa.qual].nome : `Andar ${r.andar}`, mesa = await new Mesa(t, { tipo: 'janta', gente: naMesa(turma), prato: p.prato, est: p.est, bebida, legenda: `${PRATOS[p.prato][0]} ${'★'.repeat(p.est)} • ${lugar}` }).rodar();
  if (mesa?.media) { const n = t.d.notas ||= {}; n[p.prato] = Math.max(n[p.prato] || 0, mesa.media); } t.salvar(); j.atualizarHUD?.(); return true;
}
// O Gordão senta no meio. A mesa é dele.
const naMesa = l => { const o = l.filter(id => id !== 'rodrigo'); o.splice(Math.floor(o.length / 2), 0, 'rodrigo'); return o; };
// Rodada na taverna: escolher a cerveja, tirar o chope e brindar. `mata` é quanto a taverna resolve da sede.
async function rodada(t, dono, mata = 1) {
  const j = t.jogo, r = t.run, preco = precoChope(t), op = Object.entries(CERVEJAS).map(([id, B]) => ({ id, texto: B.nome, nota: `${linhasDe(B.ef).join(', ')}. ${B.desc}`, trava: t.d.folhas < preco })); op.push({ id: 'sair', texto: 'Só olhando a torneira', nota: '' });
  const tipo = await T.telaNpc(t, { nome: `Rodada para a turma • ${preco} 🍃`, sprite: dono, abre: 'O que vai ser?', fala: 'O efeito vale até o próximo refúgio.' }, op); j.ui.limpar(); if (tipo === 'sair') return;
  const chope = await j.abrirMini(new Chope(j, tipo, dono)); if (!chope || j.estado !== 'jogando') return; t.pagar(preco); beber(r, [0, 60, 80, 100][chope.est] * mata); r.chope = { tipo, est: chope.est }; r.mapa.feitos.chope = 1; t.salvar();
  const falas = BRINDES.filter(l => l.every(([id]) => presente(t, id))), mesa = await new Mesa(t, { tipo: 'chope', dono, gente: naMesa(t.rpg.emCena), bebida: tipo, falas: falas[Math.floor(Math.random() * falas.length)] || [['rodrigo', 'Saúde. E corta.', 'cafe']], legenda: `Reunião da Confraria • ${REFUGIOS[r.mapa.qual].nome}` }).rodar(); if (j.estado !== 'jogando') return;
  if (mesa?.brinde === 1) { t.rpg.curarGrupo(0.25); j.mostrarAviso('🍻 Brinde perfeito: +25% de paciência para o grupo.', 3600); } j.mostrarAviso(`🍺 ${CERVEJAS[tipo].nome}: ${linhasDe(efeitoDoChope(r)).join(', ')} até o próximo refúgio.`, 4600); t.salvar(); j.atualizarHUD?.();
}
async function garrafas(t, dono) {
  const j = t.jogo, r = t.run; for (;;) {
    const preco = precoGarrafa(t), n = garrafasDe(r), cabe = cabeGarrafa(t.d), op = Object.entries(CERVEJAS).map(([id, B]) => { const casa = Object.keys(DETALHES).filter(k => t.d.receitas?.[k] && DETALHES[k][2] === id).map(k => PRATOS[k][0]); return { id, texto: `${B.nome}${r.garrafas?.[id] ? ` (levam ${r.garrafas[id]})` : ''}`, nota: casa.length ? `Combina com ${casa.slice(0, 2).join(' e ')}` : 'Combina com algum prato que vocês ainda não fizeram', trava: n >= cabe || t.d.folhas < preco }; }); op.push({ id: 'sair', texto: 'Pronto', nota: '' });
    const e = await T.telaNpc(t, { nome: `Garrafa para viagem • ${preco} 🍃`, sprite: dono, abre: n >= cabe ? 'O isopor de vocês está cheio.' : 'Garrafa não mata a sede de ninguém. Serve para acompanhar a janta.', fala: `No isopor: ${n} de ${cabe}.` }, op); j.ui.limpar(); if (e === 'sair') return; t.pagar(preco); (r.garrafas ||= {})[e] = (r.garrafas[e] || 0) + 1; j.audio?.moeda?.(); t.salvar();
  }
}
const precoChope = t => 5 + t.nivel, precoGarrafa = t => 4 + t.nivel, ingredientes = r => Object.values(r.comida || {}).reduce((a, b) => a + b, 0);
// A panela de um andar: dá para cozinhar ali mesmo ou só beliscar o que já está pronto.
async function cozinhaDoAndar(t) {
  const n = ingredientes(t.run); if (n >= 2) {
    const e = await T.telaNpc(t, { nome: 'Cozinha do andar', sprite: presente(t, 'muriludo') ? 'muriludo' : 'rodrigo', abre: 'Fogão aceso, tábua limpa e ninguém por perto. A turma olha para a mochila.', fala: '' }, [{ id: 'cozinhar', texto: `Cozinhar (${n} ingredientes)`, nota: 'Prato de verdade, com a turma na mesa' }, { id: 'beliscar', texto: 'Beliscar o que está na panela', nota: 'Rápido: 35% de paciência e um pouco da barriga' }, { id: 'sair', texto: 'Deixar para depois', nota: '' }]); t.jogo.ui.limpar();
    if (e === 'sair') return false; if (e === 'cozinhar') { if (!await cozinhar(t)) return false; t.rpg.curarGrupo(0.35); return true; }
  }
  await t.entrar({ tipo: 'cozinha', semente: semear(t.run.semente, 'beliscar', t.run.andar) }); return true;
}

// Tocar no medidor da barriga: comer um ingrediente cru engana a fome no meio do andar.
export function beliscar(j) {
  if (!j.livre || !j.torre?.run) return; agir(j, async () => {
    const t = j.torre, r = t.run;
    for (;;) {
      const c = Object.entries(r.comida || {}).filter(([, n]) => n > 0), b = estadoBarriga(r), s = estadoSede(r);
      const e = await T.telaNpc(t, { nome: `${b.nome} • ${s.nome}`, sprite: presente(t, 'muriludo') ? 'muriludo' : 'rodrigo', abre: `Barriga em ${Math.round(barrigaDe(r))}%${b.curto ? ` (${b.curto})` : ''}, sede em ${Math.round(sedeDe(r))}%${s.curto ? ` (${s.curto})` : ''}.`, fala: c.length ? `Cru, cada ingrediente enche só ${CRU}%. Na panela ou na fogueira rende de 45% a 80%, e ainda ajuda na luta.` : 'A mochila está sem comida. Bicho vencido deixa ingrediente, e todo andar tem uma panela.' },
        [...c.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([f, n]) => ({ id: f, texto: `Comer cru: ${nomeDe(f)} (${n})`, nota: `Barriga +${CRU}%`, trava: barrigaDe(r) >= 99 })), { id: 'sair', texto: 'Fechar', nota: '' }]);
      j.ui.limpar(); if (e === 'sair') return; comerCru(r, e); j.audio?.goleCafe?.(); t.salvar();
    }
  });
}

// ---- subir, voltar e cair ----
const missaoAberta = t => !!t.run.mapa.aceita && !t.run.mapa.feitos.missao;
async function subir(t) {
  const r = t.run, qual = refugioDepois(r.andar); r.sala = SALAS - 1; r.mapa = qual ? novoRefugio(qual) : null; if (qual) { r.chope = null; if (!(r.andar - r.pratoAndar < 2)) r.prato = null; /* prato recém-comido atravessa o refúgio */ } t.terminarSala(); await t.chegada(); await achados(t); if (qual) { t.jogo.cutscene.proxima = 'masmorra'; return; }
  const vai = await T.perguntar(t, { icone: '🪜', titulo: `Andar ${r.andar} pela frente`, texto: `O próximo refúgio fica depois do andar ${proximaParada(r.andar)}. Se preferirem, o elevador da biblioteca está parado aqui: lá dá para guardar itens no baú e continuar a subida depois.`, sim: 'Continuar subindo', nao: 'Elevador da biblioteca' });
  if (vai) proximoAndar(t); else t.jogo.cutscene.proxima = 'biblioteca';
}
export function proximoAndar(t) { const r = t.run; if (r.fogo?.andar === r.andar && r.mapa?.tipo === 'refugio') r.fogo.feitos = r.mapa.feitos; r.estado = 'andar'; r.mapa = novoAndar(r); t._andar = null; andou(t); t.salvar(); t.jogo.cutscene.proxima = 'masmorra'; }
// A escada da biblioteca: volta para o refúgio, para o andar em que o grupo estava, ou começa o próximo.
export function retomar(t) { const r = t.run; if (r.mapa) t.jogo.cutscene.proxima = 'masmorra'; else proximoAndar(t); }
export function dificuldade(t) {
  const r = t.run, soma = [[r.dado || 0, 'ajudas na torre'], [r.prato ? 2 : 0, 'barriga cheia'], [presente(t, 'gato') ? 1 : 0, 'o gato encarou o dado']].filter(x => x[0]); let b = 0; for (const x of soma) { x[0] = Math.min(x[0], 5 - b); b += x[0]; } return { alvo: Math.min(19, 10 + 3 * (r.voltas || 0)), bonus: b, soma: soma.filter(x => x[0]) };
}
async function cair(t) {
  const j = t.jogo, r = t.run;
  if (r.fogo) {
    const { alvo, bonus, soma } = dificuldade(t), refugio = REFUGIOS[refugioDepois(r.fogo.andar - 1)].nome, um = l => l[Math.floor(Math.random() * l.length)], n = 1 + Math.floor(Math.random() * 20), passou = n === 20 || (n !== 1 && n + bonus >= alvo); r.jogou = n; t.salvar();
    await T.telaDado(t, { alvo, bonus, soma, n, passou, refugio, chama: um(DADO.chama), fala: n === 20 ? DADO.vinte : n === 1 ? DADO.um : um(passou ? DADO.passou : DADO.falhou) });
    if (passou) {
      const perde = n === 20 ? 0 : Math.min(t.d.folhas, Math.floor(r.folhas / 2)); t.d.folhas -= perde; r.folhas -= perde; r.voltas = (r.voltas || 0) + 1; r.andar = r.fogo.andar; r.sala = 0; r.estado = 'biblioteca'; r.mapa = { ...novoRefugio(refugioDepois(r.andar - 1)), feitos: r.fogo.feitos || {}, chegou: true, volta: r.voltas }; t._andar = null; t.d.achados = [];
      t.papeis.d.soltas = 0; t.limparFeitos(); t.rpg.descansar(); encher(r, 25); t.salvar(); if (perde) j.mostrarAviso(`Metade das folhas da subida voou: -${perde} 🍃`, 4200); j.cutscene.proxima = 'masmorra'; return;
    }
  }
  const fim = t.terminar('queda'); await T.telaFim(t, fim); if (t.d.subidas <= 3) await t.cenas(`queda_${t.d.subidas}`); j.cutscene.proxima = 'biblioteca';
}

// ---- objetivo, seta e desenho por cima ----
export function objetivoMasmorra(j) {
  const t = j.torre, r = t?.run, m = j.mapa, q = m.q; if (!q || !r) return ''; if (q.tipo === 'refugio') { if (r.fogo?.andar !== r.andar) return 'Acendam a fogueira: é o ponto de volta se vocês caírem.'; if (!q.feitos.caso) return q.feitos.casoAberto ? `${CASOS[q.qual].nome} Conversem com os três e respondam para ${GENTE[CASOS[q.qual].quem][0]}.` : `Descansem. ${GENTE[CASOS[q.qual].quem][0]} está com um problema.`; return `Quando quiserem, a escada leva ao andar ${r.andar}.`; }
  const M = m.missao, extra = q.feitos.missao || !q.aceita ? '' : M.tipo === 'achar' ? ` • ${M.icone} ${M.coisa} ${q.achados}/${M.n}` : q.feitos.ordem ? ` • Voltem até ${GENTE[M.quem][0]}` : ` • Pedestais ${q.ordem.length}/${M.ordem.length}`; return (q.feitos.guardiao ? 'A escada está livre. Subam ou terminem de explorar.' : 'Achem a escada. Alguém está de guarda nela.') + extra;
}
function guiaMasmorra(j) {
  const t = j.torre, q = j.mapa.q; if (!q || !t?.run) return null; const id = x => j.props.find(p => p.id === x) || null; if (q.tipo === 'refugio') return t.run.fogo?.andar !== t.run.andar ? id('fogueira') : null; const M = j.mapa.missao;
  if (!q.feitos.missao && q.aceita && (M.tipo === 'achar' ? q.achados >= M.n : q.feitos.ordem)) return j.npcs.find(n => n.id === M.quem) || null; return q.feitos.guardiao ? id('escada') : null;
}
let sombra = null;
// Névoa rasteira do cemitério: uma mancha pronta, repetida em faixas que andam devagar. Presa ao chão, não à câmera.
let mancha = null;
function neblina(c, x, y, w, h, agora) {
  if (!mancha) { mancha = document.createElement('canvas'); mancha.width = 160; mancha.height = 64; const g = mancha.getContext('2d'); for (const [a, b, r, k] of [[50, 36, 30, 0.5], [86, 28, 28, 0.55], [116, 38, 26, 0.45], [74, 42, 24, 0.4]]) { const d = g.createRadialGradient(a, b, 0, a, b, r); d.addColorStop(0, `rgba(190,205,225,${k})`); d.addColorStop(1, 'rgba(190,205,225,0)'); g.fillStyle = d; g.fillRect(0, 0, 160, 64); } }
  const L = 420, A = 150; for (let v = Math.floor((y - 90) / A); v * A < y + h; v++) { const anda = agora / (v & 1 ? 95 : -120) + v * 137; for (let u = Math.floor((x - 420 - anda) / L); u * L + anda < x + w; u++) { c.globalAlpha = 0.3 + 0.12 * Math.sin(agora / 2600 + u * 1.7 + v); c.drawImage(mancha, u * L + anda, v * A, 420, 130); } } c.globalAlpha = 1;
}
function porCima(c, j, agora) {
  const m = j.mapa, t = j.torre, q = m.q; if (!q) return; const w = j.canvas.width / j.zoomAtual, h = j.canvas.height / j.zoomAtual, x = j.camera.x - w / 2, y = j.camera.y - h / 2, L = LUGARES[m.tema], vivo = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Coisas com figura em cima: página, muda, livro, campainha.
  for (const o of m.objetos) if (o.icone && o.x > x - 60 && o.x < x + w + 60) { const n = /^ordem_(\d)/.exec(o.id), aceso = n && (q.feitos.ordem || q.ordem.includes(+n[1])), s = vivo ? Math.sin(agora / 420 + o.x) * 3 : 0; if (aceso) brilho(c, o.x, o.y - 50, 120, 110, 0.7); c.fillStyle = '#fff'; c.font = '20px system-ui'; c.textAlign = 'center'; c.globalAlpha = n && !aceso ? 0.75 : 1; c.fillText(o.icone, o.x, o.y - (n || o.id === 'livro' ? o.a - 12 : 14) + s); c.globalAlpha = 1; }
  if (L.nevoa) neblina(c, x, y, w, h, vivo ? agora : 0);
  // Escuridão com furos de luz, feita em tamanho pequeno.
  const K = 6, W = Math.ceil(w / K) + 2, H = Math.ceil(h / K) + 2; sombra ||= document.createElement('canvas'); if (sombra.width !== W || sombra.height !== H) { sombra.width = W; sombra.height = H; }
  const s = sombra.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.globalAlpha = L.escuro + (t.run?.noite ? 0.14 : 0); s.fillStyle = t.run?.noite ? '#0d0826' : '#060a18'; s.fillRect(0, 0, W, H); s.globalAlpha = 1; s.globalCompositeOperation = 'destination-out';
  const furo = (u, v, r) => { if (u < x - r || u > x + w + r || v < y - r || v > y + h + r) return; const a = (u - x) / K, b = (v - y) / K, g = s.createRadialGradient(a, b, 0, a, b, r / K); g.addColorStop(0, '#000'); g.addColorStop(0.45, '#000000b0'); g.addColorStop(1, '#0000'); s.fillStyle = g; s.fillRect(a - r / K, b - r / K, 2 * r / K, 2 * r / K); };
  furo(j.jogador.x * m.w, j.jogador.y * m.h - 24, 235); for (const [u, v, r] of m.luzes) furo(u, v, r + (vivo ? Math.sin(agora / 260 + u) * 5 : 0)); const fogo = m.objetos.find(o => o.pinta === 'fogueira'); if (fogo) furo(fogo.x, fogo.y - 20, 330 + (vivo ? Math.sin(agora / 130) * 10 : 0));
  c.imageSmoothingEnabled = true; c.drawImage(sombra, x, y, W * K, H * K); for (const [u, v, r] of m.luzes) if (u > x - r && u < x + w + r && v > y - r && v < y + h + r) brilho(c, u, v, r * 1.2, r, 0.13); if (fogo) brilho(c, fogo.x, fogo.y - 26, 340, 260, 0.34);
  for (const f of m.folhas || []) { if (f.x < x - 20 || f.x > x + w + 20) continue; const s = vivo ? Math.sin(agora / 300 + f.x) * 2 : 0; brilho(c, f.x, f.y - 6, 46, 40, 0.32); c.fillStyle = '#fff'; c.font = '17px system-ui'; c.textAlign = 'center'; c.fillText('🍃', f.x, f.y - 3 + s); }
  if (L.poeira && vivo) for (let i = 0; i < 26; i++) { const k = agora / 9000 + i * 0.37, u = x + (((i * 97.3 + Math.sin(k) * 40 - x) % w) + w) % w, v = y + (((i * 61.7 + agora / 90 * (0.5 + i % 3 * 0.3) - y) % h) + h) % h; c.globalAlpha = 0.25 + 0.3 * Math.sin(agora / 700 + i * 2); if (c.globalAlpha > 0.05) { c.fillStyle = '#ffe9ab'; c.fillRect(u, v, 2, 2); } c.globalAlpha = 1; }
  if (fogo && vivo) for (let i = 0; i < 9; i++) { const k = (agora / 1500 + i / 9) % 1; c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? '#ffa53a' : '#ffe08a'; c.fillRect(fogo.x + Math.sin(i * 7 + k * 5) * (10 + k * 16), fogo.y - 26 - k * 62, 3, 3); c.globalAlpha = 1; }
  if (!j.cutsceneAtiva && !j.dialogoAtivo) mapinha(c, j, m, q, x, y, w, h);
}
// O mapinha só mostra por onde vocês passaram.
function mapinha(c, j, m, q, x, y, w, h) {
  if (q.tipo === 'refugio') return; const p = m.planta, e = 3; if (!m.neblina.tela) { const a = m.neblina.tela = document.createElement('canvas'); a.width = p.W * e; a.height = p.H * e; const k = a.getContext('2d'); k.fillStyle = '#d9c79a'; for (let v = 0; v < p.H; v++) for (let u = 0; u < p.W; u++) if (p.em(u, v) === 1 && q.vistos.includes(Math.floor(v / TAM) * 64 + Math.floor(u / TAM))) k.fillRect(u * e, v * e, e, e); }
  const pe = j.canvas.height > j.canvas.width, esc = pe ? 0.62 : j.canvas.height / j.zoomAtual < 470 ? 0.68 : 0.86, L = p.W * e * esc, A = p.H * e * esc, z = j.zoomAtual / (j.dpr || 1), X = x + w - L - (pe ? 8 : 14) / z, Y = y + (pe ? 186 : 104) / z, visto = (u, v) => q.vistos.includes(Math.floor(v / LADO / TAM) * 64 + Math.floor(u / LADO / TAM)), por = (u, v, cor, r) => { c.fillStyle = cor; c.beginPath(); c.arc(X + u / LADO * e * esc, Y + v / LADO * e * esc, r, 0, 7); c.fill(); };
  c.globalAlpha = 0.82; c.fillStyle = '#0b1120'; c.fillRect(X - 5, Y - 5, L + 10, A + 10); c.strokeStyle = '#f6b84b88'; c.lineWidth = 1.5; c.strokeRect(X - 5, Y - 5, L + 10, A + 10); c.globalAlpha = 0.9; c.imageSmoothingEnabled = false; c.drawImage(m.neblina.tela, X, Y, L, A); c.imageSmoothingEnabled = true; c.globalAlpha = 1;
  for (const o of j.props) if (!o.escondido && o.interactable && visto(o.x * m.w, o.y * m.h)) por(o.x * m.w, o.y * m.h, o.tipo === 'escada' ? '#7ef29a' : o.tipo === 'achadoSecreto' ? '#d59bff' : '#ffb52e', o.tipo === 'escada' ? 4 : 2.6); for (const n of j.npcs) if (!n.follower && visto(n.x * m.w, n.y * m.h)) por(n.x * m.w, n.y * m.h, n.mob ? '#e2463f' : '#5fc8ff', n.mob?.parado ? 4 : 2.6); por(j.jogador.x * m.w, j.jogador.y * m.h, '#fff', 3.4);
}
