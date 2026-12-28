import { carregarArte, reduzir } from './imagens.js?v=54';
import { vestir, vestirRetrato } from './skins.js?v=54';
import { vestirPapel, retratoPapel } from './papeis_roupas.js?v=54';
import { desenharFx } from './papeis_fx.js?v=54';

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
// Folhas no formato padrão: bonecos sobre magenta na metade de cima, retratos na de baixo.
// porte: altura do bicho em relação a uma pessoa (slime 0.6), para gosma não ficar do tamanho de gente.
// Para criar personagens, acrescente a folha aqui e diga quais quadros são de cada um: [parado, passo/ataque].
const FOLHAS = {
  octaviano2: null,
  ambulantes: { arquivo: 'ambulantes.png', quadros: 8, retratos: 3, quem: { panfleteiro: { q: { baixo: [0, 1], lado: [2, 2] }, r: 0 }, vendedor_oculos: { q: { baixo: [3, 4], lado: [5, 5] }, r: 1 }, tio_amendoim: { q: { baixo: [6, 6], lado: [7, 7] }, r: 2 } } },
  npc_rua: { arquivo: 'npc_rua.png', quadros: 6, retratos: 2, quem: { bebado: { q: { baixo: [0, 1], lado: [2, 2] }, r: 0 }, morador_rua: { q: { baixo: [3, 4], lado: [5, 5] }, r: 1 } } },
  danilo: { arquivo: 'danilo.png', quadros: 8, retratos: 4, quem: { danilo: { andador: true, r: 0, expressoes: ['danilo_medroso', 'danilo_meme', 'danilo_sommelier', 'danilo_aliviado'] } } },
  npc_oz: { arquivo: 'npc_oz_bar.png', quadros: 8, retratos: 4, quem: { recepcionista_oz: { q: [0, 1], r: 0 }, dono_oz: { q: [2, 3], r: 1 }, musico_oz: { q: [4, 5], r: 2 }, cliente_sinuca: { q: [6, 7], r: 3 } } },
  clientes: { arquivo: 'clientes_mesas.png', quadros: 4, retratos: 4, quem: { hipster: { q: [0, 0], r: 0, fixo: true }, cansado_oz: { q: [1, 1], r: 1, fixo: true }, celular_oz: { q: [2, 2], r: 2, fixo: true }, tio_oz: { q: [3, 3], r: 3, fixo: true } } },
  gangue: { arquivo: 'gangue_mobilete.png', quadros: 6, retratos: 3, quem: { capanga_retrovisor: { q: [0, 1], r: 0 }, capanga_corta_giro: { q: [2, 3], r: 1 }, ze_cano: { q: [4, 5], r: 2 } } },
  lusga: { arquivo: 'lusga.png', quadros: 8, retratos: 4, quem: { lusga: { andador: true, r: 0, expressoes: ['lusga_normal', 'lusga_rindo', 'lusga_esperto', 'lusga_nervoso'] } } },
  eventos: { arquivo: 'npc_eventos.png', quadros: 8, retratos: 4, quem: { tiao: { q: [0, 1], r: 0 }, cobrador: { q: [2, 3], r: 1 }, coach: { q: [4, 5], r: 2 }, rifa: { q: [6, 7], r: 3, olhamEsquerda: [7] } } },
  bichos: { arquivo: 'bichos.png', quadros: 8, retratos: 3, quem: { gato: { q: [0, 3], anda: [1, 2], refe: 0, r: 0 }, caramelo: { q: [4, 5], r: 1 }, pombo: { q: [6, 7], r: 2 } } },
  calcadao: { arquivo: 'npc_calcadao.png', quadros: 8, retratos: 4, quem: { dona_cida: { q: [0, 1], r: 0 }, seu_nonato: { q: [2, 3], r: 1 }, seguranca: { q: [4, 5], r: 2, olhamEsquerda: [5] }, locutor: { q: [6, 7], r: 3, olhamEsquerda: [7] } } },
  augusta: { arquivo: 'npc_augusta.png', quadros: 8, retratos: 4, quem: { filosofo_augusta: { q: [0, 1], r: 0, olhamEsquerda: [1] }, baleiro: { q: [2, 3], r: 1 }, profeta: { q: [4, 5], r: 2 }, shirley: { q: [6, 7], r: 3 } } },
  muriludo: { arquivo: 'muriludo.png', quadros: 8, retratos: 4, quem: { muriludo: { andador: true, r: 0, expressoes: ['murilo_normal', 'murilo_rindo', 'murilo_nervoso', 'murilo_encantado'] } } },
  reino: { arquivo: 'reino.png', quadros: 8, retratos: 4, quem: { rei_five: { q: [0, 1], r: 0 }, sudito: { q: [2, 3], r: 1 }, wallacke: { q: [4, 5], r: 2 }, mitsunga: { q: [6, 7], r: 3 } } },
  arena: { arquivo: 'npc_arena.png', quadros: 8, retratos: 4, quem: { fanatico: { q: [0, 1], r: 0 }, peao: { q: [2, 3], r: 1 }, moca_bombom: { q: [4, 5], r: 2, olhamEsquerda: [5] }, porteiro: { q: [6, 7], r: 3 } } },
  evandrildo: { arquivo: 'evandrildo.png', quadros: 4, retratos: 2, quem: { evandrildo: { q: [0, 1], r: 0 }, mimosa: { q: [2, 3], r: 1 } } },
  pradola: { arquivo: 'pradola.png', quadros: 8, retratos: 4, quem: { pradola: { andador: true, r: 0, expressoes: ['pradoca_normal', 'pradoca_rindo', 'pradoca_galante', 'pradoca_coracao'] } } },
  zelington: { arquivo: 'zelington.png', quadros: 8, retratos: 4, quem: { zelington: { andador: true, r: 0, expressoes: ['zel_normal', 'zel_rindo', 'zel_sonhando', 'zel_nervoso'] } } },
  casarao_turma: { arquivo: 'casarao_turma.png', quadros: 8, retratos: 4, quem: { leao_chacara: { q: [0, 1], r: 0 }, garcom_comanda: { q: [2, 3], r: 1 }, marido_fuga: { q: [4, 5], r: 2 }, dona_neide: { q: [6, 7], r: 3 } } },
  casarao_casa: { arquivo: 'casarao_casa.png', quadros: 8, retratos: 4, quem: { madame_su: { q: [0, 1], r: 0 }, suellen: { q: [2, 3], r: 1 }, genival: { q: [4, 5], r: 2 }, samara: { q: [6, 7], r: 3 } } },
  hotline_turma: { arquivo: 'hotline_turma.png', quadros: 8, retratos: 4, quem: { dj_tubo: { q: [0, 1], r: 0 }, conde_loop: { q: [2, 3], r: 1 }, vampiro: { q: [4, 5], r: 2 }, alternativo: { q: [6, 7], r: 3 } } },
  hotline_povo: { arquivo: 'hotline_povo.png', quadros: 8, retratos: 4, quem: { cara_pelado: { q: [0, 1], r: 0 }, morgana_lista: { q: [2, 3], r: 1 }, seu_valvula: { q: [4, 5], r: 2, olhamEsquerda: [5] }, estatua_viva: { q: [6, 7], r: 3 } } },
  hotline_rua: { arquivo: 'hotline_rua.png', quadros: 8, retratos: 4, quem: { morcego: { q: [0, 1], r: 0 }, marreteiro: { q: [2, 3], r: 1 }, bia_laje: { q: [4, 5], r: 2 }, dona_rute: { q: [6, 7], r: 3 } } },
  torre: { arquivo: 'torre_turma.png', quadros: 8, retratos: 4, quem: { filipo: { q: [0, 1], r: 0, olhamEsquerda: [0, 1] }, cleitovisque: { q: [2, 3], r: 1, olhamEsquerda: [2, 3] }, muda_brava: { q: [4, 5], r: 2, olhamEsquerda: [4, 5], porte: 0.8 }, vaso: { q: [6, 7], r: 3, olhamEsquerda: [6, 7] } } },
  bichos_t1: { arquivo: 'torre_bichos1.png', quadros: 8, retratos: 4, quem: { orc: { q: [0, 1], r: 0, olhamEsquerda: [0, 1] }, elfo: { q: [2, 3], r: 1, olhamEsquerda: [2, 3] }, mula: { q: [4, 5], r: 2, olhamEsquerda: [4, 5] }, capivara: { q: [6, 7], r: 3, olhamEsquerda: [6, 7], porte: 0.9 } } },
  bichos_t2: { arquivo: 'torre_bichos2.png', quadros: 8, retratos: 4, quem: { duende: { q: [0, 1], r: 0, olhamEsquerda: [0, 1], porte: 0.9 }, minotauro: { q: [2, 3], r: 1, olhamEsquerda: [2, 3], porte: 1.08 }, esqueleto: { q: [4, 5], r: 2, olhamEsquerda: [4, 5] }, dragao: { q: [6, 7], r: 3, olhamEsquerda: [6, 7], porte: 0.9 } } },
  refugio1: { arquivo: 'torre_refugio1.png', quadros: 8, retratos: 4, quem: { tia_raiz: { q: [0, 1], r: 0 }, seu_rolo: { q: [2, 3], r: 1 }, brisa: { q: [4, 5], r: 2, olhamEsquerda: [5] }, dona_zica: { q: [6, 7], r: 3 } } },
  refugio2: { arquivo: 'torre_refugio2.png', quadros: 8, retratos: 4, quem: { capacete: { q: [0, 1], r: 0 }, pedala: { q: [2, 3], r: 1 }, neco_torre: { q: [4, 5], r: 2 }, fiscal: { q: [6, 7], r: 3 } } },
  masmorra1: { arquivo: 'torre_masmorra1.png', quadros: 8, retratos: 4, quem: { livro: { q: [0, 1], r: 0, olhamEsquerda: [0, 1], porte: 0.74 }, tomate: { q: [2, 3], r: 1, olhamEsquerda: [2, 3], porte: 0.76 }, cogumelo: { q: [4, 5], r: 2, olhamEsquerda: [4, 5], porte: 0.92 }, espantalho: { q: [6, 7], r: 3, olhamEsquerda: [6, 7] } } },
  mimico: { arquivo: 'torre_mimico.png', quadros: 2, retratos: 1, quem: { mimico: { q: [0, 1], r: 0, olhamEsquerda: [0, 1], porte: 0.8 } } },
  masmorra2: { arquivo: 'torre_masmorra2.png', quadros: 6, retratos: 3, quem: { fantasma: { q: [0, 1], r: 0, olhamEsquerda: [0, 1] }, slime: { q: [2, 3], r: 1, olhamEsquerda: [2, 3], porte: 0.6 }, dono: { q: [4, 5], r: 2, olhamEsquerda: [4, 5] } } },
  damas: { arquivo: 'damas.png', quadros: 4, retratos: 2, quem: { berenice: { q: [0, 1], r: 0 }, soraia: { q: [2, 3], r: 1 } } }
};
delete FOLHAS.octaviano2;
const DONO = Object.fromEntries(Object.entries(FOLHAS).flatMap(([f, d]) => Object.entries(d.quem).map(([id, q]) => [id, { folha: f, ...q }])));
export const FOLHAS_CAPITULO = { 1: [], 2: ['ambulantes', 'npc_rua', 'danilo', 'npc_oz', 'clientes', 'gangue', 'eventos', 'bichos'], 3: ['ambulantes', 'npc_rua', 'danilo', 'npc_oz', 'clientes', 'gangue', 'eventos', 'bichos', 'lusga', 'calcadao', 'augusta', 'damas'] };
FOLHAS_CAPITULO[4] = [...FOLHAS_CAPITULO[3], 'muriludo', 'reino', 'arena', 'evandrildo'];
FOLHAS_CAPITULO[5] = [...FOLHAS_CAPITULO[4], 'pradola', 'casarao_turma', 'casarao_casa'];
FOLHAS_CAPITULO[6] = [...FOLHAS_CAPITULO[5], 'zelington', 'hotline_turma', 'hotline_povo', 'hotline_rua'];
FOLHAS_CAPITULO[7] = FOLHAS_CAPITULO[6];
FOLHAS_CAPITULO[8] = [...FOLHAS_CAPITULO[7], 'torre', 'bichos_t1', 'bichos_t2', 'refugio1', 'refugio2', 'masmorra1', 'masmorra2', 'mimico'];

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

import { morador } from './ruas.js?v=54';
import { posesDe, rostoDe } from './poses.js?v=54';
import { GENTE_ARTE } from './torre_arte.js?v=54';
// Gente nova da torre: tira já recortada, com dois bonecos por pessoa e um retrato. `mania`: de vez em quando a pessoa faz o gesto dela.
for (const [folha, G] of Object.entries(GENTE_ARTE)) {
  const nome = `gente_${folha}`, alto = Math.max(...G.q.slice(0, 8).map(q => q[2])); FOLHAS[nome] = { arquivo: `gente/${folha}.webp`, tira: G.q, quem: {} };
  G.ids.forEach((id, i) => { const d = { q: [i * 2, i * 2 + 1], r: i, porte: G.q[i * 2][2] / alto, mania: 1700 + i * 1900 }; FOLHAS[nome].quem[id] = d; DONO[id] = { folha: nome, ...d }; });
  FOLHAS_CAPITULO[8].push(nome);
}
export class CatalogoSprites {
  constructor() {
    this.folhaAndar = null;
    this.folhaExpressoes = null;
    this.promessa = null;
    this.porLinha = [];
    this.retratos = [];
    this.folhas = {};
    this.folhaFumaca = null;
    this.skins = {}; // membro: visual escolhido (skins.js)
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
    const img = await carregarImagem(caminho);
    this.octaviano = cortarFolhaOctaviano(img); img.src = '';
    return this;
  }

  // Uma folha por vez: abrir todas juntas estourava a memória de canvas do iPhone e o NPC ficava invisível.
  async carregarFolhas(nomes) {
    this.folhas ||= {};
    for (const n of nomes) {
      if (this.folhas[n] || !FOLHAS[n]) continue;
      const img = await carregarArte(`./assets/${FOLHAS[n].arquivo}`);
      this.folhas[n] = FOLHAS[n].tira ? cortarTira(img, FOLHAS[n].tira) : cortarFolhaExtra(img, FOLHAS[n].quadros, FOLHAS[n].retratos); img.src = '';
    }
    return this;
  }

  // Folhas extras de que uma lista de personagens precisa.
  folhasDe(ids) { return [...new Set(ids.map(id => DONO[id]?.folha).filter(Boolean))]; }

  async carregarFumaca(caminho = './assets/fumaca.png') {
    if (!this.folhaFumaca) this.folhaFumaca = await carregarImagem(caminho);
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

  // Roupa escolhida no menu vale mais que a do caminho (build).
  skinDe(p) { const id = this.idDoPersonagem(p); return p?.skin || this.skins[id] || this.roupas?.[id]; }
  retrato(canvas, personagem, expressao = 'neutro') {
    if (!canvas) return;
    if(personagem?.morador){canvas.hidden=false;const c=canvas.getContext('2d'); c.clearRect(0,0,canvas.width,canvas.height);morador(c,personagem.id,canvas.width/2,canvas.height,canvas.width,2);return}
    this.pintarRetrato(canvas, personagem, expressao); const s = this.skinDe(personagem); if (s && !canvas.hidden && !retratoPapel(canvas, this.idDoPersonagem(personagem), s, expressao)) vestirRetrato(canvas, s);
  }
  pintarRetrato(canvas, personagem, expressao) {
    const id = this.idDoPersonagem(personagem);
    this._expressaoAtual = expressao; canvas._bicho = null;
    const folhaExtra = this.folhaExtra(id);
    if (folhaExtra?.retratos?.length) {
      const retrato = folhaExtra.retratos[this.indiceRetratoExtra(id)] || folhaExtra.retratos[0];
      canvas.hidden = !retrato;
      if (retrato) {
        const c = canvas.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(retrato.canvas, 0, 0, retrato.largura, retrato.altura, 0, 0, canvas.width, canvas.height);
      }
      return;
    }
    if (id === 'octaviano' && this.octaviano?.retratos?.length) {
      const expressoesOct = ['octaviano_inocente', 'octaviano_rindo', 'octaviano_manipulador', 'octaviano_nervoso'];
      const quadroOct = this.octaviano.retratos[Math.max(0, expressoesOct.indexOf(expressao))] || this.octaviano.retratos[0];
      canvas.hidden = !quadroOct;
      if (quadroOct) {
        const c = canvas.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(quadroOct.canvas, 0, 0, quadroOct.largura, quadroOct.altura, 0, 0, canvas.width, canvas.height);
      }
      return;
    }
    if (rostoDe(id)) return this.retratoDeBicho(canvas, id);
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
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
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

  // Bicho novo não tem folha de retrato: o rosto sai do quadro parado. Se a tira ainda está baixando, pinta quando chegar.
  retratoDeBicho(canvas, id, marca = canvas._bicho = {}, tentativa = 0) {
    const f = posesDe(id)?.[0], c = canvas.getContext('2d'); canvas.hidden = false;
    if (!f) { c.clearRect(0, 0, canvas.width, canvas.height); if (tentativa < 40) setTimeout(() => { if (canvas._bicho === marca) this.retratoDeBicho(canvas, id, marca, tentativa + 1); }, 150); return; }
    const [x, y, l] = rostoDe(id), k = canvas.width / l; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.fillStyle = '#1f2136'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.drawImage(f.canvas, -x * k, -y * k, f.largura * k, f.altura * k);
  }

  frame(personagem, pose = 'parado', direcao = 'baixo', quadro = 0) {
    const f = this.quadroLimpo(personagem, pose, direcao, quadro), s = f && this.skinDe(personagem); return s ? vestirPapel(this, this.idDoPersonagem(personagem), f, s) || vestir(f, s, direcao === 'cima') : f;
  }
  quadroLimpo(personagem, pose, direcao, quadro) {
    const id = this.idDoPersonagem(personagem);
    if (id === 'narrador') return null;
    if (typeof pose === 'number') { const l = posesDe(id)?.[pose]; if (l) return { ...l, flip: (direcao === 'esquerda') !== (l.olha === 'e'), bobY: 0 }; pose = 'parado'; }
    const folhaExtra = this.folhaExtra(id);
    if (!DONO[id] && rostoDe(id)) { // bicho que só existe em tira de luta
      const T = posesDe(id), mexe = pose !== 'parado' && Math.abs(quadro) % 2 === 1; if (!T) return null;
      return { ...T[mexe ? 1 : 0], flip: direcao === 'direita', bobY: pose === 'andar' && Math.abs(quadro) % 4 === 2 ? -1.5 : 0 };
    }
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

  folhaExtra(id) { return DONO[id] ? this.folhas?.[DONO[id].folha] : null; }

  indiceRetratoExtra(id) {
    const d = DONO[id], i = d?.expressoes ? d.expressoes.indexOf(this._expressaoAtual) : -1;
    return i >= 0 ? i : d?.r ?? 0;
  }

  desenhar(ctx, personagem, x, y, pose, direcao, quadro, alturaVisual = 58) {
    const sprite = this.frame(personagem, pose, direcao, quadro);
    if (!sprite) return;

    // Usa a mesma escala em todos os quadros da linha para não esticar/encolher ao andar.
    const escala = alturaVisual / (sprite.alturaRef || sprite.altura), largura = sprite.largura * escala, altura = sprite.altura * escala;
    const ancora = (sprite.ancoraX ?? sprite.largura / 2) * escala, posY = y - altura + (sprite.sobra || 0) * escala + (sprite.bobY || 0), t = ctx.getTransform();
    const k = Math.hypot(t.a, t.b), arte = versaoReduzida(sprite, altura * k);
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (!t.b && !t.c && Math.abs(t.a - t.d) < 0.001) {
      // Alinha no pixel real da tela: nítido em qualquer zoom, sem tremer.
      const px = Math.round((x - (sprite.flip ? -ancora : ancora)) * t.a + t.e), py = Math.round(posY * t.d + t.f), w = Math.round(largura * k), h = Math.round(altura * k);
      ctx.setTransform(sprite.flip ? -1 : 1, 0, 0, 1, px, py); ctx.drawImage(arte, 0, 0, w, h);
      if (sprite.fx) { ctx.scale(w / sprite.largura, h / sprite.altura); desenharFx(ctx, sprite, personagem); }
    } else {
      if (sprite.flip) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(arte, -ancora, posY, largura, altura); } else ctx.drawImage(arte, x - ancora, posY, largura, altura);
      if (sprite.fx) { ctx.translate(sprite.flip ? -ancora : x - ancora, posY); ctx.scale(escala, escala); desenharFx(ctx, sprite, personagem); }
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

// Guarda o boneco já reduzido para o tamanho em que aparece. Poucas versões por quadro, para não acumular memória.
function versaoReduzida(sprite, alturaPx) {
  const h = Math.max(8, Math.round(alturaPx));
  if (h >= sprite.altura * 0.92) return sprite.canvas;
  const lista = CACHE.get(sprite.canvas) || []; if (!lista.length) CACHE.set(sprite.canvas, lista);
  let achou = lista.find(v => Math.abs(v.h - h) <= h * 0.03);
  if (!achou) { achou = { h, c: reduzir(sprite.canvas, sprite.largura, sprite.altura, sprite.largura * h / sprite.altura, h) }; lista.push(achou); if (lista.length > 5) lista.shift(); }
  return achou.c;
}
const CACHE = new WeakMap();

export function prepararFolhaSprites(imagem, preservarAlfa = false) {
  const canvas = novoCanvas(imagem.width, imagem.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(imagem, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  // A transparência das peças WebP protege tons roxos do figurino.
  if (preservarAlfa && data[3] < 16 && data[data.length-1] < 16) return imagem;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const magentaPuro = r > 140 && b > 140 && g < 120;
    const bordaMagenta = r > 115 && b > 115 && g < Math.min(r, b) * 0.72;
    if (magentaPuro || bordaMagenta) {
      data[i + 3] = 0;
    }
  }
  tirarRosaDaBeira(data, canvas.width);
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
// O contorno pega um pouco do fundo magenta. Nos dois pontos mais perto do recorte, o que sobra de roxo sai.
function tirarRosaDaBeira(data, w) {
  const n = data.length, viz = [4, -4, w * 4, -w * 4, 8, -8, w * 8, -w * 8];
  for (let i = 0; i < n; i += 4) {
    if (!data[i + 3]) continue; const sobra = Math.min(data[i], data[i + 2]) - data[i + 1]; if (sobra < 10) continue;
    if (viz.some(v => i + v >= 0 && i + v < n && !data[i + v + 3])) { data[i] -= sobra; data[i + 2] -= sobra; }
  }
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
  folha.width = folha.height = 1;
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
  const d = DONO[id]; if (!d) return null;
  const dir = ['baixo', 'cima', 'direita', 'esquerda'].includes(direcao) ? direcao : 'baixo', lado = dir === 'direita' || dir === 'esquerda';
  const fase = Math.abs(quadro) % 4, mexendo = pose === 'andar' || pose === 'atacar', impar = fase === 1 || fase === 3;
  let idx, parado;
  if (d.fixo) { idx = parado = d.q[0]; return sprites[idx] ? { ...sprites[idx], flip: false, bobY: 0 } : null; }
  if (d.andador) {
    // Danilo, Lusga e Murilo: 0-2 frente, 3-4 costas, 5-7 lado direito. Um quadro para cada pé.
    const ciclo = { baixo: [0, 1, 0, 2], cima: [3, 4, 3, 4], lado: [5, 6, 5, 7] }[lado ? 'lado' : dir];
    parado = ciclo[0]; idx = mexendo ? ciclo[fase] : parado;
  } else {
    const par = Array.isArray(d.q) ? d.q : (lado ? d.q.lado : d.q.baixo);
    parado = par[0]; idx = pose === 'atacar' || (pose === 'andar' && impar) ? par[1] : par[0];
    if (d.anda && pose === 'andar') idx = d.anda[impar ? 1 : 0];
  }
  if (d.mania && pose === 'parado' && (performance.now() + d.mania) % 6800 < 1700) idx = d.q[1];
  // Mesma escala do quadro parado: levantar o braço não encolhe o corpo.
  return sprites[idx] ? { ...sprites[idx], alturaRef: sprites[parado] && sprites[parado].altura / (d.porte || 1), flip: lado && (dir === 'esquerda') !== !!d.olhamEsquerda?.includes(idx), bobY: mexendo && fase === 2 ? -1 : 0 } : null;
}

// Tira de assets/gente: o recorte já veio pronto, é só separar.
function cortarTira(img, q) {
  const corta = ([x, l, a, ancoraX, chao]) => ({ ...extrairSprite(img, x, 0, l, a), ancoraX, ...(chao ? { sobra: a - chao } : {}) });
  return { sprites: q.slice(0, 8).map(corta), retratos: q.slice(8).map(corta) };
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
  const boxes = projectionRuns(lowW, Math.max(2, (folha.height - meio) * 0.007), folha.width * 0.055, 16).slice(0, retratosEsperados);
  const bands = projectionRuns(lowH, Math.max(2, folha.width * 0.012), (folha.height - meio) * 0.12, 8);
  const top = meio + (bands[0]?.inicio ?? 0) + 5;
  const bottom = meio + (bands[bands.length - 1]?.fim ?? (folha.height - meio)) - 5;
  const retratos = boxes.map(r => {
    const x = r.inicio + 5, w = Math.max(1, r.fim - r.inicio - 10), h = Math.max(1, Math.min(w, bottom - top));
    return extrairSprite(folha, x, top, w, h);
  });
  folha.width = folha.height = 1;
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
  const porArea = [...grupos].sort((a, b) => b.area - a.area), donos = porArea.slice(0, esperados), maior = donos[0]?.area || 0;
  // Pedaço grande solto (o corvo da Berê voando) fica com o boneco em cuja caixa ele está.
  for (const g of porArea.slice(esperados)) {
    if (g.area < maior * 0.04) break;
    const cx = (g.x0 + g.x1) / 2, d = donos.find(m => cx >= m.x0 && cx <= m.x1 && g.y1 >= m.y0 - 4); if (!d) continue;
    for (let i = 0; i < dono.length; i++) if (dono[i] === g.id) dono[i] = d.id;
    d.x0 = Math.min(d.x0, g.x0); d.x1 = Math.max(d.x1, g.x1); d.y0 = Math.min(d.y0, g.y0); d.y1 = Math.max(d.y1, g.y1);
  }
  return donos.sort((a, b) => a.x0 + a.x1 - b.x0 - b.x1).map(g => {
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

const carregarImagem = carregarArte;

function novoCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
