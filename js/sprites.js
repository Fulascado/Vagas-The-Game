// Detecta silhuetas e quadros de retrato diretamente das artes do projeto.
const EXPRESSOES = {
  neutro: [0, 0], cafe: [1, 0], confuso: [2, 0], bravo: [3, 0], convencido: [4, 0], arrepio: [5, 0],
  esposa_rindo: [0, 1], esposa_entediada: [1, 1], enfermeira_segurando: [2, 1], enfermeira_sorrindo: [3, 1],
  medico_triste: [0, 2], medico_peruca: [1, 2], medico_rindo: [2, 2], medico_panico: [3, 2],
  camera_gravando: [0, 3], camera_tedio: [1, 3], camera_rindo: [2, 3], camera_focado: [3, 3]
};
const PERFIS = {
  rodrigo: { linha: 0, direcoes: { baixo: [0, 1], cima: [2, 3], direita: [4, 5], esquerda: [6, 7] }, especiais: { tomar_cafe: 8, coçar_bumbum: 9, coçar_cabeca: 9 } },
  octaviano: { linha: 4, direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] }, espelharEsquerda: true },
  esposa: {
    casual: { linha: 1, direcoes: { baixo: [0, 1], cima: [0, 1], direita: [2, 3], esquerda: [2, 3] }, espelharEsquerda: true },
    enfermeira: { linha: 1, direcoes: { baixo: [4, 5], cima: [4, 5], direita: [6, 7], esquerda: [6, 7] }, espelharEsquerda: true }
  },
  medico: { linha: 2, direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] }, espelharEsquerda: true, especiais: { coçar_cabeca: 5, ajustar_peruca: 5 } },
  cinegrafista: { linha: 3, direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [5, 6] } }
};

export class CatalogoSprites {
  constructor() { this.folhaAndar = null; this.folhaExpressoes = null; this.cache = new Map(); this.promessa = null; this.porLinha = []; this.retratos = []; }
  carregar(caminhoAndar = './assets/personagens.png', caminhoExpressoes = './assets/expressoes.png') {
    if (this.folhaAndar && this.folhaExpressoes) return Promise.resolve(this);
    if (this.promessa) return this.promessa;
    this.promessa = Promise.all([carregarImagem(caminhoAndar), carregarImagem(caminhoExpressoes)]).then(([andar, expressoes]) => {
      this.folhaAndar = prepararFolhaSprites(andar); this.folhaExpressoes = expressoes;
      this.porLinha = detectarSprites(this.folhaAndar); this.retratos = detectarRetratos(expressoes);
      return this;
    });
    return this.promessa;
  }
  idDoPersonagem(p) { const id = p?.spriteId || p?.faceId || p?.id; return id === 'enfermeira' ? 'esposa' : id; }
  expressao(p, texto = '') {
    const id = this.idDoPersonagem(p), t = texto.toLowerCase();
    if (id === 'rodrigo') {
      if (t.includes('café') || t.includes('cafeteira')) return 'cafe';
      if (t.includes('rex') || t.includes('familiar') || t.includes('estranho') || t.includes('?')) return 'confuso';
      if (t.includes('playboy') || t.includes('patroa') || t.includes('arrepio')) return 'arrepio';
      if (t.includes('narguilé') || t.includes('narguile') || t.includes('liberar')) return 'convencido';
      if (t.includes('poh, mermão') || t.includes('poh mermão')) return 'bravo';
      return 'neutro';
    }
    if (id === 'esposa') return t.includes('riso') || t.includes('kkk') ? (p?.look === 'enfermeira' ? 'enfermeira_segurando' : 'esposa_rindo') : (p?.look === 'enfermeira' ? 'enfermeira_sorrindo' : 'esposa_entediada');
    if (id === 'medico') return t.includes('heheehe') || t.includes('risada') ? 'medico_rindo' : (t.includes('peruca') || t.includes('ajust') ? 'medico_peruca' : (t.includes('nervoso') ? 'medico_panico' : 'medico_triste'));
    if (id === 'cinegrafista') return t.includes('microfone') || t.includes('boom') ? 'camera_tedio' : (t.includes('rindo') ? 'camera_rindo' : (t.includes('focado') ? 'camera_focado' : 'camera_gravando'));
    return 'neutro';
  }
  retrato(canvas, personagem, expressao = 'neutro') {
    if (!canvas) return;
    const id = this.idDoPersonagem(personagem), chave = EXPRESSOES[expressao] ? expressao : 'neutro';
    const linhaAtor = id === 'rodrigo' ? 0 : id === 'esposa' ? 1 : id === 'medico' ? 2 : id === 'cinegrafista' ? 3 : -1;
    const [coluna] = EXPRESSOES[chave], quadro = this.retratos[linhaAtor]?.[coluna];
    if (!quadro) { canvas.hidden = true; return; }
    canvas.hidden = false;
    const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 48, 48);
    c.drawImage(this.folhaExpressoes, quadro.x + 4, quadro.y + 4, quadro.lado - 8, quadro.lado - 8, 0, 0, 48, 48);
  }
  frame(personagem, pose = 'parado', direcao = 'baixo', quadro = 0) {
    const id = this.idDoPersonagem(personagem); if (id === 'narrador') return null;
    const perfil = id === 'esposa' ? PERFIS.esposa[personagem?.look === 'enfermeira' ? 'enfermeira' : 'casual'] : PERFIS[id];
    const lista = this.porLinha[perfil?.linha] || [];
    if (!perfil || !lista.length) return null;
    if (perfil.especiais?.[pose] !== undefined) return lista[perfil.especiais[pose]] || null;
    const direcaoMapa = { baixo: 'baixo', cima: 'cima', direita: 'direita', esquerda: 'esquerda' };
    const sequencia = perfil.direcoes[direcaoMapa[direcao] || 'baixo'] || perfil.direcoes.baixo;
    const andar = pose === 'andar';
    const fase = Math.abs(quadro) % 4;
    let indice = sequencia[andar ? (fase % 2) : 0];
    let flip = direcao === 'esquerda' && !!perfil.espelharEsquerda;
    if (andar && fase === 3) flip = !flip;
    return lista[indice] ? { ...lista[indice], flip } : null;
  }
  desenhar(ctx, personagem, x, y, pose, direcao, quadro) {
    const sprite = this.frame(personagem, pose, direcao, quadro); if (!sprite) return;
    const altura = 60, largura = altura * sprite.largura / sprite.altura;
    ctx.imageSmoothingEnabled = false; ctx.save();
    if (sprite.flip) { ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(sprite.canvas, -largura / 2, Math.round(y - altura), largura, altura); }
    else ctx.drawImage(sprite.canvas, Math.round(x - largura / 2), Math.round(y - altura), largura, altura);
    ctx.restore();
  }
  desenharDebug(ctx, largura, altura) {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#101722'; ctx.fillRect(0, 0, largura, altura);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px monospace'; ctx.fillText('RECORTES DE personagens.png • fundo magenta removido', 24, 32);
    const nomes = ['Rodrigo', 'Esposa / Enfermeira', 'Médico', 'Cinegrafista', 'Octaviano'];
    const margemX = 20, topo = 52, alturaLinha = (altura - topo - 12) / 5, colunas = Math.max(...this.porLinha.map(l => l.length), 1);
    for (let l = 0; l < 5; l++) {
      const y = topo + l * alturaLinha, lista = this.porLinha[l] || [], larguraCelula = (largura - margemX * 2) / Math.max(colunas, lista.length, 1);
      ctx.fillStyle = l % 2 ? '#202c3e' : '#263445'; ctx.fillRect(0, y, largura, alturaLinha - 3);
      ctx.fillStyle = '#f6c75b'; ctx.font = 'bold 13px monospace'; ctx.fillText(`${nomes[l]} • ${lista.length} quadros`, margemX, y + 18);
      lista.forEach((sprite, i) => {
        const x = margemX + i * larguraCelula, baseY = y + alturaLinha - 29, maxH = Math.max(20, alturaLinha - 54), h = Math.min(64, maxH, (larguraCelula - 10) * sprite.altura / sprite.largura), w = h * sprite.largura / sprite.altura;
        const cx = x + larguraCelula / 2;
        ctx.fillStyle = '#667085'; ctx.fillRect(cx - w / 2 - 3, baseY - h - 3, w + 6, h + 6);
        ctx.fillStyle = '#8a94a6'; ctx.fillRect(cx - w / 2 - 3, baseY - h - 3, (w + 6) / 2, (h + 6) / 2);
        ctx.fillStyle = '#263445'; ctx.fillRect(cx, baseY - h / 2, (w + 6) / 2, (h + 6) / 2);
        ctx.drawImage(sprite.canvas, Math.round(cx - w / 2), Math.round(baseY - h), w, h);
        ctx.fillStyle = '#d6deea'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
        ctx.fillText(nomes[l], cx, baseY + 11, Math.max(24, larguraCelula - 2));
        ctx.fillText(`[${l}, ${i}] ${sprite.largura}×${sprite.altura}px`, cx, baseY + 23, Math.max(24, larguraCelula - 2));
      });
    }
    ctx.textAlign = 'left'; ctx.restore();
  }
}

function prepararFolhaSprites(imagem) {
  const canvas = novoCanvas(imagem.width, imagem.height), ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false; ctx.drawImage(imagem, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height), data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2], magenta = r > 170 && g < 100 && b > 170;
    if (magenta || (r - g > 80 && b - g > 80)) data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0); return canvas;
}

function detectarSprites(folha) {
  const ctx = folha.getContext('2d', { willReadFrequently: true }), data = ctx.getImageData(0, 0, folha.width, folha.height).data;
  const linhasPixels = new Uint32Array(folha.height);
  for (let y = 0; y < folha.height; y++) for (let x = 0; x < folha.width; x++) if (data[(y * folha.width + x) * 4 + 3] > 12) linhasPixels[y]++;
  const intervalos = projectionRuns(linhasPixels, 1, 13, Math.max(8, Math.floor(folha.height * .015)));
  // Junta intervalos próximos criados por pequenas quebras na silhueta superior.
  const faixas = mesclarIntervalos(intervalos.filter(r => r.fim - r.inicio >= 12), 8)
    .filter(r => r.fim - r.inicio >= 40).sort((a, b) => a.inicio - b.inicio).slice(0, 5);
  return faixas.map(faixa => {
    const colunas = new Uint32Array(folha.width);
    for (let y = faixa.inicio; y < faixa.fim; y++) for (let x = 0; x < folha.width; x++) if (data[(y * folha.width + x) * 4 + 3] > 12) colunas[x]++;
    const componentes = projectionRuns(colunas, 1, 13, 0).filter(r => r.fim - r.inicio >= 12);
    const sprites = mesclarIntervalos(componentes, 15);
    return sprites.map(r => {
      let minY = faixa.fim, maxY = faixa.inicio;
      for (let y = faixa.inicio; y < faixa.fim; y++) for (let x = r.inicio; x < r.fim; x++) if (data[(y * folha.width + x) * 4 + 3] > 12) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      const w = r.fim - r.inicio, h = maxY - minY + 1;
      return w < 12 || h < 12 ? null : extrairSprite(folha, r.inicio, minY, w, h);
    }).filter(Boolean);
  });
}
function extrairSprite(folha, x, y, w, h) {
  const canvas = novoCanvas(w, h), ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.drawImage(folha, x, y, w, h, 0, 0, w, h);
  return { canvas, largura: w, altura: h, minX: x };
}

function mesclarIntervalos(intervalos, lacuna) {
  const saida = [];
  for (const atual of intervalos) { const anterior = saida[saida.length - 1]; if (anterior && atual.inicio - anterior.fim <= lacuna) anterior.fim = atual.fim; else saida.push({ ...atual }); }
  return saida;
}

function detectarRetratos(imagem) {
  const ctx = novoCanvas(imagem.width, imagem.height).getContext('2d', { willReadFrequently: true }); ctx.drawImage(imagem, 0, 0);
  const data = ctx.getImageData(0, 0, imagem.width, imagem.height).data, px = new Uint32Array(imagem.width), py = new Uint32Array(imagem.height);
  const azul = (r, g, b) => r > 105 && g > 120 && b > 135 && b > r + 12 && Math.abs(g - r) < 75;
  for (let y = 0; y < imagem.height; y++) for (let x = 0; x < imagem.width * .38; x++) {
    const i = (y * imagem.width + x) * 4; if (azul(data[i], data[i + 1], data[i + 2])) { px[x]++; py[y]++; }
  }
  const xs = projectionRuns(px, 22, 250, 10).filter(r => r.fim - r.inicio <= 390), ys = projectionRuns(py, 38, 250, 12).filter(r => r.fim - r.inicio <= 390);
  return ys.slice(0, 4).map(y => xs.slice(0, 6).map(x => ({ x: x.inicio, y: y.inicio, lado: Math.min(x.fim - x.inicio, y.fim - y.inicio) })));
}
function projectionRuns(projecao, limite, min, gap) {
  const raw = []; let inicio = -1, fim = -1;
  for (let i = 0; i < projecao.length; i++) {
    if (projecao[i] >= limite) { if (inicio < 0) inicio = i; fim = i; }
    else if (inicio >= 0 && i - fim > gap) { if (fim - inicio + 1 >= min) raw.push({ inicio, fim: fim + 1 }); inicio = -1; }
  }
  if (inicio >= 0 && fim - inicio + 1 >= min) raw.push({ inicio, fim: fim + 1 });
  return raw;
}
function carregarImagem(caminho) { return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error(`Não foi possível carregar ${caminho}`)); img.src = caminho; }); }
function novoCanvas(w, h) { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
