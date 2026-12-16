// Catálogo de sprites pixel art 48x48, gerado em canvas fora da tela.
// A paleta, o contorno escuro e as proporções seguem a folha de referência.
const TAM = 48;
const P = {
  contorno: '#20232b', contorno2: '#343943', pele: '#e3ae89', peleLuz: '#f5c6a0', peleSombra: '#bd8064',
  cabelo: '#4b3026', cabeloLuz: '#76503a', barba: '#53372b', camiseta: '#272a30', camisaLuz: '#42464d', calca: '#303846', sapato: '#e4e7df',
  azul: '#93adbd', branco: '#f5f4ed', cinza: '#737981', rosa: '#b87783', creme: '#e6d8b7', medicoAzul: '#8baebc', estetoscopio: '#596d78', dourado: '#d5aa5b'
};

export class CatalogoSprites {
  constructor(personagens = {}) { this.personagens = personagens; this.cache = new Map(); }

  chave(personagem, pose, direcao, frame, look) {
    return [personagem.faceId || personagem.id, look || personagem.look || '', pose, direcao, frame].join('|');
  }
  obter(personagem, pose = 'parado', direcao = 'baixo', frame = 0, look = '') {
    const key = this.chave(personagem, pose, direcao, frame, look);
    if (!this.cache.has(key)) this.cache.set(key, this.criar(personagem, pose, direcao, frame, look));
    return this.cache.get(key);
  }
  criar(personagem, pose, direcao, frame, look) {
    const canvas = novoCanvas(TAM, TAM), c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    const tipo = personagem.faceId || personagem.id;
    const frente = direcao !== 'cima';
    const lateral = direcao === 'esquerda' || direcao === 'direita';
    const espelho = direcao === 'esquerda';
    c.save();
    if (espelho) { c.translate(TAM, 0); c.scale(-1, 1); }
    if (tipo === 'rodrigo') desenharRodrigo(c, pose, frente, lateral, frame);
    else if (tipo === 'esposa') desenharEsposa(c, look || personagem.look, pose, frente, lateral, frame);
    else if (tipo === 'medico') desenharMedico(c, pose, frente, lateral, frame);
    else if (tipo === 'cinegrafista') desenharCinegrafista(c, pose, frente, lateral, frame);
    else if (tipo === 'octaviano') desenharOctaviano(c, pose, frente, lateral, frame);
    else if (tipo === 'narrador') desenharNarrador(c);
    else desenharRodrigo(c, pose, frente, lateral, frame);
    c.restore();
    return canvas;
  }
  desenhar(c, personagem, x, y, pose = 'parado', direcao = 'baixo', frame = 0, look = '') {
    const sprite = this.obter(personagem, pose, direcao, frame, look);
    c.imageSmoothingEnabled = false;
    c.drawImage(sprite, Math.round(x - 24), Math.round(y - 24), 48, 48);
  }
  expressao(personagem, texto = '', animacao = '') {
    const id = personagem?.faceId || personagem?.id;
    const t = texto.toLowerCase();
    if (id === 'rodrigo') {
      if (animacao === 'tomar_cafe' || t.includes('café')) return 'cafe';
      if (t.includes('poh, mermão') || t.includes('poh mermão')) return 'grito';
      if (t.includes('estranho') || t.includes('familiar') || t.includes('?')) return 'duvida';
      return 'neutro';
    }
    if (id === 'esposa' && (t.includes('riso') || t.includes('kkk') || t.includes('heheehe'))) return 'rindo';
    if (id === 'medico' && t.includes('heheehe')) return 'rindo';
    if (id === 'medico' && (t.includes('peruca') || t.includes('ajust') || t.includes('médico'))) return 'ajeitando';
    return 'neutro';
  }
  retrato(canvas, personagem, expressao = 'neutro', look = '') {
    if (!canvas || !personagem) return;
    const c = canvas.getContext('2d'), sprite = this.obter(personagem, `retrato_${expressao}`, 'baixo', 0, look);
    c.imageSmoothingEnabled = false; c.clearRect(0, 0, 48, 48); c.fillStyle = P.azul; c.fillRect(0, 0, 48, 48);
    // Recorta cabeça e ombros e amplia verticalmente, como o busto da referência.
    c.drawImage(sprite, 0, 0, 48, 30, 0, 0, 48, 48);
  }
}

function novoCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; return canvas;
}
function px(c, cor, x, y, w, h) { c.fillStyle = cor; c.fillRect(x, y, w, h); }
function outlineBody(c, x, y, w, h, fill) { px(c, P.contorno, x, y, w, h); px(c, fill, x + 2, y + 2, w - 4, h - 4); }
function cabeca(c, pele = P.pele, cabelo = P.cabelo, lateral = false) {
  px(c, P.contorno, 15, 6, 19, 19); px(c, pele, 17, 8, 15, 15); px(c, P.peleLuz, 18, 9, 11, 4); px(c, P.peleSombra, 18, 20, 12, 3);
  px(c, pele, 13, 13, 3, 5); px(c, pele, 33, 13, 3, 5);
  px(c, P.contorno, 15, 5, 19, 5); px(c, cabelo, 17, 3, 15, 6); px(c, P.cabeloLuz, 19, 4, 8, 2); px(c, cabelo, 14, 8, 4, 8);
  if (!lateral) px(c, cabelo, 31, 8, 4, 5);
}
function pernas(c, quadro, cor = P.calca) {
  const desloca = quadro ? 2 : 0;
  outlineBody(c, 16, 34, 7, 10 + desloca, cor); outlineBody(c, 26, 34, 7, 10 - desloca, cor);
  px(c, P.contorno, 14, 43 + desloca, 11, 3); px(c, P.sapato, 15, 43 + desloca, 9, 2);
  px(c, P.contorno, 24, 43 - desloca, 11, 3); px(c, P.sapato, 25, 43 - desloca, 9, 2);
}
function desenharRodrigo(c, pose, frente, lateral, quadro) {
  pernas(c, pose === 'andar' ? quadro : 0);
  outlineBody(c, 10, 22, 28, 16, P.camiseta); px(c, '#17191d', 12, 25, 24, 10); px(c, P.camisaLuz, 12, 23, 4, 10); px(c, '#1b1e23', 31, 26, 5, 8);
  cabeca(c, P.pele, P.cabelo, lateral);
  if (frente) {
    // Barba cheia, bigode fechado e óculos retangulares claros.
    px(c, P.barba, 17, 17, 15, 7); px(c, '#76513a', 18, 18, 12, 2); px(c, P.pele, 21, 21, 6, 2);
    px(c, '#e8f1ed', 17, 12, 7, 4); px(c, '#e8f1ed', 26, 12, 7, 4); px(c, '#9fb6c0', 18, 13, 5, 2); px(c, '#9fb6c0', 27, 13, 5, 2);
    px(c, '#d9e9e8', 15, 11, 10, 2); px(c, '#d9e9e8', 25, 11, 10, 2); px(c, '#d9e9e8', 15, 11, 2, 6); px(c, '#d9e9e8', 33, 11, 2, 6); px(c, '#d9e9e8', 24, 13, 3, 2);
    if (pose === 'retrato_grito') { px(c, '#321d1c', 21, 20, 8, 5); px(c, '#fff0dc', 22, 20, 6, 1); }
    else if (pose === 'retrato_duvida') { px(c, P.contorno, 17, 10, 7, 2); px(c, P.contorno, 27, 10, 6, 2); px(c, P.peleSombra, 20, 22, 6, 1); px(c, '#f5d26a', 36, 5, 5, 7); }
    else if (pose === 'retrato_cafe' || pose === 'tomar_cafe') { px(c, '#4b3026', 19, 12, 4, 2); px(c, '#4b3026', 28, 12, 4, 2); px(c, '#ded1b9', 35, 18, 9, 10); px(c, '#f1e9d8', 36, 19, 6, 6); px(c, '#dcae89', 33, 23, 3, 5); px(c, '#f1eee3', 35, 13, 2, 4); px(c, '#f1eee3', 39, 11, 2, 4); }
    else { px(c, '#312522', 19, 13, 3, 2); px(c, '#312522', 28, 13, 3, 2); px(c, P.peleSombra, 22, 22, 5, 1); }
  } else {
    // Vista traseira do cabelo curto e barba apenas na silhueta lateral.
    px(c, P.cabelo, 17, 7, 16, 12); px(c, P.cabeloLuz, 19, 8, 8, 3);
    if (lateral) { px(c, P.barba, 29, 15, 5, 6); px(c, '#dce7e9', 28, 12, 5, 3); }
  }
  if (pose === 'tomar_cafe' || pose === 'retrato_cafe') {
    px(c, P.pele, 35, 28, 5, 5); px(c, P.contorno, 37, 26, 8, 8); px(c, '#eee5cf', 38, 27, 6, 5); px(c, '#b9d2d2', 39, 28, 4, 1); px(c, '#ddd5c2', 44, 29, 2, 3);
    px(c, '#e8f1f2', 39, 20, 2, 4); px(c, '#e8f1f2', 42, 17, 2, 5);
  }
  if (pose === 'coçar_bumbum') { px(c, P.pele, 35, 27, 4, 4); px(c, P.pele, 38, 30, 3, 4); px(c, P.contorno, 37, 32, 5, 2); }
  if (pose === 'retrato_duvida' || pose === 'coçar_cabeca') { px(c, P.pele, 35, 18, 4, 3); px(c, P.peleSombra, 38, 16, 3, 4); }
}
function desenharEsposa(c, look, pose, frente, lateral, quadro) {
  const enfermeira = look === 'enfermeira'; pernas(c, pose === 'andar' ? quadro : 0, '#333b46');
  outlineBody(c, 12, 22, 24, 16, enfermeira ? P.branco : '#9d606c');
  if (enfermeira) { px(c, '#dbe8e7', 14, 24, 20, 11); px(c, P.medicoAzul, 23, 23, 3, 14); px(c, '#d7e3e3', 12, 27, 4, 8); }
  else { px(c, '#6d4446', 14, 23, 20, 12); px(c, '#f0e4ca', 18, 26, 12, 11); px(c, '#fff4db', 19, 27, 10, 7); px(c, '#d8cbaa', 21, 29, 6, 1); }
  // Mesmo rosto nas duas cenas, cabelo preso em coque baixo.
  px(c, P.contorno, 16, 5, 18, 20); px(c, P.pele, 18, 9, 14, 13); px(c, P.peleLuz, 19, 10, 10, 5);
  px(c, P.cabelo, 16, 4, 18, 7); px(c, P.cabeloLuz, 19, 5, 8, 2); px(c, P.cabelo, 15, 8, 4, 13); px(c, P.cabelo, 31, 9, 4, 10); px(c, P.cabelo, 28, 20, 8, 7); px(c, P.rosa, 31, 24, 4, 3);
  if (enfermeira) { px(c, P.contorno, 14, 4, 21, 5); px(c, '#f4f4ed', 16, 3, 17, 4); px(c, '#fff', 18, 2, 12, 2); px(c, '#d44750', 23, 3, 4, 3); }
  if (frente) {
    px(c, '#39291f', 20, 14, 2, 2); px(c, '#39291f', 28, 14, 2, 2); px(c, '#a54f59', 23, 19, 5, 1);
    if (pose === 'retrato_rindo') { px(c, '#a84e60', 22, 18, 6, 3); px(c, '#fff0e5', 23, 18, 4, 1); px(c, P.pele, 33, 20, 4, 5); }
    else if (pose === 'retrato_ajeitando') { px(c, P.pele, 34, 8, 4, 4); px(c, P.cabelo, 31, 6, 5, 3); }
  } else if (lateral) { px(c, P.peleSombra, 30, 15, 4, 3); px(c, '#39291f', 29, 14, 2, 2); }
  if (pose === 'retrato_rindo') { px(c, P.pele, 35, 20, 5, 9); px(c, '#f5d1ad', 35, 21, 3, 6); }
}
function desenharMedico(c, pose, frente, lateral, quadro) {
  pernas(c, pose === 'andar' ? quadro : 0);
  outlineBody(c, 10, 21, 28, 18, P.branco); px(c, '#dfe8e8', 12, 24, 5, 12); px(c, '#dfe8e8', 31, 24, 5, 12); px(c, P.medicoAzul, 22, 23, 4, 15);
  px(c, P.contorno, 15, 6, 19, 19); px(c, P.pele, 17, 9, 15, 14); px(c, P.cabelo, 15, 5, 19, 8); px(c, P.cabeloLuz, 18, 5, 8, 3);
  // Peruca torta em tufos quadrados castanhos.
  px(c, P.contorno, 13, 3, 24, 7); px(c, '#68452f', 14, 2, 21, 6); px(c, '#8a6040', 17, 1, 8, 3); px(c, '#765039', 27, 4, 9, 3); px(c, '#54392b', 12, 6, 5, 4);
  if (frente) {
    // Óculos retangulares e estetoscópio no jaleco.
    px(c, '#f3f3e9', 17, 12, 7, 5); px(c, '#f3f3e9', 26, 12, 7, 5); px(c, '#b5d2db', 18, 13, 5, 3); px(c, '#b5d2db', 27, 13, 5, 3);
    px(c, '#26303a', 15, 11, 10, 2); px(c, '#26303a', 25, 11, 10, 2); px(c, '#26303a', 15, 11, 2, 7); px(c, '#26303a', 33, 11, 2, 7); px(c, '#26303a', 24, 13, 2, 2);
    px(c, P.barba, 21, 20, 8, 2); px(c, P.pele, 22, 20, 5, 2);
    px(c, P.estetoscopio, 18, 24, 2, 9); px(c, P.estetoscopio, 18, 31, 10, 2); px(c, P.estetoscopio, 27, 25, 2, 8); px(c, '#a7c1c7', 25, 32, 5, 4);
    if (pose === 'retrato_rindo') { px(c, '#743f3a', 21, 20, 9, 4); px(c, '#f9eee0', 23, 20, 5, 1); px(c, P.pele, 34, 3, 4, 5); }
    if (pose === 'retrato_ajeitando') { px(c, P.pele, 35, 4, 5, 4); px(c, '#68452f', 31, 3, 5, 4); }
  } else if (lateral) { px(c, P.peleSombra, 29, 15, 5, 4); px(c, '#cadbdf', 29, 12, 5, 4); }
}
function desenharCinegrafista(c, pose, frente, lateral, quadro) {
  pernas(c, pose === 'andar' ? quadro : 0);
  outlineBody(c, 12, 22, 24, 17, '#747a80'); px(c, '#8a9095', 14, 24, 20, 12); px(c, '#555c62', 15, 35, 18, 3);
  px(c, P.contorno, 15, 6, 19, 19); px(c, P.pele, 17, 10, 15, 13); px(c, P.peleLuz, 19, 11, 9, 4);
  // Fones acolchoados e boné virado para trás.
  px(c, P.contorno, 13, 4, 23, 7); px(c, '#3d4959', 15, 4, 18, 5); px(c, '#657181', 18, 3, 10, 2); px(c, '#252d38', 12, 6, 5, 5); px(c, '#252d38', 32, 6, 5, 5); px(c, '#909aa4', 13, 7, 3, 3); px(c, '#909aa4', 33, 7, 3, 3);
  if (frente) { px(c, '#372c27', 20, 15, 2, 2); px(c, '#372c27', 28, 15, 2, 2); px(c, '#734e43', 23, 20, 5, 1); }
  else if (lateral) { px(c, '#372c27', 30, 15, 2, 2); }
  // Câmera grande no ombro, lente apontada para a esquerda (em direção ao Rodrigo).
  px(c, P.contorno, 1, 20, 19, 14); px(c, '#353d48', 3, 21, 15, 10); px(c, '#626b75', 5, 19, 9, 4); px(c, '#161c25', 1, 23, 4, 8); px(c, '#76b9cc', 2, 25, 3, 4); px(c, '#b7c2c8', 13, 18, 5, 3);
  px(c, P.pele, 18, 28, 5, 5);
}
function desenharOctaviano(c, pose, frente, lateral, quadro) {
  pernas(c, pose === 'andar' ? quadro : 0, '#47434a'); outlineBody(c, 12, 22, 24, 17, P.creme); px(c, '#f5e8c9', 14, 24, 20, 12);
  px(c, P.contorno, 15, 6, 19, 19); px(c, '#f0c3a5', 17, 9, 15, 14); px(c, '#d8a786', 18, 19, 14, 4);
  // Cabelo castanho-claro em mechas caídas sobre a testa; barba por fazer.
  px(c, P.contorno, 13, 4, 23, 8); px(c, '#8b6845', 15, 4, 20, 6); px(c, '#b99569', 18, 3, 9, 3); px(c, '#9c774f', 14, 9, 6, 5); px(c, '#a17d53', 23, 8, 8, 6); px(c, '#886644', 25, 11, 5, 4);
  if (frente) { px(c, '#382b27', 19, 15, 4, 2); px(c, '#382b27', 27, 15, 4, 2); px(c, '#392923', 17, 12, 8, 2); px(c, '#392923', 26, 12, 8, 2); px(c, '#76534a', 21, 21, 9, 2); px(c, '#241d1b', 22, 20, 6, 2); }
  else if (lateral) px(c, '#695343', 30, 15, 4, 4);
}
function desenharNarrador(c) {
  px(c, P.contorno, 13, 5, 22, 40); px(c, '#c4ced7', 16, 8, 16, 16); px(c, '#e8edf0', 18, 10, 11, 10);
  px(c, '#788795', 16, 24, 16, 17); px(c, '#d1d7e0', 12, 28, 24, 14); px(c, '#8e9ba8', 15, 31, 18, 10);
  px(c, '#313d49', 21, 13, 3, 3); px(c, '#313d49', 26, 13, 3, 3);
}
