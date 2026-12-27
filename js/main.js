import { instalarVila, VILA_ATIVA } from './vila.js?v=51';
import { augusta } from './augusta.js?v=51';
import { avenidaArena } from './arena.js?v=51';
import { instalarMasmorra } from './masmorra.js?v=51';
import { carregarSave, reiniciarCapitulo, salvarSave, apagarSave, exportarSave, lerSaveExportado, importarSave } from './storage.js?v=51';
import { InterfaceJogo } from './ui.js?v=51';
import { Jogo } from './game.js?v=51';
import { AudioJogo } from './audio.js?v=51';
import { CatalogoSprites, FOLHAS_CAPITULO } from './sprites.js?v=51';
import { carregarFundo, carregarArte, LEVE, VERSAO } from './imagens.js?v=51';
import { ehToque, MEMBROS } from './telas.js?v=51';
import { DIFICULDADE } from './dados.js?v=51';
import { Cinema } from './cinema.js?v=51';
import { TelaInicial, mostrarCarregamento, esperarEntrada, claquete, fraseDeSaida, abrirPausa } from './inicio.js?v=51';
import { FREQUENCIAS } from './eventos.js?v=51';

const canvas = document.querySelector('#game');
const app = document.querySelector('#app');
let root = document.querySelector('#ui');
let ui = new InterfaceJogo(root);
const save = carregarSave();
const audio = new AudioJogo();
const sprites = new CatalogoSprites();
const fundos = {};
const audioButton = document.querySelector('#audio-toggle'), pausaButton = document.querySelector('#pausa-toggle');
const cinema = new Cinema(app, sprites, audio, fundos), inicio = new TelaInicial(app, sprites, audio);
// `?direto=1` (testes): sem capa, sem claquete e sem esperar o toque do resumo. `?cenas=todas` abre a galeria inteira.
const parametros = new URLSearchParams(location.search), DIRETO = parametros.has('direto');
// Capítulos que já existem no jogo. Ao criar data/cap7.json, acrescente-o aqui.
const CAPITULOS = { 1: 'O Diagnóstico', 2: 'Em Busca dos Velhos Amigos', 3: 'O Encontro Duplo do Lusga', 4: 'O Feitiço do Five Kings', 5: 'O Coração do Pradoca', 6: 'Alô, Hotline?', 7: 'O Churrasco na Braulios', 8: 'A Torre do Filipo' };
const SINOPSES = {
  1: 'O Gordão acorda, toma café e vai ao médico. O médico tem uma risada conhecida.', 2: 'Um último rolê para juntar a turma. O Danilo entrou em uma cervejaria e não saiu mais.', 3: 'O Lusga sumiu com duas moças góticas embaixo da Rua Augusta.',
  4: 'O Murilo mordeu um hambúrguer e não consegue parar. Nem ele, nem o salão inteiro.', 5: 'O Pradoca perdeu o coração em uma “danceteria”. Em três pedaços.', 6: 'O Zelington toca há três dias seguidos, com uma TV presa na cabeça.',
  7: 'A turma inteira, uma churrasqueira e um diretor que não aguenta mais guardar segredo.',
  8: 'Uma torre nasceu no Sul da cidade. Cada subida é diferente, e o dono dela promete matar geral.'
};
// O que já aconteceu quando cada capítulo está em andamento.
const RESUMOS = {
  1: 'Anos se passaram, o grupo se espalhou e o Gordão acordou sem desconfiar de nada.',
  2: 'Um médico muito suspeito disse que o Gordão só tem tempo para mais um rolê. O Octaviano apareceu com uma ideia: juntar a turma antiga, um por um. E tem um homem com uma câmera na cozinha. O primeiro é o Danilo.',
  3: 'O Danilo estava trancado no banheiro da Oz, na mão do Clube da Mobilete. Agora é a vez do Lusga, que foi a um encontro duplo na Augusta e não voltou.',
  4: 'O Lusga saiu da cripta com o violão inteiro e o coração em dois. À meia-noite, o Murilo mandou uma mensagem do Five Kings pedindo gelo.',
  5: 'Um Contra-Hambúrguer quebrou o feitiço do Rei Cheddarico, e o Murilo voltou para casa. Depois chegou uma foto: alguém acenando no segundo andar do Casarão, que não tem segundo andar.',
  6: 'O Pradoca saiu do Casarão com o coração remendado em crochê. Aí a TV da sala ligou sozinha: era o Zelington, pedindo socorro de dentro de uma TV.',
  7: 'O Zelington instalou duas TVs, que foi o trampo mais difícil da vida dele. A turma está completa e todo mundo sabe que é um filme. Quer dizer: quase todo mundo.',
  8: 'O Gordão finalmente entendeu que era tudo um filme. Aí uma torre de verdade saiu do chão, com um vilão de verdade, e ele acha que é a continuação.'
};
let dadosCinema = null;
let jogoAtual = null;
let carregando = false;
const visitas = []; // últimos lugares visitados, para liberar memória no celular
document.body.classList.toggle('toque', ehToque());

if (save.opcoes.mudo) audio.mutado = true;
function atualizarBotaoAudio() {
  audioButton.textContent = audio.mutado ? '🔇' : '♪';
  audioButton.setAttribute('aria-pressed', String(!audio.mutado));
}
function alternarSom() { audio.iniciar(); audio.alternarMute(); save.opcoes.mudo = audio.mutado; salvarSave(save); atualizarBotaoAudio(); }
// Celulares só liberam som quando o dedo solta a tela (touchend/pointerup/click), nunca ao encostar.
// Os ouvintes ficam ativos porque o sistema suspende o áudio ao trocar de app ou receber ligação.
for (const evento of ['touchend', 'pointerup', 'click', 'keydown']) {
  document.addEventListener(evento, () => audio.iniciar(), { capture: true, passive: true });
}
// Saiu da aba ou bloqueou o celular: salva o lugar e cala a música. Se demorar para voltar no celular, encontra o jogo pausado.
let escondidoEm = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { escondidoEm = performance.now(); jogoAtual?.guardarLugar(); audio.dormir(); return; }
  if (audio.ctx) audio.iniciar();
  if (jogoAtual?.livre && ehToque() && performance.now() - escondidoEm > 20000) pausar();
});
window.addEventListener('pagehide', () => jogoAtual?.guardarLugar());
// O botão Voltar do Android (e o do navegador) pausa o jogo em vez de jogar o jogador para fora da página.
history.replaceState({ braulios: 'inicio' }, '');
window.addEventListener('popstate', () => {
  if (cinema.ativo) { history.pushState({ braulios: 'jogo' }, ''); cinema.pular(); return; }
  if (jogoAtual) { history.pushState({ braulios: 'jogo' }, ''); if (app.querySelector('.pausa')) app.querySelector('[data-p="continuar"]').click(); else pausar(); return; }
  if (inicio.aberta && inicio.el.dataset.modo === 'folha') { history.pushState({ braulios: 'jogo' }, ''); inicio.folha(null); }
});
// Toque duplo não dá zoom na página nem abre menu de contexto no meio do jogo.
document.addEventListener('contextmenu', e => { if (ehToque()) e.preventDefault(); });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
// Se o som ainda estava parado, o primeiro toque no botão só liga, em vez de mutar.
let tocavaAntes = false;
document.addEventListener('pointerdown', () => { tocavaAntes = audio.ctx?.state === 'running'; }, { capture: true, passive: true });
audioButton.addEventListener('click', () => { if (tocavaAntes || audio.mutado) alternarSom(); atualizarBotaoAudio(); });
pausaButton.addEventListener('click', () => pausar());
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'm' && !event.repeat) alternarSom();
});

let esperaPausa = 0;
function pausar() {
  if (!jogoAtual || jogoAtual.estado !== 'jogando' || cinema.ativo || app.querySelector('.pausa')) return;
  // No meio de um golpe a pausa espera a sua vez, para não fazer ninguém errar o tempo.
  const luta = jogoAtual.combate; if (luta.ativo && luta.estado && !luta.estado.fim && luta.estado.fase !== 'escolha') { clearTimeout(esperaPausa); esperaPausa = setTimeout(pausar, 250); return; }
  abrirPausa(app, jogoAtual, { torreRapida: () => !!save.opcoes.torreRapida, trocarTorre: () => { save.opcoes.torreRapida = !save.opcoes.torreRapida; salvarSave(save); }, mudo: () => audio.mutado, alternarSom, continuar: () => {}, grupo: () => jogoAtual?.abrirMenu(), sair: () => sair() });
}
async function sair() {
  const j = jogoAtual; if (!j) return;
  const fim = () => { j.sairParaMenu(); };
  if (DIRETO) return fim();
  await claquete(app, { acima: 'Fim da gravação', texto: 'CORTA!', abaixo: fraseDeSaida(), tomada: save.tomadas || 1, audio, durante: fim });
}

// `novo` recomeça o capítulo; sem ele, o jogo continua da cena em que o jogador parou.
async function carregarCapitulo(numero = 1, novo = false) {
  if (carregando) return;
  carregando = true;
  const voltando = !novo && !!save.caps[numero]?.cena, u = save.ultimo?.capitulo === numero ? save.ultimo : null, comResumo = voltando && !DIRETO;
  inicio.fechar();
  // Entre o fim do capítulo 1 e o começo do 2 passa a cena pós-créditos, uma vez só.
  const ponte = `depois_${numero - 1}`, c = !voltando && !DIRETO && !save.cenas.includes(ponte) && (await lerCinema()).cenas[ponte];
  if (c) { root.innerHTML = ''; await passar(c); save.cenas.push(ponte); }
  mostrarCarregamento(ui, { numero, titulo: CAPITULOS[numero] || '', resumo: comResumo ? RESUMOS[numero] : '', objetivo: u?.objetivo, lugar: u?.lugar });
  try {
    if (!voltando) reiniciarCapitulo(save, numero);
    const dados = await prepararCapitulo(numero);
    if (comResumo) await esperarEntrada(ui);
    save.tomadas = (save.tomadas || 0) + 1; salvarSave(save);
    if (history.state?.braulios !== 'jogo') history.pushState({ braulios: 'jogo' }, '');
    if (DIRETO) iniciarJogo(dados);
    else await claquete(app, { acima: `Capítulo ${numero}`, texto: 'AÇÃO!', tomada: save.tomadas, audio, durante: () => iniciarJogo(dados) });
  } catch (erro) {
    console.error(erro);
    ui.mostrarErro(erro.message, () => mostrarMenu());
  } finally {
    carregando = false;
  }
}

async function lerJson(nome) {
  const r = await fetch(`./data/${nome}.json?v=${VERSAO}`);
  if (!r.ok) throw new Error(`Não foi possível carregar data/${nome}.json`);
  return r.json();
}

// O capítulo 2 e os seguintes dividem a mesma cidade: cap2.json é a base, mundo.json traz o que é comum
// (eventos, vendedor, missões paralelas) e cada capN.json acrescenta ou muda o que for do capítulo.
// Do 4 em diante entram também os anteriores, para a Augusta e o galpão continuarem abertos.
async function montarDados(numero) {
  if (numero === 1) return lerJson('cap1');
  const partes = await Promise.all(['cap2', 'mundo', ...Array.from({ length: Math.max(0, numero - 2) }, (_, i) => `cap${i + 3}`)].map(lerJson));
  return partes.reduce(juntar);
}
function juntar(base, extra) {
  const { cenas = {}, personagens = {}, dialogoPaleta = {}, eventos = [], ...resto } = extra;
  Object.assign(base, resto); Object.assign(base.personagens, personagens); Object.assign(base.dialogoPaleta, dialogoPaleta);
  base.eventos = [...(base.eventos || []), ...eventos];
  for (const [id, c] of Object.entries(cenas)) {
    if (!base.cenas[id]) { base.cenas[id] = c; continue; }
    const { mapa = {}, ...soltos } = c, alvo = base.cenas[id]; Object.assign(alvo, soltos);
    for (const [k, v] of Object.entries(mapa)) {
      if (!['npcs', 'props', 'doors', 'remendos'].includes(k)) { alvo.mapa[k] = v; continue; }
      const lista = alvo.mapa[k] ||= [];
      for (const item of v) { const velho = lista.find(x => x.id === item.id); if (velho) Object.assign(velho, item); else lista.push(item); }
    }
  }
  return base;
}

async function lerCinema() { dadosCinema ||= await lerJson('cinema').catch(() => ({ cenas: {}, cartazes: {} })); return dadosCinema; }

async function prepararCapitulo(numero) {
  const dados = await montarDados(numero); dados.cinema = await lerCinema();
  dados.capitulo = numero;
  if (numero >= 3) {
    if (VILA_ATIVA) instalarVila(dados, await lerJson('vila')); augusta(dados, save); avenidaArena(dados, save);
    // Trocou de Augusta clássica para grande (ou o contrário): o cenário antigo sai da memória.
    for (const id of ['augusta', 'avenida_arena']) if (dados.cenas[id] && !!dados.cenas[id].mapa.grande !== (fundos[id] === true)) delete fundos[id];
  }
  if (numero >= 8) instalarMasmorra(dados);
  dados.proximoCapitulo = !!CAPITULOS[numero + 1];
  // São muitos lugares para a memória de um celular: lá, cada cenário só é carregado quando o jogador entra nele.
  const inicial = save.caps[numero]?.cena; if (inicial && !visitas.includes(inicial)) visitas.push(inicial);
  const sobDemanda = LEVE && numero >= 3, jaComeca = new Set(['casa', 'overworld', save.caps[numero]?.cena]);
  Object.defineProperty(fundos, 'garantir', { value: sobDemanda ? id => garantirCena(dados, id) : null, configurable: true, enumerable: false });
  // No celular as artes entram uma de cada vez: menos pico de memória, menos página recarregando sozinha.
  const tarefas = [
    () => sprites.carregar('./assets/personagens.png', './assets/expressoes.png'),
    ...(numero >= 2 ? [() => sprites.carregarOctaviano('./assets/octaviano.png'), () => sprites.carregarFumaca('./assets/fumaca.png'), ...FOLHAS_CAPITULO[numero].map(f => () => sprites.carregarFolhas([f]))] : []),
    ...Object.entries(dados.cenas).filter(([id]) => !sobDemanda || jaComeca.has(id)).flatMap(([id, cena]) => [
      async () => { fundos[id] ||= cena.mapa.grande ? true : await carregarFundo(cena.fundo); },
      ...(cena.palcoBatalha ? [async () => { const c = `palco:${cena.palcoBatalha}`; fundos[c] ||= await carregarFundo(cena.palcoBatalha).catch(() => fundos[id]); fundos[`palcoBatalha:${id}`] = fundos[c]; }] : []),
      ...(cena.mapa.remendos || []).map(r => async () => { fundos[r.arte] ||= await carregarArte(`./assets/${r.arte}.png`); })
    ])
  ];
  let feitas = 0;
  const rodar = async () => { while (tarefas.length) { await tarefas.shift()(); ui.progresso(++feitas / (feitas + tarefas.length)); } };
  await tarefas.shift()();
  await Promise.all(Array.from({ length: LEVE ? 2 : 6 }, rodar));
  document.title = `Braulios — Capítulo ${numero}: ${dados.titulo}`;
  return dados;
}

// Carrega o cenário e o palco de luta de um lugar e solta os que não são visitados há mais tempo.
async function garantirCena(dados, id) {
  const cena = dados.cenas[id], palco = `palcoBatalha:${id}`;
  fundos[id] ||= cena.mapa.grande ? true : await carregarFundo(cena.fundo);
  if (cena.palcoBatalha) fundos[palco] ||= await carregarFundo(cena.palcoBatalha).catch(() => fundos[id]);
  for (const r of cena.mapa.remendos || []) fundos[r.arte] ||= await carregarArte(`./assets/${r.arte}.png`);
  const i = visitas.indexOf(id); if (i >= 0) visitas.splice(i, 1); visitas.push(id);
  while (visitas.length > 3) {
    const velho = visitas.shift(); if (['casa', 'overworld'].includes(velho)) continue;
    for (const k of [velho, `palcoBatalha:${velho}`]) { const f = fundos[k]; delete fundos[k]; if (f && !Object.values(fundos).includes(f) && f.getContext) f.width = f.height = 0; }
  }
}

function iniciarJogo(dados) {
  jogoAtual?.destruir();
  root.innerHTML = '';
  document.body.classList.add('no-jogo');
  jogoAtual = new Jogo(canvas, ui, dados, save, audio, sprites, fundos, async resumo => {
    jogoAtual = null; document.body.classList.remove('no-jogo');
    if (resumo.tipo === 'preview') ui.mostrarPreviewOz(() => mostrarMenu(), resumo);
    else if (resumo.tipo === 'menu') mostrarMenu();
    else if (resumo.tipo === 'proximo') carregarCapitulo(resumo.capitulo + 1);
    else {
      const proximo = resumo.capitulo + 1;
      ui.mostrarConclusao(() => mostrarMenu(), { ...resumo, titulo: CAPITULOS[resumo.capitulo] }, CAPITULOS[proximo] ? { numero: proximo, titulo: CAPITULOS[proximo], jogar: () => carregarCapitulo(proximo) } : null);
    }
  }, { cinema, aoPausar: pausar });
}
const passar = r => cinema.tocar(r, { pessoas: dadosCinema?.pessoas, paletas: dadosCinema?.paletas });

async function mostrarMenu(opcoes = {}) {
  jogoAtual?.destruir();
  jogoAtual = null; document.body.classList.remove('no-jogo');
  // Interface nova a cada volta: se uma luta ou conversa ficou aberta, o resto dela morre na antiga e não aparece por cima.
  const nova = document.createElement('div'); nova.id = 'ui'; nova.setAttribute('aria-live', 'polite'); root.replaceWith(nova); root = nova; ui = new InterfaceJogo(root);
  const numeros = Object.keys(CAPITULOS).map(Number), feito = n => save.capitulosConcluidos.includes(n), liberado = n => n === 1 || feito(n - 1), comecado = n => !!save.caps[n]?.cena;
  // Continua de onde parou. Se aquele capítulo já acabou e o próximo ainda não começou, o botão principal chama o próximo.
  const ultimo = save.ultimo, adiantado = Math.max(...numeros.filter(liberado)), n = ultimo && comecado(ultimo.capitulo) ? ultimo.capitulo : adiantado, prox = n + 1, vaiProProximo = feito(n) && CAPITULOS[prox] && !comecado(prox), alvo = vaiProProximo ? prox : n;
  const titulo = k => `Capítulo ${k}: ${CAPITULOS[k]}`, primeiraVez = !ultimo && !save.capitulosConcluidos.length && !comecado(1);
  const continuar = { numero: alvo, titulo: titulo(alvo), rotulo: primeiraVez ? 'Começar' : vaiProProximo ? 'Próximo capítulo' : comecado(alvo) ? 'Continuar' : 'Jogar', nota: primeiraVez ? 'Uma manhã normal. O que pode dar errado?' : SINOPSES[alvo], ultimo: !vaiProProximo && ultimo?.capitulo === alvo ? ultimo : null, acao: () => carregarCapitulo(alvo),
    outro: vaiProProximo && n > 1 ? { rotulo: `Continuar passeando no capítulo ${n}`, acao: () => carregarCapitulo(n) } : null };
  const cenas = Object.entries((await lerCinema()).cenas).filter(([, c]) => !c.escondida).map(([id, c]) => ({ id, titulo: c.titulo, capitulo: c.capitulo, icone: c.icone, vista: save.cenas.includes(id) || feito(c.capitulo) || parametros.get('cenas') === 'todas' })), freq = () => save.opcoes.eventos || 'normal';
  const equipe = save.caps[Math.max(0, ...numeros.filter(comecado))]?.rpg?.equipe || [];
  const faltam = ['danilo', 'lusga', 'muriludo', 'pradola', 'zelington'].filter(id => !equipe.includes(id)).length;
  const info = {
    save, continuar, cenas, equipe, alcance: Math.max(feito(1) ? 2 : 1, ...numeros.filter(k => comecado(k) || feito(k))), temProgresso: !primeiraVez,
    chamada: primeiraVez ? '' : faltam === 5 ? 'Faltam cinco amigos para o churrasco.' : faltam > 1 ? `Faltam ${faltam} amigos para o churrasco.` : faltam === 1 ? 'Falta um amigo para o churrasco.' : feito(8) ? 'A torre não tem fim. O Gordão está adorando o filme.' : feito(7) ? 'O filme acabou. E nasceu uma torre no Sul da cidade.' : 'Turma completa. Sábado tem churrasco.',
    capitulos: numeros.map(k => ({ numero: k, titulo: CAPITULOS[k], sinopse: SINOPSES[k], concluido: feito(k), liberado: liberado(k), jogar: () => carregarCapitulo(k, true), continuar: liberado(k) && comecado(k) && (k > 1 || !feito(1)) ? () => carregarCapitulo(k) : null })),
    verCena: async id => { const c = dadosCinema.cenas[id]; await passar(c); audio.setCena('titulo'); },
    opcoes: { augustaGrande: () => save.opcoes.augustaGrande !== false, trocarAugusta: () => { save.opcoes.augustaGrande = save.opcoes.augustaGrande === false; salvarSave(save); }, arenaGrande: () => save.opcoes.arenaGrande !== false, trocarArena: () => { save.opcoes.arenaGrande = save.opcoes.arenaGrande === false; salvarSave(save); }, torreRapida: () => !!save.opcoes.torreRapida, trocarTorre: () => { save.opcoes.torreRapida = !save.opcoes.torreRapida; salvarSave(save); }, mudo: () => audio.mutado, alternarSom, eventos: () => FREQUENCIAS[freq()].nome, trocarEventos: () => { const l = ['normal', 'raros', 'muitos']; save.opcoes.eventos = l[(l.indexOf(freq()) + 1) % 3]; salvarSave(save); }, dificuldade: () => DIFICULDADE[save.opcoes.dificuldade || 'normal'], trocarDificuldade: () => { const l = ['facil', 'normal', 'dificil']; save.opcoes.dificuldade = l[(l.indexOf(save.opcoes.dificuldade || 'normal') + 1) % 3]; salvarSave(save); }, apagar: () => { apagarSave(save); mostrarMenu(); },
      levar: async () => { const texto = await exportarSave(save), d = new Date(), nome = `braulios-progresso-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.txt`, url = URL.createObjectURL(new Blob([texto], { type: 'text/plain' })), a = Object.assign(document.createElement('a'), { href: url, download: nome }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); },
      trazer: async texto => { const dados = await lerSaveExportado(texto), caps = (dados.capitulosConcluidos || []).join(', ') || 'nenhum'; if (!window.confirm(`Trocar o progresso deste aparelho pelo do arquivo?\n\nCapítulos concluídos no arquivo: ${caps}.\n\nO progresso que está neste aparelho agora será substituído.`)) return false; importarSave(save, dados); mostrarMenu(); return true; } }
  };
  inicio.abrir(info, opcoes);
}

atualizarBotaoAudio();
if (parametros.get('debug') === 'sprites') {
  audioButton.hidden = true;
  carregarCapitulo();
} else {
  mostrarMenu({ capa: !DIRETO });
}
