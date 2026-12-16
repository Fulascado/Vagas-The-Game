import { carregarSave } from './storage.js';
import { InterfaceJogo } from './ui.js';
import { Jogo } from './game.js';
import { AudioJogo } from './audio.js';

const canvas = document.querySelector('#game');
const root = document.querySelector('#ui');
const ui = new InterfaceJogo(root);
const save = carregarSave();
const audio = new AudioJogo();
const audioButton = document.querySelector('#audio-toggle');
let dadosCapitulo;

function atualizarBotaoAudio() { audioButton.textContent = audio.mutado ? '♪ Áudio: mudo (M)' : '♪ Áudio: ligado (M)'; audioButton.setAttribute('aria-pressed', String(!audio.mutado)); }
function ativarAudio() { audio.iniciar(); }
document.addEventListener('pointerdown', ativarAudio, { once: true });
document.addEventListener('keydown', ativarAudio, { once: true });
audioButton.addEventListener('click', async () => { await audio.iniciar(); audio.alternarMute(); atualizarBotaoAudio(); });
window.addEventListener('keydown', async event => {
  if (event.key.toLowerCase() === 'm') { await audio.iniciar(); audio.alternarMute(); atualizarBotaoAudio(); }
});

async function carregarCapitulo() {
  if (!dadosCapitulo) {
    const resposta = await fetch('./data/cap1.json');
    if (!resposta.ok) throw new Error('Não foi possível carregar data/cap1.json');
    dadosCapitulo = await resposta.json();
  }
  iniciarJogo();
}
function iniciarJogo() {
  root.innerHTML = '';
  new Jogo(canvas, ui, dadosCapitulo, save, audio, () => ui.mostrarConclusao(mostrarMenu));
}
function mostrarMenu() {
  ui.mostrarMenu(carregarCapitulo, () => ui.mostrarCapitulos(save.capitulosConcluidos, mostrarMenu, carregarCapitulo));
}
atualizarBotaoAudio();
mostrarMenu();
