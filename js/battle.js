// Combate por turnos em grupo. Cada membro ativo age uma vez por rodada; depois os adversários atacam e o jogador desvia.
// Números de golpes, itens e adversários ficam em dados.js.
import { conhecer } from './nomes.js?v=54';
import './manhas.js?v=54';
import * as clima from './clima.js?v=54';
import * as mov from './movimento.js?v=54';
import { musicaDaLuta } from './musicas.js?v=54';
import { MEMBROS, GOLPES, INIMIGOS, ITENS, TIPOS, TURMAS, FORCA_CAPITULO, ESPECIAIS, ESTADOS, DIFICULDADE, MAX_GRUPO } from './dados.js?v=54';
import { avisoForca } from './guia.js?v=54';
import { MODIFICADORES } from './gerador.js?v=54';
import { artePronta } from './papeis_roupas.js?v=54';
import { CANAIS } from './builds.js?v=54';
import { inventar, desconfiar, reacao } from './mentira.js?v=54';
import { JOGOS, jogoDo, ehEspecial, SEM_JOGO } from './jogos.js?v=54';

// Cara de cada um na faixa de golpe forte.
const EXPRESSAO = { rodrigo: 'convencido', octaviano: 'octaviano_manipulador', danilo: 'danilo_meme', lusga: 'lusga_esperto', muriludo: 'murilo_rindo', pradola: 'pradoca_galante', zelington: 'zel_rindo', cinegrafista: 'camera_focado' };

const REGRAS = {
  faixas: { ouro: 0.048, boa: 0.15 },
  multiplicador: { critico: 1.5, bom: 1, fraco: 0.5 },
  afinidade: { fraco: 1.4, resiste: 0.6 },
  zoom: { critico: 12, bom: 6, fraco: 2, perfeito: 12, desviou: 5 },
  combo: 0.06, comboMax: 5,
  aberta: 1.35, abertaForte: 1.5, coragem: 1.3, fraquejo: 0.65,
  ataquesPorRodada: 3,
  recuperaCaido: 0.15,
  esquivaParcial: 0.5,
  penalidadeDesvio: 0.12,
  pressa: 0.72,
  // Enjoo: quantas vezes a mesma fraqueza funciona antes de um forte ou chefe cansar dela, e por quantas rodadas.
  enjoaCom: 2, enjoaPor: 2,
  // Estados: queimadura tira esta fração por rodada; choro e tontura multiplicam ataque e tempo de desvio.
  queimado: 0.07, queimaInimigo: 0.04, chorando: 0.75, zonzo: 0.65,
  // Torre: erva-daninha cresce a cada rodada, mofo corta a cura, marcado aumenta o dano. `limiar`: quando vale “pouca vida”.
  erva: [0.04, 0.06, 0.09], ervaInimigo: 0.035, mofo: 0.5, marcado: 1.3, limiar: 0.35,
  // Nota da luta: quantas rodadas cada tipo de luta “deveria” durar.
  par: { comum: 3, forte: 4, mini: 5, chefe: 7 },
  zoomCamera: 14, // o quanto o Zoom sobe por rodada só de o Cinegrafista estar filmando
  comumMais: 1.15 // briga de rua pesa um pouco mais: a paciência não volta sozinha entre lutas
};
// Efeitos de equipamento e de habilidade que mexem na luta de um membro. `contra`: bônus por família; `imune`: estados.
function efeitosDe(rpg, id) {
  const fx = { contra: {}, doTipo: {}, imune: new Set(), facil: 0 };
  if (!rpg) return fx;
  // Caminhos (builds.js) usam os mesmos efeitos das peças e dos livros.
  for (const ef of [...rpg.itensEquipados(id).map(it => it.ef || {}), ...rpg.efeitosHab(id)]) for (const [k, v] of Object.entries(ef)) {
    if (k === 'contra') for (const [f, x] of Object.entries(v)) fx.contra[f] = (fx.contra[f] || 0) + x;
    else if (k === 'doTipo') for (const [f, x] of Object.entries(v)) fx.doTipo[f] = (fx.doTipo[f] || 0) + x;
    else if (k === 'imune') v.forEach(x => fx.imune.add(x));
    else if (typeof v === 'boolean') fx[k] = fx[k] || v;
    else fx[k] = (fx[k] || 0) + v;
  }
  // Tetos: juntar três itens iguais é bom, mas não deixa ninguém imortal.
  for (const [k, max] of Object.entries({ sorte: 0.4, roubaVida: 0.35, eco: 0.5, reduzArea: 0.6, espinhos: 0.8, folego: 0.4, regen: 0.1 })) if (fx[k] > max) fx[k] = max;
  return fx;
}
const DIRS = ['cima', 'baixo', 'esquerda', 'direita'];
const GANGUE = ['capanga_retrovisor', 'chefe_mobilete', 'capanga_corta_giro'];
const SETAS = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esquerda', a: 'esquerda', arrowright: 'direita', d: 'direita' };
const LUGAR_ALIADO = [[0.27, 0.8], [0.17, 0.67], [0.1, 0.87], [0.07, 0.62]], LUGAR_CAMERA = [0.4, 0.59];
// Vida e força deles conforme quantos do grupo estão lutando (sem contar a câmera).
const PELO_GRUPO = { 1: [0.66, 0.74], 2: [0.84, 0.88], 3: [1.02, 1.02], 4: [1.24, 1.16] };
// Quem aborda um grupo grande também não vem sozinho: chega com a turma, e o líder divide a força com ela.
export function montarTurma(cfg, quantos) {
  const t = TURMAS[cfg.inimigos[0]];
  if (cfg.treino || cfg.boss || cfg.inimigos.length > 1 || !t || quantos < 3) return { ids: cfg.inimigos, lider: 1 };
  const ids = Array.from({ length: Math.min(t.max, quantos - 2) }, (_, i) => t.quem[i % t.quem.length]);
  return { ids: ids.length > 1 ? [ids[0], cfg.inimigos[0], ids[1]] : [cfg.inimigos[0], ...ids], lider: t.lider || 0.72 };
}
const LUGAR_INIMIGO = { 1: [[0.77, 0.78]], 2: [[0.7, 0.86], [0.86, 0.72]], 3: [[0.63, 0.68], [0.78, 0.86], [0.92, 0.68]] };
const sortear = lista => lista[Math.floor(Math.random() * lista.length)];

export class CombateRua {
  constructor(jogo) {
    this.jogo = jogo; this.estado = null; this.alvo = null; this.emEspera = false; this.opcoes = null; this.timer = null; this.raf = null;
  }
  get ativo() { return !!this.estado; }
  get rpg() { return this.jogo.rpg; }

  // ================= abordagens na rua =================
  // A gangue só briga depois que o dono da Oz conta a história; antes disso, só manda embora.
  aceitaAbordagem(p) { return !!p.adversario && !p.derrotado && (!GANGUE.includes(p.id) || !!this.jogo.flags.ozQuestApresentada); }

  atualizar() {
    const j = this.jogo;
    if (this.ativo || this.emEspera || j.emTransicao || j.cutsceneAtiva || j.dialogoAtivo || j.bloqueado) return;
    const alvo = j.npcs.filter(n => this.aceitaAbordagem(n) && n.visible !== false && n.raioVisao)
      .map(n => ({ n, d: this.distancia(n, j.jogador) })).filter(o => o.d <= o.n.raioVisao).sort((a, b) => a.d - b.d)[0]?.n;
    if (alvo) this.abordar(alvo);
  }

  distancia(a, b) { return Math.hypot((a.x - b.x) * this.jogo.worldW, (a.y - b.y) * this.jogo.worldH); }

  abordar(alvo) {
    if (this.ativo || this.emEspera || !this.aceitaAbordagem(alvo)) return;
    if (GANGUE.includes(alvo.id)) { this.iniciarQuizGangue(); return; }
    const j = this.jogo;
    this.alvo = alvo; this.emEspera = true; j.teclas.clear(); j.bloqueado = j.bloqueadoEntrada = true;
    j.registrarPista(alvo); j.definirEmote(alvo, '!', performance.now(), 2200);
    const dx = (alvo.x - j.jogador.x) * j.worldW, dy = (alvo.y - j.jogador.y) * j.worldH, d = Math.max(1, Math.hypot(dx, dy));
    // Quem está sentado não sai da cadeira para abordar.
    if (!alvo.estatico) alvo.destino = { x: j.jogador.x + dx / d * 34 / j.worldW, y: j.jogador.y + dy / d * 34 / j.worldH };
    let feito = false;
    const concluir = () => { if (feito || this.alvo !== alvo) return; feito = true; clearTimeout(this.timer); alvo.destino = null; alvo.aoChegar = null; this.emEspera = false; this.mostrarEscolha(alvo); };
    alvo.aoChegar = concluir; this.timer = setTimeout(concluir, alvo.estatico ? 350 : 1800);
  }

  chanceDesvio(alvo) { return Math.min(0.95, (alvo.encontro?.desvio ?? 0.5) + this.rpg.efeitoGrupo('desvio')); }

  mostrarEscolha(alvo) {
    const cfg = alvo.encontro || {}, j = this.jogo;
    j.dialogoAtivo = true;
    this.opcoes = (cfg.opcoes || [{ texto: 'Encarar', acao: 'combater' }, { texto: 'Tentar desviar', acao: 'desviar' }])
      .map(op => op.acao === 'desviar' ? { ...op, texto: `${op.texto} (${Math.round(this.chanceDesvio(alvo) * 100)}% de chance)` } : op);
    const retrato = j.ui.mostrarEscolhaAbordagem(alvo.name, cfg.fala || 'Ô patrão, um minutinho!', this.opcoes, acao => this.escolher(acao), INIMIGOS[alvo.id], INIMIGOS[alvo.id] ? avisoForca(INIMIGOS[alvo.id], j) : '');
    j.sprites.retrato(retrato, alvo, 'neutro'); j.audio?.voz(alvo.palette || alvo.id);
  }

  async escolher(acao) {
    const alvo = this.alvo, j = this.jogo;
    if (!alvo || !this.opcoes) return;
    this.opcoes = null; j.ui.limpar();
    if (acao === 'ouvir' || acao === 'conversar') {
      this.liberar(); if (acao === 'ouvir' && this.rpg.primeiraVez(`ouviu_${alvo.id}`)) j.recompensar({ xp: 30 });
      this.entregarDica(alvo); return;
    }
    if (acao === 'desviar' && Math.random() < this.chanceDesvio(alvo)) {
      this.liberar(); j.mostrarToast(alvo.encontro?.despedida || 'O grupo desviou sem confusão.'); this.afastar(alvo, false); return;
    }
    const inicio = acao === 'desviar' ? { penalidade: true, mensagem: `Não colou! ${alvo.name} entrou na frente e o grupo já começa irritado.` } : {};
    const r = await this.lutar({ inimigos: [alvo.id], pessoas: { [alvo.id]: alvo }, titulo: alvo.name, fugir: true, recuo: alvo.encontro?.recuo, ...inicio,
      // Gravado no instante em que a luta é decidida, antes de qualquer tela.
      aoVencer: () => { j.flags[`despistado_${alvo.id}`] = true; } });
    if (r === 'vitoria') { if (alvo.dica) this.entregarDica(alvo); else this.afastar(alvo, true); }
    else if (r === 'fuga') this.afastar(alvo, false);
  }

  // Vencido, ele volta ao ponto e vira conhecido. Só desviado, dá um tempo e depois tenta de novo.
  afastar(alvo, vencido) {
    const j = this.jogo;
    if (vencido) { alvo.derrotado = true; alvo.adversario = false; alvo.interactable = !!alvo.conversas; j.flags[`despistado_${alvo.id}`] = true; }
    else { alvo.adversario = false; setTimeout(() => { if (!j.flags[`despistado_${alvo.id}`]) alvo.adversario = true; }, 12000); }
    const ponto = j.mapa.npcs.find(n => n.id === alvo.id);
    if (ponto && !alvo.estatico) alvo.destino = { x: ponto.x, y: ponto.y };
    this.alvo = null; j.salvarProgresso(); j.sincronizarCena(); j.atualizarHUD();
  }

  entregarDica(alvo) {
    const j = this.jogo;
    alvo.dialogue = alvo.dica; alvo.derrotado = true; alvo.adversario = false; alvo.interactable = true;
    j.flags[`dica_${alvo.id}`] = true; j.salvarProgresso(); this.alvo = null;
    j.interagirCom(alvo);
  }

  liberar() {
    const j = this.jogo;
    this.emEspera = false; j.dialogoAtivo = false; j.bloqueado = j.bloqueadoEntrada = j.cutsceneAtiva; j.teclas.clear();
  }

  // ================= chefe do capítulo 2 =================
  iniciarQuizGangue() {
    const j = this.jogo;
    if (this.emEspera || this.ativo || j.flags.gangueDerrotada) return;
    j.teclas.clear();
    if (j.flags.quizFeito) { this.lutarGangue('“Voltou, Gordão? Corajoso. Rapaziada, aquece os motores!”'); return; }
    this.emEspera = true; j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true;
    j.ui.mostrarQuizBiz(acertos => {
      if (!this.emEspera) return;
      this.emEspera = false; j.flags.quizFeito = true; j.salvarProgresso();
      this.lutarGangue(acertos === 2 ? '“Acertou na cagada! Mesmo assim, vem pro pau!”' : '“Sabia que era tudo nutella! Pega eles, rapaziada!”');
    });
  }

  async lutarGangue(mensagem) {
    const j = this.jogo;
    if (j.flags.gangueDerrotada) return;
    const pessoas = Object.fromEntries(GANGUE.map(id => [id, j.encontrarPersonagem(id)]).filter(([, p]) => p));
    const r = await this.lutar({
      inimigos: GANGUE, pessoas, titulo: 'CLUBE DA MOBILETE', mensagem, boss: 'chefe_mobilete', musica: 'boss', contador: 'derrotasBoss',
      aoVencer: () => {
        // O resultado é salvo aqui, uma única vez, antes da animação: fechar a página ou cair a aba não desfaz a vitória.
        j.flags.chaveBanheiro = true; j.flags.gangueDerrotada = true;
        if (!this.rpg.temItem('chave_banheiro')) this.rpg.dar('chave_banheiro');
        if (!this.rpg.temItem('escapamento_cromado')) this.rpg.dar('escapamento_cromado');
        for (const p of Object.values(pessoas)) { p.visible = false; p.interactable = false; p.adversario = false; p.derrotado = true; }
      }
    });
    if (r !== 'vitoria') return;
    j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true;
    j.ui.mostrarItemEquipavel('Escapamento Cromado 2T', 'Ataque +4 • libera o golpe RANDANDAN!, que acerta todo mundo', () => {
      if (!this.rpg.equipDe('rodrigo').mao || this.rpg.qtd('escapamento_cromado')) this.rpg.equipar('rodrigo', 'escapamento_cromado');
      j.audio?.tocarSomEquipar(); j.ui.limpar(); this.liberar(); j.salvarProgresso(); j.atualizarHUD();
      j.mostrarToast('Equipado! Agora corre para o banheiro da Oz.');
    });
  }

  // ================= motor da luta =================
  // Devolve 'vitoria', 'derrota' ou 'fuga'. Em derrota, o jogo já levou o grupo para casa.
  async lutar(cfg) {
    if (cfg.boss && !cfg.treino) { const j = this.jogo; j.teclas.clear(); j.bloqueado = j.bloqueadoEntrada = true; await j.apresentarChefe(cfg); }
    if (!cfg.treino) for (const e of cfg.inimigos || []) if (typeof e === 'string') conhecer(this.jogo, e);
    for (;;) {
      const resultado = await new Promise(resolve => this.iniciar({ ...cfg, resolver: resolve }));
      if (resultado !== 'revanche') return resultado;
      cfg = { ...cfg, penalidade: false, mensagem: '“De novo?! Então toma!”' };
    }
  }

  iniciar(cfg) {
    const j = this.jogo, rpg = this.rpg, n = rpg.d.nivel;
    clearTimeout(this.timer); cancelAnimationFrame(this.raf);
    j.teclas.clear(); j.dialogoAtivo = false; j.bloqueado = j.bloqueadoEntrada = true; this.emEspera = false;
    // Cada derrota para um chefe deixa o adversário 10% mais cansado, até 3 vezes.
    const folga = cfg.contador ? 1 - 0.1 * Math.min(3, j.flags[cfg.contador] || 0) : 1;
    // Chefe só endurece um pouco se o grupo chegar bem acima do esperado.
    const base = INIMIGOS[cfg.boss === 'todos' ? cfg.inimigos[0] : cfg.boss]?.nivelBase, chefia = base ? 1 + 0.03 * Math.max(0, n - base) : 1, ids = cfg.treino ? ['rodrigo'] : rpg.ativos, comCamera = ids.includes('cinegrafista'), turma = montarTurma(cfg, Math.min(MAX_GRUPO, ids.length + (comCamera ? 0 : 1)));
    // A rua endurece por capítulo, não por nível: subir de nível e se equipar sempre compensa.
    const escalaDe = def => chefia * (def.rua ? FORCA_CAPITULO[Math.min(j.capitulo || 2, FORCA_CAPITULO.length - 1)] : 1);
    const lugares = turma.ids.map((id, i) => INIMIGOS[id].lugar || LUGAR_INIMIGO[Math.min(3, turma.ids.length)][Math.min(i, 2)]);
    const modo = cfg.treino ? DIFICULDADE.normal : DIFICULDADE[j.save?.opcoes?.dificuldade] || DIFICULDADE.normal, quantos = PELO_GRUPO[ids.length] || [1, 1];
    const dif = cfg.treino || cfg.torre ? modo : { ...modo, hp: modo.hp * quantos[0], dano: modo.dano * quantos[1] };
    const s = this.estado = {
      cfg, regra: cfg.regra || {}, titulo: cfg.titulo || 'Encontro de Rua', boss: !!cfg.boss, rodada: 1, fase: 'abertura', fim: null, combo: 0, comboMax: 0, perfeitas: 0,
      zoom: 0, furtado: 0, flutuantes: [], animacao: null, planos: [], camera: null, parada: null, clarao: null, faixa: null, contatoEm: 0, segura: 0, faixas: REGRAS.faixas, teimosiaUsada: false,
      mensagem: cfg.mensagem || (turma.ids.length > 1 && !cfg.boss && cfg.inimigos.length === 1 ? TURMAS[cfg.inimigos[0]].fala : '') || INIMIGOS[cfg.inimigos[0]]?.abertura || 'O grupo entra em formação. Mais ou menos.',
      aliados: ids.map((id, i) => {
        const st = rpg.stats(id), hp = Math.round(st.hp * rpg.vida(id) * (cfg.regra?.entra || 1) * (cfg.penalidade ? 1 - REGRAS.penalidadeDesvio : 1)), fx = cfg.treino ? efeitosDe(null) : efeitosDe(rpg, id);
        return { id, nome: MEMBROS[id].nome, st, fx, max: st.hp, hp: Math.max(id === 'rodrigo' ? 1 : 0, hp), recarga: {}, agiu: false, status: { ...(fx.coragemInicial ? { coragem: fx.coragemInicial + 1 } : {}), ...(fx.brota ? { escudo: 1 } : {}) }, x: LUGAR_ALIADO[i][0], y: LUGAR_ALIADO[i][1], pessoa: j.pessoaDoGrupo(id) };
      }),
      inimigos: turma.ids.map((id, i) => this.novoInimigo(id, i, lugares[i], escalaDe(INIMIGOS[id]) * folga * (id === cfg.inimigos[0] ? turma.lider : 1), cfg, dif)),
      dif, itemGratis: true, interrupcoes: 0, danoRecebido: 0, caidos: 0, escalaDe: def => escalaDe(def) * folga
    };
    s.hpTotal = s.aliados.reduce((t, a) => t + a.max, 0);
    // A câmera entra na lista com `apoio`: age uma vez por rodada, de graça, e ninguém consegue acertá-la.
    if (!cfg.treino) for (const id of rpg.noApoio) s.aliados.push({ id, apoio: true, nome: MEMBROS[id].nome, st: rpg.stats(id), fx: efeitosDe(rpg, id), max: 1, hp: 1, recarga: {}, agiu: false, status: {}, x: LUGAR_CAMERA[0], y: LUGAR_CAMERA[1], pessoa: j.pessoaDoGrupo(id) });
    for (const e of s.inimigos) e.pessoa = { ...e.pessoa, spriteId: e.def.sprite, skin: e.def.skin };
    s.zoom = Math.min(100, s.aliados.reduce((t, a) => t + (rpg.efeitosHab(a.id).reduce((x, e) => x + (e.zoomInicial || 0), 0)), s.regra.zoomInicial || 0));
    this.planejar();
    s.alvo = (s.inimigos.find(e => e.id !== cfg.boss) || s.inimigos[0]).uid;
    // `boss` pode ser o id de um chefe (a luta acaba quando ele cai) ou 'todos' (dupla: precisa derrubar as duas)
    const chefao = s.inimigos.find(e => e.id === cfg.boss); if (chefao) s.alvo = chefao.uid;
    j.controlesVisiveis(false);
    this.tela = j.ui.abrirBatalha(s, {
      golpe: id => this.usarGolpe(id), item: (id, alvo) => this.usarItem(id, alvo), alvo: uid => this.mirar(uid), soltar: d => this.soltar(d), arrastar: x => this.arrastar(x), vez: i => this.escolherVez(i),
      apertar: () => this.apertar(), seta: d => this.seta(d), largar: () => this.largar(), fugir: () => this.fugir(), moral: i => this.darMoral(i)
    }, j);
    j.audio?.setCena(musicaDaLuta(cfg, j.cenaId));
    this.loop(); this.desenharTela();
    this.agendar(() => this.abrirRodada(), cfg.mensagem || cfg.boss ? 1500 : 800);
  }

  // Um adversário pronto para a luta. Chefe com golpe especial solta o primeiro na rodada 2.
  novoInimigo(id, uid, [x, y], escala, cfg, dif = this.estado?.dif || DIFICULDADE.normal) {
    const def = INIMIGOS[id], hp = Math.round(def.hp * escala * (cfg.treino ? 1 : dif.hp));
    return { uid, id, def, nome: def.nome, hp, max: hp, dano: def.dano * escala * (cfg.treino ? 1 : dif.dano * ((def.forca || 1) === 1 && !def.ajudante && !def.torre ? REGRAS.comumMais : 1)), status: {}, furia: false, burocracia: def.burocracia || 0, escudo: Math.round(hp * (def.escudoInicial || 0)), quebradoPor: def.quebradoPor,
      proxEsp: def.especiais ? 2 : 0, espIdx: 0, carga: null, x, y, tam: def.tam || 92, pessoa: cfg.pessoas?.[id] || { id: def.sprite, spriteId: def.sprite, name: def.nome } };
  }

  // Um único relógio por luta. Depois de decidida (`fim`), nada mais que estava agendado roda.
  agendar(fn, ms, exato = false) {
    const luta = this.estado;
    if (!exato && !luta.boss && !luta.cfg.treino) ms *= REGRAS.pressa;
    ms += luta.segura || 0; luta.segura = 0; // tempo da faixa de abertura do golpe
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.estado === luta && !luta.fim) fn(); }, ms);
  }
  // Hora em que o golpe encosta: número, clarão e tombo esperam a corrida terminar.
  hora() { return Math.max(performance.now(), this.estado.contatoEm || 0); }
  noImpacto(fn) { const s = this.estado, ms = this.hora() - performance.now(); if (ms < 8) fn(); else setTimeout(() => { if (this.estado === s) fn(); }, ms); }
  get vivos() { return this.estado.aliados.filter(a => a.hp > 0 && !a.apoio); }
  get camera() { return this.estado.aliados.find(a => a.apoio); }
  get deRe() { return this.estado.inimigos.filter(e => e.hp > 0); }
  get atual() { return this.estado.aliados[this.estado.vez]; }
  alvoAtual() { const s = this.estado; return this.deRe.find(e => e.uid === s.alvo) || this.deRe[0]; }
  desenharTela() { this.tela?.atualizar(this.estado, this); }

  novaVez() {
    const s = this.estado;
    const proximo = s.vezForcada ?? s.aliados.findIndex(a => a.hp > 0 && !a.agiu && !a.apoio); s.vezForcada = null;
    if (proximo < 0) { this.filmarSozinho(); this.turnoInimigo(); return; }
    s.vez = proximo;
    const a = this.atual;
    if (a.status.praga || a.status.preso) {
      const feitico = a.status.praga || { texto: 'está preso no abraço e perde a vez. Com rebites.' }; a.status.praga = a.status.preso = 0; this.gastar(a); s.fase = 'resolvendo'; s.mensagem = `${a.nome} ${feitico.texto || 'está AMALDIÇOADO e perde a vez olhando o celular. Ninguém respondeu.'}`;
      this.desenharTela(); this.agendar(() => this.novaVez(), 950); return;
    }
    s.fase = 'escolha'; s.alvo = this.alvoAtual()?.uid;
    if (a.ultimos?.length && !this.golpesDaVez().some(g => g.pode)) a.ultimos = []; // prova do Disco Riscado: ninguém fica sem golpe
    // Mistura de golpes toda em espera: o que falta menos fica pronto, para a vez não travar.
    if (!this.golpesDaVez().some(g => g.pode)) { const g = this.golpesDaVez().filter(x => x.espera > 0).sort((x, y) => x.espera - y.espera)[0]; if (g) a.recarga[g.id] = 0; }
    s.mensagem = s.cfg.treino && s.rodada === 1 ? 'Escolha um golpe. Depois aperte quando a marca passar pela faixa DOURADA.' : `Vez de ${a.nome}. O que vai ser?`;
    this.desenharTela();
  }

  // Ninguém pediu nada para a câmera nesta rodada: ela só filma, e o Zoom sobe.
  filmarSozinho() { const s = this.estado, c = this.camera; if (!c || c.agiu) return; c.agiu = true; if (s.zoom < 100) { const v = Math.round(REGRAS.zoomCamera * c.st.zoom * (s.regra.zoom || 1)); s.zoom = Math.min(100, s.zoom + v); this.flutuar(c, `🎥 +${v}`, '#ffe28a'); } }
  escolherVez(i) { const s = this.estado; if (s?.fase === 'escolha' && s.aliados[i]?.hp > 0 && !s.aliados[i].agiu) { s.vez = i; s.mensagem = this.atual.apoio ? 'Câmera: não gasta a vez de ninguém. Uma ação por rodada.' : `Vez de ${this.atual.nome}. O que vai ser?`; this.desenharTela(); } }
  mirar(uid) { const s = this.estado; if (s?.fase === 'escolha' && this.deRe.some(e => e.uid === uid)) { s.alvo = uid; this.desenharTela(); } }

  podeUsar(id) {
    const s = this.estado, a = this.atual, g = GOLPES[id];
    if (!g || !a || a.recarga[id] > 0 || a.ultimos?.includes(id)) return false;
    if (g.custoZoom && s.zoom < g.custoZoom) return false;
    if (g.cura && g.alvo === 'si') return a.hp < a.max;
    if (g.cura && !g.coragem) return this.vivos.some(x => x.hp < x.max);
    return true;
  }
  golpesDaVez() {
    const a = this.atual; if (!a) return [];
    const lista = this.estado.cfg.treino ? ['direto', 'paisagem'] : a.apoio ? this.rpg.golpes(a.id).filter(id => id !== 'filmar') : this.rpg.golpes(a.id);
    return lista.map(id => ({ id, ...GOLPES[id], espera: a.recarga[id] || 0, pode: this.podeUsar(id) }));
  }

  usarGolpe(id) {
    const s = this.estado;
    if (!s || s.fase !== 'escolha' || !this.golpesDaVez().some(g => g.id === id) || !this.podeUsar(id)) return;
    const g = GOLPES[id], a = this.atual, e = this.alvoAtual(), ritmo = e?.def.ritmo || 1100;
    const jogo = s.cfg.treino ? g.comando !== 'nenhum' && ['barra'] : jogoDo(id, g);
    if (SEM_JOGO.has(id) || (!jogo && g.comando === 'nenhum')) { this.executar(id, 'bom'); return; }
    s.fase = 'comando';
    // Cada golpe tem o minijogo que combina com ele (jogos.js). `facil` vem da árvore de malandragem.
    const [qual, jeito] = jogo || [MEMBROS[a.id].comando || g.comando], tipo = qual === 'cadarco' ? 'corte' : qual, f = 1 + (a.fx?.facil || 0), longo = (g.recarga || 0) >= 3, agora = performance.now();
    // A faixa muda de lugar a cada golpe, para não virar memória muscular.
    const c = s.comando = { golpe: id, tipo, inicio: agora, pos: 0, zona: 0.24 + Math.random() * 0.52, ritmo, f, faixas: { ouro: REGRAS.faixas.ouro * f, boa: REGRAS.faixas.boa * Math.sqrt(f) }, ...jeito, pele: qual };
    if (JOGOS[tipo]) this.prepararJogo(c, { f, longo, g });
    else if (tipo === 'foco') { c.zona = 0.62 + Math.random() * 0.2; c.ritmo = ritmo * 1.1; }
    else if (tipo === 'setas') { c.seq = Array.from({ length: longo ? 4 : 3 }, () => sortear(DIRS)); c.feitas = 0; c.ritmo = 2300; }
    else if (tipo === 'memoria') { c.seq = Array.from({ length: longo ? 4 : 3 }, () => sortear(DIRS)); c.feitas = 0; c.mostra = (650 + 230 * c.seq.length) * f; c.ritmo = c.mostra + 2600; if (a.id === 'octaviano') { c.mentira = inventar(id, c.seq.length); c.mostra += 350 * f; c.ritmo += 550 * f; } }
    else if (tipo === 'colarinho') { c.zona = 0.66 + Math.random() * 0.16; c.larg = 0.13 * f; c.nivel = 0; c.servindo = 0; c.ritmo = 4200; }
    else if (tipo === 'ritmo') { const passo = 430 + Math.random() * 90; c.notas = Array.from({ length: longo ? 4 : 3 }, (_, i) => ({ t: 900 + i * passo, nota: null })); c.janela = 150 * f; c.ritmo = c.notas.at(-1).t + 450; }
    else if (tipo === 'mastigar') { c.meta = Math.round((longo ? 12 : 10) / f); c.toques = 0; c.ritmo = 1700; }
    else if (tipo === 'corte') { c.zonas = [0.2 + Math.random() * 0.2, 0.62 + Math.random() * 0.2]; c.cortes = []; c.ritmo = ritmo * 1.25; }
    else if (tipo === 'sintonia') { c.agulha = Math.random() < 0.5 ? 0.15 : 0.85; c.vel = 0; c.zona = 0.5; c.larg = Math.min(0.3, 0.15 * f); c.ima = a.fx?.ima ? 4 : 2.4; c.dir = 0; c.dirAte = 0; c.dentro = 0; c.visto = 0; c.ritmo = 2700; c.fase = Math.random() * 6; }
    else if (tipo === 'bote') { c.sinal = 650 + Math.random() * 1300; c.janela = 420 * f; c.ritmo = c.sinal + c.janela; }
    s.mensagem = c.dica || {
      barra: a.id === 'rodrigo' ? 'Solte a marreta quando o peso passar no DOURADO.' : 'Aperte na faixa DOURADA para o crítico.', foco: 'Aperte quando o anel encaixar no alvo.', setas: 'Repita as setas antes que a conversa esfrie!',
      memoria: 'Decore as setas! Elas vão sumir.', colarinho: 'Toque para servir. Toque de novo para parar no colarinho.', ritmo: 'Toque quando cada nota passar pela linha.',
      ...(c.mentira ? { memoria: 'Decore as setas e a mentira. Vão perguntar depois!' } : {}),
      mastigar: 'MASTIGA! Toque o mais rápido que der.', corte: qual === 'cadarco' ? 'Um cadarço em cada tênis: corte em cima de cada laço.' : 'A faca corre pelas duas laranjas: corte em cima de cada linha.', sintonia: 'Leve o ponteiro até o sinal: segure ◀ ▶ ou arraste o dedo no visor.', bote: 'Espere o “!”... e dê o bote.'
    }[tipo];
    this.desenharTela();
  }

  // Minijogos de jogos.js. `x` é o que eles podem ver da luta.
  prepararJogo(c, { f, longo, g }) {
    const eu = this.atual, amigo = [...this.vivos].sort((x, y) => x.hp / x.max - y.hp / y.max)[0] || eu;
    c.x = { f, longo, eu, amigo, inimigo: this.alvoAtual(), au: this.jogo.audio, canais: g.canais, vistas: this.conversasVistas ||= {}, rosto: q => q && this.rosto(q.id, q.pessoa) };
    JOGOS[c.tipo].prepara(c, c.x);
  }

  // Toque / E / Espaço. Na vez do grupo, conta para o minijogo; na vez deles, é o desvio.
  apertar() {
    const s = this.estado; if (!s || s.fim) return;
    if (['aviso', 'finta', 'dodge'].includes(s.fase)) { this.desviar(); return; }
    if (s.fase !== 'comando') return;
    const c = s.comando, t = performance.now() - c.inicio, au = this.jogo.audio, J = JOGOS[c.tipo];
    if (J) { if (J.toca?.(c, t)) this.resolverComando(false); return; }
    switch (c.tipo) {
      case 'barra': case 'foco': this.resolverComando(false); break;
      case 'colarinho':
        if (!c.servindo) { c.servindo = performance.now(); au?.beep(300, 0.05, 'triangle', 0.06); this.desenharTela(); } else this.resolverComando(false);
        break;
      case 'ritmo': {
        const n = c.notas.filter(x => !x.nota).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (!n) break;
        const erro = Math.abs(n.t - t); if (erro > c.janela * 1.6) { c.erros = (c.erros || 0) + 1; au?.beep(160, 0.05, 'square', 0.05); break; }
        n.nota = erro <= c.janela * 0.4 ? 2 : erro <= c.janela ? 1 : 0; au?.beep([523, 659, 784, 988][c.notas.indexOf(n)], 0.08, 'triangle', 0.08);
        if (c.notas.every(x => x.nota !== null)) this.resolverComando(false);
        break;
      }
      case 'mastigar': c.toques++; if (c.toques % 2) au?.beep(220 + Math.min(c.toques, 14) * 25, 0.03, 'square', 0.05); break;
      case 'corte': {
        const k = c.cortes.length, erro = Math.abs(c.pos - c.zonas[k]); c.cortes.push(erro <= c.faixas.ouro ? 2 : erro <= c.faixas.boa ? 1 : 0); (c.riscos ||= []).push({ pos: c.pos, em: performance.now() });
        if (c.cortes.at(-1)) { au?.ruido?.(0.08, 6500, 0.2); au?.deslize?.(c.cortes.at(-1) === 2 ? 3400 : 2300, 1200, 0.1, 'square', 0.05); } else au?.beep(180, 0.07, 'square', 0.08);
        if (c.cortes.length === 2) this.resolverComando(false);
        break;
      }
      case 'bote': if (t < c.sinal) { c.cedo = true; this.resolverComando(true); } else this.resolverComando(false); break;
    }
  }
  seta(d) {
    const s = this.estado, c = s?.comando;
    if (!s || s.fase !== 'comando') return;
    const J = JOGOS[c.tipo]; if (J) { if (J.seta?.(c, d, performance.now() - c.inicio)) this.resolverComando(false); return; }
    if (c.tipo === 'sintonia') { const k = { esquerda: -1, direita: 1 }[d]; if (k) { c.dir = k; c.dirAte = Infinity; c.dedo = null; } return; }
    if (c.tipo === 'pergunta') { if (d !== 'baixo' && performance.now() - c.inicio >= c.espera) { c.resposta = d; this.resolverComando(false); } return; }
    if (c.tipo !== 'setas' && c.tipo !== 'memoria') return;
    if (c.tipo === 'memoria' && performance.now() - c.inicio < c.mostra) return; // ainda decorando
    if (c.seq[c.feitas] !== d) { this.resolverComando(true); return; }
    c.feitas++; this.jogo.audio?.beep(520 + c.feitas * 120, 0.06, 'square', 0.07);
    if (c.mentira) { const e = this.alvoAtual(); if (e) this.flutuar(e, ['🤨', '🤔', '😯', '😮'][c.feitas - 1] || '😮', '#ffffff', true); }
    if (c.feitas < c.seq.length) this.desenharTela(); else if (c.mentira) this.perguntar(c); else this.resolverComando(false);
  }
  // Octaviano terminou a mentira. O adversário pensa um instante e pergunta sobre um pedaço dela.
  perguntar(c) {
    const s = this.estado, e = this.alvoAtual();
    s.comando = { ...c, tipo: 'pergunta', inicio: performance.now(), espera: 650, ritmo: 650 + 2700 * Math.sqrt(c.f), pos: 0, ...desconfiar(c.mentira), quem: e?.nome || 'Alguém' };
    s.mensagem = `${s.comando.quem} está pensando...`; this.desenharTela();
  }
  resolverComando(falhou) {
    const s = this.estado; if (s.fase !== 'comando') return;
    const c = s.comando, t = performance.now() - c.inicio; let q;
    const nota = (x, ouro, boa) => x >= ouro ? 'critico' : x >= boa ? 'bom' : 'fraco';
    if (JOGOS[c.tipo]) { this.fecharJogo(c, JOGOS[c.tipo].nota(c, t, falhou), t); return; }
    switch (c.tipo) {
      case 'setas': q = c.feitas < c.seq.length ? 'fraco' : t < c.ritmo * 0.62 ? 'critico' : 'bom'; break;
      case 'memoria': q = c.feitas < c.seq.length ? 'fraco' : t - c.mostra < (c.ritmo - c.mostra) * 0.55 ? 'critico' : 'bom'; break;
      case 'pergunta': q = c.resposta === c.certa ? 'critico' : 'bom'; break;
      case 'colarinho': { const meio = c.zona + c.larg / 2, erro = c.servindo ? Math.abs(c.nivel - meio) : 1; q = falhou || c.nivel >= 1 ? 'fraco' : erro <= c.larg * 0.2 ? 'critico' : erro <= c.larg / 2 ? 'bom' : 'fraco'; break; }
      case 'ritmo': q = nota((c.notas.reduce((x, n) => x + (n.nota || 0), 0) - (c.erros || 0)) / (2 * c.notas.length), 0.8, 0.45); break;
      case 'mastigar': q = nota(c.toques / c.meta, 1, 0.6); break;
      case 'corte': q = nota((c.cortes[0] || 0) + (c.cortes[1] || 0), 4, 2); break;
      case 'sintonia': q = nota(c.dentro / Math.max(1, c.visto), 0.68, 0.36); break;
      case 'bote': q = falhou || c.cedo ? 'fraco' : t - c.sinal <= c.janela * 0.45 ? 'critico' : 'bom'; break;
      default: { const erro = falhou ? 1 : Math.abs(c.pos - c.zona); q = erro <= c.faixas.ouro ? 'critico' : erro <= c.faixas.boa ? 'bom' : 'fraco'; }
    }
    // A resposta do Octaviano fica na tela um instante, com a reação de quem ouviu.
    if (c.tipo === 'pergunta') {
      const luta = s, e = this.alvoAtual(), certo = q === 'critico', au = this.jogo.audio; c.fim = { q, em: performance.now() }; c.reacao = reacao(certo, falhou); s.fase = 'resolvendo';
      s.mensagem = `${c.quem}: “${c.reacao}”`; if (e) this.flutuar(e, certo ? '🤯 CAIU!' : '🙄 SEI...', certo ? '#ffd84a' : '#cfe3ff', true);
      if (certo) [660, 880, 1175].forEach((n, i) => setTimeout(() => au?.beep(n, 0.07, 'square', 0.07), i * 70)); else au?.beep(200, 0.14, 'triangle', 0.08);
      this.desenharTela(); setTimeout(() => { if (this.estado === luta && !luta.fim) this.executar(c.golpe, q); }, 800); return;
    }
    // Faca e marreta mostram o resultado antes do golpe sair.
    if (c.tipo === 'corte' || (c.tipo === 'barra' && this.atual.id === 'rodrigo')) {
      c.fim = { q, em: performance.now(), pos: c.pos }; s.fase = 'resolvendo'; const luta = s; if (c.tipo === 'barra') { this.jogo.audio?.impacto?.(); if (q === 'critico') setTimeout(() => this.jogo.audio?.campainha?.(), 210); }
      setTimeout(() => { if (this.estado === luta && !luta.fim) this.executar(c.golpe, q); }, 430); return;
    }
    this.executar(c.golpe, q);
  }

  // O minijogo mostra como acabou antes de o golpe sair.
  fecharJogo(c, q, t) {
    const s = this.estado, J = JOGOS[c.tipo], au = this.jogo.audio; c.tFim = Math.min(t, c.ritmo); c.fim = { q, em: performance.now() }; s.fase = 'resolvendo'; s.saiu = c.saiu;
    if (J.html) { s.mensagem = `${c.quem?.nome || 'Alguém'}: “${c.reacao}”`; if (c.quem) this.flutuar(c.quem, { critico: '😳', bom: '🤨', fraco: '🙄' }[q], '#ffffff', true); this.desenharTela(); }
    if (q === 'critico') [660, 880, 1175].forEach((n, i) => setTimeout(() => au?.beep(n, 0.07, 'square', 0.06), i * 65)); else if (q === 'fraco') au?.beep(185, 0.14, 'triangle', 0.08); else au?.beep(520, 0.08, 'triangle', 0.07);
    setTimeout(() => { if (this.estado === s && !s.fim) this.executar(c.golpe, q); }, J.mostra || 540);
  }
  // Ensaio dos papéis da torre: a luta só avisa o que aconteceu, quem conta é papeis.js.
  anotar(evento, n = 1) { if (this.estado.cfg.torre) this.jogo.torre?.papeis?.anotar(evento, n); }

  executar(id, qualidade) {
    const s = this.estado, a = this.atual, base = GOLPES[id], parou = s.saiu; s.saiu = undefined;
    // Troca de Canal e Acorde Errado: vale o ponto em que a roleta parou.
    const g = base.canais ? { ...base, ...(base.canais[parou] || sortear(base.canais)) } : base.sorte && parou !== undefined ? { ...base, sorte: null, pot: base.sorte[parou] } : base;
    s.fase = 'resolvendo'; s.comando = null; this.gastar(a);
    if (s.regra.semRepetir && !a.apoio) a.ultimos = [...(a.ultimos || []), id].slice(-s.regra.semRepetir);
    if (g.recarga) a.recarga[id] = g.recarga + 1 + (s.regra.recarga || 0);
    if (qualidade === 'critico') this.anotar(`perfeito:${id}`);
    if (qualidade === 'bom' && g.pot && Math.random() < a.st.crit + (g.crit || 0)) qualidade = 'critico';
    const crit = qualidade === 'critico'; if (crit && g.pot) this.anotar(`critico:${a.id}`); if (id === 'zoom') this.anotar('zoom');
    if (!SEM_JOGO.has(id)) { s.combo = qualidade === 'fraco' ? 0 : Math.min(REGRAS.comboMax, s.combo + 1); s.comboMax = Math.max(s.comboMax, s.combo); }
    if (g.custoZoom) s.zoom = 0; else s.zoom = Math.min(100, s.zoom + Math.round(((g.zoom || 0) * (qualidade === 'fraco' ? 0.5 : 1) + (g.pot ? REGRAS.zoom[qualidade] + (crit ? a.fx?.zoomCrit || 0 : 0) : 0)) * a.st.zoom * (s.regra.zoom || 1)));
    s.mensagem = (crit && g.pot ? 'CRÍTICO! ' : qualidade === 'fraco' ? 'Saiu sem convicção... ' : '') + (g.texto || '');
    const forte = !s.cfg.treino && g.pot && (g.recarga >= 3 || g.custoZoom) && qualidade !== 'fraco', grita = !s.cfg.treino && qualidade !== 'fraco' && ehEspecial(id, g), au = this.jogo.audio;
    // Barulho escrito na tela só no crítico e no golpe especial. Em todo golpe, perde a graça.
    const estilo = { ...mov.estiloDo(id, g), ...(crit || grita ? {} : { grito: null }) }, alvos = g.pot ? (g.alvo === 'todos' ? this.deRe : [this.alvoAtual()]) : g.alvo === 'grupo' ? this.vivos : g.alvo === 'si' ? [a] : [[...this.vivos].sort((x, y) => x.hp / x.max - y.hp / y.max)[0]];
    const espera = mov.golpear(s, a, estilo, alvos, { golpe: id, crit, fraco: qualidade === 'fraco', vezes: g.vezes, pose: g.pose, ...(grita ? { nome: g.nome, icone: g.icone } : {}) });
    s.contatoEm = performance.now() + espera; s.segura = s.animacao.inicio - performance.now(); if (s.segura > 1) mov.somFaixa(au); setTimeout(() => mov.somCorrida(au, estilo), s.segura);

    // Embalo (Gordão Bombado): cada ataque seguido bate mais forte. Fazer outra coisa esfria.
    if (a.fx?.embalo) { if (!g.pot) a.embalo = 0; else { a.embaloAgora = a.embalo || 0; if (a.embaloAgora) this.flutuar(a, `EMBALO x${a.embaloAgora}`, '#ffb36b', a.embaloAgora >= 5); if (qualidade !== 'fraco') a.embalo = Math.min(5, a.embaloAgora + 1); } }
    if (g.pot) {
      for (const e of alvos) this.ferir(a, e, g, qualidade);
      // Eco (torre): às vezes o golpe acontece de novo, com metade da força.
      if (a.fx?.eco && !g.custoZoom && Math.random() < a.fx.eco) for (const e of alvos) if (e.hp > 0) { this.flutuar(e, 'ECO!', '#ffd84a', true); this.ferir(a, e, { ...g, pot: g.pot * 0.5, sorte: null }, 'bom'); }
      if (a.fx?.folego && crit && a.agiu && Math.random() < a.fx.folego) { a.agiu = false; this.flutuar(a, 'FÔLEGO!', '#ffd84a', true); }
      this.noImpacto(() => {
        mov.som(au, estilo, crit); if (crit || forte) { this.jogo.vibrar?.(id === 'zoom' ? 90 : 35); this.jogo.tremerAte = performance.now() + (forte ? 420 : 200); }
        if (id === 'randandan') au?.motor?.(); if (id === 'arranhao' || id === 'julgar') au?.miado();
      });
      if (crit || forte) { mov.clarao(s, id === 'zoom' ? '#ffffff' : estilo.cor, id === 'zoom' ? 520 : forte ? 380 : 240, this.hora()); s.clarao.riscos = crit; s.clarao.forca = id === 'zoom' ? 0.9 : forte ? 0.6 : 0.42; }
      if (id === 'zoom') this.focar(null, 1.3, 950); else if (crit) this.focar(alvos.length > 1 ? null : alvos[0], 1.16, 620);
    }
    if (g.custoZoom && a.fx?.zoomVolta) { s.zoom = a.fx.zoomVolta; this.flutuar(a, 'TAKE DOIS!', '#ffd84a', true); }
    const forca = qualidade === 'fraco' ? 0.6 : crit ? 1.35 : 1;
    if (g.curaGrupo) for (const x of this.vivos) if (x.hp < x.max) this.recuperar(x, Math.round(x.max * g.curaGrupo * a.st.cura * forca));
    if (g.cura) {
      const quem = g.alvo === 'grupo' ? this.vivos : g.alvo === 'si' ? [a] : [[...this.vivos].sort((x, y) => x.hp / x.max - y.hp / y.max)[0]];
      for (const x of quem) this.recuperar(x, Math.round(x.max * g.cura * a.st.cura * forca));
      this.jogo.audio?.[id === 'nargas' ? 'puxadaNargas' : id === 'ronrom' || id === 'setevidas' ? 'miado' : 'goleCafe']();
    }
    if (g.limpa) for (const x of this.vivos) this.limpar(x, g.limpa === true ? Object.keys(ESTADOS) : g.limpa);
    if (g.guarda) a.status.guarda = 1;
    if (g.coragem) for (const x of this.vivos) x.status.coragem = g.coragem + (x.agiu ? 1 : 0);
    if (g.escudo) for (const x of this.vivos) x.status.escudo = 1;
    if (g.zera) for (const x of this.vivos) if (x !== a) x.recarga = {};

    if (this.conferirFim()) return;
    if (s.mico) { this.pagarMico(s.mico); s.mico = null; }
    const moral = s.ganhouMoral; s.ganhouMoral = false;
    if (moral) this.flutuar(a, 'DEU MORAL!', '#ffd84a', true);
    this.desenharTela();
    this.agendar(() => moral ? this.abrirMoral() : this.novaVez(), moral ? 900 : 780);
  }
  // Quem ganhou ação extra ainda não terminou a rodada.
  gastar(a) { if (a.extra > 0) a.extra--; else a.agiu = true; }

  // Corta o golpe especial que ele estava preparando.
  interromper(e, porque) {
    const s = this.estado; if (!e.carga) return;
    const nome = ESPECIAIS[e.carga.id].nome; e.carga = null; s.planos = s.planos.filter(p => !(p.e === e && p.especial));
    this.anotar('corte'); s.interrupcoes++; s.zoom = Math.min(100, s.zoom + 10 + (s.regra.corte || 0)); this.flutuar(e, 'CORTOU!', '#c9a2ff', true);
    s.mensagem += ` ${porque} ${nome}: CANCELADO!`; this.jogo.audio?.deslize?.(1200, 300, 0.25, 'square', 0.1);
  }

  // ================= Deu Moral! =================
  // Crítico na fraqueza: uma vez por rodada, o grupo ganha uma ação e escolhe de quem.
  abrirMoral() {
    const s = this.estado;
    if (this.vivos.length === 1) { this.darMoral(s.aliados.indexOf(this.vivos[0])); return; }
    s.fase = 'moral'; s.mensagem = 'DEU MORAL! Quem ganha uma ação extra?'; this.desenharTela();
  }
  darMoral(i) {
    const s = this.estado, a = s?.aliados[i]; if (!s || s.fim || !a || a.apoio || a.hp <= 0 || !['moral', 'resolvendo'].includes(s.fase)) return;
    if (a.agiu) a.agiu = false; else a.extra = (a.extra || 0) + 1;
    a.status.praga = 0; s.vezForcada = i; this.flutuar(a, 'VAI LÁ!', '#ffd84a', true); this.novaVez();
  }
  // Golpe fraco em quem resiste: o adversário se anima e ganha mais um ataque nesta rodada.
  pagarMico(e) {
    const s = this.estado; if (s.micoUsado || e.hp <= 0) return;
    s.micoUsado = true; s.planos.push({ ...this.planejarAtaque(e), extra: true });
    s.mensagem += ` PAGOU MICO! ${e.nome} ganhou um ataque a mais.`; this.flutuar(e, 'PAGOU MICO!', '#ff8a5c', true);
  }

  // ================= intenção dos adversários =================
  // Os ataques da rodada são decididos antes da vez do grupo, para aparecerem no balão.
  planejar() {
    const s = this.estado; let fila = [];
    for (const e of this.deRe) if (!e.def.parte) for (let i = 0; i < (e.def.ataques || 1); i++) fila.push(e);
    // Chefe sempre ataca; os capangas se revezam. Derrubar os capangas alivia a rodada inteira.
    if (s.boss) { const chefe = fila.filter(e => e.def.chefe), resto = fila.filter(e => !e.def.chefe); fila = [...chefe, ...(resto.length ? [resto[s.rodada % resto.length]] : [])]; }
    fila.sort((a, b) => (b.def.invasor ? 1 : 0) - (a.def.invasor ? 1 : 0));
    if (s.regra.ataques && fila.length) fila.push(sortear(fila));
    s.planos = [];
    // Conde Loop: depois da primeira rodada, repete os mesmos alvos até alguém riscar o disco.
    const preso = this.deRe.find(e => e.def.loop && e.loop && !e.riscado);
    if (preso) { for (const p of preso.loop) s.planos.push({ ...p, golpe: sortear(preso.def.golpes), finta: Math.random() < (preso.def.finta || 0) }); fila = fila.filter(e => e !== preso); }
    for (const e of fila.slice(0, REGRAS.ataquesPorRodada + (s.regra.ataques || 0) - s.planos.length)) {
      const p = this.planejarAtaque(e), vezes = a => s.planos.filter(x => x.alvo === a).length;
      // Ninguém entra na rodada marcado por três de uma vez, se houver com quem dividir.
      if (p.alvo && vezes(p.alvo) >= 2 && this.vivos.length > 1) p.alvo = sortear(this.vivos.filter(a => a !== p.alvo));
      s.planos.push(p);
    }
    for (const e of this.deRe) if (e.def.loop && !e.riscado && !e.loop) e.loop = s.planos.filter(p => p.e === e);
    for (const e of this.deRe) if (e.riscado && --e.riscado <= 0) { e.riscado = 0; e.loop = null; }
    if (!s.cfg.treino) for (const e of this.deRe) this.planejarEspecial(e);
  }
  // Chefe e mini-chefe anunciam o golpe especial uma rodada antes. Ele ocupa o lugar de um ataque comum.
  planejarEspecial(e) {
    const s = this.estado, lista = e.def.especiais?.[e.furia ? 'fase2' : 'fase1'];
    if (!lista?.length || e.carga || e.status.atordoado || s.rodada < e.proxEsp) return;
    let id = null;
    for (let k = 0; k < lista.length && !id; k++) {
      const x = lista[(e.espIdx + k) % lista.length], esp = ESPECIAIS[x];
      if (esp.invoca && (this.deRe.length >= 3 || !esp.invoca.some(i => !this.deRe.some(o => o.id === i)))) continue;
      if (e.def.precisa?.[x] && !this.parteViva(e.def.precisa[x])) continue; // sem o braço, sem a marretada
      if (esp.cura && !this.deRe.some(o => o.hp < o.max * 0.8)) continue;
      if (esp.escudo && e.escudo > 0) continue;
      id = x; e.espIdx = (e.espIdx + k + 1) % lista.length;
    }
    e.proxEsp = s.rodada + (e.furia ? 2 : s.dif.cada); if (!id) return;
    const esp = ESPECIAIS[id], comum = s.planos.findIndex(p => p.e === e && !p.especial);
    if (comum >= 0) s.planos.splice(comum, 1);
    const falta = Math.round(e.max * esp.quebra * s.dif.quebra);
    e.carga = { id, falta, total: falta };
    s.planos.unshift({ e, especial: id, area: !!esp.area, alvo: esp.area || esp.alvos > 1 || esp.dano === undefined ? null : this.sortearAlvo() });
  }
  parteViva(k) { return this.deRe.some(o => o.def.parte === k); }
  planejarAtaque(e) {
    const f = e.furia && e.def.furia, area = this.vivos.length > 1 && Math.random() < (f ? f.area || 0 : e.def.area || 0);
    return { e, area, alvo: area ? null : this.sortearAlvo(), golpe: f && Math.random() < 0.5 ? f.golpe : sortear(e.def.golpes), finta: Math.random() < (e.def.finta || 0) };
  }
  sortearAlvo() {
    const peso = a => a.id === 'rodrigo' ? 2 : 1.25;
    let r = Math.random() * this.vivos.reduce((t, a) => t + peso(a), 0);
    return this.vivos.find(a => (r -= peso(a)) <= 0) || this.vivos[0];
  }
  // Quem vai levar de verdade: a Cara de Paisagem puxa tudo, e ninguém bate em quem já caiu.
  alvoDoPlano(p) { return p.area ? null : this.vivos.find(a => a.status.guarda) || this.vivos.find(a => a.fx?.provoca) || (p.alvo?.hp > 0 ? p.alvo : (p.alvo = this.sortearAlvo())); }
  planosDe(e) { return this.estado.planos.filter(p => p.e === e && e.hp > 0); }
  // Quem leva um especial de vários alvos: quem está na Cara de Paisagem entra primeiro.
  alvosDoEspecial(esp, p) {
    if (esp.area) return [...this.vivos];
    if (!esp.alvos || esp.alvos === 1) return [this.alvoDoPlano({ ...p, area: false })];
    const puxa = a => a.status.guarda || a.fx?.provoca, guarda = this.vivos.filter(puxa), resto = this.vivos.filter(a => !puxa(a)).sort(() => Math.random() - 0.5);
    return [...guarda, ...resto].slice(0, esp.alvos);
  }
  // Ordem da rodada: quem do grupo ainda age e depois quem ataca.
  ordem() {
    const s = this.estado, meus = ['aviso', 'finta', 'dodge'].includes(s.fase) ? [] : s.aliados.flatMap((a, i) => a.hp > 0 && !a.apoio ? Array(Math.max(0, (a.agiu ? 0 : 1) + (a.extra || 0))).fill({ a, i }) : []);
    if (['escolha', 'comando'].includes(s.fase)) { const k = meus.findIndex(m => m.i === s.vez); if (k > 0) meus.unshift(...meus.splice(k, 1)); }
    const deles = [...(['aviso', 'finta', 'dodge'].includes(s.fase) && s.ataque ? [s.ataque] : []), ...s.planos].filter(p => p.e.hp > 0 && !p.e.status.atordoado);
    return [...meus.map(m => ({ id: m.a.id, pessoa: { id: m.a.id } })), ...deles.map(p => ({ id: p.e.id, pessoa: p.e.pessoa, inimigo: true }))];
  }
  // Aproxima a câmera e congela o quadro por um instante. Só efeito: não mexe no relógio da luta.
  focar(q, forca, dura) {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const agora = this.hora(); this.estado.camera = { x: q?.x ?? 0.72, y: q ? q.y - 0.15 : 0.6, forca, inicio: agora, dura }; this.estado.parada = [agora + 190, agora + 280];
  }

  ferir(a, e, g, qualidade) {
    const antes = { ...e.status }, emPe = e.hp > 0; this.ferirMesmo(a, e, g, qualidade); const novo = k => e.status[k] && !antes[k];
    for (const [k, nome] of [['fraquejo', 'fraquejo'], ['confuso', 'confuso'], ['cego', 'cego'], ['queimado', 'queimado'], ['atordoado', 'tonto']]) if (novo(k)) this.anotar(`${nome}:${a.id}`);
    if (emPe && e.hp <= 0) this.anotar(`derrubou:${a.id}`);
  }
  ferirMesmo(a, e, g, qualidade) {
    const s = this.estado, d = e.def, golpeBase = g.sorte ? sortear(g.sorte) : g.pot;
    let mult = REGRAS.multiplicador[qualidade] * (1 + REGRAS.combo * Math.max(0, s.combo - 1));
    const enjoado = e.enjoo?.tipo === g.tipo, naFraqueza = !enjoado && [].concat(d.fraco).includes(g.tipo), resistiu = enjoado || [].concat(d.resiste).includes(g.tipo);
    if (naFraqueza) { mult *= REGRAS.afinidade.fraco * (s.regra.fraco || 1); clima.pulsar(s, 'espelho'); }
    if (resistiu) mult *= REGRAS.afinidade.resiste * (s.regra.resiste || 1);
    if (e.status.aberto > 0) mult *= e.status.abertoForte ? REGRAS.abertaForte : REGRAS.aberta;
    if (s.regra.forca) mult *= s.regra.forca;
    if (s.regra.area) mult *= g.alvo === 'todos' ? s.regra.area : s.regra.unico || 1;
    if (a.status.coragem > 0) mult *= REGRAS.coragem;
    if (a.status.chorando > 0) mult *= REGRAS.chorando;
    const contra = d.familia && a.fx?.contra?.[d.familia]; if (contra) mult *= 1 + contra;
    if (a.fx?.doTipo?.[g.tipo]) mult *= 1 + a.fx.doTipo[g.tipo];
    if (a.fx?.primeiro && s.rodada === 1) mult *= 1 + a.fx.primeiro;
    if (a.fx?.execucao && e.hp < e.max * REGRAS.limiar) mult *= 1 + a.fx.execucao;
    if (g.executa && e.hp < e.max * REGRAS.limiar) mult *= 2;
    if (d.parte && g.alvo === 'todos') mult *= 0.55;
    const protegido = d.colosso && this.parteViva('bracoE'); if (protegido) mult *= 0.55;
    if (a.fx?.embalo) mult *= 1 + a.fx.embalo * (a.embaloAgora || 0);
    if (a.fx?.raiva && a.hp < a.max * REGRAS.limiar) mult *= 1 + a.fx.raiva;
    if (g.custoZoom) mult *= 1 + this.rpg.efeitosHab('cinegrafista').reduce((t, x) => t + (x.zoomForte || 0), 0);
    if (e.burocracia > 0) {
      mult *= 0.5;
      if (['labia', 'musica'].includes(g.tipo)) e.burocracia = Math.max(0, e.burocracia - (qualidade === 'critico' ? 2 : 1));
      else if (qualidade === 'critico') e.burocracia--;
      if (!e.burocracia) s.mensagem += ' A papelada acabou: ele está sem defesa!';
    }
    const vezes = g.vezes || 1; let total = 0;
    for (let i = 0; i < vezes; i++) total += Math.max(1, Math.round(a.st.atk * golpeBase * mult * (0.93 + Math.random() * 0.14)));
    // Escudo (Leque de Plumas): segura o golpe até rasgar. O tipo certo e a Corrente rasgam em dobro.
    if (e.escudo > 0) {
      const forca = ([].concat(e.quebradoPor || []).includes(g.tipo) ? 2 : 1) * (a.fx?.quebraEscudo ? 2 : 1), gasto = Math.min(e.escudo, total * forca);
      e.escudo -= gasto; total = Math.max(0, Math.round(total - gasto / forca)); this.flutuar(e, e.escudo > 0 ? `🛡️ ${Math.ceil(e.escudo)}` : 'ESCUDO RASGOU!', '#cfe3ff', e.escudo <= 0);
    }
    e.hp = Math.max(0, e.hp - total);
    if (e.hp <= 0 && s.regra.renasce && !e.voltou && !d.chefe && !d.parte && !d.invasor && !d.ajudante) { e.voltou = true; clima.pulsar(s, 'luaCheia'); e.hp = Math.max(1, Math.round(e.max * s.regra.renasce)); this.flutuar(e, '🌕 LEVANTOU!', '#ffe9a8', true); }
    const suga = (a.fx?.roubaVida || 0) + (g.suga || 0); if (suga && total > 0 && a.hp > 0) this.recuperar(a, Math.round(total * suga));
    if (d.espinhos && total > 0 && a.hp > 1) { const v = Math.min(a.hp - 1, Math.max(1, Math.round(total * d.espinhos))); a.hp -= v; s.danoRecebido += v; this.flutuar(a, `🌵-${v}`, '#9be07a'); }
    // Corrente (torre): o crítico respinga no vizinho.
    if (a.fx?.corrente && qualidade === 'critico' && total > 0) { const o = this.deRe.find(x => x !== e); if (o) { const v = Math.round(total * a.fx.corrente); o.hp = Math.max(0, o.hp - v); o.apanhouEm = this.hora(); this.flutuar(o, `-${v} DOMINÓ!`, '#ffd84a', true); if (o.hp <= 0) { o.caiuEm = this.hora(); if (o.def.parte) this.quebrarParte(o); } } }
    // Concentração do golpe especial: apanhar forte corta. Chinelo e Laço atrapalham mais.
    if (e.carga && e.hp > 0) { e.carga.falta -= total * (1 + (a.fx?.interrompe || 0)) * (naFraqueza ? 1.25 : 1); if (e.carga.falta <= 0) this.interromper(e, `${a.nome} cortou a concentração!`); }
    const marca = naFraqueza ? ' FRACO!' : enjoado ? ' enjoou' : resistiu ? ' resistiu' : protegido ? ' 🛡️' : contra ? (d.torre ? ' VINGANÇA!' : ' 🧄') : '';
    this.flutuar(e, `-${total}${marca}`, qualidade === 'critico' ? '#ffe05a' : resistiu ? '#aab4c1' : '#fff', qualidade === 'critico', g.fala);
    e.apanhouEm = this.hora();
    if ([].concat(d.fraco).includes(g.tipo) || [].concat(d.resiste).includes(g.tipo)) this.rpg.d.feitos[`tipo_${e.id}_${g.tipo}`] = 1;
    if (!s.cfg.treino) {
      if (naFraqueza && qualidade === 'critico' && !s.moralUsada && !g.custoZoom) { s.moralUsada = s.ganhouMoral = true; s.mensagem = 'CRÍTICO na fraqueza! DEU MORAL!'; }
      if (resistiu && qualidade === 'fraco' && !s.mico) s.mico = e;
      // Forte, mini-chefe e chefe cansam da mesma piada.
      if (naFraqueza && (d.forca || 1) >= 2 && e.hp > 0) {
        e.vezes = { ...e.vezes, [g.tipo]: (e.vezes?.[g.tipo] || 0) + 1 };
        if (e.vezes[g.tipo] >= REGRAS.enjoaCom) { e.vezes[g.tipo] = 0; e.enjoo = { tipo: g.tipo, rodadas: REGRAS.enjoaPor }; s.mensagem += ` “Essa eu já ouvi.” ${e.nome} enjoou de ${TIPOS[g.tipo].nome}: troque o golpe!`; }
      }
    }

    if (d.loop && !e.riscado && qualidade === 'critico' && ['musica', 'chiado'].includes(g.tipo) && e.hp > 0) {
      e.riscado = 2; e.status.atordoado = 1; s.mensagem += ' RISCOU O DISCO! O loop parou!'; this.flutuar(e, 'SKREEECH!', '#ffd84a', true); this.jogo.audio?.deslize?.(1600, 120, 0.35, 'sawtooth', 0.16);
    }
    // Bater na parte também tira a concentração do colosso.
    const dono = d.parte && this.deRe.find(o => o.def.colosso); if (dono?.carga) { dono.carga.falta -= total * 0.6 * (1 + (a.fx?.interrompe || 0)); if (dono.carga.falta <= 0) this.interromper(dono, `${a.nome} cortou a concentração!`); }
    const pega = qualidade === 'fraco' ? 0.5 : qualidade === 'critico' ? 1.6 : 1, chefe = d.chefe ? 0.6 : 1;
    if (g.abre) { e.status.aberto = Math.max(e.status.aberto || 0, g.abre + 1); e.status.abertoForte = !!a.fx?.abreForte; }
    if (g.cega) e.status.cego = g.cega;
    if (g.fraqueja) e.status.fraquejo = g.fraqueja;
    if (g.atordoa && Math.random() < g.atordoa * pega * (g.atordoa >= 1 ? 1 : chefe) && !e.status.imune) { e.status.atordoado = 1; }
    if (e.status.atordoado && e.carga && e.hp > 0) this.interromper(e, `${e.nome} ficou tonto e perdeu a concentração!`);
    const erva = (a.fx?.erva || 0) + (g.erva || 0); if (erva && qualidade !== 'fraco' && e.hp > 0 && !e.status.erva && Math.random() < erva) { e.status.erva = 3; this.flutuar(e, '🌿 PLANTOU!', '#9be07a'); }
    const fogo = (a.fx?.queima || 0) + (g.queima || 0); if (fogo && !d.imuneFogo && qualidade !== 'fraco' && e.hp > 0 && Math.random() < fogo) { e.status.queimado = 3; this.flutuar(e, '🔥 QUEIMOU!', '#ffb36b'); }
    if (a.fx?.encantaCrit && qualidade === 'critico' && e.hp > 0 && Math.random() < a.fx.encantaCrit * chefe) { e.status.confuso = 2; this.flutuar(e, '💘 ENCANTOU!', '#ff9dc4'); }
    if (g.sono && Math.random() < g.sono * pega * chefe && !e.status.imune) e.status.atordoado = 1;
    if (g.confunde && Math.random() < g.confunde * pega * chefe) e.status.confuso = 2;
    if (g.furta && qualidade !== 'fraco') { const v = g.furta[0] + Math.floor(Math.random() * (g.furta[1] - g.furta[0] + 1)); s.furtado += v; this.anotar('contos', v); s.mensagem += ` +${v} contos!`; }
    if (e.hp <= 0) { e.caiuEm = this.hora(); if (d.parte) this.quebrarParte(e);
      if (d.pavio && !e.explodiu) { e.explodiu = true; for (const x of this.vivos) { const v = Math.min(x.hp - 1, Math.round(x.max * d.pavio * (1 - x.st.def))); if (v > 0) { x.hp -= v; s.danoRecebido += v; x.apanhouEm = this.hora(); this.flutuar(x, `🧨-${v}`, '#ff9d8f'); } } s.mensagem += ` ${e.nome} EXPLODIU!`; this.jogo.tremerAte = performance.now() + 500; }
      // Na dupla, quem fica sozinha se revolta.
      if (s.cfg.boss === 'todos') for (const x of this.deRe) if (x.def.furia && !x.furia) { x.furia = true; s.avisoFuria = x.def.furia.aviso; this.jogo.tremerAte = performance.now() + 900; } if (!s.fim && this.deRe.length && !d.parte) s.mensagem += ` ${e.nome} caiu fora da roda!`; }
    // Atordoar, cegar ou enfraquecer uma parte vale para o bicho inteiro.
    if (dono) for (const k of ['atordoado', 'confuso', 'cego', 'fraquejo']) if (e.status[k]) { if (k !== 'atordoado' || !dono.status.imune) dono.status[k] = e.status[k]; e.status[k] = 0; if (k === 'atordoado' && dono.carga) this.interromper(dono, `${dono.nome} ficou tonto!`); }
    const f = d.furia;
    if (f && !e.furia && e.hp > 0 && e.hp <= e.max * f.limite) {
      // Segunda fase: o especial vem logo na próxima rodada, e depois de duas em duas. A música acelera.
      e.furia = true; e.loop = null; s.avisoFuria = f.aviso; this.jogo.tremerAte = performance.now() + 900; s.planos = s.planos.map(p => p.e === e && !p.especial ? this.planejarAtaque(e) : p);
      if (e.def.especiais) { e.proxEsp = s.rodada + 1; e.espIdx = 0; } if (e.def.chefe) this.jogo.audio?.tensao?.(true);
    }
  }

  // Colosso: parte quebrada tira um golpe, abre a guarda do corpo e, na cabeça, ainda deixa ele tonto.
  quebrarParte(p) {
    if (p.quebrou) return; p.quebrou = true;
    const s = this.estado, c = this.deRe.find(o => o.def.colosso); this.flutuar(p, 'QUEBROU!', '#ffd84a', true); this.jogo.tremerAte = performance.now() + 700; this.jogo.audio?.impacto?.(); this.jogo.vibrar?.(120);
    s.mensagem += ` QUEBROU: ${p.nome}!`; if (!c) return;
    c.status.aberto = Math.max(c.status.aberto || 0, 3); if (c.carga && c.def.precisa?.[c.carga.id] === p.def.parte) this.interromper(c, 'Sem a parte, sem o golpe!');
    if (p.def.parte === 'cabeca') { c.status.atordoado = 1; if (c.carga) this.interromper(c, 'Perdeu a cabeça!'); s.mensagem += ' Ele ficou tonto!'; }
    if (p.def.parte === 'bracoE') s.mensagem += ' O corpo está sem proteção!';
  }
  // Dono da Torre: chega no meio da luta, bate por algumas rodadas e vai embora.
  chegarInvasor() {
    const s = this.estado, inv = s.cfg.invasor, def = INIMIGOS[inv.id], e = this.novoInimigo(inv.id, s.inimigos.length, def.lugar, 1, s.cfg);
    e.hp = Math.max(1, Math.round(e.max * inv.vida)); e.proxEsp = s.rodada + 1; e.sai = s.rodada + inv.fica; e.chegouEm = performance.now(); s.inimigos.push(e); s.invadiu = true; s.cfg.fugir = true;
    this.flutuar(e, 'BOLETO!', '#c9a2ff', true); this.jogo.tremerAte = performance.now() + 1100; this.jogo.audio?.tensao?.(true); this.jogo.audio?.impacto?.(); this.jogo.vibrar?.(200);
  }
  guardarInvasor() { const s = this.estado, e = s?.inimigos.find(o => o.def.invasor); if (e && !e.guardado) { e.guardado = true; s.cfg.aoInvasor?.(Math.max(0, e.hp / e.max)); } }
  tirarInvasor(e) { const s = this.estado; this.guardarInvasor(); s.inimigos = s.inimigos.filter(o => o !== e); s.planos = s.planos.filter(p => p.e !== e); s.cfg.fugir = false; if (!s.boss) this.jogo.audio?.tensao?.(false); }

  // Tira estados ruins de alguém do grupo. Devolve se tirou algum.
  limpar(x, quais) {
    const tirou = quais.filter(k => x.status[k]); for (const k of tirou) x.status[k] = 0;
    if (tirou.length) this.flutuar(x, tirou.some(k => ['praga', 'encanto', 'preso'].includes(k)) ? 'ACORDOU!' : 'ALÍVIO!', '#8dffb0', true);
    return tirou.length > 0;
  }
  // Põe um estado em alguém do grupo, se nada protege.
  marcar(a, k, rodadas, extra) {
    if (a.hp <= 0 || a.fx?.imune?.has(k) || (k === 'zonzo' && a.fx?.resisteSom)) { if (a.hp > 0) this.flutuar(a, 'IMUNE!', '#cfe3ff'); return false; }
    if (k === 'encanto' || k === 'praga') a.status.praga = extra || { texto: 'está ENCANTADO, suspirando para o nada, e perde a vez.', icone: ESTADOS[k].icone };
    else a.status[k] = Math.max(a.status[k] || 0, rodadas + (k === 'preso' ? 0 : 1));
    this.flutuar(a, `${ESTADOS[k].icone} ${ESTADOS[k].nome.toUpperCase()}!`, '#ffb36b', true); return true;
  }

  recuperar(x, valor) { valor = Math.round(valor * (this.estado.regra.cura || 1) * (x.status.mofo > 0 ? REGRAS.mofo : 1)); const antes = x.hp; x.hp = Math.min(x.max, x.hp + valor); const k = this.estado.regra.cura || 1; this.flutuar(x, `+${x.hp - antes}${k < 1 ? ' (metade)' : ''}`, k < 1 ? '#e8c890' : '#8dffb0'); }
  flutuar(onde, texto, cor, grande = false, balao = '') { const fl = this.estado.flutuantes; fl.push({ onde, texto, cor, grande, balao, inicio: this.hora() + fl.filter(f => f.onde === onde && performance.now() - f.inicio < 300).length * 160 }); if (fl.length > 14) fl.shift(); }

  // Mochila: o primeiro item da rodada é de graça (não gasta a vez). Do segundo em diante, gasta.
  usarItem(id, idAlvo) {
    const s = this.estado, it = ITENS[id], a = this.atual;
    if (!s || s.fase !== 'escolha' || a?.apoio || s.regra.semItens || it?.tipo !== 'uso' || !this.rpg.qtd(id)) return;
    const alvo = s.aliados.find(x => x.id === idAlvo) || a, inimigo = it.arremesso ? this.alvoAtual() : null;
    if (it.arremesso ? !inimigo : it.levanta ? alvo.hp > 0 : alvo.hp <= 0) return;
    const gratis = s.itemGratis; s.itemGratis = false;
    this.rpg.dar(id, -1); if (!gratis) this.gastar(a); s.fase = 'resolvendo';
    s.mensagem = `${a.nome} usa ${it.icone} ${it.nome}${inimigo ? ` em ${inimigo.nome}` : alvo !== a && !it.curaGrupo && !it.zoomMais ? ` em ${alvo.nome}` : ''}.`;
    if (it.cura) this.recuperar(alvo, it.cura * (alvo.fx?.meiaCura ? 0.5 : 1)); // Cabeça de TV: a comida bate na tela
    if (it.curaGrupo) for (const x of this.vivos) this.recuperar(x, Math.round(x.max * it.curaGrupo));
    if (it.coragem) alvo.status.coragem = it.coragem + 1;
    if (it.levanta) { alvo.hp = Math.round(alvo.max * it.levanta); alvo.agiu = true; this.flutuar(alvo, 'DE PÉ!', '#8dffb0', true); }
    if (it.zoomMais) s.zoom = Math.min(100, s.zoom + it.zoomMais);
    if (it.limpa) this.limpar(alvo, it.limpa);
    if (it.zera) { alvo.recarga = {}; this.flutuar(alvo, 'PRONTO!', '#8dffb0', true); }
    if (inimigo) {
      if (it.interrompe && inimigo.carga) this.interromper(inimigo, 'Água benta na cara!'); else if (it.interrompe) s.mensagem += ' Ele não estava preparando nada, mas ficou molhado.';
      if (it.arremesso.familia && inimigo.def.familia === it.arremesso.familia) { const v = Math.round(inimigo.max * it.arremesso.dano * (inimigo.def.chefe ? 0.4 : 1)); inimigo.hp = Math.max(0, inimigo.hp - v); inimigo.apanhouEm = this.hora(); this.flutuar(inimigo, `-${v} SSSS!`, '#cfe3ff', true); if (inimigo.hp <= 0) inimigo.caiuEm = this.hora(); }
      if (this.conferirFim()) return;
    }
    s.mensagem += gratis ? ' (Mochila: não gastou a vez.)' : '';
    this.jogo.audio?.goleCafe(); this.desenharTela();
    // De graça: a vez continua com a mesma pessoa.
    if (gratis) { s.vezForcada = s.vez; this.agendar(() => this.novaVez(), 700); } else this.agendar(() => this.novaVez(), 900);
  }

  fugir() {
    const s = this.estado; if (!s || s.fase !== 'escolha' || !s.cfg.fugir) return;
    s.fase = 'resolvendo';
    if (Math.random() < (s.invadiu ? 0.85 : 0.65)) { s.mensagem = 'Octaviano grita “OLHA O RAPA!” e todo mundo corre. Inclusive quem não devia nada.'; this.desenharTela(); s.fugindo = true; this.agendar(() => this.encerrar('fuga'), 1000); return; }
    for (const a of s.aliados) { a.agiu = true; a.extra = 0; }
    s.mensagem = 'Gordão tentou correr. O resto do grupo esperou ele terminar de amarrar o tênis.'; this.desenharTela(); this.agendar(() => this.turnoInimigo(), 1100);
  }

  // ================= vez dos adversários =================
  turnoInimigo() {
    const s = this.estado;
    s.fase = 'resolvendo'; s.vezDeles = true; s.combo = 0;
    const avisos = [], perdeu = new Set();
    for (const e of this.deRe) {
      if (e.status.atordoado) { e.status.atordoado = 0; e.status.imune = 2; avisos.push(`${e.nome} está vendo estrelas e perde a vez.`); perdeu.add(e); if (e.carga) { e.carga = null; s.interrupcoes++; } }
      else if (e.status.confuso && Math.random() < 0.55) { avisos.push(`${e.nome} ficou confuso e brigou com um poste.`); perdeu.add(e); }
      else if (Math.random() < (e.def.tropeco || 0)) { avisos.push(`*hic!* — Onde eu tava mesmo? ${e.nome} perdeu o turno.`); perdeu.add(e); }
    }
    s.planos = s.planos.filter(p => p.e.hp > 0 && !perdeu.has(p.e));
    if (s.avisoFuria) { avisos.push(s.avisoFuria); s.avisoFuria = ''; }
    if (avisos.length) { s.mensagem = avisos.join(' '); this.desenharTela(); this.agendar(() => this.proximoAtaque(), 1250); } else this.proximoAtaque();
  }

  proximoAtaque() {
    const s = this.estado, plano = s.planos.shift();
    if (!plano) { this.fimDaRodada(); return; }
    const { e } = plano; if (e.hp <= 0) { this.proximoAtaque(); return; }
    if (plano.especial) { this.soltarEspecial(e, plano); return; }
    const area = plano.area && this.vivos.length > 1, alvo = this.alvoDoPlano({ ...plano, area: false });
    s.ataque = { e, area, alvos: area ? [...this.vivos] : [alvo], golpe: plano.golpe, finta: plano.finta };
    s.fase = 'aviso'; s.mensagem = area ? `${e.nome} prepara algo para TODO MUNDO...` : `${e.nome} encara ${alvo.nome}... espere o sinal verde!`;
    this.desenharTela();
    const [min, max] = e.def.aviso || [450, 1250], espera = min + Math.random() * (max - min);
    if (s.ataque.finta) this.agendar(() => this.fintar(), espera); else this.agendar(() => this.abrirJanela(), espera);
  }

  // Golpe especial. Os que machucam passam pelo desvio (que só tira uma parte); os outros acontecem direto.
  soltarEspecial(e, plano) {
    const s = this.estado, esp = ESPECIAIS[plano.especial]; e.carga = null; clima.lancar(s, plano.especial); mov.anunciar(s, e, esp); mov.somFaixa(this.jogo.audio); mov.clarao(s, '#b276ff', 420); s.clarao.forca = 0.4;
    this.jogo.tremerAte = performance.now() + 500; this.jogo.audio?.impacto?.();
    if (!esp.dano) {
      const msg = [`${esp.icone} ${esp.nome.toUpperCase()}!`, esp.texto];
      if (esp.invoca) for (const id of esp.invoca) if (this.deRe.length < 3 && !this.deRe.some(o => o.id === id)) this.invocar(id);
      if (esp.cura) for (const o of this.deRe) { const v = Math.round(o.max * esp.cura); o.hp = Math.min(o.max, o.hp + v); this.flutuar(o, `+${v}`, '#ff6a7a'); }
      if (esp.escudo) { e.escudo = Math.round(e.max * esp.escudo); e.quebradoPor = esp.quebradoPor; this.flutuar(e, `🛡️ ${e.escudo}`, '#cfe3ff', true); }
      if (esp.recarga) this.travarGolpes(esp.recarga);
      s.fase = 'resolvendo'; mov.golpear(s, e, { modo: 'apoio', icone: esp.icone }, esp.cura ? this.deRe : [e]); s.mensagem = msg.join(' ');
      this.desenharTela(); this.agendar(() => this.proximoAtaque(), 1500); return;
    }
    const alvos = this.alvosDoEspecial(esp, plano);
    s.ataque = { e, area: !!esp.area, alvos, golpe: esp.nome, finta: false, especial: esp };
    s.fase = 'aviso'; s.mensagem = `${esp.icone} ${esp.nome.toUpperCase()}! ${esp.area ? 'Em TODO MUNDO. ' : ''}Desvia no verde: dá para tirar só ${Math.round(esp.esquiva * 100)}% do estrago.`;
    this.desenharTela();
    this.agendar(() => this.abrirJanela(), 800 + Math.random() * 600);
  }
  invocar(id) {
    const s = this.estado, ocupado = this.deRe.map(o => [o.x, o.y].join()), lugar = LUGAR_INIMIGO[3].find(l => !ocupado.includes(l.join())) || LUGAR_INIMIGO[3][0];
    const novo = this.novoInimigo(id, s.inimigos.length, lugar, s.escalaDe(INIMIGOS[id]), s.cfg); novo.chegouEm = performance.now();
    s.inimigos.push(novo); this.flutuar(novo, 'CHEGOU!', '#ffb36b', true);
  }
  // Reunião e greve: os golpes com espera ficam travados.
  travarGolpes(rodadas) {
    for (const a of this.vivos) for (const id of this.rpg.golpes(a.id)) if (GOLPES[id]?.recarga) a.recarga[id] = Math.max(a.recarga[id] || 0, rodadas + 1);
  }

  // Falso sinal, laranja: quem aperta aqui caiu na pegadinha.
  fintar() {
    const s = this.estado; s.fase = 'finta'; s.mensagem = 'AGO... não, pera.'; this.desenharTela();
    this.agendar(() => { s.fase = 'aviso'; s.mensagem = 'Ele fingiu! Segura...'; this.desenharTela(); this.agendar(() => this.abrirJanela(), 300 + Math.random() * 650); }, 380, true);
  }

  abrirJanela() {
    const s = this.estado, { e, alvos } = s.ataque, st = alvos.reduce((t, a) => t + a.st.janela, 0) / alvos.length;
    s.fase = 'dodge'; s.mensagem = 'AGORA! Desvia!';
    const zonzo = alvos.some(a => a.status.zonzo > 0) ? REGRAS.zonzo : 1;
    s.janela = (e.def.janela || 530) * st * zonzo * (s.regra.janela || 1) * (e.status.cego ? 1.4 : 1) * (e.furia ? e.def.furia.janela : 1);
    s.janelaInicio = performance.now(); this.desenharTela();
    this.agendar(() => this.resolverEsquiva('atrasado'), s.janela, true);
  }

  desviar() {
    const s = this.estado;
    if (s.fase === 'dodge') this.resolverEsquiva(performance.now() - s.janelaInicio <= s.janela * 0.62 ? 'perfeito' : 'bom');
    else if (s.fase === 'finta') this.resolverEsquiva('enganado');
    else if (s.fase === 'aviso') this.resolverEsquiva('cedo');
  }

  resolverEsquiva(resultado) {
    const s = this.estado;
    if (!['aviso', 'finta', 'dodge'].includes(s.fase)) return;
    const { e, alvos, area, golpe, especial: esp } = s.ataque;
    // Sorte (Baralho, Chapéu): às vezes desvia sozinho de um golpe comum.
    if (!esp && alvos.length === 1 && resultado !== 'perfeito' && alvos[0].fx?.sorte && Math.random() < alvos[0].fx.sorte) { resultado = 'perfeito'; this.flutuar(alvos[0], 'SORTE!', '#ffd84a', true); }
    // Enraizado: o pé está preso, então nada de esquiva perfeita.
    if (resultado === 'perfeito' && alvos.some(a => a.status.raiz > 0)) { resultado = 'bom'; this.flutuar(alvos.find(a => a.status.raiz > 0), '🌱 PRESO!', '#c9a06a'); }
    // No especial, a esquiva perfeita só tira uma parte; a boa, metade disso.
    const parcial = esp ? (resultado === 'perfeito' ? 1 - esp.esquiva : resultado === 'bom' ? 1 - esp.esquiva / 2 : 1) : resultado === 'perfeito' ? 0 : resultado === 'bom' ? REGRAS.esquivaParcial : 1;
    s.fase = 'resolvendo';
    const largo = area || esp?.area || alvos.length > 1, estilo = { modo: e.def.colosso || largo ? 'onda' : 'corpo', marca: e.def.familia === 'vampiro' ? 'dente' : 'estrela', cor: esp ? '#c98bff' : '#ff8a5c', tipo: esp?.som ? 'chiado' : 'marra', grito: null };
    if (esp && !clima.temGolpe(s) && largo) Object.assign(estilo, { modo: 'chuva', icone: esp.icone });
    mov.golpear(s, e, estilo, alvos, { crit: !!esp }); s.animacao.inicio -= 110; s.contatoEm = performance.now() + s.animacao.contato - 110; // já vinha correndo durante o sinal
    if (parcial === 0) s.animacao.poupou = alvos; if (parcial < 1) for (const a of alvos) a.desviouEm = s.contatoEm - 130;
    let maior = 0;
    for (const a of alvos) {
      let dano = e.dano * (s.regra.forcaDeles || 1) * (0.87 + Math.random() * 0.26) * parcial * (esp ? esp.dano : area ? 0.62 : 1) * (1 - a.st.def);
      if ((area || esp?.area) && a.fx?.reduzArea) dano *= 1 - a.fx.reduzArea;
      if (esp?.som && a.fx?.resisteSom) dano *= 1 - a.fx.resisteSom;
      if (e.furia) dano *= e.def.furia.dano;
      if (e.status.fraquejo > 0) dano *= REGRAS.fraquejo;
      if (a.status.guarda) { dano *= 0.5; this.anotar(`guardou:${a.id}`); }
      if (a.status.marcado > 0) dano *= REGRAS.marcado;
      if (a.status.escudo && dano >= 1) { dano *= 0.5; a.status.escudo = 0; }
      dano = parcial ? Math.max(1, Math.round(dano)) : 0; maior = Math.max(maior, dano);
      if (dano >= a.hp && a.id === 'rodrigo' && !s.teimosiaUsada && (s.cfg.treino || this.rpg.tem('rodrigo', 'teimoso'))) { dano = a.hp - 1; s.teimosiaUsada = true; this.flutuar(a, 'PROTAGONISMO!', '#ffd84a', true); }
      if (dano >= a.hp && a.fx?.fenix && !a.renasceu) { a.renasceu = true; s.danoRecebido += a.hp; a.hp = Math.round(a.max * 0.3); a.status = {}; this.flutuar(a, { octaviano: 'MORTE FALSA!', gato: 'SETE VIDAS!' }[a.id] || 'GALINHA IMORTAL!', '#ffb36b', true); continue; }
      a.hp = Math.max(0, a.hp - dano); if (dano) a.apanhouEm = this.hora(); s.danoRecebido += dano;
      if (a.fx?.espinhos && dano > 1 && e.hp > 0) { const v = Math.max(1, Math.round(dano * a.fx.espinhos)); e.hp = Math.max(1, e.hp - v); this.flutuar(e, `-${v}`, '#ffd0b8'); }
      // Estado do especial: a esquiva perfeita escapa; nos de encanto, só quem levou em cheio pega.
      if (esp?.status && a.hp > 0 && (esp.esquiva >= 1 ? parcial === 1 : resultado !== 'perfeito')) for (const [k, n] of Object.entries(esp.status)) this.marcar(a, k, n);
      this.flutuar(a, resultado === 'perfeito' ? 'PERFEITO!' : `-${dano}`, resultado === 'perfeito' ? '#8dffb0' : '#ff9d8f', resultado === 'perfeito');
      if (e.def.carimba && parcial === 1 && a.hp > 0 && !a.fx?.imune?.has('praga') && Math.random() < e.def.carimba) { a.status.praga = 1; this.flutuar(a, '🦇 PRAGA!', '#c99bff', true); }
      const pg = e.def.pega; if (pg && parcial === 1 && !esp && a.hp > 0 && !a.status[pg.k] && Math.random() < pg.chance) this.marcar(a, pg.k, pg.rodadas);
      const en = e.def.encanto; if (en && parcial === 1 && a.hp > 0 && !en.imunes?.includes(a.id) && !a.fx?.imune?.has('encanto') && Math.random() < en.chance) { a.status.praga = en; this.flutuar(a, en.marca, '#ff9dc4', true); }
      // Vampiro recupera parte do que tirou. Desviar corta o lanche dele.
      const suga = esp ? esp.suga : e.def.suga;
      if (suga && dano > 1 && e.hp > 0 && e.hp < e.max) { if (a.fx?.antiSuga) this.flutuar(a, '🧄 NÃO SUGA!', '#e8f0c8', true); else { const v = Math.min(e.max - e.hp, Math.round(dano * suga)); e.hp += v; this.flutuar(e, `+${v}`, '#ff6a7a'); } }
      if (a.hp <= 0) { a.status = {}; a.recarga = {}; s.caidos++; }
    }
    // Gastou o fôlego no golpe (Tosse Real): fica de guarda aberta na rodada seguinte.
    if (esp?.abreSi && e.hp > 0) { e.status.aberto = Math.max(e.status.aberto || 0, esp.abreSi + 1); this.flutuar(e, '💥 SEM FÔLEGO!', '#ffd84a', true); }
    // Prova do reflexo: a esquiva perfeita devolve o golpe.
    if (resultado === 'perfeito' && e.hp > 0 && (s.regra.contra || alvos.some(x => x.fx?.contraPerfeito))) { const a = alvos.find(x => x.hp > 0 && x.fx?.contraPerfeito) || alvos.find(x => x.hp > 0), v = a && Math.round(a.st.atk * ((s.regra.contra || 0) + (a.fx?.contraPerfeito || 0))); if (v) { e.hp = Math.max(1, e.hp - v); e.apanhouEm = this.hora(); this.flutuar(e, `-${v} DEVOLVEU!`, '#ffe05a', true); if (e.carga) { e.carga.falta -= v; if (e.carga.falta <= 0) this.interromper(e, `${a.nome} cortou no reflexo!`); } } }
    const caiu = alvos.filter(a => a.hp <= 0 && (s.cfg.torre || a.id !== 'rodrigo')).map(a => a.nome);
    s.mensagem = {
      perfeito: `Esquiva PERFEITA! ${sortear(['A câmera pegou tudo.', 'Nem despenteou.', 'Parecia até ensaiado.', 'Octaviano quer repetir a cena.'])}`,
      bom: `Desviou em cima da hora. Só ${maior} de dano.`,
      cedo: `Cedo demais! “${golpe}”`, enganado: `Caiu na finta! “${golpe}”`, atrasado: `“${golpe}”`
    }[resultado] + (esp ? ` ${esp.texto}` : '') + (caiu.length ? ` ${caiu.join(' e ')} ${caiu.length > 1 ? 'caíram' : 'caiu'}!` : '');
    if (esp && resultado === 'perfeito') s.mensagem = `Esquiva PERFEITA! Mas ${esp.nome} ainda pegou de raspão. ${esp.texto}`;
    if (resultado === 'perfeito') { this.anotar('esquiva'); for (const a of alvos) this.anotar(`esquiva:${a.id}`); s.perfeitas++; this.focar(alvos[0], 1.08, 420); s.zoom = Math.min(100, s.zoom + Math.round(REGRAS.zoom.perfeito * alvos[0].st.zoom)); }
    if (resultado === 'bom') s.zoom = Math.min(100, s.zoom + REGRAS.zoom.desviou);
    this.noImpacto(() => { if (parcial < 1) this.jogo.audio?.esquiva(); else { mov.som(this.jogo.audio, estilo, false); this.jogo.vibrar?.(60); } if (esp) { this.jogo.audio?.impacto?.(); this.jogo.tremerAte = performance.now() + 380; } });
    if (parcial === 1 || esp) { mov.clarao(s, esp ? '#c98bff' : '#ff5a4a', 260, this.hora()); s.clarao.forca = esp ? 0.5 : 0.26; }
    if (this.conferirFim()) return;
    this.desenharTela(); this.agendar(() => this.proximoAtaque(), 820);
  }

  fimDaRodada() {
    const s = this.estado; s.rodada++; s.ataque = null; s.vezDeles = false; s.itemGratis = true;
    // Queimadura não derruba ninguém: deixa com 1, no mínimo.
    for (const a of this.vivos) if (a.status.queimado > 0) { const v = Math.min(a.hp - 1, Math.max(1, Math.round(a.max * REGRAS.queimado))); if (v > 0) { a.hp -= v; s.danoRecebido += v; this.flutuar(a, `🔥-${v}`, '#ffb36b'); } }
    for (const e of this.deRe) if (e.status.queimado > 0) { const v = Math.min(e.hp - 1, Math.max(1, Math.round(e.max * REGRAS.queimaInimigo * (e.def.chefe ? 0.5 : 1)))); if (v > 0) { e.hp -= v; this.flutuar(e, `🔥-${v}`, '#ffb36b'); } e.status.queimado--; }
    for (const a of this.vivos) if (a.status.erva > 0) { a.ervaIdade = Math.min(2, (a.ervaIdade ?? -1) + 1); const v = Math.min(a.hp - 1, Math.max(1, Math.round(a.max * REGRAS.erva[a.ervaIdade]))); if (v > 0) { a.hp -= v; s.danoRecebido += v; this.flutuar(a, `🌿-${v}`, '#9be07a'); } } else a.ervaIdade = undefined;
    for (const e of this.deRe) {
      if (e.status.erva > 0) { const v = Math.min(e.hp - 1, Math.round(e.max * REGRAS.ervaInimigo * (4 - e.status.erva) * (e.def.chefe ? 0.45 : 1))); if (v > 0) { e.hp -= v; this.flutuar(e, `🌿-${v}`, '#9be07a'); } e.status.erva--; }
      if (e.def.regenera && !(e.status.queimado > 0) && e.hp < e.max) { const v = Math.min(e.max - e.hp, Math.round(e.max * e.def.regenera)); e.hp += v; this.flutuar(e, `🍀+${v}`, '#ff6a7a'); }
    }
    if (s.regra.chuva) { clima.pulsar(s, 'chuva'); this.jogo.audio?.impacto?.(); }
    if (s.regra.chuva) for (const x of [...this.vivos, ...this.deRe]) { const v = Math.min(x.hp - 1, Math.round(x.max * s.regra.chuva * (x.def?.chefe ? 0.4 : 1))); if (v > 0) { x.hp -= v; if (!x.def) s.danoRecebido += v; this.flutuar(x, `🌧️-${v}`, '#a9d08a'); } }
    const juntos = s.aliados.reduce((t, a) => t + (a.hp > 0 ? a.fx?.regenGrupo || 0 : 0), 0);
    for (const a of this.vivos) if ((a.fx?.regen || juntos) && a.hp < a.max) this.recuperar(a, a.max * ((a.fx?.regen || 0) + juntos));
    for (const a of s.aliados) { a.agiu = a.hp <= 0; a.extra = 0; a.status.guarda = 0; for (const k of ['coragem', 'queimado', 'zonzo', 'chorando', 'erva', 'raiz', 'mofo', 'marcado']) if (a.status[k] > 0) a.status[k]--; for (const k in a.recarga) if (a.recarga[k] > 0) a.recarga[k]--; }
    for (const e of s.inimigos) for (const k of ['aberto', 'confuso', 'cego', 'fraquejo', 'imune']) if (e.status[k] > 0) e.status[k]--;
    for (const e of s.inimigos) if (e.enjoo && --e.enjoo.rodadas <= 0) e.enjoo = null;
    s.moralUsada = s.micoUsado = false;
    if (s.regra.limite && s.rodada > s.regra.limite) { s.semTempo = true; this.decidir('derrota'); return; }
    if (s.regra.eclipse && s.rodada % s.regra.eclipse === 1) clima.pulsar(s, 'eclipse');
    if (s.regra.eclipse && s.rodada % s.regra.eclipse === 1) for (const e of this.deRe) if (!e.def.parte) { const t = Object.keys(TIPOS).sort(() => Math.random() - 0.5); e.def = { ...e.def, fraco: t.slice(0, 2), resiste: t[2] }; for (const k of Object.keys(this.rpg.d.feitos)) if (k.startsWith(`tipo_${e.id}_`)) delete this.rpg.d.feitos[k]; this.flutuar(e, '🌘 MUDOU!', '#c9b6ff'); }
    let aviso = ''; const dono = this.deRe.find(e => e.def.invasor);
    if (dono && s.rodada >= dono.sai) { this.tirarInvasor(dono); aviso = 'O Dono olha o relógio, suspira e sai pela parede. Ele volta.'; }
    else if (s.cfg.invasor && !s.invadiu && s.rodada >= s.cfg.invasor.rodada) { this.chegarInvasor(); aviso = `O DONO DA TORRE entrou na sala! Ele fica ${s.cfg.invasor.fica} rodadas. Fujam, aguentem ou batam: a vida que ele perder não volta.`; }
    this.planejar();
    if (aviso) { s.fase = 'resolvendo'; s.mensagem = aviso; this.desenharTela(); this.agendar(() => this.abrirRodada(), 2400); return; }
    this.abrirRodada();
  }
  // Começo da rodada: se alguém tem tela no lugar da cabeça, ela liga antes de o grupo agir.
  abrirRodada() {
    const s = this.estado, canal = this.sintonizar(); if (!canal) { this.novaVez(); return; }
    s.fase = 'resolvendo'; s.mensagem = canal; this.desenharTela(); this.agendar(() => this.novaVez(), 1500);
  }

  // Cabeça de TV (Zelington): a tela liga num canal no começo da rodada. Devolve o recado, se ligou.
  sintonizar() {
    const s = this.estado, z = this.vivos.find(a => a.fx?.tela); if (!z) return '';
    const canal = sortear(CANAIS.filter(c => c !== s.canal)); s.canal = canal; z.canal = canal.icone; z.pessoa = { ...z.pessoa, canal: canal.id }; this.flutuar(z, `${canal.icone} ${canal.nome}!`, '#8df0ff', true); this.jogo.audio?.ruido?.(0.16, 4200, 0.1);
    if (canal.id === 'desenho') for (const x of this.vivos) if (x.hp < x.max) this.recuperar(x, x.max * 0.05);
    if (canal.id === 'futebol') for (const x of this.vivos) x.status.coragem = Math.max(x.status.coragem || 0, 1);
    if (canal.id === 'chuvisco') for (const e of this.deRe) e.status.cego = Math.max(e.status.cego || 0, 1);
    if (canal.id === 'novela') { const e = sortear(this.deRe.filter(o => !o.def.parte)); if (e) e.status.confuso = Math.max(e.status.confuso || 0, 1); }
    if (canal.id === 'filme') s.zoom = Math.min(100, s.zoom + 18);
    return `📺 ${canal.texto}`;
  }

  // ================= fim da luta =================
  // Vitória tem prioridade. Assim que `fim` é marcado, nenhum golpe ou relógio atrasado muda o resultado.
  conferirFim() {
    const s = this.estado; if (s.fim) return true;
    const chefe = s.boss && s.inimigos.find(e => e.id === s.cfg.boss);
    if (chefe && chefe.hp <= 0 && chefe.def.forma2 && !chefe.segunda) { this.levantarDeNovo(chefe); return true; }
    if (chefe ? chefe.hp <= 0 : !this.deRe.some(e => !e.def.invasor)) this.decidir('vitoria');
    // Na história, sem o Gordão não tem filme. Na torre, a luta só acaba quando não sobra ninguém de pé.
    else if (s.cfg.torre ? !this.vivos.length : s.aliados.find(a => a.id === 'rodrigo').hp <= 0) this.decidir('derrota');
    return !!s.fim;
  }

  // Segunda forma (Filipo de noite): enche a vida e troca de roupa. O grupo respira enquanto ele lê o contrato.
  levantarDeNovo(e) {
    const s = this.estado, f = e.def.forma2; e.segunda = true; e.def = { ...e.def, ...f, forma2: null }; e.nome = f.nome; e.max = Math.round(e.max * f.vida); e.hp = e.max; e.dano *= f.dano; e.tam = f.tam || e.tam;
    Object.assign(e, { status: {}, furia: false, carga: null, enjoo: null, vezes: {}, escudo: 0, espIdx: 0, proxEsp: s.rodada + 1, caiuEm: 0, pessoa: { ...e.pessoa, skin: f.skin } });
    for (const k of Object.keys(this.rpg.d.feitos)) if (k.startsWith(`tipo_${e.id}_`)) delete this.rpg.d.feitos[k];
    s.fase = 'resolvendo'; s.titulo = f.nome.toUpperCase(); s.mensagem = f.aviso; s.planos = s.planos.filter(p => p.e !== e); mov.clarao(s, '#fff6d8', 700); this.jogo.tremerAte = performance.now() + 900; this.focar(e, 1.3, 1800);
    this.jogo.audio?.impacto?.(); for (const x of this.vivos) this.recuperar(x, x.max * 0.25); this.flutuar(e, 'CLÁUSULA 9!', '#ffd84a', true); this.desenharTela(); clearTimeout(this.timer); this.agendar(() => this.novaVez(), 3400, true);
  }

  decidir(fim) {
    const s = this.estado, j = this.jogo, rpg = this.rpg; if (s.fim) return;
    s.fim = fim; s.fase = 'fim'; clearTimeout(this.timer); this.guardarInvasor(); s.cfg.motivo = s.semTempo ? 'tempo' : fim;
    if (!s.cfg.treino) for (const a of s.aliados) if (!a.apoio) rpg.d.hp[a.id] = Math.max(fim === 'vitoria' ? REGRAS.recuperaCaido : 0.3, a.hp / a.max);
    let premio = null;
    if (fim === 'vitoria') {
      s.nota = this.avaliar(); this.anotar(`nota:${s.nota.letra}`); premio = this.premiar(); s.cfg.aoVencer?.();
      s.mensagem = s.boss ? `${(s.inimigos.find(e => e.id === s.cfg.boss) || { nome: 'A dupla' }).nome} não aguenta mais. VITÓRIA!` : 'O caminho está livre. VITÓRIA!';
    } else {
      if (s.cfg.contador) j.flags[s.cfg.contador] = (j.flags[s.cfg.contador] || 0) + 1;
      s.mensagem = s.semTempo ? 'A luz apaga. A biblioteca fechou com vocês dentro.' : s.cfg.torre ? 'Ninguém ficou de pé. A torre agradece a visita.' : 'Gordão caiu! Sem protagonista, não tem filme...';
    }
    j.salvarProgresso(); this.desenharTela();
    const luta = s;
    setTimeout(() => { if (this.estado === luta) this.mostrarResultado(fim, premio); }, 1150 + Math.max(0, (s.contatoEm || 0) - performance.now()));
  }

  // Nota da luta, de C a S: dano levado, gente caída, esquivas perfeitas, especiais cortados e rapidez.
  avaliar() {
    const s = this.estado, forca = Math.max(...s.inimigos.map(e => e.def.forca || 1)), par = REGRAS.par[s.boss ? 'chefe' : forca >= 3 ? 'mini' : forca >= 2 ? 'forte' : 'comum'];
    const levou = s.danoRecebido / Math.max(1, s.hpTotal), pontos = 100 - 70 * levou - 14 * s.caidos + Math.min(15, 3 * s.perfeitas) + Math.min(16, 8 * s.interrupcoes) - 5 * Math.max(0, s.rodada - par);
    const letra = pontos >= 88 ? 'S' : pontos >= 72 ? 'A' : pontos >= 52 ? 'B' : 'C';
    const motivos = [s.caidos ? `${s.caidos} caí${s.caidos > 1 ? 'ram' : 'u'}` : 'ninguém caiu', `${Math.round(levou * 100)}% de dano levado`, s.perfeitas && `${s.perfeitas} esquiva${s.perfeitas > 1 ? 's' : ''} perfeita${s.perfeitas > 1 ? 's' : ''}`, s.interrupcoes && `${s.interrupcoes} especia${s.interrupcoes > 1 ? 'is cortados' : 'l cortado'}`, `${s.rodada} rodada${s.rodada > 1 ? 's' : ''}`].filter(Boolean);
    return { letra, motivos, mult: { S: 1.3, A: 1.15, B: 1, C: 1 }[letra] };
  }

  premiar() {
    const s = this.estado, rpg = this.rpg, j = this.jogo, entre = v => Array.isArray(v) ? v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1)) : v || 0, nota = s.nota || { mult: 1, letra: 'B' };
    const bonus = (1 + Math.min(0.3, s.perfeitas * 0.05)) * nota.mult;
    const { ganho: xp, subiu } = rpg.ganharXP(Math.round(s.inimigos.reduce((t, e) => t + (e.def.invasor && e.hp > 0 ? 0 : e.def.xp), 0) * bonus));
    const contos = rpg.ganharContos(Math.round(s.inimigos.reduce((t, e) => t + entre(e.def.contos), 0) * nota.mult), true) + rpg.ganharContos(s.furtado);
    const itens = [], trofeus = [];
    for (const e of s.inimigos) if (e.def.drop && Math.random() < e.def.drop[1]) { const [id, n] = e.def.drop; if (ITENS[id].tipo === 'equip' && rpg.temItem(id)) continue; const q = n > 1 ? n : 1; rpg.dar(id, q); if (ITENS[id].tipo === 'equip' && (e.def.forca || 1) >= 3) trofeus.push(id); else itens.push(`${ITENS[id].icone} ${ITENS[id].nome}${q > 1 ? ` x${q}` : ''}`); }
    // Nota S ou A em luta forte rende um achado da mochila.
    const forca = Math.max(...s.inimigos.map(e => e.def.forca || 1));
    if (!s.cfg.treino && (nota.letra === 'S' || (nota.letra === 'A' && forca >= 2)) && Math.random() < (forca >= 3 ? 1 : 0.45)) { const id = sortear(forca >= 3 ? ['energetico', 'agua_benta', 'chiclete', 'pomada', 'pf', 'guarana'] : ['cafe', 'coxinha', 'chiclete', 'pomada', 'amendoim']); rpg.dar(id, 1); itens.push(`${ITENS[id].icone} ${ITENS[id].nome} (nota ${nota.letra})`); }
    // Primeira vitória contra um chefe: ponto de malandragem extra.
    let ponto = false; if (s.boss && !s.cfg.treino && !s.cfg.torre && rpg.primeiraVez(`chefe_${s.cfg.boss}_${j.capitulo}`)) { rpg.d.pontos++; ponto = true; }
    const saideira = rpg.efeitoGrupo('saideira'); if (saideira) rpg.curarGrupo(saideira);
    const torre = s.cfg.aoPremiar?.(s, nota) || null;
    return { torre, xp, contos, itens, trofeus, ponto, nota, subiu, nivel: rpg.d.nivel, perfeitas: s.perfeitas, comboMax: s.comboMax };
  }

  mostrarResultado(fim, premio) {
    const s = this.estado, j = this.jogo;
    if (fim === 'vitoria') {
      j.audio?.vitoriaBatalha();
      j.ui.mostrarVitoria(s, premio, () => this.encerrar('vitoria'));
      return;
    }
    if (s.cfg.treino) { j.ui.mostrarDerrota({ treino: true }, () => this.encerrar('revanche')); return; }
    if (s.cfg.torre) { j.audio?.derrota?.(); this.encerrar('derrota'); return; } // a torre tem a própria tela de queda
    const perda = Math.round(this.rpg.d.contos * 0.25), custo = s.boss ? 25 : 12;
    j.audio?.derrota?.();
    j.ui.mostrarDerrota({ boss: s.boss, perda, custo, pode: this.rpg.d.contos >= custo, contos: this.rpg.d.contos }, escolha => {
      if (escolha === 'revanche') { this.rpg.ganharContos(-custo); for (const id of this.rpg.ativos) this.rpg.d.hp[id] = 0.75; j.salvarProgresso(); this.encerrar('revanche'); return; }
      this.rpg.ganharContos(-perda); this.encerrar('derrota');
    });
  }

  encerrar(resultado) {
    const s = this.estado, j = this.jogo; if (!s) return;
    clearTimeout(this.timer); cancelAnimationFrame(this.raf);
    if (resultado === 'fuga') this.guardarInvasor();
    if (resultado === 'fuga') for (const a of s.aliados) if (!a.apoio) this.rpg.d.hp[a.id] = Math.max(0.1, a.hp / a.max);
    this.ultimaRodada = this.estado?.rodada; this.estado = null; this.tela = null; this.alvo = null; j.aguardarAvanco = null; j.ui.limpar();
    j.controlesVisiveis(true); this.liberar();
    if (resultado !== 'revanche') { j.audio?.setCena(j.cena.musica); j.salvarProgresso(); j.atualizarHUD(); }
    if (resultado === 'derrota' && !s.cfg.torre) j.acordarEmCasa();
    s.cfg.resolver(resultado);
  }

  // ================= entrada =================
  tecla(tecla) {
    if (this.opcoes) { const op = /^[1-9]$/.test(tecla) && this.opcoes[Number(tecla) - 1]; if (op) this.escolher(op.acao); return true; }
    const s = this.estado; if (!s) return false;
    if (s.fim) { if (['e', ' ', 'enter'].includes(tecla)) j_avancar(this.jogo); return true; }
    if (s.fase === 'comando' && (JOGOS[s.comando.tipo] ? JOGOS[s.comando.tipo].setas?.includes(SETAS[tecla]) : ['setas', 'memoria', 'sintonia', 'pergunta'].includes(s.comando.tipo)) && SETAS[tecla]) { this.seta(SETAS[tecla]); return true; }
    if (['e', ' ', 'enter'].includes(tecla)) { if (['escolha', 'moral'].includes(s.fase)) this.tela?.confirmar(); else this.apertar(); return true; }
    if (s.fase === 'moral') { if (/^[1-9]$/.test(tecla)) this.tela?.atalho(Number(tecla)); return true; }
    if (s.fase === 'escolha') {
      if (/^[1-9]$/.test(tecla)) this.tela?.atalho(Number(tecla));
      else if (tecla === 'escape') this.tela?.voltar();
      else if (tecla === 'tab' || tecla === 'q') { const livres = s.aliados.map((a, i) => i).filter(i => s.aliados[i].hp > 0 && !s.aliados[i].agiu); this.escolherVez(livres[(livres.indexOf(s.vez) + 1) % livres.length]); }
      else if (['arrowleft', 'a', 'arrowright', 'd'].includes(tecla)) { const v = this.deRe, i = v.findIndex(e => e.uid === s.alvo), p = ['arrowright', 'd'].includes(tecla) ? 1 : -1; this.mirar(v[(i + p + v.length) % v.length].uid); }
    }
    return true;
  }
  // Soltou a tecla ou o botão: a agulha para. Um toque curto ainda dá um empurrãozinho.
  soltar(tecla) { const c = this.estado?.comando; if (['e', ' ', 'enter'].includes(tecla)) { this.largar(); return; } if (c?.tipo !== 'sintonia') return; const k = { esquerda: -1, direita: 1 }[SETAS[tecla] || tecla]; if (k && c.dir === k) c.dirAte = performance.now() + 60; }
  // Tirou o dedo (ou a tecla) nos minijogos de segurar.
  largar() { const s = this.estado, c = s?.comando, J = c && JOGOS[c.tipo]; if (s?.fase === 'comando' && J?.solta?.(c, performance.now() - c.inicio)) this.resolverComando(false); }
  arrastar(x) { const c = this.estado?.comando; if (this.estado?.fase === 'comando' && c?.tipo === 'sintonia') { c.dedo = x; c.dir = 0; } }
  toque() { if (!this.estado) return false; if (this.estado.fim) j_avancar(this.jogo); else this.apertar(); return true; }

  // ================= palco =================
  loop() {
    if (!this.estado) return;
    const agora = performance.now(), s = this.estado, c = s.comando;
    if (s.fase === 'comando' && c) {
      const t = (agora - c.inicio) / c.ritmo, dt = Math.min(50, agora - (c.ultimo || agora)) / 1000; c.ultimo = agora;
      c.pos = c.tipo === 'barra' ? 0.04 + 0.92 * (t <= 0.5 ? t * 2 : Math.max(0, 1 - t) * 2) : Math.min(1, t);
      if (c.tipo === 'corte') c.pos = 0.02 + 0.96 * Math.min(1, t);
      if (c.tipo === 'colarinho' && c.servindo) c.nivel = Math.min(1.05, ((agora - c.servindo) / 1700) ** 1.45);
      if (c.tipo === 'sintonia') {
        // O sinal anda devagar. O jogador segura ◀ ▶ ou arrasta o ponteiro com o dedo.
        c.zona = 0.5 + Math.sin(c.fase + (agora - c.inicio) / 640) * 0.28; 
        if (agora > c.dirAte) c.dir = 0;
        const quer = c.dedo != null ? Math.max(-1.6, Math.min(1.6, (c.dedo - c.agulha) * 9)) : c.dir * 0.95; c.vel += (quer - c.vel) * Math.min(1, dt * 12);
        const falta = c.zona - c.agulha, perto = Math.abs(falta) <= c.larg * 1.15; // dentro do sinal, o próprio sinal ajuda a segurar
        c.agulha = Math.max(0, Math.min(1, c.agulha + c.vel * dt + (perto ? falta * c.ima * dt : -Math.sign(falta) * 0.05 * dt))); if (agora - c.inicio > 600) { c.visto++; if (Math.abs(c.agulha - c.zona) <= c.larg) c.dentro++; }
      }
      const anda = JOGOS[c.tipo]?.passo?.(c, dt, agora - c.inicio); if (anda) { this.resolverComando(false); }
      const fim = !anda && (t >= 1 || (c.tipo === 'colarinho' && c.nivel >= 1) || (c.tipo === 'corte' && t >= 1));
      if (anda) { /* o minijogo acabou sozinho */ } else if (fim) this.resolverComando(!['ritmo', 'mastigar', 'sintonia', 'corte'].includes(c.tipo)); else this.tela?.animarComando(s, agora);
    }
    if (s.comando?.fim) this.tela?.animarComando(s, agora);
    if (!(s.parada && agora > s.parada[0] && agora < s.parada[1])) this.desenharPalco(agora);
    this.raf = requestAnimationFrame(() => this.loop());
  }

  desenharPalco(agora) {
    const canvas = this.tela?.palco, s = this.estado;
    if (!canvas?.isConnected || !s) return;
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, u = Math.min(h / 314, w / 500), sp = this.jogo.sprites;
    // Tela larga demais deixava os dois lados longe: aproxima todo mundo do meio, sem mexer no celular em pé.
    const perto = s.inimigos.some(e => e.def.colosso) ? 1 : Math.min(1, 860 * u / w); for (const q of [...s.aliados, ...s.inimigos]) if (!q.def?.parte && !q.def?.colosso) { if (q.x !== q.xTela) q.xBase = q.x; q.xTela = q.x = 0.5 + (q.xBase - 0.5) * perto; }
    c.save(); c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    const furia = s.inimigos.some(e => e.furia && e.hp > 0);
    if (furia || agora < this.jogo.tremerAte) c.translate((Math.random() - 0.5) * 5 * u, (Math.random() - 0.5) * 4 * u);
    const cam = s.camera, tc = cam ? (agora - cam.inicio) / cam.dura : 1;
    if (tc < 1) { const k = 1 + (cam.forca - 1) * Math.sin(Math.min(1, tc * 1.15) * Math.PI) ** 0.7 || 1; c.translate(cam.x * w, cam.y * h); c.scale(k, k); c.translate(-cam.x * w, -cam.y * h); }
    const fundo = (s.cfg.palco && this.jogo.fundos[s.cfg.palco]) || this.jogo.palcoAtual();
    if (fundo) { const k = Math.max(w / fundo.width, h / fundo.height); c.drawImage(fundo, (w - fundo.width * k) / 2, h - fundo.height * k * 0.98, fundo.width * k, fundo.height * k); }
    else { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#40566b'); g.addColorStop(1, '#16212d'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    if (s.cfg.tinta) { c.fillStyle = s.cfg.tinta; c.fillRect(0, 0, w, h); }
    if (s.cfg.noite) this.desenharNoite(c, w, h, u, agora);
    c.fillStyle = 'rgba(7,11,22,.38)'; c.fillRect(0, 0, w, h);
    clima.desenharFundo(c, s, w, h, u, agora);

    const gigante = s.inimigos.find(e => e.def.colosso); if (gigante) this.desenharColosso(c, gigante, w, h, u, agora); // antes de tudo: as etiquetas das partes ficam por cima
    const bonecos = [...s.aliados.map(a => ({ q: a, aliado: true })), ...s.inimigos.filter(e => e.hp > 0 || agora - (e.caiuEm || 0) < mov.TEMPO_CAIDO(e)).map(e => ({ q: e }))].sort((a, b) => a.q.y - b.q.y);
    const corre = bonecos.findIndex(b => b.q === s.animacao?.de && s.animacao.estilo.modo === 'corpo' && agora < s.animacao.inicio + s.animacao.dura); if (corre >= 0) bonecos.push(...bonecos.splice(corre, 1)); // quem ataca passa na frente
    for (const { q, aliado } of bonecos) {
      const borda = (aliado ? 30 : 46) * u, x0 = Math.max(borda, Math.min(w - borda, q.x * w)), y0 = q.y * h, tam = (aliado ? (q.id === 'rodrigo' ? 96 : q.id === 'gato' ? 52 : 88) : q.tam) * u;
      const p = mov.pose(s, q, aliado, x0, y0, tam, w, h, u, agora), x = x0 + p.dx, y = y0 + p.chao;
      c.globalAlpha = 1;
      const grandao = !!(q.def?.colosso || q.def?.parte);
      if (!grandao) {
      mov.sombra(c, x, y, tam, p, u);
      if (q.def?.aura && q.hp > 0) { const g = c.createRadialGradient(x, y - tam * 0.35, 2, x, y - tam * 0.35, tam * 0.75); g.addColorStop(0, q.def.aura + '66'); g.addColorStop(1, q.def.aura + '00'); c.globalAlpha *= 0.75 + Math.sin(agora / 350 + q.x * 9) * 0.25; c.fillStyle = g; c.fillRect(x - tam, y - tam * 1.15, tam * 2, tam * 1.4); c.globalAlpha = 1; }
      if (aliado && s.fase === 'escolha' && this.atual === q) { c.strokeStyle = '#ffce66'; c.lineWidth = 3 * u; c.beginPath(); c.ellipse(x, y + 3 * u, tam * 0.42 + Math.sin(agora / 160) * 3 * u, 11 * u, 0, 0, 7); c.stroke(); }
      if (s.ataque && ['aviso', 'finta', 'dodge'].includes(s.fase) && s.ataque.alvos.includes(q)) { c.strokeStyle = s.fase === 'dodge' ? '#6dffa8' : '#ff8a5c'; c.lineWidth = 3 * u; c.beginPath(); c.ellipse(x, y + 3 * u, tam * 0.46, 12 * u, 0, 0, 7); c.stroke(); }
      mov.boneco(c, sp, q, aliado, x, y + p.dy, tam, p, u, agora, s);
      if (p.caido) { c.font = `${16 * u}px system-ui`; c.textAlign = 'center'; c.fillText('💫', x + Math.sin(agora / 200) * 12 * u, y - 34 * u); }
      else if (aliado && s.animacao?.de !== q) mov.detalhe(c, q, x, y, tam, u, agora);
      }
      if (!grandao) clima.desenharEstados(c, q, x, y, tam, u, agora);
      const alto = grandao ? y - 6 * u : y - tam - 10 * u;
      if (grandao && q.hp > 0) { const alvo = q.uid === s.alvo; c.font = `800 ${10 * u}px system-ui`; c.textAlign = 'center'; const n = q.def.parte ? q.nome : 'Corpo', lw = c.measureText(n).width + 8 * u, nx = Math.max(lw / 2 + 2 * u, Math.min(w - lw / 2 - 2 * u, x)); c.fillStyle = alvo ? '#ffce66' : '#0b1018c0'; c.fillRect(nx - lw / 2, alto + 9 * u + (q.carga ? 9 * u : 0), lw, 13 * u); c.fillStyle = alvo ? '#18202d' : '#fff'; c.fillText(n, nx, alto + 19 * u + (q.carga ? 9 * u : 0)); }
      if (!aliado && q.hp > 0) {
        const lw = 76 * u; c.fillStyle = '#0b1018d0'; c.fillRect(x - lw / 2 - 2 * u, alto - 2 * u, lw + 4 * u, 9 * u); c.fillStyle = '#5a1f1f'; c.fillRect(x - lw / 2, alto, lw, 5 * u); c.fillStyle = s.regra.escuro ? '#4a4668' : q.furia ? '#ff5a3c' : '#f2a03d'; const alvoV = agora < (q.apanhouEm || 0) ? q.hpVisto ?? q.hp : q.hp; q.hpVisto = q.hpVisto == null || alvoV > q.hpVisto ? alvoV : Math.max(alvoV, q.hpVisto - q.max * 0.012); if (!s.regra.escuro) { const cheia = c.fillStyle; c.fillStyle = '#fff2c0'; c.fillRect(x - lw / 2, alto, lw * Math.min(1, q.hpVisto / q.max), 5 * u); c.fillStyle = cheia; }
        c.fillRect(x - lw / 2, alto, s.regra.escuro ? lw : lw * (agora < (q.apanhouEm || 0) ? q.hpVisto : q.hp) / q.max, 5 * u); // no apagão, a vida fica escondida
        if (q.escudo > 0) { c.fillStyle = '#cfe3ffcc'; c.fillRect(x - lw / 2, alto, Math.min(lw, lw * q.escudo / q.max * 3), 5 * u); }
        if (q.carga) { const k = Math.max(0, q.carga.falta / q.carga.total), pisca = 0.75 + Math.sin(agora / 110) * 0.25; c.fillStyle = '#0b1018d0'; c.fillRect(x - lw / 2 - 2 * u, alto + 8 * u, lw + 4 * u, 8 * u); c.fillStyle = `rgba(178,118,255,${pisca})`; c.fillRect(x - lw / 2, alto + 10 * u, lw * k, 4 * u); }
        if (q.uid === s.alvo && this.deRe.length > 1 && ['escolha', 'comando'].includes(s.fase)) { c.fillStyle = '#ffce66'; const t = alto - 18 * u + Math.sin(agora / 170) * 3 * u; c.beginPath(); c.moveTo(x - 8 * u, t); c.lineTo(x + 8 * u, t); c.lineTo(x, t + 10 * u); c.fill(); }
      }
      const marcas = [q.canal, q.embalo > 0 && `🔥${q.embalo}`, q.fx?.provoca && !q.status.guarda && '🛡️', q.status.guarda && '🗿', q.status.escudo && '📒', q.status.coragem > 0 && '🥃', q.status.praga && (q.status.praga.icone || '🦇'), q.def?.loop && !q.riscado && '🔁', q.status.aberto > 0 && '💥', q.status.cego > 0 && '🔦', q.status.confuso > 0 && '❓', q.status.atordoado && '💫', q.status.fraquejo > 0 && '📋', q.burocracia > 0 && `📄${q.burocracia}`, q.enjoo && `🥱${TIPOS[q.enjoo.tipo].icone}`, q.furia && '🔥', q.status.queimado > 0 && '♨️', q.status.zonzo > 0 && '😵', q.status.chorando > 0 && '😭', q.status.preso && '🐻', q.escudo > 0 && '🛡️', q.status.erva > 0 && '🌿', q.status.raiz > 0 && '🌱', q.status.mofo > 0 && '🍄', q.status.marcado > 0 && '🎯', ...(q.def?.mods || []).map(k => MODIFICADORES[k].icone)].filter(Boolean).join('');
      if (marcas && q.hp > 0) { c.font = `bold ${14 * u}px system-ui`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(marcas, x, alto - (aliado ? 2 : 6) * u); }
    }
    clima.desenharFrente(c, s, w, h, u, agora); clima.desenharGolpe(c, s, w, h, u, agora); mov.desenharFx(c, s, w, h, u, agora);
    if (['escolha', 'comando', 'resolvendo', 'moral'].includes(s.fase) && !s.vezDeles) for (const e of this.deRe) this.desenharIntencao(c, e, w, h, u);
    if (furia) { c.fillStyle = `rgba(230,35,35,${0.07 + Math.sin(agora / 60) * 0.03})`; c.fillRect(0, 0, w, h); }

    s.flutuantes = s.flutuantes.filter(f => agora - f.inicio < 1100);
    c.textAlign = 'center';
    for (const f of s.flutuantes) {
      const t = agora - f.inicio; if (t < 0) continue;
      const alto = (f.onde.tam || 90) * u, x = Math.max(70 * u, Math.min(w - 70 * u, f.onde.x * w)), y = Math.max(40 * u, f.onde.y * h - alto * 0.7 - t * 0.04 * u);
      c.globalAlpha = Math.min(1, (1100 - t) / 400); c.font = `900 ${(f.grande ? 25 : 20) * u}px 'DM Mono', monospace`; c.lineWidth = 4 * u; c.strokeStyle = '#101722'; c.strokeText(f.texto, x, y); c.fillStyle = f.cor; c.fillText(f.texto, x, y);
      if (f.balao && t < 900) { c.font = `bold ${12 * u}px system-ui`; const lw = c.measureText(f.balao).width + 16 * u, bx = Math.max(lw / 2 + 4, Math.min(w - lw / 2 - 4, x)); c.fillStyle = '#fffbe8'; c.fillRect(bx - lw / 2, y - 46 * u, lw, 21 * u); c.fillStyle = '#18202d'; c.fillText(f.balao, bx, y - 31 * u); }
      c.globalAlpha = 1;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    clima.desenharCartaz(c, s, w, h, u, agora);
    if (s.combo > 1 && ['escolha', 'comando', 'resolvendo'].includes(s.fase)) { c.textAlign = 'right'; c.font = `900 ${17 * u}px 'DM Mono', monospace`; c.lineWidth = 4 * u; c.strokeStyle = '#101722'; const t = `BRODERAGEM x${s.combo}`; c.strokeText(t, w - 14 * u, 26 * u); c.fillStyle = '#ffd84a'; c.fillText(t, w - 14 * u, 26 * u); }
    mov.desenharClarao(c, s, w, h, u, agora); mov.desenharFaixa(c, s, w, h, u, agora, this);
    c.restore();
  }

  // Colosso: uma imagem só com quatro camadas lado a lado (corpo, cabeça, braço-escudo, braço forte). Cada camada balança sozinha.
  // Também atualiza a posição de cada parte no palco, para a mira e os números ficarem no lugar certo.
  desenharColosso(c, q, w, h, u, agora) {
    const s = this.estado, img = this.jogo.fundos?.[q.def.arte], S = Math.min(h * 0.86, w * 0.56), x0 = Math.min(w * 0.75 - S / 2, w - S - 4 * u), y0 = h * 0.985 - S, L = img ? img.height : 0;
    const PONTO = { corpo: [0.5, 0.72], cabeca: [0.5, 0.37], bracoE: [0.15, 0.56], bracoD: [0.85, 0.5] }, partes = Object.fromEntries(s.inimigos.filter(e => e.def.parte).map(e => [e.def.parte, e]));
    for (const e of [q, ...Object.values(partes)]) { const p = PONTO[e.def.parte || 'corpo']; e.x = (x0 + p[0] * S) / w; e.y = (y0 + p[1] * S) / h; }
    q.balaoX = x0 + S * 0.05; // ao lado da cabeça: em cima, o título da luta tapava no celular
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x0 + S / 2, y0 + S * 0.965, S * 0.34, S * 0.05, 0, 0, 7); c.fill(); if (!img) return;
    const morre = q.hp <= 0 ? Math.min(1, (agora - q.caiuEm) / 700) : 0, ta = s.animacao?.de === q ? agora - s.animacao.inicio : -1, ataca = ta > 0 && ta < 520 ? Math.sin(ta / 520 * Math.PI) : 0;
    [['bracoE', 2], ['corpo', 0], ['bracoD', 3], ['cabeca', 1]].forEach(([k, i]) => {
      const e = k === 'corpo' ? q : partes[k], some = e.hp <= 0 && k !== 'corpo' ? Math.min(1, (agora - (e.caiuEm || 0)) / 700) : 0; if (some >= 1) return;
      const doi = agora >= e.apanhouEm && agora - e.apanhouEm < 260, f = { corpo: 0, cabeca: 1.1, bracoE: 2.2, bracoD: 3.6 }[k], dy = Math.sin(agora / 520 + f) * (k === 'corpo' ? 1 : 3) * u + some * S * 0.3 + morre * S * 0.2, dx = (doi ? Math.sin(agora * 0.1) * 6 * u : 0) - ataca * 26 * u;
      c.save(); c.globalAlpha = (1 - some) * (1 - morre) * (doi && Math.floor(agora / 45) % 2 ? 0.45 : 1);
      if (k === 'bracoD' && ataca) { c.translate(x0 + S * 0.72, y0 + S * 0.42); c.rotate(-ataca * 0.5); c.translate(-x0 - S * 0.72, -y0 - S * 0.42); }
      c.drawImage(img, i * L, 0, L, L, x0 + dx, y0 + dy, S, S); c.restore();
    });
  }
  // Noite na torre: escurece, põe a lua e umas estrelas que piscam.
  desenharNoite(c, w, h, u, agora) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(18,10,64,.72)'); g.addColorStop(1, 'rgba(24,14,60,.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (this.estado.cfg.eventos?.some(e => ['luaCheia', 'eclipse', 'insonia', 'silencio'].includes(e))) return; // estes já trazem o próprio céu
    const x = w * 0.5, y = h * 0.24, r = 24 * u, l = c.createRadialGradient(x, y, r * 0.5, x, y, r * 4); l.addColorStop(0, 'rgba(255,240,190,.45)'); l.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = l; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#e6cf94'; for (const [a, b, k] of [[-0.3, -0.2, 0.22], [0.35, 0.1, 0.16], [-0.05, 0.42, 0.13]]) { c.beginPath(); c.arc(x + a * r, y + b * r, k * r, 0, 7); c.fill(); }
    for (let i = 0; i < 22; i++) { const q = (i * 0.618) % 1, z = (i * 0.377) % 1; c.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(agora / 500 + i * 2)})`; c.fillRect(q * w, z * h * 0.42, 2 * u, 2 * u); }
  }
  // Balão em cima do adversário: o que ele vai fazer e em quem.
  desenharIntencao(c, e, w, h, u) {
    const borda = 46 * u, planos = this.planosDe(e), tonto = !!e.status.atordoado; if (!planos.length) return;
    const pedacos = tonto ? ['💫'] : planos.flatMap(p => p.especial ? ['⚠️', ESPECIAIS[p.especial].icone, ...(ESPECIAIS[p.especial].dano === undefined || !ESPECIAIS[p.especial].dano ? [] : p.area ? ['TODOS'] : ESPECIAIS[p.especial].alvos > 1 ? [`x${ESPECIAIS[p.especial].alvos}`] : [this.alvoDoPlano(p)])] : p.area ? ['💥', 'TODOS'] : [e.def.encanto ? '💘' : e.def.carimba ? '🦇' : e.furia ? '🔥' : '👊', this.alvoDoPlano(p)]);
    const L = 22 * u, larg = p => p === 'TODOS' ? 42 * u : /^x\d/.test(p) ? 24 * u : typeof p === 'string' ? 17 * u : L, total = pedacos.reduce((t, p) => t + larg(p) + 2 * u, 8 * u);
    const x = Math.max(total / 2 + 4 * u, Math.min(w - total / 2 - 4 * u, Math.max(borda, Math.min(w - borda, e.def.colosso ? e.balaoX : e.x * w)))), y = e.def.colosso ? h * 0.27 : Math.max(30 * u, e.y * h - e.tam * u - 62 * u + (e.status.aberto > 0 || e.enjoo || e.furia ? -4 * u : 0)), alt = 27 * u;
    const esp = planos.find(p => p.especial);
    c.fillStyle = tonto ? '#dfe6f0' : esp ? '#e6d2ff' : planos.some(p => p.area) ? '#ffd0b8' : '#fffbe8'; c.strokeStyle = esp ? '#7b3fd6' : '#18202d'; c.lineWidth = (esp ? 3 : 2) * u;
    c.beginPath(); c.roundRect(x - total / 2, y, total, alt, 7 * u); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 5 * u, y + alt); c.lineTo(x + 5 * u, y + alt); c.lineTo(x, y + alt + 6 * u); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; let px = x - total / 2 + 5 * u;
    for (const p of pedacos) {
      const l = larg(p);
      if (typeof p === 'string') { c.fillStyle = '#18202d'; c.font = `900 ${(p === 'TODOS' || /^x\d/.test(p) ? 11 : 14) * u}px system-ui`; c.fillText(p, px + l / 2, y + alt / 2 + u); }
      else { const r = this.rosto(p.id, { id: p.id }); if (r) c.drawImage(r, px, y + (alt - L) / 2, L, L); c.strokeStyle = '#18202d'; c.lineWidth = 1.5 * u; c.strokeRect(px, y + (alt - L) / 2, L, L); }
      px += l + 2 * u;
    }
    // Nome do golpe especial em cima do balão.
    if (esp && !tonto) { const nome = ESPECIAIS[esp.especial].nome.toUpperCase(); c.font = `900 ${11 * u}px system-ui`; const lw = c.measureText(nome).width + 12 * u, nx = Math.max(lw / 2 + 4 * u, Math.min(w - lw / 2 - 4 * u, x)); c.fillStyle = '#7b3fd6'; c.beginPath(); c.roundRect(nx - lw / 2, y - 17 * u, lw, 15 * u, 4 * u); c.fill(); c.fillStyle = '#fff'; c.fillText(nome, nx, y - 9 * u); }
    c.textBaseline = 'alphabetic';
  }
  // Rosto grande da faixa de golpe forte.
  retratoGrande(q) {
    const id = q.pessoa?.spriteId || q.id, roupa = this.jogo.sprites.skinDe?.(q.pessoa) || '', k = `${id}${roupa}${artePronta(roupa)}`; this.grandes ||= {}; if (this.grandes[k]) return this.grandes[k];
    const t = document.createElement('canvas'); t.width = t.height = 256; this.jogo.sprites.retrato(t, q.pessoa || { id }, EXPRESSAO[id] || 'neutro');
    return t.getContext('2d').getImageData(128, 128, 1, 1).data[3] ? this.grandes[k] = t : null;
  }
  // Rostinho de quem está na luta, desenhado uma vez só.
  rosto(id, pessoa) {
    this.rostos ||= {}; if (id.startsWith('t_')) id = pessoa.spriteId || id; const roupa = this.jogo.sprites.skinDe?.(pessoa) || ''; id += roupa + artePronta(roupa); if (this.rostos[id]) return this.rostos[id];
    const t = document.createElement('canvas'); t.width = t.height = 64; this.jogo.sprites.retrato(t, pessoa, 'neutro');
    // Folha ainda baixando: não guarda o quadro vazio.
    if (!t.getContext('2d').getImageData(32, 32, 1, 1).data[3]) return t;
    return this.rostos[id] = t;
  }
}

function j_avancar(jogo) { if (jogo.aguardarAvanco) { const fn = jogo.aguardarAvanco; jogo.aguardarAvanco = null; fn(); } else jogo.ui.acionarPrincipal(); }
export { REGRAS, TIPOS };
