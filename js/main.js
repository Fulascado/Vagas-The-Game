import { carregarSave, reiniciarCap2 } from './storage.js?v=14';
import { InterfaceJogo } from './ui.js?v=14';
import { Jogo } from './game.js?v=14';
import { AudioJogo } from './audio.js?v=14';
import { CatalogoSprites } from './sprites.js?v=14';

const canvas = document.querySelector('#game');
const root = document.querySelector('#ui');
const ui = new InterfaceJogo(root);
const save = carregarSave();
const audio = new AudioJogo();
const sprites = new CatalogoSprites();
const fundos = {};
const audioButton = document.querySelector('#audio-toggle');
const dadosCapitulos = new Map();
// Capítulos que já existem no jogo. Ao criar data/cap3.json, acrescente-o aqui.
const CAPITULOS = { 1: 'O Diagnóstico', 2: 'Em Busca dos Velhos Amigos' };
let jogoAtual = null;
let carregando = false;

function atualizarBotaoAudio() {
  audioButton.textContent = audio.mutado ? '♪ Áudio: mudo (M)' : '♪ Áudio: ligado (M)';
  audioButton.setAttribute('aria-pressed', String(!audio.mutado));
}
// Celulares só liberam som quando o dedo solta a tela (touchend/pointerup/click), nunca ao encostar.
// Os ouvintes ficam ativos porque o sistema suspende o áudio ao trocar de app ou receber ligação.
for (const evento of ['touchend', 'pointerup', 'click', 'keydown']) {
  document.addEventListener(evento, () => audio.iniciar(), { capture: true, passive: true });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && audio.ctx) audio.iniciar(); });
// Se o som ainda estava parado, o primeiro toque no botão só liga, em vez de mutar.
let tocavaAntes = false;
document.addEventListener('pointerdown', () => { tocavaAntes = audio.ctx?.state === 'running'; }, { capture: true, passive: true });
audioButton.addEventListener('click', () => { if (tocavaAntes || audio.mutado) audio.alternarMute(); atualizarBotaoAudio(); });
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'm') { audio.alternarMute(); atualizarBotaoAudio(); }
});

// `novo` recomeça o capítulo; sem ele, o capítulo 2 continua da cena em que o jogador parou.
async function carregarCapitulo(numero = 1, novo = false) {
  if (carregando) return;
  carregando = true;
  ui.mostrarCarregando(`Capítulo ${numero} — ${CAPITULOS[numero] || ''}`);
  try {
    await prepararCapitulo(numero, novo);
  } catch (erro) {
    console.error(erro);
    ui.mostrarErro(erro.message, mostrarMenu);
  } finally {
    carregando = false;
  }
}

async function prepararCapitulo(numero, novo) {
  if (numero === 2 && (novo || !save.cap2.cena)) reiniciarCap2(save);
  let dadosCapitulo = dadosCapitulos.get(numero);
  if (!dadosCapitulo) {
    const resposta = await fetch(`./data/cap${numero}.json?v=14`);
    if (!resposta.ok) throw new Error(`Não foi possível carregar data/cap${numero}.json`);
    dadosCapitulo = await resposta.json();
    dadosCapitulos.set(numero, dadosCapitulo);
  }
  await Promise.all([
    sprites.carregar('./assets/personagens.png?v=14', './assets/expressoes.png?v=14'),
    ...(numero === 2 ? [
      sprites.carregarOctaviano('./assets/octaviano.png?v=14'),
      sprites.carregarAmbulantes('./assets/ambulantes.png?v=14'),
      sprites.carregarNpcsRua('./assets/npc_rua.png?v=14'),
      sprites.carregarFumaca('./assets/fumaca.png?v=14'),
      sprites.carregarOz({ danilo: './assets/danilo.png?v=14', bar: './assets/npc_oz_bar.png?v=14', clientes: './assets/clientes_mesas.png?v=14', gangue: './assets/gangue_mobilete.png?v=14' })
    ] : []),
    ...Object.entries(dadosCapitulo.cenas).map(async ([id, cena]) => {
      fundos[id] = await carregarImagem(`${cena.fundo}?v=14`);
      if (cena.palcoBatalha) {
        try { fundos[`palcoBatalha:${id}`] = await carregarImagem(`${cena.palcoBatalha}?v=14`); }
        catch { fundos[`palcoBatalha:${id}`] = fundos[id]; }
      }
    })
  ]);
  document.title = `Braulios — Capítulo ${numero}: ${dadosCapitulo.titulo}`;
  iniciarJogo(dadosCapitulo);
}

function iniciarJogo(dadosCapitulo) {
  jogoAtual?.destruir();
  root.innerHTML = '';
  jogoAtual = new Jogo(canvas, ui, dadosCapitulo, save, audio, sprites, fundos, resumo => {
    jogoAtual = null;
    if (resumo.tipo === 'preview') ui.mostrarPreviewOz(mostrarMenu, resumo);
    else {
      const proximo = resumo.capitulo + 1;
      ui.mostrarConclusao(mostrarMenu, { ...resumo, titulo: CAPITULOS[resumo.capitulo] }, CAPITULOS[proximo] ? { numero: proximo, titulo: CAPITULOS[proximo], jogar: () => carregarCapitulo(proximo) } : null);
    }
  });
}

function mostrarMenu() {
  jogoAtual?.destruir();
  jogoAtual = null;
  const continuar = () => carregarCapitulo(save.capitulosConcluidos.includes(1) ? 2 : 1);
  ui.mostrarMenu(continuar, () => ui.mostrarCapitulos(save.capitulosConcluidos, mostrarMenu, {
    cap1: () => carregarCapitulo(1), cap2: () => carregarCapitulo(2, true), continuarCap2: save.cap2.cena ? () => carregarCapitulo(2) : null
  }));
}

atualizarBotaoAudio();
const modoDebug = new URLSearchParams(location.search).get('debug');
if (modoDebug === 'sprites') {
  audioButton.hidden = true;
  carregarCapitulo();
} else {
  mostrarMenu();
}

function carregarImagem(caminho) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Não foi possível carregar ${caminho}`));
    img.src = caminho;
  });
}
