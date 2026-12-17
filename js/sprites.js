// Detecta silhuetas e quadros de retrato diretamente das artes do projeto.
const EXPRESSOES = {
  neutro: [0, 0], cafe: [1, 0], confuso: [2, 0], bravo: [3, 0], convencido: [4, 0], arrepio: [5, 0],
  esposa_rindo: [0, 1], esposa_entediada: [1, 1], enfermeira_segurando: [2, 1], enfermeira_sorrindo: [3, 1],
  medico_triste: [0, 2], medico_peruca: [1, 2], medico_rindo: [2, 2], medico_panico: [3, 2],
  camera_gravando: [0, 3], camera_tedio: [1, 3], camera_rindo: [2, 3], camera_focado: [3, 3]
};

// direcoes: [parado, passo]. Os quadros laterais devem olhar para a DIREITA na folha;
//   a esquerda é obtida por espelhamento (espelharEsquerda).
// olhamEsquerda: quadros desenhados para a esquerda na folha, corrigidos ao desenhar.
// alternarPes: espelha o passo de frente/costas para trocar o pé. Só serve para quem é
//   simétrico; em quem segura câmera ou tem rabo de cavalo, o objeto pularia de lado.
const PERFIS = {
  rodrigo: {
    linha: 0,
    // Na folha, 4 e 7 olham para a direita; 5 e 6 olham para a esquerda.
    direcoes: { baixo: [0, 1], cima: [2, 3], direita: [4, 7], esquerda: [4, 7] },
    espelharEsquerda: true,
    alternarPes: true,
    especiais: { tomar_cafe: 8, coçar_bumbum: 9, coçar_cabeca: 9 }
  },
  octaviano: {
    linha: 4,
    direcoes: { baixo: [0, 1], cima: [2, 2], direita: [3, 4], esquerda: [3, 4] },
    espelharEsquerda: true,
    alternarPes: true
  },
  esposa: {
    casual: { linha: 1, direcoes: { baixo: [0, 1], cima: [0, 1], direita: [2, 3], esquerda: [2, 3] }, espelharEsquerda: true, olhamEsquerda: [3] },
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
    this.ambulantes = null;
    this.npcRua = null;
    this.folhaFumaca = null;
  }

  carregar(caminhoAndar = './assets/personagens.png', caminhoExpressoes = './assets/expressoes.png') {
    if (!this.promessa) {
      this.promessa = Promise.all([carregarImagem(caminhoAndar), carregarImagem(caminhoExpressoes)]).then(([andar, expressoes]) => {
        this.folhaAndar = prepararFolhaSprites(andar);
        this.folhaExpressoes = expressoes;
        this.porLinha = detectarSprites(this.folhaAndar);
        this.retratos = detectarRetratos(expressoes);
        return this;
      });
    }
    return this.promessa;
  }

  async carregarOctaviano(caminho = './assets/octaviano.png') {
    if (!this.promessa) await this.carregar();
    await this.promessa;
    if (this.octaviano) return this;
    this.octaviano = cortarFolhaOctaviano(await carregarImagem(caminho));
    return this;
  }

  async carregarAmbulantes(caminho = './assets/ambulantes.png') {
    if (this.ambulantes) return this;
    this.ambulantes = cortarFolhaExtra(await carregarImagem(caminho), 8, 3);
    return this;
  }

  async carregarNpcsRua(caminho = './assets/npc_rua.png') {
    if (this.npcRua) return this;
    this.npcRua = cortarFolhaExtra(await carregarImagem(caminho), 6, 2);
    return this;
  }

  async carregarFumaca(caminho = './assets/fumaca.png') {
    if (!this.folhaFumaca) this.folhaFumaca = await carregarImagem(caminho);
    return this;
  }

  async carregarOz(caminhos = {}) {
    const [danilo, bar, clientes, gangue] = await Promise.all([
      carregarImagem(caminhos.danilo || './assets/danilo.png'),
      carregarImagem(caminhos.bar || './assets/npc_oz_bar.png'),
      carregarImagem(caminhos.clientes || './assets/clientes_mesas.png'),
      carregarImagem(caminhos.gangue || './assets/gangue_mobilete.png')
    ]);
    this.danilo = cortarFolhaExtra(danilo, 8, 4);
    this.npcOz = cortarFolhaExtra(bar, 8, 4);
    this.clientesMesas = cortarFolhaExtra(clientes, 4, 4);
    this.gangueMobilete = cortarFolhaExtra(gangue, 6, 3);
    return this;
  }

  desenharFumaca(ctx, x, y, tamanho, quadro) {
    const folha = this.folhaFumaca;
    if (!folha) return;
    const larguraQuadro = folha.width / 8;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.max(0, 1 - quadro / 8);
    ctx.drawImage(folha, Math.floor((quadro % 8) * larguraQuadro), 0, larguraQuadro, folha.height,
      Math.round(x - tamanho / 2), Math.round(y - tamanho), tamanho, tamanho);
    ctx.restore();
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
    if (!canvas) return;
    const id = this.idDoPersonagem(personagem);
    this._expressaoAtual = expressao;
    const folhaExtra = this.folhaExtra(id);
    if (folhaExtra?.retratos?.length) {
      const retrato = folhaExtra.retratos[this.indiceRetratoExtra(id)] || folhaExtra.retratos[0];
      canvas.hidden = !retrato;
      if (retrato) {
        const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(retrato.canvas, 0, 0, retrato.largura, retrato.altura, 0, 0, canvas.width, canvas.height);
      }
      return;
    }
    if (id === 'octaviano' && this.octaviano?.retratos?.length) {
      const expressoesOct = ['octaviano_inocente', 'octaviano_rindo', 'octaviano_manipulador', 'octaviano_nervoso'];
      const quadroOct = this.octaviano.retratos[Math.max(0, expressoesOct.indexOf(expressao))] || this.octaviano.retratos[0];
      canvas.hidden = !quadroOct;
      if (quadroOct) {
        const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(quadroOct.canvas, 0, 0, quadroOct.largura, quadroOct.altura, 0, 0, canvas.width, canvas.height);
      }
      return;
    }
    if (!this.folhaExpressoes) return;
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
    const folhaExtra = this.folhaExtra(id);
    if (folhaExtra?.sprites?.length) return frameExtra(folhaExtra.sprites, id, pose, direcao, quadro);
    if (id === 'octaviano' && this.octaviano?.sprites?.length) return frameOctaviano(this.octaviano.sprites, pose, direcao, quadro);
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
        // Alterna passo, centro, passo (com o outro pé, se simétrico) e centro.
        if (fase === 0) {
          indice = walkIdx;
        } else if (fase === 2) {
          indice = walkIdx;
          flip = !!perfil.alternarPes;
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

    if (perfil.olhamEsquerda?.includes(indice)) flip = !flip;

    return lista[indice] ? { ...lista[indice], flip, bobY } : null;
  }

  folhaExtra(id) {
    if (['panfleteiro', 'vendedor_oculos', 'tio_amendoim'].includes(id)) return this.ambulantes;
    if (['bebado', 'morador_rua'].includes(id)) return this.npcRua;
    if (id === 'danilo') return this.danilo;
    if (['recepcionista_oz', 'dono_oz', 'musico_oz', 'cliente_sinuca'].includes(id)) return this.npcOz;
    if (['hipster', 'cansado_oz', 'celular_oz', 'tio_oz'].includes(id)) return this.clientesMesas;
    if (['capanga_retrovisor', 'capanga_corta_giro', 'ze_cano'].includes(id)) return this.gangueMobilete;
    return null;
  }

  indiceRetratoExtra(id) {
    return ({ panfleteiro: 0, vendedor_oculos: 1, tio_amendoim: 2, bebado: 0, morador_rua: 1,
      danilo: ({ danilo_medroso: 0, danilo_meme: 1, danilo_sommelier: 2, danilo_aliviado: 3 }[this._expressaoAtual] ?? 0),
      recepcionista_oz: 0, dono_oz: 1, musico_oz: 2, cliente_sinuca: 3,
      hipster: 0, cansado_oz: 1, celular_oz: 2, tio_oz: 3,
      capanga_retrovisor: 0, capanga_corta_giro: 1, ze_cano: 2 })[id] ?? 0;
  }

  desenhar(ctx, personagem, x, y, pose, direcao, quadro, alturaVisual = 58) {
    const sprite = this.frame(personagem, pose, direcao, quadro);
    if (!sprite) return;

    // Usa a mesma escala em todos os quadros da linha para não esticar/encolher ao andar.
    const escala = alturaVisual / (sprite.alturaRef || sprite.altura);
    const largura = Math.round(sprite.largura * escala);
    const altura = Math.round(sprite.altura * escala);
    const posY = Math.round(y - altura + (sprite.bobY || 0));
    const ancora = (sprite.ancoraX ?? sprite.largura / 2) * escala;

    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (sprite.flip) {
      ctx.translate(Math.round(x), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite.canvas, Math.round(-ancora), posY, largura, altura);
    } else {
      ctx.drawImage(sprite.canvas, Math.round(x - ancora), posY, largura, altura);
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

// Octaviano tem uma folha própria: oito poses magenta em cima e quatro retratos embaixo.
function cortarFolhaOctaviano(imagem) {
  const folha = novoCanvas(imagem.width, imagem.height), ctx = folha.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false; ctx.drawImage(imagem, 0, 0);
  const pixels = ctx.getImageData(0, 0, folha.width, folha.height), data = pixels.data, meio = Math.floor(folha.height / 2);
  for (let y = 0; y < meio; y++) for (let x = 0; x < folha.width; x++) {
    const i = (y * folha.width + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    if ((r > 160 && g < 105 && b > 160) || (r - g > 75 && b - g > 75)) data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
  const opaco = (x, y) => data[(y * folha.width + x) * 4 + 3] > 16;
  const px = new Uint32Array(folha.width);
  for (let y = 0; y < meio; y++) for (let x = 0; x < folha.width; x++) if (opaco(x, y)) px[x]++;
  const caixas = projectionRuns(px, 1, Math.max(16, folha.height * 0.045), 18).slice(0, 8).map(r => {
    let top = meio, bottom = 0;
    for (let y = 0; y < meio; y++) for (let x = r.inicio; x < r.fim; x++) if (opaco(x, y)) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
    return extrairSprite(folha, r.inicio, top, r.fim - r.inicio, bottom - top + 1);
  });

  // A metade inferior tem quatro cartões em uma faixa. Detecta as bordas claras
  // para manter o recorte alinhado mesmo se a folha mudar de resolução.
  const pxx = new Uint32Array(folha.width), pyy = new Uint32Array(folha.height - meio);
  for (let y = meio; y < folha.height; y++) for (let x = 0; x < folha.width; x++) {
    const i = (y * folha.width + x) * 4;
    if (data[i] + data[i + 1] + data[i + 2] > 250) { pxx[x]++; pyy[y - meio]++; }
  }
  const tx = projectionRuns(pxx, Math.max(2, (folha.height - meio) * 0.025), folha.width * 0.08, 18).slice(0, 4);
  const ty = projectionRuns(pyy, Math.max(2, folha.width * 0.012), (folha.height - meio) * 0.12, 8);
  const yTop = meio + (ty[0]?.inicio ?? 0) + 5;
  const yBottom = meio + (ty[ty.length - 1]?.fim ?? (folha.height - meio)) - 5;
  const portraits = tx.map(r => {
    const x = r.inicio + 5, w = Math.max(1, r.fim - r.inicio - 10), h = Math.max(1, Math.min(w, yBottom - yTop));
    return extrairSprite(folha, x, yTop, w, h);
  });
  return { sprites: caixas, retratos: portraits };
}

function frameOctaviano(sprites, pose, direcao, quadro) {
  const dir = ['baixo', 'cima', 'direita', 'esquerda'].includes(direcao) ? direcao : 'baixo';
  const andando = pose === 'andar', fase = Math.abs(quadro) % 4;
  let idx, flip = false;
  if (dir === 'baixo') idx = andando && fase === 1 ? 1 : andando && fase === 3 ? 2 : 0;
  else if (dir === 'cima') idx = andando && fase % 2 === 1 ? 4 : 3;
  else {
    idx = !andando ? 5 : fase === 1 ? 6 : fase === 3 ? 7 : 5;
    // Índices 5, 6 e 7 olham para a direita; espelha o trio para a esquerda.
    if (dir === 'esquerda') flip = true;
  }
  return sprites[idx] ? { ...sprites[idx], flip, bobY: andando && fase === 2 ? -1 : 0 } : null;
}

function frameExtra(sprites, id, pose, direcao, quadro) {
  const perfisBase = {
    panfleteiro: { baixo: [0, 1], cima: [0, 1], direita: [2, 2], esquerda: [2, 2] },
    vendedor_oculos: { baixo: [3, 4], cima: [3, 4], direita: [5, 5], esquerda: [5, 5] },
    tio_amendoim: { baixo: [6, 6], cima: [6, 6], direita: [7, 7], esquerda: [7, 7] },
    bebado: { baixo: [0, 1], cima: [0, 1], direita: [2, 2], esquerda: [2, 2] },
    morador_rua: { baixo: [3, 4], cima: [3, 4], direita: [5, 5], esquerda: [5, 5] }
  };
  const perfilOz = {
    danilo: { baixo: [0, 1], cima: [3, 4], direita: [5, 6], esquerda: [5, 6] },
    recepcionista_oz: { baixo: [0, 1], cima: [0, 1], direita: [0, 1], esquerda: [0, 1] },
    dono_oz: { baixo: [2, 3], cima: [2, 3], direita: [2, 3], esquerda: [2, 3] },
    musico_oz: { baixo: [4, 5], cima: [4, 5], direita: [4, 5], esquerda: [4, 5] },
    cliente_sinuca: { baixo: [6, 7], cima: [6, 7], direita: [6, 7], esquerda: [6, 7] },
    // Gangue: [parado, atacando]
    capanga_retrovisor: { baixo: [0, 1], cima: [0, 1], direita: [0, 1], esquerda: [0, 1] },
    capanga_corta_giro: { baixo: [2, 3], cima: [2, 3], direita: [2, 3], esquerda: [2, 3] },
    ze_cano: { baixo: [4, 5], cima: [4, 5], direita: [4, 5], esquerda: [4, 5] }
  }[id];
  const estaticos = { hipster: 0, cansado_oz: 1, celular_oz: 2, tio_oz: 3 };
  if (estaticos[id] !== undefined) return sprites[estaticos[id]] ? { ...sprites[estaticos[id]], flip: false, bobY: 0 } : null;
  const perfil = perfilOz || perfisBase[id];
  if (!perfil) return null;
  const dir = ['baixo', 'cima', 'direita', 'esquerda'].includes(direcao) ? direcao : 'baixo';
  const [idle, walk] = perfil[dir];
  const fase = Math.abs(quadro) % 4;
  let idx = pose === 'atacar' || (pose === 'andar' && (fase === 1 || fase === 3)) ? walk : idle;
  // Danilo tem um quadro para cada pé de frente (1 e 2) e de lado (6 e 7).
  if (id === 'danilo' && pose === 'andar' && fase === 3) idx = { baixo: 2, cima: 4, direita: 7, esquerda: 7 }[dir];
  // Mesma escala do quadro parado: levantar o escapamento não encolhe o corpo.
  return sprites[idx] ? { ...sprites[idx], alturaRef: sprites[idle]?.altura, flip: dir === 'esquerda', bobY: pose === 'andar' && fase === 2 ? -1 : 0 } : null;
}

function cortarFolhaExtra(imagem, quadrosEsperados, retratosEsperados) {
  const folha = novoCanvas(imagem.width, imagem.height), ctx = folha.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false; ctx.drawImage(imagem, 0, 0);
  const pixels = ctx.getImageData(0, 0, folha.width, folha.height), data = pixels.data, meio = Math.floor(folha.height / 2);
  for (let y = 0; y < meio; y++) for (let x = 0; x < folha.width; x++) {
    const i = (y * folha.width + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    if ((r > 160 && g < 105 && b > 160) || (r - g > 75 && b - g > 75)) data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
  const sprites = separarSilhuetas(folha, data, meio, quadrosEsperados);

  const lowW = new Uint32Array(folha.width), lowH = new Uint32Array(folha.height - meio);
  for (let y = meio; y < folha.height; y++) for (let x = 0; x < folha.width; x++) {
    const i = (y * folha.width + x) * 4;
    if (data[i] + data[i + 1] + data[i + 2] > 250) { lowW[x]++; lowH[y - meio]++; }
  }
  const boxes = projectionRuns(lowW, Math.max(2, (folha.height - meio) * 0.02), folha.width * 0.055, 16).slice(0, retratosEsperados);
  const bands = projectionRuns(lowH, Math.max(2, folha.width * 0.012), (folha.height - meio) * 0.12, 8);
  const top = meio + (bands[0]?.inicio ?? 0) + 5;
  const bottom = meio + (bands[bands.length - 1]?.fim ?? (folha.height - meio)) - 5;
  const retratos = boxes.map(r => {
    const x = r.inicio + 5, w = Math.max(1, r.fim - r.inicio - 10), h = Math.max(1, Math.min(w, bottom - top));
    return extrairSprite(folha, x, top, w, h);
  });
  return { sprites, retratos };
}

// Separa os bonecos por silhueta conectada, e não por colunas vazias: um braço levantado
// pode invadir a coluna do vizinho sem encostar nele (panfleteiro e vendedor de óculos).
function separarSilhuetas(folha, data, alturaUtil, esperados) {
  const L = 4, gw = Math.ceil(folha.width / L), gh = Math.ceil(alturaUtil / L);
  const cheio = new Uint8Array(gw * gh), dono = new Int32Array(gw * gh).fill(-1);
  for (let y = 0; y < alturaUtil; y++) for (let x = 0; x < folha.width; x++) {
    if (data[(y * folha.width + x) * 4 + 3] > 16) cheio[Math.floor(y / L) * gw + Math.floor(x / L)]++;
  }
  const grupos = [];
  for (let inicio = 0; inicio < cheio.length; inicio++) {
    if (cheio[inicio] < 4 || dono[inicio] >= 0) continue;
    const id = grupos.length, pilha = [inicio], g = { id, area: 0, x0: gw, x1: 0, y0: gh, y1: 0 };
    dono[inicio] = id;
    while (pilha.length) {
      const i = pilha.pop(), x = i % gw, y = (i - x) / gw;
      g.area++; g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); g.y0 = Math.min(g.y0, y); g.y1 = Math.max(g.y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * gw + nx;
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh || cheio[n] < 4 || dono[n] >= 0) continue;
        dono[n] = id; pilha.push(n);
      }
    }
    grupos.push(g);
  }
  return [...grupos].sort((a, b) => b.area - a.area).slice(0, esperados).sort((a, b) => a.x0 + a.x1 - b.x0 - b.x1).map(g => {
    const x = g.x0 * L, y = g.y0 * L, w = Math.min(folha.width, (g.x1 + 1) * L) - x, h = Math.min(alturaUtil, (g.y1 + 1) * L) - y;
    const sprite = extrairSprite(folha, x, y, w, h), c = sprite.canvas.getContext('2d');
    const pixels = c.getImageData(0, 0, w, h);
    let soma = 0, total = 0;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const i = (py * w + px) * 4;
      if (dono[Math.floor((y + py) / L) * gw + Math.floor((x + px) / L)] !== g.id) pixels.data[i + 3] = 0;
      else if (py > h * 0.88 && pixels.data[i + 3] > 16) { soma += px; total++; }
    }
    c.putImageData(pixels, 0, 0);
    // Centraliza pelos pés: garrafa ou panfleto na mão não desloca o corpo.
    if (total) sprite.ancoraX = soma / total;
    return sprite;
  });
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
