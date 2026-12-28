import { pedirArte } from './papeis_roupas.js?v=54';
import { hudDaMesa } from './comida.js?v=54';
import { beliscar, montarMasmorra, entrouMasmorra, interagirMasmorra, objetivoMasmorra } from './masmorra.js?v=54';
import { cameraRua, desnivel, desenharRua, entrarRua, prepararMoradores, morador, efeitos } from './ruas.js?v=54';
import { interagirVila, objetivoVila } from './vila.js?v=54';
import { conhecer, desenharNome, desenharAcao, rotuloDaAcao } from './nomes.js?v=54';
import { interagirAugusta, objetivoAugusta } from './augusta.js?v=54';
import { interagirArena, objetivoArena } from './arena.js?v=54';
import { musicaDaLuta } from './musicas.js?v=54';
import { ExecutorCutscene } from './cutscenes.js?v=54';
import { salvarSave } from './storage.js?v=54';
import { CombateRua } from './battle.js?v=54';
import { Grupo } from './rpg.js?v=54';
import { MEMBROS, ITENS, LOJAS, INIMIGOS } from './dados.js?v=54';
import { MINIGAMES } from './minigames.js?v=54';
import { MINIGAMES_NOITE } from './minigames_noite.js?v=54';
import { ehToque } from './telas.js?v=54';
import { Eventos } from './eventos.js?v=54';
import { reduzir } from './imagens.js?v=54';
import { Torre } from './torre.js?v=54';
import { GUIA, NOME_CURTO, tipoDe, explicar } from './guia.js?v=54';

const DIRECOES = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0]
};

// Área de colisão: só os pés. `base` é a distância de (x, y) do personagem até a sola do sprite.
const PES = { meiaLargura: 12, altura: 10, base: 14 };

export class Jogo {
  constructor(canvas, ui, dados, save, audio, sprites, fundos, aoConcluir, extras = {}) {
    Object.assign(this, { cinema: extras.cinema || null, aoPausar: extras.aoPausar || null, pausado: false });
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;
    this.dados = dados;
    this.save = save;
    this.audio = audio;
    this.sprites = sprites;
    this.fundos = fundos;
    this.aoConcluir = aoConcluir;

    this.toque = ehToque();
    this.analogico = null;
    this.zoomBase = 1.65;
    this.camera = { x: 480, y: 288 };
    this.teclas = new Set();

    const modoDebug = new URLSearchParams(location.search).get('debug');
    this.estado = 'jogando';
    this.debugSprites = modoDebug === 'sprites';
    this.debug = modoDebug === '1';

    this.cutsceneAtiva = false;
    this.dialogoAtivo = false;
    this.bloqueado = false;
    this.bloqueadoEntrada = false;
    this.barrasCinema = false;
    this.recAtivo = false;
    this.textoCinema = '';
    this.tremerAte = 0;
    this.aguardarAvanco = null;
    this.trilhaSeguidor = [];
    // Cada capítulo tem o próprio progresso. Do 2 em diante existem cidade, grupo e casa.
    this.capitulo = dados.capitulo;
    this.temCidade = this.capitulo >= 2;
    this.progresso = save.caps[this.capitulo] ||= {};
    this.flags = { ...(this.progresso.flags || {}) };
    this.conversas = { ...(this.progresso.conversas || {}) };
    this.rpg = new Grupo(this.progresso.rpg);
    this.progresso.rpg = this.rpg.d;
    const v = save.visual ||= { tem: [], usa: {} }; v.tem ||= []; v.usa ||= {}; if (this.sprites) this.sprites.skins = v.usa; this.vestirCaminhos();
    this.torre = this.capitulo >= 8 ? new Torre(this) : null;
    this.mini = null;
    this.estoques = {};
    this.miniObjetivoDisparado = false;

    this.pistasIgnoradas = new Set();
    this.nargasMinigame = null;
    this.fumacas = [];
    this.totalPistasIgnoradas = Object.values(dados.cenas)
      .flatMap(c => [...(c.mapa.props || []), ...(c.mapa.npcs || [])])
      .filter(p => p.pista).length;
    this.cafeinado = false;
    this.textoFlutuante = null;

    this.ultimoTempo = 0;
    this.ultimoPasso = 0;
    this.segundoCenario = false;

    this.cutscene = new ExecutorCutscene(this);
    this.combate = new CombateRua(this);
    this.eventos = new Eventos(this);
    this.controlesToque = document.querySelector('#touch-controls');
    this.ouvintesToque = [];
    if (this.controlesToque) this.controlesToque.hidden = this.debugSprites;

    this.aoRedimensionar = () => this.redimensionar();
    this.redimensionar();
    window.addEventListener('resize', this.aoRedimensionar);

    this.onKeyDown = e => this.teclaBaixa(e);
    this.onKeyUp = e => { const k = e.key.toLowerCase(); this.teclas.delete(k); this.mini?.tecla(k, false); this.combate?.soltar(k); };
    this.onBlur = () => this.teclas.clear();
    this.onCanvasPointer = e => this.cliqueMapa(e);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onCanvasPointer);
    this.ligarControlesToque();

    this.hud = document.querySelector('#game-hud');
    this.frame = this.frame.bind(this);
    if (!this.debugSprites) {
      // Quem salvou dentro da Vila, que saiu do jogo na v42, volta para a calçada em frente a ela.
      if (this.progresso.cena === 'vila' && !dados.cenas.vila && dados.cenas.overworld) { this.progresso.cena = 'overworld'; this.progresso.entrada = { x: 0.244, y: 0.844 }; }
      const retomar = dados.cenas[this.progresso.cena] ? this.progresso.cena : null;
      this.trocarCena(retomar || dados.initialScene || 'casa', retomar ? this.progresso.entrada : null);
    }
    this.rafId = requestAnimationFrame(this.frame);
  }

  get emCutscene() { return this.cutsceneAtiva; }
  set emCutscene(valor) {
    this.cutsceneAtiva = !!valor;
    this.bloqueadoEntrada = !!valor || this.dialogoAtivo;
    this.bloqueado = this.bloqueadoEntrada;
  }

  // ---------------------------------------------------------------- cinema
  marcarCena(id) { const v = (this.save.cenas ||= []); if (!v.includes(id)) { v.push(id); salvarSave(this.save); } }
  async passarCena(id) {
    const r = this.dados.cinema?.cenas?.[id]; if (!r || !this.cinema) return;
    await this.rodarCinema(r); this.marcarCena(id);
  }
  async rodarCinema(roteiro) {
    if (!this.cinema) return; const d = this.dados.cinema || {};
    this.controlesVisiveis(false); if (this.hud) this.hud.hidden = true; this.ui.limpar();
    try { await this.cinema.tocar(roteiro, { pessoas: { ...d.pessoas, ...this.dados.personagens }, paletas: { ...d.paletas, ...this.dados.dialogoPaleta }, depois: this.combate.ativo ? null : this.cena?.musica }); }
    finally { if (this.estado === 'jogando') { this.controlesVisiveis(true); if (this.hud) this.hud.hidden = false; this.teclas.clear(); this.ultimoTempo = 0; this.clareandoDesde = performance.now(); } }
  }
  // Primeira vez em um lugar: a câmera passeia pela arte com o nome na tela.
  async panorama(acao) {
    const [a, b] = acao.camera || [[0.36, 0.42, 1.28], [0.64, 0.56, 1.28]], [titulo, ...resto] = String(acao.texto || this.cena.titulo).split(' • ');
    if (!this.fundos[this.cenaId]) return;
    if (this.rua) { // a rua grande não é uma pintura: quem passeia é a própria câmera
      if (!this.mapa.passeio || !efeitos(this)) return;
      this.textoCinema = [titulo, ...resto].join(' • '); this.rua.panorama = performance.now(); await this.cutscene.aguardar(3000); this.textoCinema = ''; if (this.rua) this.rua.panorama = 0; return;
    }
    await this.rodarCinema({ planos: [{ fundo: this.cenaId, de: a, ate: b, camera: 4200, dur: 3300, letreiro: { t: titulo, abaixo: resto.join(' • '), y: 0.8, tam: 34, em: 350 } }] });
  }
  async apresentarChefe(cfg) {
    const c = this.dados.cinema?.cartazes?.[cfg.boss === 'todos' ? cfg.inimigos[0] : cfg.boss]; if (!c || this.flags[`cartaz_${c.id}`]) return;
    this.flags[`cartaz_${c.id}`] = true; this.audio?.setCena(musicaDaLuta(cfg, this.cenaId));
    await this.rodarCinema({ planos: [{ tipo: 'cartaz', ...c, dur: 3000, som: 'impacto', corte: 'seco' }] });
  }

  // ---------------------------------------------------------------- pausa e saída
  // Guarda onde o Rodrigo está pisando, para voltar exatamente daqui.
  guardarLugar() { if (this.livre && this.jogador) this.progresso.entrada = { x: +this.jogador.x.toFixed(4), y: +this.jogador.y.toFixed(4) }; if (this.estado === 'jogando') this.salvarProgresso(); }
  // O que o jogador perde se sair agora. Vazio quando está andando livre.
  avisoDeSaida() { return this.combate.ativo ? 'Esta luta não fica salva. Você volta para antes dela.' : this.mini ? 'Este minigame não fica salvo. Você volta para antes dele.' : this.cutsceneAtiva || this.dialogoAtivo ? 'Esta conversa recomeça quando você voltar.' : ''; }

  destruir() {
    this.estado = 'encerrado';
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.teclas.clear();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onCanvasPointer);
    window.removeEventListener('resize', this.aoRedimensionar);
    for (const [alvo, tipo, fn] of this.ouvintesToque) alvo.removeEventListener(tipo, fn);
  }

  redimensionar() {
    // Desenha na resolução real da tela. Sem isso o celular esticava uma imagem pequena e tudo ficava borrado.
    this.dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    this.canvas.width = Math.max(1, Math.round(window.innerWidth * this.dpr));
    this.canvas.height = Math.max(1, Math.round(window.innerHeight * this.dpr));
    this.fundoCache = null;
    this.toque = ehToque();
    document.body.classList.toggle('toque', this.toque);
    this.controlesVisiveis(this.controlesLigados ?? true);
  }

  controlesVisiveis(sim) {
    this.controlesLigados = sim; document.body.classList.toggle('sem-controles', !sim);
    if (this.controlesToque) this.controlesToque.hidden = !sim || this.debugSprites || !this.toque;
    if (this.hud) this.hud.classList.toggle('na-luta', !sim);
    if (!sim) this.analogico = null;
  }
  vibrar(ms) { try { if (this.toque) navigator.vibrate?.(ms); } catch { /* sem suporte */ } }

  trocarCena(id, pontoEntrada = null) {
    if (id === 'masmorra' && !montarMasmorra(this)) { id = 'biblioteca'; pontoEntrada = null; }
    const cena = this.dados.cenas[id];
    if (!cena) return;
    if (this.fundos.garantir && (!this.fundos[id] || (cena.palcoBatalha && !this.fundos[`palcoBatalha:${id}`]))) {
      if (this.emTransicao) return;
      this.emTransicao = true; this.textoCinema = 'CARREGANDO...';
      const segue = () => { this.emTransicao = false; this.textoCinema = ''; if (this.estado === 'jogando') this.trocarCena(id, pontoEntrada); };
      this.fundos.garantir(id).then(segue, e => { console.error(e); this.emTransicao = false; this.textoCinema = ''; this.mostrarAviso?.('Não deu para carregar o lugar. Confira a internet e tente de novo.', 4000); });
      return;
    }
    this.cenaId = id;
    this.vestirCaminhos(); // papel é só na torre
    if (id === 'biblioteca' && this.torre?.d.subidas && this.torre.papeis.algum && !this.torre.papeis.d.busca && !this.flags.avisoPapeis) { this.flags.avisoPapeis = true; setTimeout(() => { if (this.cenaId === 'biblioteca') this.mostrarAviso('🎬 O Cleitovisque separou uma pasta de roteiros. Escolham um papel para procurar na aba Habilidades.', 6500); }, 1500); }
    this.cena = cena;
    this.mapa = cena.mapa;
    this.miniObjetivoDisparado = !!this.flags[`mini_${id}`];
    this.entrada = pontoEntrada;
    this.canvas.style.cursor = this.mapa.modo === 'overworld' ? 'pointer' : 'default';

    const fundo = this.fundos[id];
    this.fotoAte=0;
    entrarRua(this);
    if (this.mapa.grande) prepararMoradores(this.mapa);
    if (this.mapa.solido && pontoEntrada && this.mapa.solido(pontoEntrada.x * this.mapa.w, pontoEntrada.y * this.mapa.h + 14)) pontoEntrada = null; // o andar mudou de forma
    this.worldW = this.mapa.grande ? this.mapa.w : 960;
    this.worldH = this.mapa.grande ? this.mapa.h : fundo ? Math.round(this.worldW * (fundo.height / fundo.width)) : 540;
    this.zoomBase = cena.fitMap ? 1 : 1.65;

    this.jogador = {
      ...this.dados.personagens.rodrigo,
      id: 'rodrigo',
      ...this.mapa.playerStart,
      ...(pontoEntrada || {}),
      prevX: (pontoEntrada || this.mapa.playerStart).x,
      prevY: (pontoEntrada || this.mapa.playerStart).y,
      andandoAgora: false,
      direcao: { x: 0, y: 1 },
      direcaoCardeal: 'baixo',
      animacao: 'parado'
    };

    this.npcs = (this.mapa.npcs || []).filter(n => this.estaNaCena(n) && !this.ehDoGrupo(n)).map(n => this.criarNpc(n));
    for (const n of this.npcs) this.restaurarEncontro(n);

    // Quem está no grupo ativo anda atrás do Gordão em qualquer cena.
    if (this.grupoNaRua()) {
      this.rpg.emCena.filter(m => m !== 'rodrigo').forEach((m, i) => {
        const marcado = (this.mapa.npcs || []).find(n => n.id === m && n.follower);
        this.npcs.push({ ...this.pessoaDoGrupo(m), x: marcado?.x ?? this.jogador.x, y: marcado?.y ?? this.jogador.y, prevX: 0, prevY: 0, follower: true, followerOrder: i + 1,
          interactable: false, direcaoCardeal: 'baixo', animacaoBase: 'parado', animacao: 'parado', semLugar: !marcado });
      });
      if (this.cena.hub) this.porReservasEmCasa();
    }
    // Vendedor e outros andarilhos: a cada visita aparecem num ponto diferente.
    for (const n of this.npcs) if (n.posicoes) Object.assign(n, n.posicoes[Math.floor(Math.random() * n.posicoes.length)]);

    this.props = (this.mapa.props || []).filter(p => this.estaNaCena(p)).map(p => this.criarProp(p));
    this.portas = (this.mapa.doors || (this.mapa.door ? [this.mapa.door] : [])).map((d, i) => ({
      id: `porta_${i}`, ...d, porta: true, interactable: true, zona: d, x: d.x + d.w / 2, y: d.y + d.h / 2
    }));
    // Lugares do mapa mudam de situação conforme a história: `situacoes: [{requer:[flags], status, statusLabel, ...}]`.
    for (const p of this.props) for (const sit of p.situacoes || []) if ((sit.requer || []).every(f => this.flags[f])) Object.assign(p, sit);
    // Cena já resolvida antes: repõe quem apareceu ou entrou no grupo, sem repetir a conversa.
    if (this.miniObjetivoDisparado) {
      for (const a of this.mapa.miniObjetivo?.aoCompletar || []) if (['spawn_npc', 'mover_npc'].includes(a.acao)) this.cutscene.aplicarDireto(a);
    }
    this.posicionarSeguidores(!!pontoEntrada);

    this.reiniciarTrilha();
    this.teclas.clear();
    this.ui.limpar();
    this.audio?.setCena(cena.musica);
    this.camera.x = cena.fitMap ? this.worldW / 2 : this.jogador.x * this.worldW;
    this.camera.y = cena.fitMap ? this.worldH / 2 : this.jogador.y * this.worldH;
    for (let i = 0; i < 30; i++) this.atualizarCamera(0.05);
    this.atualizarHUD();
    this.clareandoDesde = performance.now();
    this.estoques = {}; this.eventos.entrou(id);
    if (id === 'augusta') this.progresso.augustaGrande = cena.mapa.grande ? 'ladeira' : false;
    if (id === 'avenida_arena') this.progresso.arenaGrande = !!cena.mapa.grande;
    this.progresso.cena = id; this.progresso.entrada = pontoEntrada; this.salvarProgresso();
    // Fechou o jogo no meio de um andar da torre: as portas abrem de novo.
    if (id === 'biblioteca' && this.torre?.noMeio && this.flags[`vista_${id}`]) { this.cutscene.executar([{ acao: 'torre', tela: 'escada' }]); return; }
    if (id === 'masmorra') { entrouMasmorra(this); return; }
    const vista = `vista_${id}`;
    const abertura = `abertura_${this.capitulo}`;
    if (this.dados.abertura && !this.flags[abertura]) this.cutscene.executar(this.dados.abertura, () => { this.flags[abertura] = true; this.salvarProgresso(); });
    else if (this.mapa.cutscene?.length && !this.flags[vista]) this.cutscene.executar(this.mapa.cutscene, () => { this.flags[vista] = true; this.salvarProgresso(); });
    else if (this.dados.fimFlag && this.flags[this.dados.fimFlag] && !this.progresso.concluido) this.cutscene.executar([{ acao: 'painel_amigos' }, { acao: 'conclusao_capitulo' }]);
  }

  criarNpc(n) {
    return { ...this.dados.personagens[n.id], ...n, prevX: n.x, prevY: n.y, andandoAgora: false, direcaoCardeal: n.direcaoCardeal || 'baixo', palette: n.dialogoId || n.palette || n.id,
      visible: n.visivelFlag ? !!this.flags[n.visivelFlag] : n.visible, animacaoBase: n.animacao || 'parado', animacao: n.animacao || 'parado' };
  }
  criarProp(p) { return { ...p, prop: true, palette: p.dialogoId || 'narrador' }; }

  // Flag mudou: entra em cena quem passou a existir e sai quem deixou de existir, sem precisar trocar de cenário.
  sincronizarCena() {
    if (!this.mapa || this.estado !== 'jogando') return;
    const fixo = x => x.chance === undefined;
    for (const p of this.mapa.props || []) {
      const i = this.props.findIndex(x => x.id === p.id), deve = fixo(p) ? this.estaNaCena(p) : i >= 0;
      if (deve && i < 0) this.props.push(this.criarProp(p)); else if (!deve && i >= 0) this.props.splice(i, 1);
    }
    for (const n of this.mapa.npcs || []) {
      if (n.follower || !fixo(n)) continue;
      const i = this.npcs.findIndex(x => x.id === n.id && !x.follower), deve = this.estaNaCena(n);
      if (this.ehDoGrupo(n) && deve) continue;
      if (deve && i < 0) { const novo = this.criarNpc(n); this.restaurarEncontro(novo); this.npcs.push(novo); } else if (!deve && i >= 0) this.npcs.splice(i, 1);
    }
  }

  // O grupo só sai junto depois de combinar a rota, no começo do capítulo 2.
  grupoNaRua() { return this.temCidade && (!!this.flags.rotaDefinida || this.cenaId !== 'casa'); }
  ehDoGrupo(n) { return this.temCidade && !!MEMBROS[n.id] && (n.follower || (this.rpg.d.equipe.includes(n.id) && this.grupoNaRua())); }
  pessoaDoGrupo(id) { return { ...(this.dados.personagens[id] || {}), id, spriteId: id, faceId: id, palette: id, name: this.dados.personagens[id]?.name || MEMBROS[id]?.nome, altura: { gato: 32, pradola: 62 }[id] }; }
  porReservasEmCasa() { // o Cinegrafista nunca fica no sofá: fora do grupo, ele filma
    this.rpg.reservas.filter(m => m !== 'cinegrafista').forEach((m, i) => {
      const [x, y] = (this.cena.lugaresReserva || [[0.2, 0.8]])[i % (this.cena.lugaresReserva?.length || 1)];
      this.npcs.push({ ...this.pessoaDoGrupo(m), x, y, prevX: x, prevY: y, interactable: true, label: `Falar com ${MEMBROS[m].nome}`, direcaoCardeal: 'baixo', animacaoBase: 'parado', animacao: 'parado',
        acaoCutscene: [{ acao: 'fala', personagem: m, texto: RESERVA_FALAS[m]?.[Math.floor(Math.random() * RESERVA_FALAS[m].length)] || '...' }, { acao: 'hub' }] });
    });
  }

  // `requerFlag`: só existe depois dela. `ateFlag`: some quando ela é marcada.
  estaNaCena(p) {
    if (p.seFora && this.rpg.emCena.includes(p.seFora)) return false; // quem já está andando com o grupo não aparece parado na festa
    return (!p.requerFlag || !!this.flags[p.requerFlag]) && (!p.ateFlag || !this.flags[p.ateFlag]) && (p.chance === undefined || Math.random() < p.chance);
  }

  // Quem já foi despistado (ou já deu a dica) continua assim ao voltar para a cena.
  restaurarEncontro(n) {
    if (this.flags[`despistado_${n.id}`]) { n.derrotado = true; n.adversario = false; n.interactable = !!n.conversas; }
    if (this.flags[`dica_${n.id}`]) { n.derrotado = true; n.adversario = false; n.interactable = true; n.dialogue = n.dica || n.dialogue; }
  }

  // Espalha o grupo em pontos livres ao redor do Rodrigo. Sem isso, quem não tem lugar marcado nasceria dentro da parede.
  posicionarSeguidores(todos = false) {
    const grupo = this.npcs.filter(n => n.follower && n.visible !== false).sort((a, b) => (a.followerOrder || 1) - (b.followerOrder || 1));
    const ocupados = [this.jogador, ...grupo.filter(n => !todos && !n.semLugar)];
    for (const n of grupo) {
      if (!todos && !n.semLugar) continue;
      let melhor = null;
      for (let raio = 40; raio <= 130 && !melhor; raio += 15) {
        for (let a = 0; a < 12 && !melhor; a++) {
          const ang = a * Math.PI / 6 + Math.PI / 2, p = { x: this.jogador.x + Math.cos(ang) * raio / this.worldW, y: this.jogador.y + Math.sin(ang) * raio / this.worldH };
          const livre = this.caminhoLivre(this.jogador, p) && ocupados.every(o => Math.hypot((o.x - p.x) * this.worldW, (o.y - p.y) * this.worldH) >= 34);
          if (livre) melhor = p;
        }
      }
      Object.assign(n, melhor || { x: this.jogador.x, y: this.jogador.y });
      n.prevX = n.x; n.prevY = n.y; n.destino = null; n.semLugar = false;
      ocupados.push(n);
    }
  }

  // Muda o Rodrigo de lugar dentro da mesma cena (porta do banheiro).
  teleportar({ x, y }) {
    Object.assign(this.jogador, { x, y, prevX: x, prevY: y, destino: null });
    this.clareandoDesde = performance.now();
    if (!this.semGrupo()) this.posicionarSeguidores(true);
    this.reiniciarTrilha();
  }

  // Altura do boneco na tela. `escala` do mapa aumenta todo mundo onde os móveis são grandes.
  alturaDe(p) { return (p.altura || 58) * (this.mapa.escala || 1); }

  // Cômodos apertados onde o grupo espera do lado de fora.
  semGrupo() { return (this.mapa.areasSemGrupo || []).some(a => dentroDe(this.jogador, a)); }

  atualizarHUD() {
    if (!this.hud) return;
    const etapa = (this.cena.objetivos || []).filter(o => (o.requer || []).every(flag => this.flags[flag])).pop();
    let objetivo = etapa?.texto || this.cena.objetivo || (this.mapa.modo === 'overworld' ? 'Escolha um lugar no mapa para procurar pistas.' : 'Explore o local e siga em frente.');
    const mini = this.mapa.miniObjetivo;
    if (mini && !this.flags.rotaDefinida) objetivo = this.miniObjetivoDisparado ? mini.objetivoCompleto || 'Octaviano chegou. Saia pela porta da frente para procurar os amigos.' : this.flags.nargasFeito ? 'Agora vá até a porta do banheiro. Com urgência.' : 'Use a maleta do narguilé e depois vá ao banheiro.';
    if (this.cenaId === 'vila') objetivo = objetivoVila(this);
    if (this.cenaId === 'masmorra') objetivo = objetivoMasmorra(this);
    if (this.cenaId === 'augusta') objetivo = objetivoAugusta(this) || objetivo;
    if (this.cenaId === 'avenida_arena') objetivo = objetivoArena(this) || objetivo;
    const r = this.rpg, d = r.d, mudou = objetivo !== this.objetivoAtual; this.objetivoAtual = objetivo;
    const baixo = this.temCidade && r.cansaco < 0.4;
    this.hud.innerHTML = `
      <div class="hud-objetivo ${mudou ? 'novo' : ''}"><b>${escaparHtml(this.cena.titulo)}</b><span>${escaparHtml(objetivo)}</span></div>
      <div class="hud-grupo">
        <div class="hud-nivel"><b>Nv ${d.nivel}</b><i><em style="width:${d.xp / r.xpParaSubir * 100}%"></em></i></div>
        <span class="hud-contos">🪙 ${d.contos}</span>
        <button type="button" data-menu aria-label="Abrir menu do grupo">☰ ${this.toque ? '' : 'Menu (I)'}${d.pontos ? `<i>${d.pontos}</i>` : ''}</button>
      </div>
      ${this.temCidade && this.grupoNaRua() ? `<div class="hud-vidas">${d.ativos.map(id => `<i title="${MEMBROS[id].nome}"><small>${MEMBROS[id].nome.split(' ')[0]}</small><em style="width:${r.vida(id) * 100}%" class="${r.vida(id) > 0.5 ? '' : r.vida(id) > 0.25 ? 'medio' : 'baixo'}"></em></i>`).join('')}${baixo ? '<small class="aviso">Cansados! Coma algo ou descanse em casa.</small>' : ''}</div>` : ''}
      ${this.cenaId === 'masmorra' && this.torre?.run ? hudDaMesa(this.torre.run) : ''}
      ${this.cafeinado ? '<div class="hud-buff">☕ Cafeinado</div>' : ''}
      <div class="hud-controls">WASD / SETAS: andar &nbsp;•&nbsp; E: interagir &nbsp;•&nbsp; I: menu</div>`;
    const mesa = this.hud.querySelector('[data-mesa]'); if (mesa) mesa.onclick = e => { e.stopPropagation(); beliscar(this); };
    this.hud.querySelector('[data-menu]').onclick = e => { e.stopPropagation(); this.abrirMenu(); };
    if (mudou) this.audio?.beep?.(660, 0.05, 'triangle', 0.04);
  }

  // Dá XP, contos e itens, e mostra tudo num aviso só.
  recompensar({ xp = 0, contos = 0, item = null, qtd = 1, quieto = false }) {
    const partes = []; let nivel = 0;
    if (xp) { const g = this.rpg.ganharXP(xp); partes.push(`+${g.ganho} XP`); nivel = g.subiu; }
    if (contos) { const c = this.rpg.ganharContos(contos); partes.push(`${c >= 0 ? '+' : ''}${c} contos`); this.audio?.moeda?.(); }
    if (item && ITENS[item]) { this.rpg.dar(item, qtd); partes.push(`${qtd < 0 ? '−' : '+'} ${ITENS[item].icone} ${ITENS[item].nome}${Math.abs(qtd) > 1 ? ` x${Math.abs(qtd)}` : ''}`); }
    if (nivel) { partes.push(`⬆ NÍVEL ${this.rpg.d.nivel}!`); this.audio?.vitoriaBatalha(); }
    if (partes.length && !quieto) this.mostrarAviso(partes.join('  •  '), nivel ? 4200 : 2800);
    this.salvarProgresso(); this.atualizarHUD();
  }
  mostrarAviso(texto, ms = 2800) {
    const caixa = document.querySelector('#avisos'); if (!caixa) { this.mostrarToast(texto); return; }
    const d = document.createElement('div'); d.textContent = texto; caixa.appendChild(d); while (caixa.children.length > 3) caixa.firstChild.remove(); setTimeout(() => d.remove(), ms);
  }

  // ---- telas do RPG ----
  travar(sim) { this.dialogoAtivo = sim; this.bloqueado = this.bloqueadoEntrada = sim || this.cutsceneAtiva; this.teclas.clear(); this.controlesVisiveis(!sim); }
  get livre() { return this.estado === 'jogando' && !this.emTransicao && !this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueado && !this.combate.ativo && !this.combate.emEspera && !this.mini; }
  abrirMenu(aba = 'grupo') {
    if (!this.livre) return;
    this.travar(true); this.menuAberto = true;
    this.ui.abrirMenuGrupo(this, aba, () => this.fecharMenu());
  }
  fecharMenu() { if (!this.menuAberto) return; this.menuAberto = false; this.ui.limpar(); this.travar(false); this.atualizarHUD(); }
  abrirLoja(id) {
    return new Promise(resolve => {
      this.travar(true);
      const l = LOJAS[id], estoque = this.estoques[id] ||= l.sorteia ? [...(l.sempre || []), ...[...l.itens].filter(i => !this.rpg.temItem(i) || ITENS[i].tipo === 'uso').sort(() => Math.random() - 0.5).slice(0, l.sorteia)] : l.itens;
      this.fecharTela = () => { this.fecharTela = null; this.ui.limpar(); this.travar(false); this.atualizarHUD(); resolve(); };
      this.ui.abrirLoja(this, id, estoque, this.fecharTela);
    });
  }
  abrirHub() {
    return new Promise(resolve => {
      this.travar(true);
      const antes = this.rpg.d.ativos.join();
      this.fecharTela = () => { this.fecharTela = null; this.ui.limpar(); this.travar(false); this.atualizarHUD(); if (antes !== this.rpg.d.ativos.join()) this.recarregarGrupo(); resolve(); };
      this.ui.abrirHub(this, this.fecharTela);
    });
  }
  recarregarGrupo() {
    this.npcs = this.npcs.filter(n => !MEMBROS[n.id]);
    this.rpg.emCena.filter(m => m !== 'rodrigo').forEach((m, i) => this.npcs.push({ ...this.pessoaDoGrupo(m), x: this.jogador.x, y: this.jogador.y, prevX: this.jogador.x, prevY: this.jogador.y, follower: true, followerOrder: i + 1, interactable: false, direcaoCardeal: 'baixo', animacaoBase: 'parado', animacao: 'parado', semLugar: true }));
    if (this.cena.hub) this.porReservasEmCasa();
    this.posicionarSeguidores(true); this.reiniciarTrilha();
  }
  async jogarMinigame(id, ...args) {
    return this.abrirMini(new ({ ...MINIGAMES, ...MINIGAMES_NOITE })[id](this, ...args.filter(a => a !== undefined)));
  }
  async abrirMini(mini) {
    this.travar(true);
    this.mini = mini;
    let r; try { r = await this.mini.rodar(); } finally { this.mini = null; this.travar(false); this.atualizarHUD(); }
    return r;
  }
  sairParaMenu() {
    this.guardarLugar(); this.estado = 'encerrado';
    this.save.caps[this.capitulo] = JSON.parse(JSON.stringify(this.progresso)); salvarSave(this.save); // cópia: nada que ainda esteja rodando altera o save
    this.menuAberto = false; this.mini?.sair?.(); this.ui.limpar(); this.destruir(); if (this.hud) this.hud.innerHTML = ''; this.aoConcluir({ tipo: 'menu' });
  }

  // Perdeu a luta: todo mundo acorda na casa do Gordão, descansado e mais pobre.
  acordarEmCasa() {
    // Trava tudo até a troca de cena. Sem isto, quem perdia encostado no chefe começava outra luta no mesmo instante.
    this.emTransicao = true; this.cutscene.interrompida = true; this.rpg.descansar(); this.flags.derrotas = (this.flags.derrotas || 0) + 1; this.salvarProgresso();
    setTimeout(() => {
      this.emTransicao = false; if (this.estado !== 'jogando') return;
      this.trocarCena('casa', { x: 0.31, y: 0.7 });
      const [quem, texto, expressao] = ACORDAR[(this.flags.derrotas - 1) % ACORDAR.length];
      this.cutscene.executar([{ acao: 'fade_texto', texto: 'CORTA! • CASA DO GORDÃO, MAIS TARDE', duracao: 900 }, { acao: 'fala', personagem: quem, texto, expressao }]);
    }, 0);
  }

  // A trilha nasce passando pelos seguidores, do último ao primeiro, para ninguém cortar por dentro de um prédio.
  reiniciarTrilha() {
    const fila = this.npcs.filter(n => n.follower && n.visible !== false).sort((a, b) => (b.followerOrder || 1) - (a.followerOrder || 1));
    this.trilhaSeguidor = [...(fila.length > 1 ? fila : []), this.jogador].map(p => ({ x: p.x, y: p.y }));
  }

  encontrarPersonagem(id) {
    return [this.jogador, ...this.npcs].find(p => p.id === id);
  }

  ligarControlesToque() {
    if (!this.controlesToque) return;
    const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); this.ouvintesToque.push([alvo, tipo, fn]); };
    const base = this.controlesToque.querySelector('[data-analogico]'), pino = base.firstElementChild; let dedo = null;
    const mover = e => {
      const r = base.getBoundingClientRect(), raio = r.width / 2; let dx = e.clientX - r.left - raio, dy = e.clientY - r.top - raio; const d = Math.hypot(dx, dy), m = Math.min(1, d / raio);
      if (d > raio) { dx *= raio / d; dy *= raio / d; }
      pino.style.transform = `translate(${dx * 0.6}px, ${dy * 0.6}px)`; this.analogico = m > 0.22 ? { x: dx / raio, y: dy / raio } : null;
    };
    ouvir(base, 'pointerdown', e => { e.preventDefault(); dedo = e.pointerId; base.setPointerCapture?.(dedo); mover(e); });
    ouvir(base, 'pointermove', e => { if (e.pointerId === dedo) mover(e); });
    for (const ev of ['pointerup', 'pointercancel']) ouvir(base, ev, () => { dedo = null; this.analogico = null; pino.style.transform = ''; });
    ouvir(this.controlesToque.querySelector('[data-action="interagir"]'), 'pointerdown', e => {
      e.preventDefault(); if (this.estado !== 'jogando') return; this.confirmar();
    });
  }

  // Botão A, E, Espaço e Enter passam por aqui.
  confirmar() {
    if (this.mini) return;
    if (this.combate.opcoes) return;
    if (this.combate.ativo) { this.combate.toque(); return; }
    if (this.nargasMinigame) { this.acaoNargas(); return; }
    if (this.aguardarAvanco) { const fn = this.aguardarAvanco; this.aguardarAvanco = null; fn(); return; }
    if (this.menuAberto || this.fecharTela) return;
    if (this.ui.acionarPrincipal()) return;
    if (this.livre) this.interagir();
  }

  teclaBaixa(e) {
    if (this.debugSprites || this.estado !== 'jogando') return;
    const tecla = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(tecla)) e.preventDefault();
    // Segurar a tecla não pode travar golpe, esquivar nem pular falas sozinho.
    if (e.repeat && !DIRECOES[tecla]) return;
    if (this.mini) { e.preventDefault(); this.mini.tecla(tecla, true); return; }
    if (this.menuAberto) { if (['escape', 'i', 'tab'].includes(tecla)) { e.preventDefault(); this.fecharMenu(); } return; }
    if (this.fecharTela) { if (tecla === 'escape') this.fecharTela(); return; }
    if (this.nargasMinigame) {
      if (tecla === 'escape') this.fecharMinigameNargas();
      else if (['e', ' ', 'enter'].includes(tecla)) this.acaoNargas();
      return;
    }
    if (tecla === 'tab') e.preventDefault();
    if (this.combate?.tecla(tecla)) return;
    if (this.dialogoAtivo && this.ui.responderQuiz(tecla)) return;
    if (tecla === 'escape' && this.cutsceneAtiva) { this.cutscene.pular(); return; }
    if ((tecla === 'escape' || tecla === 'p') && this.livre) { e.preventDefault(); this.aoPausar?.(); return; }
    if ((tecla === 'i' || tecla === 'tab') && this.livre) { this.abrirMenu(); return; }
    if (['e', ' ', 'enter'].includes(tecla)) { if (tecla !== 'enter' || this.dialogoAtivo || this.aguardarAvanco) { e.preventDefault(); this.confirmar(); } return; }
    if (DIRECOES[tecla]) this.teclas.add(tecla);
  }

  frame(agora) {
    if (this.estado === 'encerrado') return;
    if (this.debugSprites) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.sprites.desenharDebug(this.ctx, this.canvas.width, this.canvas.height);
      this.rafId = requestAnimationFrame(this.frame);
      return;
    }
    if (this.cinema?.ativo || this.pausado) { this.ultimoTempo = 0; this.rafId = requestAnimationFrame(this.frame); return; } // por cima do jogo: não gasta bateria desenhando duas telas
    const dt = this.ultimoTempo ? Math.min(0.05, (agora - this.ultimoTempo) / 1000) : 1 / 60;
    this.ultimoTempo = agora;
    this.atualizar(agora, dt);
    this.desenhar(agora);
    this.rafId = requestAnimationFrame(this.frame);
  }

  atualizar(agora, dt) {
    for (const pessoa of [this.jogador, ...this.npcs]) {
      pessoa.prevX = pessoa.x;
      pessoa.prevY = pessoa.y;
    }

    if (!this.cutsceneAtiva && !this.dialogoAtivo && !this.bloqueadoEntrada && !this.bloqueado && !this.combate.ativo && !this.combate.emEspera && this.estado === 'jogando') {
      this.moverJogador(agora, dt);
    }

    for (const pessoa of [this.jogador, ...this.npcs]) {
      if (pessoa.destino) this.moverParaDestino(pessoa, dt);
    }

    if (!this.emCutscene) this.atualizarSeguidor(dt);
    this.mapa.tick?.(this, dt, agora);

    for (const pessoa of [this.jogador, ...this.npcs]) {
      const deslocamento = Math.hypot((pessoa.x - pessoa.prevX) * this.worldW, (pessoa.y - pessoa.prevY) * this.worldH);
      if (deslocamento > 0.25) pessoa.ultimoMovimento = agora;
      // O seguidor anda em pequenos arranques; a tolerância evita piscar entre parado e andando.
      const tolerancia = pessoa.follower ? 150 : 0;
      pessoa.andandoAgora = agora - (pessoa.ultimoMovimento ?? -Infinity) <= tolerancia;
    }

    this.atualizarEmotes(agora);
    this.atualizarMinigameNargas(dt);
    this.fumacas = this.fumacas.filter(f => agora - f.inicio < f.duracao);
    this.combate.atualizar();
    this.relogioGuia = Math.floor(performance.now() / 250); // de quanto em quanto os marcadores são recalculados
    if (this.temCidade && !this.flags.guiaVisto && this.livre && !this.semGuia) { this.flags.guiaVisto = true; this.abrirMenu('guia'); return; }
    this.eventos.atualizar(dt);

    this.atualizarCamera(dt);
  }

  moverJogador(agora, dt) {
    let dx = 0, dy = 0;
    for (const tecla of this.teclas) {
      const d = DIRECOES[tecla];
      if (d) { dx += d[0]; dy += d[1]; }
    }
    dx = Math.sign(dx);
    dy = Math.sign(dy);
    if (!dx && !dy && this.analogico) { dx = this.analogico.x; dy = this.analogico.y; }
    if (!dx && !dy) return;

    const modulo = Math.hypot(dx, dy);
    dx /= modulo;
    dy /= modulo;
    this.jogador.direcao = { x: dx, y: dy };

    const velocidadePx = 190 * dt;
    const moveu = this.deslocar(this.jogador, dx * velocidadePx, dy * velocidadePx);
    if (!moveu && (Math.abs(dx) < 0.3 || Math.abs(dy) < 0.3)) { const h = Math.abs(dx) > Math.abs(dy); this.contornarQuina(h ? Math.sign(dx) : 0, h ? 0 : Math.sign(dy), velocidadePx); }

    if (agora - this.ultimoPasso > 210) {
      this.audio?.passoSom();
      this.ultimoPasso = agora;
    }

    const ultimo = this.trilhaSeguidor[this.trilhaSeguidor.length - 1];
    if (!ultimo || Math.hypot((this.jogador.x - ultimo.x) * this.worldW, (this.jogador.y - ultimo.y) * this.worldH) >= 8) {
      this.trilhaSeguidor.push({ x: this.jogador.x, y: this.jogador.y }); this.eventos.andou(8);
      if (this.trilhaSeguidor.length > 48) this.trilhaSeguidor.shift();
    }
  }

  moverParaDestino(pessoa, dt) {
    const dx = (pessoa.destino.x - pessoa.x) * this.worldW;
    const dy = (pessoa.destino.y - pessoa.y) * this.worldH;
    const dist = Math.hypot(dx, dy);
    const passo = 175 * dt;

    if (dist <= passo + 1.5) {
      pessoa.x = pessoa.destino.x;
      pessoa.y = pessoa.destino.y;
      pessoa.destino = null;
      pessoa.aoChegar?.();
      pessoa.aoChegar = null;
      return;
    }
    pessoa.direcao = { x: dx / dist, y: dy / dist };
    pessoa.x += (dx / dist) * passo / this.worldW;
    pessoa.y += (dy / dist) * passo / this.worldH;
  }

  // Retângulo que os pés ocupam no chão, em pixels do mundo.
  caixaPes(x, y) {
    const pes = { ...PES, ...this.mapa.pes }; // mapas apertados podem usar pés menores
    const cx = x * this.worldW, base = y * this.worldH + pes.base;
    return { x0: cx - pes.meiaLargura, x1: cx + pes.meiaLargura, y0: base - pes.altura, y1: base };
  }

  // Quanto os pés estão fora do piso: 0 quando os quatro cantos estão em alguma região.
  foraDoPiso(c) {
    const regs = this.mapa.walkableRegions || [this.mapa.bounds || { x: 0.04, y: 0.12, w: 0.92, h: 0.76 }];
    let total = 0;
    for (const [px, py] of [[c.x0, c.y0], [c.x1, c.y0], [c.x0, c.y1], [c.x1, c.y1]]) {
      total += Math.min(...regs.map(r => Math.hypot(
        Math.max(r.x * this.worldW - px, px - (r.x + r.w) * this.worldW, 0),
        Math.max(r.y * this.worldH - py, py - (r.y + r.h) * this.worldH, 0)
      )));
    }
    return total;
  }

  // Quanto os pés invadem um objeto: 0 quando não encostam.
  penetracao(c, a) {
    if (a.pontos) return this.penetracaoPoligono(c, a);
    return Math.max(0, Math.min(
      c.x1 - a.x * this.worldW,
      (a.x + a.w) * this.worldW - c.x0,
      c.y1 - a.y * this.worldH,
      (a.y + a.h) * this.worldH - c.y0
    ));
  }

  // Objetos com `pontos` ([x, y] em fração do cenário) são polígonos: servem para paredes na diagonal.
  penetracaoPoligono(c, a) {
    const pts = a.pontos.map(([x, y]) => [x * this.worldW, y * this.worldH]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    if (c.x1 <= Math.min(...xs) || c.x0 >= Math.max(...xs) || c.y1 <= Math.min(...ys) || c.y0 >= Math.max(...ys)) return 0;
    const mx = (c.x0 + c.x1) / 2, my = (c.y0 + c.y1) / 2;
    let maior = 0;
    for (const [x, y] of [[c.x0, c.y0], [mx, c.y0], [c.x1, c.y0], [c.x0, my], [mx, my], [c.x1, my], [c.x0, c.y1], [mx, c.y1], [c.x1, c.y1]]) {
      let dentro = false, perto = Infinity;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay;
        if ((ay > y) !== (by > y) && x < dx * (y - ay) / dy + ax) dentro = !dentro;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        perto = Math.min(perto, Math.hypot(x - ax - t * dx, y - ay - t * dy));
      }
      if (dentro) maior = Math.max(maior, perto);
    }
    // Quina do polígono entrando pela lateral dos pés.
    for (const [x, y] of pts) maior = Math.max(maior, Math.min(x - c.x0, c.x1 - x, y - c.y0, c.y1 - y));
    return maior;
  }

  // Só bloqueia o que piora a situação, para ninguém ficar preso se começar dentro de algo.
  colisaoBloqueia(x, y, pessoa = this.jogador) {
    if (this.rua) {
      const w=this.worldW,h=this.worldH,u=x*w,v=y*h+14;
      if (u<16||u>w-16||v<48||v>h-14) return true;
      if (this.mapa.solido?.(u, v)) return true;
      for (const b of this.mapa.colliders) {
        if(u+12>b.x*w && u-12<(b.x+b.w)*w && v>b.y*h && v-10<(b.y+b.h)*h) return true;
      }
      for(const n of this.npcs)if(!n.follower && n!==pessoa && n.visible!==false && Math.abs(n.x-x)*w<28 && Math.hypot((n.x-x)*w,(n.y-y)*h)<(n.corpo||26))return true;
      return false;
    }
    const nova = this.caixaPes(x, y), atual = this.caixaPes(pessoa.x, pessoa.y);

    const fora = this.foraDoPiso(nova);
    if (fora > 0.01 && fora > this.foraDoPiso(atual) + 0.01) return true;

    for (const a of this.mapa.colliders || []) {
      const invade = this.penetracao(nova, a);
      if (invade > 0.01 && invade > this.penetracao(atual, a) + 0.01) return true;
    }

    return this.npcs.some(n => {
      if (n.follower || n === pessoa || n.visible === false) return false;
      const novo = Math.hypot((n.x - x) * this.worldW, (n.y - y) * this.worldH);
      const velho = Math.hypot((n.x - pessoa.x) * this.worldW, (n.y - pessoa.y) * this.worldH);
      if (this.mapa.modo === 'overworld') return false; // na cidade ninguém trava a passagem
      return novo < (n.corpo || 26) && novo < velho - 0.01;
    });
  }

  // Move em passos de até 1px, um eixo por vez: encosta no objeto e desliza por ele.
  deslocar(pessoa, dxPx, dyPx) {
    const passos = Math.max(1, Math.ceil(Math.max(Math.abs(dxPx), Math.abs(dyPx))));
    const sx = dxPx / passos / this.worldW, sy = dyPx / passos / this.worldH;
    let moveu = false;
    for (let i = 0; i < passos; i++) {
      let andou = false;
      if (sx && !this.colisaoBloqueia(pessoa.x + sx, pessoa.y, pessoa)) { pessoa.x += sx; andou = true; }
      if (sy && !this.colisaoBloqueia(pessoa.x, pessoa.y + sy, pessoa)) { pessoa.y += sy; andou = true; }
      // Parede na diagonal: acompanha a inclinação em vez de travar.
      if (!andou && !sx !== !sy) {
        for (const lado of [-1, 1]) {
          const nx = pessoa.x + (sx || lado / this.worldW), ny = pessoa.y + (sy || lado / this.worldH);
          if (!this.colisaoBloqueia(nx, ny, pessoa)) { pessoa.x = nx; pessoa.y = ny; andou = true; break; }
        }
      }
      moveu ||= andou;
    }
    return moveu;
  }

  // Se o jogador raspou numa quina por poucos pixels, desvia para o lado livre.
  contornarQuina(dx, dy, distanciaPx) {
    const px = 1 / this.worldW, py = 1 / this.worldH;
    const p = this.jogador;
    for (let s = 1; s <= 8; s++) {
      for (const lado of [-1, 1]) {
        const x = p.x + (dy ? lado * s * px : 0);
        const y = p.y + (dx ? lado * s * py : 0);
        if (this.colisaoBloqueia(x, y) || this.colisaoBloqueia(x + dx * px, y + dy * py)) continue;
        const desvio = lado * Math.min(distanciaPx, s);
        this.deslocar(p, dy ? desvio : 0, dx ? desvio : 0);
        return;
      }
    }
  }

  // Dá para ir em linha reta de a até b sem pisar em nenhum objeto?
  caminhoLivre(a, b) {
    const dx = (b.x - a.x) * this.worldW, dy = (b.y - a.y) * this.worldH;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let i = 1; i <= n; i++) {
      const c = this.caixaPes(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n);
      if (this.mapa.solido?.((c.x0 + c.x1) / 2, c.y1)) return false;
      if (this.foraDoPiso(c) > 1 || (this.mapa.colliders || []).some(o => this.penetracao(c, o) > 1)) return false;
    }
    return true;
  }

  atualizarSeguidor(dt) {
    const seguidores = this.npcs.filter(n => n.follower && n.visible !== false).sort((a, b) => (a.followerOrder || 1) - (b.followerOrder || 1));
    if (!seguidores.length || this.emCutscene || this.combate?.emEspera || this.combate?.ativo || this.semGrupo()) return;
    for (const [i, seguidor] of seguidores.entries()) {
      const alvo = this.pontoAtrasNaTrilha((i + 1) * (this.mapa.espacoGrupo || 52));
      const dx = (alvo.x - seguidor.x) * this.worldW, dy = (alvo.y - seguidor.y) * this.worldH, dist = Math.hypot(dx, dy);
      if (dist < 3) continue;
      const passo = Math.min(190 * dt, dist), nx = seguidor.x + dx / dist * passo / this.worldW, ny = seguidor.y + dy / dist * passo / this.worldH;
      const anterior = i ? seguidores[i - 1] : this.jogador;
      const gapAtual = Math.hypot((seguidor.x - anterior.x) * this.worldW, (seguidor.y - anterior.y) * this.worldH);
      const gapNovo = Math.hypot((nx - anterior.x) * this.worldW, (ny - anterior.y) * this.worldH);
      if (gapNovo < (this.mapa.espacoGrupo || 52) - 6 && gapNovo < gapAtual) continue;
      seguidor.direcao = { x: dx, y: dy };
      const antes = { x: seguidor.x, y: seguidor.y };
      this.deslocar(seguidor, (nx - seguidor.x) * this.worldW, (ny - seguidor.y) * this.worldH);
      // Se uma colisão de cenário bloqueia o caminho, os seguidores não ficam congelados.
      if (this.rua && dist>64 && seguidor.x===antes.x && seguidor.y===antes.y && !this.colisaoBloqueia(alvo.x,alvo.y,seguidor)) { seguidor.x=alvo.x;seguidor.y=alvo.y; }
      if (!this.rua && seguidor.x === antes.x && seguidor.y === antes.y && dist > 58) { seguidor.x = nx; seguidor.y = ny; }
    }
  }

  pontoAtrasNaTrilha(distanciaPx) {
    let restante = distanciaPx;
    for (let i = this.trilhaSeguidor.length - 1; i > 0; i--) {
      const atual = this.trilhaSeguidor[i], anterior = this.trilhaSeguidor[i - 1];
      const dx = (anterior.x - atual.x) * this.worldW, dy = (anterior.y - atual.y) * this.worldH;
      const trecho = Math.hypot(dx, dy);
      if (trecho >= restante && trecho > 0) {
        const t = restante / trecho;
        return { x: atual.x + (anterior.x - atual.x) * t, y: atual.y + (anterior.y - atual.y) * t };
      }
      restante -= trecho;
    }
    const direcao = this.jogador.direcao || { x: 0, y: 1 };
    const norma = Math.max(1, Math.hypot(direcao.x, direcao.y));
    return { x: this.jogador.x - direcao.x / norma * restante / this.worldW, y: this.jogador.y - direcao.y / norma * restante / this.worldH };
  }

  interagir() {
    this.interagirCom(this.alvoProximo());
  }

  interagirCom(pessoa, semMissao = false) {
    if (!pessoa) return;
    if (!pessoa.prop && !pessoa.mob && !pessoa.adversario && !pessoa.porta && !pessoa.node) conhecer(this, pessoa);
    if (this.cenaId === 'masmorra') { interagirMasmorra(this, pessoa); return; }
    if (pessoa.porta) { this.usarPorta(pessoa); return; }
    if (this.cenaId === 'augusta' && semMissao !== true && interagirAugusta(this, pessoa)) return;
    if (this.cenaId === 'avenida_arena' && semMissao !== true && interagirArena(this, pessoa)) return;
    if (pessoa.loja) { this.registrarPista(pessoa); this.abrirLoja(pessoa.loja); return; }
    if (this.cenaId === 'vila') return interagirVila(this, pessoa);
    if (pessoa.adversario && this.combate?.aceitaAbordagem(pessoa)) { this.combate.abordar(pessoa); return; }
    if (pessoa.conversas) { this.conversar(pessoa); return; }
    if (pessoa.acaoCutscene && !(pessoa.requerFlags || []).some(f => !this.flags[f])) { this.registrarPista(pessoa); this.cutscene.executar(pessoa.acaoCutscene, () => this.checarMiniObjetivo()); return; }
    if (pessoa.id === 'maleta_narguile' && !this.flags.nargasFeito) { this.abrirMinigameNargas(); return; }
    const speakerId = pessoa.dialogueSpeaker || pessoa.palette;
    const ator = this.encontrarPersonagem(speakerId) || this.dados.personagens[speakerId] || pessoa;

    this.registrarPista(pessoa);

    const paleta = ator.palette || speakerId;
    const faltaFlag = (pessoa.requerFlags || []).find(flag => !this.flags[flag]);
    const textoDialogo = faltaFlag ? (pessoa.dialogueBloqueado || pessoa.dialogue || '') : (pessoa.dialogue || '');
    const expressao = faltaFlag ? (pessoa.expressaoBloqueada || pessoa.expressao) : pessoa.expressao;
    const emocao = expressao || this.sprites.expressao(ator, textoDialogo);
    const fechar = () => {
      this.ui.limpar();
      this.aguardarAvanco = null;
      this.dialogoAtivo = false;
      this.bloqueadoEntrada = this.cutsceneAtiva;
      this.bloqueado = this.bloqueadoEntrada;
      ator.expressaoAtual = '';
      if (!faltaFlag && pessoa.objetivoFlag) {
        this.flags[pessoa.objetivoFlag] = true;
        this.salvarProgresso();
        if (pessoa.id === 'maleta_narguile') this.definirEmote(this.jogador, '☁', performance.now(), 1800);
        this.atualizarHUD();
        this.checarMiniObjetivo();
      }
    };

    const retrato = this.ui.mostrarDialogo(
      pessoa.dialogueName || ator.name || pessoa.name,
      textoDialogo,
      fechar,
      this.dados.dialogoPaleta[paleta]
    );
    ator.expressaoAtual = emocao;
    this.sprites.retrato(retrato, ator, emocao);
    this.definirEmote(ator, pessoa.emote || emoteDaExpressao(emocao), performance.now(), 1450);
    this.audio?.voz(paleta);
    this.teclas.clear();
    this.dialogoAtivo = true;
    this.bloqueadoEntrada = true;
    this.bloqueado = true;
    this.aguardarAvanco = fechar;
  }

  // Nada entra ou sai de uma cena sem apertar E.
  usarPorta(porta) {
    if (porta.fechadaComFlag && this.flags[porta.fechadaComFlag]) { this.mostrarToast(porta.avisoFechada || 'Está fechado.'); return; }
    if ((porta.requerFlags || []).some(flag => !this.flags[flag])) {
      if (porta.conversas && !this.conversaEncerrada(porta)) this.conversar(porta);
      else this.mostrarToast(porta.avisoTrancada || 'Ainda não dá para ir por aqui.');
      return;
    }
    if (porta.aoAbrir && !this.flags[`aberta_${porta.id}`]) {
      this.cutscene.executar(porta.aoAbrir, () => { this.flags[`aberta_${porta.id}`] = true; this.salvarProgresso(); this.atualizarHUD(); });
      return;
    }
    this.audio?.porta?.();
    if (porta.destino) this.teleportar(porta.destino);
    else if (porta.proximaCena) this.trocarCena(porta.proximaCena, porta.spawn || null);
    else if (porta.previewTitle) this.mostrarTransicao(porta.previewTitle, porta.previewText || '');
    else if (porta.concluir) this.concluir();
  }

  // Cada personagem tem etapas (`requer`), com várias falas e uma de encerramento. Vale a etapa mais avançada liberada.
  etapaConversa(p) {
    const i = p.conversas.findLastIndex(e => (e.requer || []).every(flag => this.flags[flag]));
    const chave = `${this.cenaId}:${p.id}#${i}`;
    return i < 0 ? null : { etapa: p.conversas[i], chave, n: this.conversas[chave] || 0 };
  }

  // Depois do encerramento não há mais nada a dizer até a próxima etapa da história.
  conversaEncerrada(p) {
    const c = this.etapaConversa(p);
    return !c || c.n > c.etapa.falas.length;
  }

  conversar(p) {
    const c = this.etapaConversa(p);
    if (!c || c.n > c.etapa.falas.length) return;
    this.registrarPista(p);
    this.cutscene.executar(c.etapa.falas[c.n] || c.etapa.encerrar, () => { this.conversas[c.chave] = c.n + 1; this.salvarProgresso(); this.atualizarHUD(); });
  }

  // Quem veste um papel anda e luta com a roupa dele, mas só dentro da torre.
  vestirCaminhos() { if (this.sprites) this.sprites.roupas = this.save.visual?.semCaminho ? {} : this.rpg.roupas(); for (const r of Object.values(this.sprites?.roupas || {})) pedirArte(r); }
  salvarProgresso() {
    if (this.estado === 'encerrado') return; // luta ou cena que sobrou aberta depois de sair não mexe mais no save
    Object.assign(this.progresso, { flags: { ...this.flags }, conversas: { ...this.conversas }, rpg: this.rpg.d });
    if (this.cena) this.save.ultimo = { capitulo: this.capitulo, cena: this.cenaId, lugar: this.cena.titulo || '', objetivo: this.objetivoAtual || '', nivel: this.rpg.d.nivel, contos: this.rpg.d.contos, ativos: this.temCidade && this.grupoNaRua() ? [...this.rpg.d.ativos] : ['rodrigo'], quando: Date.now() };
    salvarSave(this.save);
  }

  async mostrarConclusaoCapitulo() {
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, this.capitulo])];
    this.progresso.concluido = true; this.progresso.rpgFinal = JSON.parse(JSON.stringify(this.rpg.d));
    this.salvarProgresso();
    this.dialogoAtivo = this.bloqueado = this.bloqueadoEntrada = true;
    const destino = await new Promise(resolve => this.ui.mostrarConclusaoCapitulo(this, resolve));
    this.ui.limpar(); this.aguardarAvanco = null;
    this.dialogoAtivo = this.bloqueado = this.bloqueadoEntrada = this.cutsceneAtiva;
    if (destino === 'proximo') setTimeout(() => { this.destruir(); if (this.hud) this.hud.innerHTML = ''; this.aoConcluir({ tipo: 'proximo', capitulo: this.capitulo }); }, 0);
  }

  abrirMinigameNargas() {
    if (this.nargasMinigame) return;
    this.audio?.nargas();
    this.teclas.clear();
    this.travar(true);
    this.nargasMinigame = { rodada: 1, total: 0, posicao: 0.08, fase: 0, velocidade: 0.82, concluido: false, mensagem: 'Trave o marcador dentro da zona dourada: Carvão no Ponto.' };
    this.ui.mostrarMinigameNargas(this.nargasMinigame, () => this.travarPuxada(), () => this.fecharMinigameNargas());
  }

  atualizarMinigameNargas(dt) {
    const jogo = this.nargasMinigame;
    if (!jogo || jogo.concluido) return;
    jogo.fase = (jogo.fase + dt * jogo.velocidade) % 2;
    jogo.posicao = jogo.fase <= 1 ? 0.05 + jogo.fase * 0.9 : 0.95 - (jogo.fase - 1) * 0.9;
    this.ui.atualizarMinigameNargas(jogo);
  }

  acaoNargas() {
    if (this.nargasMinigame?.concluido) this.fecharMinigameNargas();
    else this.travarPuxada();
  }

  travarPuxada() {
    const jogo = this.nargasMinigame;
    if (!jogo || jogo.concluido) return;
    const p = jogo.posicao;
    let pontos, mensagem, tamanho;
    if (p >= 0.43 && p <= 0.57) { pontos = 100; mensagem = 'Puxada Perfeita! Carvão no Ponto.'; tamanho = 94; }
    else if ((p >= 0.25 && p < 0.43) || (p > 0.57 && p <= 0.75)) { pontos = 50; mensagem = 'Boa puxada! A fumaça veio bonita.'; tamanho = 68; }
    else { pontos = 10; mensagem = 'Cof, cof! Queimou o rosh, mermão!'; tamanho = 42; }
    jogo.total += pontos; jogo.mensagem = mensagem;
    this.fumacas.push({ x: this.jogador.x, y: this.jogador.y, inicio: performance.now(), duracao: 1350, tamanho });
    this.audio?.puxadaNargas();
    if (jogo.rodada >= 3) {
      jogo.concluido = true;
      const contos = Math.round(jogo.total / 15); jogo.mensagem += ` Resultado: ${jogo.total}/300.`; if (this.rpg.primeiraVez('nargas')) this.recompensar({ xp: 10 + Math.round(jogo.total / 10), contos });
    } else {
      jogo.rodada++; jogo.velocidade += 0.2; jogo.fase = 0;
    }
    this.atualizarHUD();
    this.ui.atualizarMinigameNargas(jogo);
  }

  fecharMinigameNargas() {
    if (!this.nargasMinigame) return;
    this.fumacas.push({ x: this.jogador.x, y: this.jogador.y, inicio: performance.now(), duracao: 1600, tamanho: 86 });
    this.audio?.puxadaNargas();
    this.flags.nargasFeito = true; this.rpg.curar('rodrigo', 40);
    this.salvarProgresso();
    this.nargasMinigame = null;
    this.ui.limpar();
    this.travar(false);
    this.atualizarHUD();
    this.checarMiniObjetivo();
  }

  alvoProximo() {
    // Em cima de uma porta, a porta tem prioridade.
    const porta = this.portas.find(d => dentroDe(this.jogador, d.zona));
    if (porta) return porta;
    return [...this.props, ...this.npcs]
      .filter(p => p.interactable && p.visible !== false && (!p.requerFlag || this.flags[p.requerFlag]))
      .filter(p => !p.conversas || this.combate?.aceitaAbordagem(p) || !this.conversaEncerrada(p))
      .map(p => ({ p, d: Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) }))
      .filter(o => o.d < (o.p.alcance || 78))
      .sort((a, b) => (b.p.prioridade || 0) - (a.p.prioridade || 0) || a.d - b.d)[0]?.p || null;
  }

  registrarPista(pessoa) {
    if (!pessoa?.pista) return;
    const chave = `${this.cenaId}:${pessoa.id}`;
    if (this.pistasIgnoradas.has(chave)) return;
    this.pistasIgnoradas.add(chave); this.audio?.pistaIgnorada();
    this.textoFlutuante = { texto: 'PISTA IGNORADA COM SUCESSO!', inicio: performance.now() };
    if (this.rpg.primeiraVez(`pista_${this.capitulo}_${chave}`)) this.recompensar({ xp: 6, quieto: true });
  }

  mostrarToast(texto) {
    this.definirEmote(this.jogador, '!', performance.now(), 1200);
    if (String(texto).length > 30) { this.mostrarAviso(texto, 3200); return; }
    this.textoFlutuante = { texto: String(texto).slice(0, 80), inicio: performance.now() };
  }

  checarMiniObjetivo() {
    const meta = this.mapa.miniObjetivo;
    if (!meta || this.miniObjetivoDisparado || !meta.requer.every(flag => this.flags[flag])) return;
    this.miniObjetivoDisparado = true;
    this.atualizarHUD();
    this.cutscene.executar(meta.aoCompletar || [], () => { this.flags[`mini_${this.cenaId}`] = true; this.salvarProgresso(); });
  }

  // Tocar (ou clicar) em quem está perto vale como interagir; no mapa da cidade, o clique leva até o lugar.
  cliqueMapa(evento) {
    if (!this.livre || this.debugSprites) return;
    const zoom = (this.zoomAtual || this.zoomBase) / this.dpr;
    const wx = (evento.offsetX - window.innerWidth / 2) / zoom + this.camera.x, wy = (evento.offsetY - window.innerHeight / 2) / zoom + this.camera.y - desnivel(this, wx);
    const alvo = this.alvoProximo();
    if (alvo) { const b = alvo.porta ? this.jogador : alvo; if (Math.hypot(b.x * this.worldW - wx, (b.y * this.worldH - 30) - wy) < 52) { evento.preventDefault(); this.interagirCom(alvo); return; } }
    if (this.mapa.modo !== 'overworld') return;
    const no = this.props.filter(p => p.node && p.interactable).map(p => ({ p, d: Math.hypot(p.x * this.worldW - wx, p.y * this.worldH - wy) })).filter(a => a.d < (a.p.radius || 42)).sort((a, b) => a.d - b.d)[0]?.p;
    if (!no) return;
    evento.preventDefault();
    // Só segue pelo clique se der para ir reto; senão o grupo atravessaria prédio ou canal.
    const destino = no.acaoCutscene?.find(a => a.acao === 'mover_personagem');
    if (destino && !this.caminhoLivre(this.jogador, destino)) { this.mostrarToast('Vá andando até lá, mermão!'); return; }
    this.interagirCom(no);
  }

  mostrarTransicao(titulo, texto) {
    if (this.estado !== 'jogando') return;
    this.destruir();
    if (this.hud) this.hud.innerHTML = '';
    if (this.controlesToque) this.controlesToque.hidden = true;
    this.aoConcluir({ tipo: 'preview', titulo, texto });
  }

  definirEmote(pessoa, icone, agora = performance.now(), duracao = 1500) {
    if (!pessoa || !icone) return;
    pessoa.emote = icone;
    pessoa.emoteAte = agora + duracao;
  }

  atualizarEmotes(agora) {
    for (const p of [this.jogador, ...this.npcs]) {
      if (p.emote && agora > p.emoteAte) p.emote = '';
    }
  }

  atualizarCamera(dt) {
    if (this.rua) return cameraRua(this, dt);
    const alvoX = this.jogador.x * this.worldW;
    const alvoY = this.jogador.y * this.worldH;
    const escalaX = this.canvas.width / this.worldW, escalaY = this.canvas.height / this.worldH;
    // Em tela pequena o mapa não encolhe até caber: a câmera chega perto e segue o grupo.
    const minimo = (this.cena.zoomMinimo || 1.02) * this.dpr;
    const zoom = this.cena.fitMap ? Math.max(this.toque ? Math.max(escalaX, escalaY) : Math.min(escalaX, escalaY), minimo) : Math.max((this.toque ? 1.4 : this.zoomBase) * this.dpr, escalaX, escalaY);
    const vw = this.canvas.width / zoom;
    const vh = this.canvas.height / zoom;
    const cx = vw >= this.worldW ? this.worldW / 2 : Math.max(vw / 2, Math.min(this.worldW - vw / 2, alvoX));
    // Celular em pé: a câmera sobe para ninguém ficar escondido atrás do direcional e do botão.
    const sobra = this.toque && this.canvas.height > this.canvas.width ? 165 * this.dpr / zoom : 0, altura = this.worldH + sobra;
    const cy = vh >= altura ? altura / 2 : Math.max(vh / 2, Math.min(altura - vh / 2, alvoY + sobra / 2));
    const alpha = 1 - Math.exp(-dt / 0.12);
    this.camera.x += (cx - this.camera.x) * alpha;
    this.camera.y += (cy - this.camera.y) * alpha;
    this.zoomAtual = zoom;
  }

  concluir() {
    if (this.estado !== 'jogando') return;
    this.ui.limpar();
    if (this.controlesToque) this.controlesToque.hidden = true;
    this.save.capitulosConcluidos = [...new Set([...this.save.capitulosConcluidos, this.dados.capitulo || 1])];
    this.progresso.concluido = true; this.progresso.rpgFinal = JSON.parse(JSON.stringify(this.rpg.d)); this.salvarProgresso();
    if (this.hud) this.hud.innerHTML = '';
    const resumo = { capitulo: this.dados.capitulo || 1, pistasIgnoradas: this.pistasIgnoradas.size, totalPistas: this.totalPistasIgnoradas, nivel: this.rpg.d.nivel, contos: this.rpg.d.contos };
    this.destruir();
    this.aoConcluir(resumo);
  }

  desenhar(agora) {
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height, m = this.mapa;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#1a1c2c';
    c.fillRect(0, 0, W, H);

    c.save();
    c.translate(W / 2, H / 2);
    c.scale(this.zoomAtual || this.zoomBase, this.zoomAtual || this.zoomBase);
    if (agora < this.tremerAte) c.translate(Math.random() * 4 - 2, Math.random() * 4 - 2);
    c.translate(-this.camera.x, -this.camera.y);

    if (this.rua) desenharRua(this, agora);
    else {
    const fundo = this.fundoDaCena();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (fundo) {
      c.drawImage(fundo, 0, 0, this.worldW, this.worldH);
      for (const r of m.remendos || []) if (!r.base && this.flags[r.flag] && this.fundos[r.arte]) c.drawImage(this.fundos[r.arte], r.x * this.worldW, r.y * this.worldH, r.w * this.worldW, r.h * this.worldH);
    } else {
      c.fillStyle = m.floorColor || '#c8c4b5';
      c.fillRect(0, 0, this.worldW, this.worldH);
    }

    if (this.debug) this.desenharDebugMundo();

    if (this.mapa.modo === 'overworld') this.desenharNosMapa();

    // Personagens e objetos altos (`frente`) em ordem de profundidade: quem está mais embaixo cobre.
    const camadas = [
      ...[...this.npcs.filter(p => p.visible !== false), this.jogador].map(p => ({ base: p.y * this.worldH + PES.base, pintar: () => this.desenharPessoa(p, agora) })),
      ...(fundo ? (m.frente || []).filter(o => (!o.ateFlag || !this.flags[o.ateFlag]) && this.cobreAlguem(o)) : []).map(o => ({ base: o.base * this.worldH, pintar: () => this.desenharFrente(o, fundo) })),
      ...(m.remendos || []).filter(r => r.base && this.fundos[r.arte] && this.nasceu(r)).map(r => ({ base: r.base * this.worldH, pintar: () => this.desenharAlto(r, agora) }))
    ].sort((a, b) => a.base - b.base);
    for (const camada of camadas) camada.pintar();
    if (m.modo === 'overworld') this.desenharNosMapa(true);
    this.desenharCuriosidades(agora);
    this.desenharFumacas(agora);
    this.desenharEscuro();

    if (this.debug) this.desenharDebugPes();

    }
    this.desenharPromptInteracao();
    this.desenharTextoFlutuante(agora);
    c.restore();

    const clareando = 1 - (agora - (this.clareandoDesde ?? -Infinity)) / 380;
    if (clareando > 0) { c.fillStyle = `rgba(6,8,14,${Math.min(1, clareando)})`; c.fillRect(0, 0, W, H); }

    if (this.hud) { this.hud.hidden = this.barrasCinema; this.hud.classList.toggle('em-dialogo', this.dialogoAtivo || this.cutsceneAtiva); }
    if (this.barrasCinema || this.textoCinema) this.desenharCinema(agora);
  }

  // Cópia do cenário já no tamanho da tela. Reduzir a arte grande a cada quadro era o serrilhado do mapa (e gastava bateria).
  fundoDaCena() {
    const f = this.fundos[this.cenaId]; if (!f) return null;
    const w = Math.round(this.worldW * (this.zoomAtual || this.zoomBase * this.dpr));
    if (w >= f.width * 0.9) return f;
    if (this.fundoCache?.f !== f || this.fundoCache.w !== w) this.fundoCache = { f, w, c: reduzir(f, f.width, f.height, w, Math.round(w * f.height / f.width)) };
    return this.fundoCache.c;
  }
  palcoAtual() { return this.fundos[`palcoBatalha:${this.cenaId}`] || this.fundos['palcoBatalha:avenida'] || this.fundos[this.cenaId]; }

  // Marcadores do que dá para fazer. A cor diz o tipo (legenda no menu, aba Guia); o "!" dourado é missão.
  desenharCuriosidades(agora) {
    if (this.cutsceneAtiva) return; const c = this.ctx;
    for (const p of [...this.props, ...this.npcs]) {
      if (!p.interactable && !p.adversario || p.visible === false || p.follower || (p.requerFlag && !this.flags[p.requerFlag])) continue;
      const tipo = tipoDe(p, this), forte = ['missao', 'briga'].includes(tipo);
      if (!forte && (!p.curioso || (p.conversas && this.conversaEncerrada(p)))) continue;
      const g = GUIA[tipo], node = p.node, pulo = Math.abs(Math.sin(agora / 320 + p.x * 9)) * (forte ? 6 : 3);
      const [mx, my] = p.marca || [p.x, p.y]; // `marca`: ícone longe do ponto de conversa (a janela do segundo andar)
      const x = mx * this.worldW + (node ? 25 : 0), y = my * this.worldH - (node ? 2 : p.prop ? 16 : this.alturaDe(p) + 12) - pulo;
      c.fillStyle = tipo === 'missao' ? '#ffce4a' : '#101722e6'; c.beginPath(); c.arc(x, y, node ? 8 : 10, 0, 7); c.fill(); c.strokeStyle = g.cor; c.lineWidth = 2; c.stroke();
      c.fillStyle = tipo === 'missao' ? '#2a1c05' : '#ffe9b0'; c.font = `bold ${node ? 11 : 13}px system-ui`; c.textAlign = 'center';
      c.fillText(tipo === 'missao' ? '!' : tipo === 'briga' ? '⚔' : p.curioso === true ? '?' : p.curioso, x, y + 4.5); c.textAlign = 'left';
    }
  }

  // Só redesenha o objeto quando há alguém atrás dele; assim ele não tapa as placas do mapa à toa.
  cobreAlguem(o) {
    const xs = o.pontos ? o.pontos.map(p => p[0]) : [o.x, o.x + o.w], ys = o.pontos ? o.pontos.map(p => p[1]) : [o.y, o.y + o.h];
    const x0 = Math.min(...xs) * this.worldW, x1 = Math.max(...xs) * this.worldW, y0 = Math.min(...ys) * this.worldH;
    return [this.jogador, ...this.npcs].some(p => {
      if (p.visible === false) return false;
      const x = p.x * this.worldW, pe = p.y * this.worldH + PES.base;
      return x + 30 > x0 && x - 30 < x1 && pe > y0 && pe < o.base * this.worldH;
    });
  }

  comodoEscuro(p) {
    return (this.mapa.escuro || []).find(r => !this.flags[r.ateFlag] && !this.flags[r.acesoFlag] && dentroDe(p, r));
  }

  // Cômodo sem luz: tudo preto visto de fora; lá dentro, só a luzinha da câmera em volta do Rodrigo.
  desenharEscuro() {
    const c = this.ctx;
    for (const r of this.mapa.escuro || []) {
      if (this.flags[r.ateFlag] || this.flags[r.acesoFlag]) continue;
      const x = r.x * this.worldW, y = r.y * this.worldH, w = r.w * this.worldW, h = r.h * this.worldH;
      c.fillStyle = '#04060c';
      if (this.flags[r.luzFlag] && dentroDe(this.jogador, r)) {
        const px = this.jogador.x * this.worldW, py = this.jogador.y * this.worldH - 8;
        const luz = c.createRadialGradient(px, py, 12, px, py, 52 + Math.sin(performance.now() / 180) * 1.5);
        luz.addColorStop(0, 'rgba(4,6,12,0.12)'); luz.addColorStop(0.55, 'rgba(4,6,12,0.6)'); luz.addColorStop(1, 'rgba(4,6,12,0.985)');
        c.fillStyle = luz;
      }
      c.fillRect(x, y, w, h);
    }
  }

  tracarPoligono(pontos) {
    this.ctx.beginPath();
    pontos.forEach(([x, y], i) => this.ctx[i ? 'lineTo' : 'moveTo'](x * this.worldW, y * this.worldH));
    this.ctx.closePath();
  }

  // Construção que aparece no mapa durante o jogo (a torre). Na primeira vez, sobe do chão em `sobe` milissegundos.
  nasceu(r) { const v = this.nascidos ||= {}; if (!this.flags[r.flag]) { v[r.id] = 0; return false; } if (v[r.id] === 0) v[r.id] = performance.now(); return true; }
  desenharAlto(r, agora) {
    const c = this.ctx, x = r.x * this.worldW, y = r.y * this.worldH, w = r.w * this.worldW, h = r.h * this.worldH, t0 = this.nascidos[r.id], k = t0 && r.sobe ? Math.min(1, (agora - t0) / r.sobe) : 1;
    const atras = [this.jogador, ...this.npcs.filter(n => n.follower)].some(p => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.base - 0.02);
    c.save(); if (k < 1) { c.beginPath(); c.rect(x - 20, y - 20, w + 40, h + 20); c.clip(); c.translate((Math.random() - 0.5) * 3, h * (1 - (1 - (1 - k) ** 3))); }
    if (atras) c.globalAlpha = 0.45; c.drawImage(this.fundos[r.arte], x, y, w, h); c.restore();
  }
  desenharFrente(o, fundo) {
    if (o.pontos) {
      this.ctx.save();
      this.tracarPoligono(o.pontos);
      this.ctx.clip();
      this.ctx.drawImage(fundo, 0, 0, this.worldW, this.worldH);
      this.ctx.restore();
      return;
    }
    this.ctx.drawImage(fundo, o.x * fundo.width, o.y * fundo.height, o.w * fundo.width, o.h * fundo.height,
      o.x * this.worldW, o.y * this.worldH, o.w * this.worldW, o.h * this.worldH);
  }

  resolverDirecao(p) {
    const v = p.direcao || { x: 0, y: 1 };
    const ax = Math.abs(v.x), ay = Math.abs(v.y);
    const atual = p.direcaoCardeal || 'baixo';
    const eraHorizontal = atual === 'esquerda' || atual === 'direita';

    if (eraHorizontal ? ax >= ay * 0.85 : ax > ay * 1.15) {
      p.direcaoCardeal = v.x < 0 ? 'esquerda' : 'direita';
    } else {
      p.direcaoCardeal = v.y < 0 ? 'cima' : 'baixo';
    }
    return p.direcaoCardeal;
  }

  desenharPessoa(p, agora) {
    if (p.visible === false) return;
    const c = this.ctx;
    const x = p.x * this.worldW + (p.id === 'bebado' ? Math.sin(agora / 230) * 2.5 : 0);
    const y = p.y * this.worldH + (p.id === 'bebado' ? Math.cos(agora / 290) * 1.5 : 0);

    c.fillStyle = '#0004';
    c.beginPath();
    c.ellipse(x, y + PES.base, p.id === 'rodrigo' ? 16 : 13, 4.5, 0, 0, Math.PI * 2);
    c.fill();

    const direcao = this.resolverDirecao(p);
    const posesEspeciais = ['tomar_cafe', 'coçar_bumbum', 'coçar_cabeca', 'ajustar_peruca'];
    const andando = !!p.andandoAgora || p.animacao === 'animado';
    const pose = posesEspeciais.includes(p.animacao) ? p.animacao : (andando ? 'andar' : 'parado');
    const quadro = andando ? Math.floor(agora / (p.animacao === 'animado' ? 260 : 135)) % 4 : 0;

    const altura = this.alturaDe(p);
    if(p.morador) morador(c,p.id,x,y+PES.base,altura,p.expressaoAtual || (efeitos(this) && (agora+x)%5600<830) ? 1 : 0);
    else this.sprites.desenhar(c, p, x, y + PES.base, pose, direcao, quadro, altura);
    if ((!this.rua || p!==this.jogador) && !this.comodoEscuro(p) && !p.follower && !p.semRotulo && (p !== this.jogador || !this.alvoPerto) && (this.mapa.modo !== 'overworld' || (p !== this.jogador && Math.hypot((p.x - this.jogador.x) * this.worldW, (p.y - this.jogador.y) * this.worldH) < 90)) && !(p === this.alvoPerto && !this.dialogoAtivo && !this.cutsceneAtiva)) desenharNome(this, p, x, y + 12 - altura);
    if (p.emote) this.desenharEmote(p.emote, x, y - altura - 8);
  }

  desenharFumacas(agora) {
    for (const fumaca of this.fumacas) {
      const progresso = Math.max(0, Math.min(0.999, (agora - fumaca.inicio) / fumaca.duracao));
      const quadro = Math.min(7, Math.floor(progresso * 8));
      const tamanho = fumaca.tamanho * (0.72 + progresso * 0.42);
      const x = fumaca.x * this.worldW;
      const y = fumaca.y * this.worldH - 42 - progresso * 28;
      this.sprites.desenharFumaca(this.ctx, x, y, tamanho, quadro);
    }
  }

  desenharEmote(icone, x, y) {
    const c = this.ctx;
    c.fillStyle = '#111827';
    c.fillRect(x - 13, y - 12, 26, 22);
    c.fillStyle = '#fff';
    c.fillRect(x - 10, y - 9, 20, 16);
    c.fillStyle = '#111827';
    c.fillRect(x - 4, y + 10, 5, 4);
    c.font = icone.length > 1 ? '12px system-ui' : 'bold 14px monospace';
    c.textAlign = 'center';
    c.fillText(icone, x, y + 4);
    c.textAlign = 'left';
  }

  desenharPromptInteracao() {
    const alvo = this.alvoPerto = this.alvoProximo();
    const nome = alvo ? rotuloDaAcao(this, alvo) : '';
    if (this.toque && this.rotuloBotao !== nome) { this.rotuloBotao = nome; const b = this.controlesToque?.querySelector('[data-action="interagir"]'); if (b) { b.classList.toggle('pronto', !!alvo); b.querySelector('span').textContent = nome || 'Interagir'; } }
    if (!alvo || this.dialogoAtivo || this.cutsceneAtiva || this.combate.ativo || this.fotoAte > performance.now()) return;
    // Nas portas e nos objetos no chão, o aviso aparece em cima do Rodrigo.
    const base = alvo.porta ? this.jogador : alvo;
    const y = base.y * this.worldH - 4 - this.alturaDe(base) - (alvo.porta ? 8 : 0) + desnivel(this, base.x * this.worldW);
    desenharAcao(this, alvo, nome, explicar(alvo, this), base.x * this.worldW, y);
  }

  // Os lugares são um círculo pequeno no chão e uma plaquinha curta em cima. O nome inteiro aparece ao chegar perto.
  desenharNosMapa(placas = false) {
    const c = this.ctx, R = 17, perto = placas && this.alvoProximo();
    for (const no of this.props.filter(p => p.node)) {
      const x = no.x * this.worldW, y = no.y * this.worldH, liberado = no.status === 'liberado' || no.status === 'concluido';
      c.save(); c.textAlign = 'center';
      if (!placas) {
        c.fillStyle = liberado ? '#f2c45e' : '#7f8998'; c.strokeStyle = '#121b28'; c.lineWidth = 3;
        c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#14202e'; c.font = '16px system-ui'; c.fillText(no.status === 'concluido' ? '✓' : liberado ? no.icone || '★' : '🔒', x, y + 5.5);
      } else if (no !== perto) {
        const feito = /✓/.test(no.statusLabel || ''), nome = (NOME_CURTO[no.name] || no.name) + (feito ? ' ✓' : '');
        c.font = 'bold 10px system-ui'; const w = c.measureText(nome).width + 10;
        c.fillStyle = '#101722d9'; c.fillRect(x - w / 2, y - R - 17, w, 14);
        c.fillStyle = !liberado ? '#b4bfcd' : feito ? '#a7efc0' : '#fff0bd'; c.fillText(nome, x, y - R - 6.5);
      }
      c.restore();
    }
  }

  desenharTextoFlutuante(agora) {
    if (!this.textoFlutuante) return;
    const decorrido = agora - this.textoFlutuante.inicio;
    const duracao = 1500 + this.textoFlutuante.texto.length * 30;
    if (decorrido >= duracao) {
      this.textoFlutuante = null;
      return;
    }
    const c = this.ctx;
    const alpha = 1 - decorrido / duracao;
    const sobe = decorrido * 0.025;
    c.save();
    c.globalAlpha = Math.min(1, alpha * 2);
    c.font = 'bold 13px monospace';
    // Perto da borda, o texto encosta no limite da tela em vez de ser cortado.
    const meia = c.measureText(this.textoFlutuante.texto).width / 2 + 6, vw = this.canvas.width / (this.zoomAtual || 1) / 2;
    const x = Math.max(this.camera.x - vw + meia, Math.min(this.camera.x + vw - meia, this.jogador.x * this.worldW));
    const y = this.jogador.y * this.worldH - 66 - Math.min(sobe, 26) + desnivel(this, this.jogador.x * this.worldW);
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = '#301f04';
    c.strokeText(this.textoFlutuante.texto, x, y);
    c.fillStyle = '#ffd84a';
    c.fillText(this.textoFlutuante.texto, x, y);
    c.restore();
  }

  desenharDebugMundo() {
    const c = this.ctx;
    c.lineWidth = 1.5;
    for (const r of this.mapa.walkableRegions || []) {
      c.strokeStyle = '#38bdf8';
      c.strokeRect(r.x * this.worldW, r.y * this.worldH, r.w * this.worldW, r.h * this.worldH);
    }
    for (const a of this.mapa.colliders || []) {
      c.strokeStyle = '#ff3344';
      c.fillStyle = '#ff334426';
      if (a.pontos) { this.tracarPoligono(a.pontos); c.fill(); c.stroke(); continue; }
      c.fillRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
      c.strokeRect(a.x * this.worldW, a.y * this.worldH, a.w * this.worldW, a.h * this.worldH);
      if (a.id) {
        c.font = '8px monospace';
        c.fillStyle = '#fff';
        c.fillText(a.id, a.x * this.worldW + 2, a.y * this.worldH + 9);
      }
    }
    for (const p of [...this.props, ...this.npcs].filter(p => p.interactable)) {
      c.strokeStyle = '#3cff7a';
      c.beginPath();
      c.arc(p.x * this.worldW, p.y * this.worldH, p.alcance || 78, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = '#7c8cff';
    for (const o of (this.mapa.frente || []).filter(o => !o.pontos)) c.strokeRect(o.x * this.worldW, o.y * this.worldH, o.w * this.worldW, o.h * this.worldH);
    c.strokeStyle = '#ff9f1c';
    for (const n of this.npcs.filter(n => n.adversario && !n.derrotado && n.raioVisao)) {
      c.beginPath(); c.arc(n.x * this.worldW, n.y * this.worldH, n.raioVisao, 0, Math.PI * 2); c.stroke();
    }
    c.strokeStyle = '#facc15';
    for (const { zona: z } of this.portas) c.strokeRect(z.x * this.worldW, z.y * this.worldH, z.w * this.worldW, z.h * this.worldH);
  }

  desenharDebugPes() {
    this.ctx.lineWidth = 1;
    this.ctx.strokeStyle = '#ff5cf4';
    for (const p of [this.jogador, ...this.npcs]) {
      const b = this.caixaPes(p.x, p.y);
      this.ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    }
  }

  desenharCinema(agora) {
    const c = this.ctx, k = this.dpr, L = this.canvas.width, A = this.canvas.height, fonte = Math.min(18, L / k / 24) * k;
    c.fillStyle = '#000';
    if (this.barrasCinema) {
      c.fillRect(0, 0, L, 54 * k);
      c.fillRect(0, A - 54 * k, L, 54 * k);
    }
    if (this.recAtivo && Math.floor(agora / 500) % 2 === 0) {
      c.fillStyle = '#f04444';
      c.font = `bold ${18 * k}px monospace`;
      c.fillText('REC ●', L - 104 * k, 34 * k);
    }
    if (this.textoCinema) {
      c.fillStyle = '#fff';
      c.font = `bold ${fonte}px monospace`;
      c.textAlign = 'center';
      const y = this.barrasCinema ? 87 * k : A * 0.42;
      if (!this.barrasCinema) { c.fillStyle = '#0b1018e0'; c.fillRect(0, y - 34 * k, L, 56 * k); c.fillStyle = '#ffe6a8'; }
      c.fillText(this.textoCinema, L / 2, y, L - 20 * k);
      c.textAlign = 'left';
    }
  }
}

const ACORDAR = [
  ['rodrigo', 'Poh, mermão... sonhei que perdi uma briga na rua. Por que minha carteira está mais leve?', 'confuso'],
  ['esposa', 'Trouxeram vocês numa Kombi. O motorista cobrou. Eu paguei com o seu dinheiro.', 'esposa_entediada'],
  ['cinegrafista', 'Ficou ótimo. Principalmente a parte em que você chorou.', 'camera_rindo'],
  ['rodrigo', 'Poh, mermão... a gente não perdeu. A gente fez uma retirada estratégica deitado.', 'convencido']
];
const RESERVA_FALAS = {
  octaviano: ['Já atendi três vizinhos hoje. Nenhum voltou para reclamar.', 'Estou ensaiando um novo diagnóstico. Quer ouvir?'],
  danilo: ['Avaliei a sua geladeira: nota 4. O queijo tem mais personalidade que eu.', 'Tem cachorro lá fora? Então estou ótimo aqui.'],
  lusga: ['Estou compondo. Rima com “coturno”. Só achei “noturno”. Perfeito, na verdade.', 'Conheci uma moça. Ela tem um corvo. Eu sei, eu sei.', 'Sua esposa pediu para eu parar de tocar às três da manhã. Eu ouvi “toca mais baixo”.'],
  muriludo: ['Fiz um lanchinho. Era a sua janta. E o seu almoço de amanhã.', 'Se o Wallacke ligar, eu morri. Se o Mitsunga ligar, eu morri ontem.', 'Sua geladeira tem potencial. Tinha.'],
  pradola: ['(clic) Conversei com a sua esposa sobre comunicação no casamento. Você vai lavar a louça. (clic)', '(clic) Descasquei doze laranjas. Doze tiras. Nenhuma arrebentou. Estou bem. (clic)', 'Mandaram “oi sumido”. Eu respondi “oi”. Só. Estou crescendo, Gordão.'],
  zelington: ['Sua TV estava com a imagem puxando para o verde. Arrumei. Agora puxa para o azul.', 'Troquei o controle da sua TV por um botão. É mais honesto.', 'Esse seu roteador aí... vai dar trabalho.'],
  gato: ['Miau. (ele está na sua cadeira. A cadeira era sua.)', 'Prrr. (não é carinho, é posse.)']
};

function dentroDe(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function emoteDaExpressao(expressao) {
  if (['confuso', 'medico_panico'].includes(expressao)) return '?';
  if (['bravo'].includes(expressao)) return '💢';
  if (['arrepio', 'medico_peruca', 'medico_triste'].includes(expressao)) return '💧';
  if (['esposa_rindo', 'enfermeira_segurando', 'medico_rindo', 'camera_rindo'].includes(expressao)) return '😂';
  if (expressao === 'convencido') return '!';
  return '...';
}
