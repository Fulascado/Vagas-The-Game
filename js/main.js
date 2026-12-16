import { carregarSave } from './storage.js?v=3';
import { InterfaceJogo } from './ui.js?v=3';
import { Jogo } from './game.js?v=3';
import { AudioJogo } from './audio.js?v=3';
import { CatalogoSprites } from './sprites.js?v=3';

const canvas = document.querySelector('#game');
const root = document.querySelector('#ui');
const ui = new InterfaceJogo(root);
const save = carregarSave();
const audio = new AudioJogo();
const sprites = new CatalogoSprites();
const fundos = {};
const audioButton = document.querySelector('#audio-toggle');
let dadosCapitulo;
let jogoAtual = null;

function atualizarBotaoAudio() {
  audioButton.textContent = audio.mutado ? '♪ Áudio: mudo (M)' : '♪ Áudio: ligado (M)';
  audioButton.setAttribute('aria-pressed', String(!audio.mutado));
}
function ativarAudio() { audio.iniciar(); }
document.addEventListener('pointerdown', ativarAudio, { once: true });
document.addEventListener('keydown', ativarAudio, { once: true });
audioButton.addEventListener('click', async () => { await audio.iniciar(); audio.alternarMute(); atualizarBotaoAudio(); });
window.addEventListener('keydown', async event => {
  if (event.key.toLowerCase() === 'm') { await audio.iniciar(); audio.alternarMute(); atualizarBotaoAudio(); }
});

async function carregarCapitulo() {
  if (!dadosCapitulo) {
    const resposta = await fetch('./data/cap1.json?v=3');
    if (!resposta.ok) throw new Error('Não foi possível carregar data/cap1.json');
    dadosCapitulo = await resposta.json();
  }
  await Promise.all([
    sprites.carregar('./assets/personagens.png?v=3', './assets/expressoes.png?v=3'),
    ...Object.entries(dadosCapitulo.cenas).map(async ([id, cena]) => { fundos[id] = await carregarImagem(`${cena.fundo}?v=3`); })
  ]);
  iniciarJogo();
}

function iniciarJogo() {
  jogoAtual?.destruir();
  root.innerHTML = '';
  jogoAtual = new Jogo(canvas, ui, dadosCapitulo, save, audio, sprites, fundos, resumo => {
    jogoAtual = null;
    ui.mostrarConclusao(mostrarMenu, resumo);
  });
}

function mostrarMenu() {
  jogoAtual?.destruir();
  jogoAtual = null;
  ui.mostrarMenu(carregarCapitulo, () => ui.mostrarCapitulos(save.capitulosConcluidos, mostrarMenu, carregarCapitulo));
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