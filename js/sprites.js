// Detecta silhuetas e quadros de retrato diretamente das artes do projeto.
const EXPRESSOES = {
  neutro: [0, 0], cafe: [1, 0], confuso: [2, 0], bravo: [3, 0], convencido: [4, 0], arrepio: [5, 0],
  esposa_rindo: [0, 1], esposa_entediada: [1, 1], enfermeira_segurando: [2, 1], enfermeira_sorrindo: [3, 1],
  medico_triste: [0, 2], medico_peruca: [1, 2], medico_rindo: [2, 2], medico_panico: [3, 2],
  camera_gravando: [0, 3], camera_tedio: [1, 3], camera_rindo: [2, 3], camera_focado: [3, 3]
};

const PERFIS = {
  rodrigo: {
    linha: 0,
    direcoes: { baixo: [0, 1], cima: [2, 3], direita: [4, 5], esquerda: [4, 5] },
    espelharEsquerda: true,
    especiais: { tomar_cafe: 8, coçar_bumbum: 9, coçar_cabeca: 9 }
  },
  octaviano: {
    linha: 4,
    direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] },
    espelharEsquerda: true
  },
  esposa: {
    casual: { linha: 1, direcoes: { baixo: [0, 1], cima: [0, 1], direita: [2, 3], esquerda: [2, 3] }, espelharEsquerda: true },
    enfermeira: { linha: 1, direcoes: { baixo: [4, 5], cima: [4, 5], direita: [6, 7], esquerda: [6, 7] }, espelharEsquerda: true }
  },
  medico: {
    linha: 2,
    direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] },
    espelharEsquerda: true,
    especiais: { coçar_cabeca: 5, ajustar_peruca: 5 }
  },
  cinegrafista: {
    linha: 3,
    direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] },
    espelharEsquerda: true
  }
};

export class CatalogoSprites {
  constructor() {
    this.folhaAndar = null;
    this.folhaExpressoes = null;
    this.promessa = null;
    this.porLinha = [];
    this.retratos = [];
  }

  carregar(caminhoAndar = './assets/personagens.png', caminhoExpressoes = './assets/expressoes.png') {
    if (this.folhaAndar && this.folhaExpressoes) return Promise.resolve(this);
    if (this.promessa) return this.promessa;
    this.promessa = Promise.all([carregarImagem(caminhoAndar), carregarImagem(caminhoExpressoes)]).then(([andar, expressoes]) => {
      this.folhaAndar = prepararFolhaSprites(andar);
      this.folhaExpressoes = expressoes;
      this.porLinha = detectarSprites(this.folhaAndar);
      this.retratos = detectarRetratos(expressoes);
      return this;
    });
    return this.promessa;
  }

  idDoPersonagem(p) {
    const id = p?.spriteId || p?.faceId || p?.id;
    return id === 'enfermeira' ? 'esposa' : id;
  }

  ehEnfermeira(p) {
    return p?.look === 'enfermeira' || p?.id === 'enfermeira' || p?.spriteId === 'enfermeira' || p?.faceId === 'enfermeira';
  }

  expressao(p, texto = '') {
    const id = this.idDoPersonagem(p);
    const t = texto.toLowerCase();
    if (id === 'rodrigo') {
      if (t.includes('café') || t.includes('cafeteira')) return 'cafe';
      if (t.includes('rex') || t.includes('familiar') || t.includes('estranho') || t.includes('?')) return 'confuso';
      if (t.includes('revista') || t.includes('patroa') || t.includes('arrepio')) return 'arrepio';
      if (t.includes('narguilé') || t.includes('narguile') || t.includes('liberar') || t.includes('novela')) return 'convencido';
      if (t.includes('poh, mermão') || t.includes('poh mermão')) return 'bravo';
      return 'neutro';
    }
    if (id === 'esposa') {
      const enf = this.ehEnfermeira(p);
      return t.includes('riso') || t.includes('kkk')
        ? (enf ? 'enfermeira_segurando' : 'esposa_rindo')
        : (enf ? 'enfermeira_sorrindo' : 'esposa_entediada');
    }
    if (id === 'medico') {
      return t.includes('heheehe') || t.includes('risada')
        ? 'medico_rindo'
        : (t.includes('peruca') || t.includes('ajust') ? 'medico_peruca' : (t.includes('nervoso') ? 'medico_panico' : 'medico_triste'));
    }
    if (id === 'cinegrafista') {
      return t.includes('microfone') || t.includes('boom')
        ? 'camera_tedio'
        : (t.includes('rindo') ? 'camera_rindo' : (t.includes('focado') ? 'camera_focado' : 'camera_gravando'));
    }
    return 'neutro';
  }

  retrato(canvas, personagem, expressao = 'neutro') {
    if (!canvas || !this.folhaExpressoes) return;
    const id = this.idDoPersonagem(personagem);
    const chave = EXPRESSOES[expressao] ? expressao : 'neutro';
    const linhaAtor = id === 'rodrigo' ? 0 : id === 'esposa' ? 1 : id === 'medico' ? 2 : id === 'cinegrafista' ? 3 : -1;
    const [coluna] = EXPRESSOES[chave];
    const quadro = this.retratos[linhaAtor]?.[coluna];
    if (!quadro) {
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(
      this.folhaExpressoes,
      quadro.x + 5,
      quadro.y + 5,
      Math.max(8, quadro.w - 10),
      Math.max(8, quadro.h - 10),
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  frame(personagem, pose = 'parado', direcao = 'baixo', quadro = 0) {
    const id = this.idDoPersonagem(personagem);
    if (id === 'narrador') return null;
    const perfil = id === 'esposa'
      ? PERFIS.esposa[this.ehEnfermeira(personagem) ? 'enfermeira' : 'casual']
      : PERFIS[id];
    const lista = this.porLinha[perfil?.linha] || [];
    if (!perfil || !lista.length) return null;

    if (perfil.especiais?.[pose] !== undefined) {
      const esp = lista[perfil.especiais[pose]];
      return esp ? { ...esp, flip: false, bobY: 0 } : null;
    }

    const dir = ['baixo', 'cima', 'direita', 'esquerda'].includes(direcao) ? direcao : 'baixo';
    const [idleIdx, walkIdx] = perfil.direcoes[dir] || perfil.direcoes.baixo;
    const andando = pose === 'andar';
    const vertical = dir === 'baixo' || dir === 'cima';

    let indice = idleIdx;
    let flip = dir === 'esquerda' && !!perfil.espelharEsquerda;
    let bobY = 0;

    if (andando) {
      const fase = Math.abs(quadro) % 4;
      if (vertical) {
        // Alterna pé esquerdo, centro, pé direito e centro sem nunca virar de lado.
        if (fase === 0) {
          indice = walkIdx;
        } else if (fase === 2) {
          indice = walkIdx;
          flip = true;
        } else {
          indice = idleIdx;
          bobY = -1.5;
        }
      } else {
        // Caminhada lateral mantém o sentido da marcha e alterna passo e passagem.
        if (fase % 2 === 0) {
          indice = walkIdx;
        } else {
          indice = idleIdx;
          bobY = -1.5;
        }
      }
    }

    return lista[indice] ? { ...lista[indice], flip, bobY } : null;
  }

  desenhar(ctx, personagem, x, y, pose, direcao, quadro) {
    const sprite = this.frame(personagem, pose, direcao, quadro);
    if (!sprite) return;

    // Usa a mesma escala em todos os quadros da linha para não esticar/encolher ao andar.
    const escala = 58 / (sprite.alturaRef || sprite.altura);
    const largura = Math.round(sprite.largura * escala);
    const altura = Math.round(sprite.altura * escala);
    const posY = Math.round(y - altura + (sprite.bobY || 0));

    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (sprite.flip) {
      ctx.translate(Math.round(x), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite.canvas, Math.round(-largura / 2), posY, largura, altura);
    } else {
      ctx.drawImage(sprite.canvas, Math.round(x - largura / 2), posY, largura, altura);
    }
    ctx.restore();
  }

  desenharDebug(ctx, largura, altura) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#101722';
    ctx.fillRect(0, 0, largura, altura);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('DEBUG SPRITES • personagens.png', 24, 30);
    const nomes = ['Rodrigo', 'Esposa / Enfermeira', 'Médico', 'Cinegrafista', 'Octaviano'];
    const margemX = 20, topo = 48, alturaLinha = (altura - topo - 12) / 5;
    const colunas = Math.max(...this.porLinha.map(l => l.length), 1);

    for (let l = 0; l < 5; l++) {
      const y = topo + l * alturaLinha;
      const lista = this.porLinha[l] || [];
      const larguraCelula = (largura - margemX * 2) / Math.max(colunas, lista.length, 1);
      ctx.fillStyle = l % 2 ? '#202c3e' : '#263445';
      ctx.fillRect(0, y, largura, alturaLinha - 3);
      ctx.fillStyle = '#f6c75b';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`${nomes[l]} • ${lista.length} quadros`, margemX, y + 18);

      lista.forEach((sprite, i) => {
        const x = margemX + i * larguraCelula;
        const baseY = y + alturaLinha - 26;
        const maxH = Math.max(20, alturaLinha - 50);
        const h = Math.min(64, maxH, (larguraCelula - 10) * sprite.altura / sprite.largura);
        const w = h * sprite.largura / sprite.altura;
        const cx = x + larguraCelula / 2;
        ctx.drawImage(sprite.canvas, Math.round(cx - w / 2), Math.round(baseY - h), w, h);
        ctx.fillStyle = '#d6deea';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`[${l},${i}]`, cx, baseY + 14);
      });
    }
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function prepararFolhaSprites(imagem) {
  const canvas = novoCanvas(imagem.width, imagem.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(imagem, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const magentaPuro = r > 140 && b > 140 && g < 120;
    const bordaMagenta = r > 115 && b > 115 && g < Math.min(r, b) * 0.72;
    if (magentaPuro || bordaMagenta) {
      data[i + 3] = 0;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function detectarSprites(folha) {
  const ctx = folha.getContext('2d', { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, folha.width, folha.height).data;
  const linhasPixels = new Uint32Array(folha.height);

  for (let y = 0; y < folha.height; y++) {
    for (let x = 0; x < folha.width; x++) {
      if (data[(y * folha.width + x) * 4 + 3] > 24) linhasPixels[y]++;
    }
  }

  const lacunaY = Math.max(10, Math.round(folha.height * 0.015));
  const minAlturaLinha = Math.max(36, Math.round(folha.height * 0.06));
  const minLarguraSprite = Math.max(20, Math.round(folha.width * 0.02));

  const intervalos = projectionRuns(linhasPixels, 8, 16, lacunaY);
  const faixas = mesclarIntervalos(intervalos, lacunaY)
    .filter(r => r.fim - r.inicio >= minAlturaLinha)
    .sort((a, b) => a.inicio - b.inicio)
    .slice(0, 5);

  return faixas.map(faixa => {
    const colunas = new Uint32Array(folha.width);
    for (let y = faixa.inicio; y < faixa.fim; y++) {
      for (let x = 0; x < folha.width; x++) {
        if (data[(y * folha.width + x) * 4 + 3] > 24) colunas[x]++;
      }
    }
    const componentes = projectionRuns(colunas, 3, 6, 3);
    const sprites = componentes.filter(r => r.fim - r.inicio >= minLarguraSprite);

    const recortes = sprites.map(r => {
      let minY = faixa.fim, maxY = faixa.inicio;
      for (let y = faixa.inicio; y < faixa.fim; y++) {
        for (let x = r.inicio; x < r.fim; x++) {
          if (data[(y * folha.width + x) * 4 + 3] > 24) {
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
          }
        }
      }
      const w = r.fim - r.inicio;
      const h = maxY - minY + 1;
      return w < 14 || h < 14 ? null : extrairSprite(folha, r.inicio, minY, w, h);
    }).filter(Boolean);

    const alturaRef = recortes[0]?.altura || Math.max(...recortes.map(s => s.altura), 1);
    for (const s of recortes) s.alturaRef = alturaRef;
    return recortes;
  });
}

function extrairSprite(folha, x, y, w, h) {
  const canvas = novoCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(folha, x, y, w, h, 0, 0, w, h);
  return { canvas, largura: w, altura: h, alturaRef: h };
}

function mesclarIntervalos(intervalos, lacuna) {
  const saida = [];
  for (const atual of intervalos) {
    const anterior = saida[saida.length - 1];
    if (anterior && atual.inicio - anterior.fim <= lacuna) anterior.fim = atual.fim;
    else saida.push({ ...atual });
  }
  return saida;
}

function detectarRetratos(imagem) {
  const temp = novoCanvas(imagem.width, imagem.height);
  const ctx = temp.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imagem, 0, 0);
  const data = ctx.getImageData(0, 0, imagem.width, imagem.height).data;
  const px = new Uint32Array(imagem.width);
  const py = new Uint32Array(imagem.height);

  const claro = (r, g, b) => r > 62 || g > 62 || b > 78;
  for (let y = 0; y < imagem.height; y++) {
    for (let x = 0; x < imagem.width; x++) {
      const i = (y * imagem.width + x) * 4;
      if (claro(data[i], data[i + 1], data[i + 2])) {
        px[x]++;
        py[y]++;
      }
    }
  }

  const xs = projectionRuns(px, Math.floor(imagem.height * 0.08), Math.floor(imagem.width * 0.05), 8);
  const ys = projectionRuns(py, Math.floor(imagem.width * 0.12), Math.floor(imagem.height * 0.08), 8);

  return ys.slice(0, 4).map(y =>
    xs.slice(0, 6).map(x => ({
      x: x.inicio,
      y: y.inicio,
      w: x.fim - x.inicio,
      h: y.fim - y.inicio
    }))
  );
}

function projectionRuns(projecao, limite, min, gap) {
  const raw = [];
  let inicio = -1, fim = -1;
  for (let i = 0; i < projecao.length; i++) {
    if (projecao[i] >= limite) {
      if (inicio < 0) inicio = i;
      fim = i;
    } else if (inicio >= 0 && i - fim > gap) {
      if (fim - inicio + 1 >= min) raw.push({ inicio, fim: fim + 1 });
      inicio = -1;
    }
  }
  if (inicio >= 0 && fim - inicio + 1 >= min) raw.push({ inicio, fim: fim + 1 });
  return raw;
}

function carregarImagem(caminho) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Não foi possível carregar ${caminho}`));
    img.src = caminho;
  });
}

function novoCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}