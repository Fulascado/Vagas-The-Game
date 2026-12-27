// Executor de eventos roteirizados em JSON, sem cenas codificadas no motor.
import { conhecer } from './nomes.js?v=44';
import { ITENS, MEMBROS, MAX_GRUPO } from './dados.js?v=44';

const SONS = { gole_cafe: 'goleCafe', campainha: 'campainha', nargas: 'nargas', miado: 'miado', chave: 'chaveBanheiro', descarga: 'descarga', latido: 'latido', telefone: 'telefone', moeda: 'moeda', equipar: 'tocarSomEquipar', motor: 'motor', vitoria: 'vitoriaBatalha', violao: 'violao', pum: 'pum', mugido: 'mugido', corneta: 'corneta' };

export class ExecutorCutscene {
  constructor(jogo) { this.jogo = jogo; this.pulada = false; this.resolverEspera = null; }
  pular() { this.pulada = true; this.resolverEspera?.(); this.resolverEspera = null; this.jogo.aguardarAvanco?.(); }
  // `aoTerminar` roda no fim, mesmo que a cena seja pulada.
  async executar(acoes = [], aoTerminar = null) {
    this.proxima = null; this.interrompida = false;
    this.pulada = false; this.jogo.cutsceneAtiva = true; this.jogo.emCutscene = true; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    try {
      await this.rodar(acoes);
    } finally {
      this.jogo.barrasCinema = false; this.jogo.recAtivo = false; this.jogo.textoCinema = '';
      this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.cutsceneAtiva = false;
      this.jogo.emCutscene = false; this.jogo.cutsceneAtiva = false; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = false; this.jogo.bloqueadoEntrada = false; this.jogo.teclas.clear();
      for (const p of [this.jogo.jogador, ...this.jogo.npcs]) { p.destino = null; p.aoChegar = null; p.animacao = p.animacaoBase || 'parado'; p.seguraCaneca = false; }
      this.jogo.reiniciarTrilha();
    }
    // Perdeu uma luta no meio da cena: o resto não acontece e o grupo acorda em casa.
    if (this.interrompida) return;
    aoTerminar?.(); this.jogo.sincronizarCena();
    if (this.proxima) this.jogo.trocarCena(this.proxima.cena || this.proxima, this.proxima.spawn || null);
  }

  async rodar(acoes = []) {
    for (const acao of acoes) {
      if (this.interrompida) return;
      // Pular só corta a encenação: posições, flags, prêmios, escolhas e troca de cena continuam valendo.
      if (this.pulada && !OBRIGATORIAS.includes(acao.acao)) { this.proxima = this.aplicarDireto(acao) || this.proxima; continue; }
      switch (acao.acao) {
        case 'barras_cinema': this.jogo.barrasCinema = acao.valor; break;
        case 'rec_piscando': this.jogo.recAtivo = acao.valor; break;
        case 'cinema': await this.cinema(acao); break;
        case 'panorama': await this.jogo.panorama(acao); this.travar(); break;
        case 'fade_texto': await this.fade(acao.texto, acao.duracao || 1000); break;
        case 'esperar': await this.aguardar(acao.duracao || 0); break;
        case 'tremer_tela': await this.tremer(acao.duracao || 350); break;
        case 'fala': await this.falar(acao); break;
        case 'mover_npc': await this.mover(acao.personagem, acao.x, acao.y); break;
        case 'mover_personagem': await this.mover('rodrigo', acao.x, acao.y); break;
        case 'animacao': await this.animar(acao); break;
        case 'painel_amigos': await this.mostrarPainelAmigos(); break;
        case 'mostrar_reels': await this.mostrarReels(acao); break;
        case 'conclusao_capitulo': await this.jogo.mostrarConclusaoCapitulo(); break;
        case 'som': this.jogo.audio?.[SONS[acao.nome] || acao.nome]?.(acao.valor); break;
        case 'escolha': await this.escolher(acao); break;
        case 'ficha': await this.ficha(acao); break;
        case 'se': await this.rodar((Array.isArray(acao.flag) ? acao.flag : [acao.flag]).every(f => this.condicao(f)) ? acao.entao : acao.senao); break;
        case 'sortear': { let r = Math.random() * acao.opcoes.reduce((t, o) => t + (o.peso || 1), 0); await this.rodar(acao.opcoes.find(o => (r -= o.peso || 1) <= 0)?.acoes); break; }
        case 'batalha': await this.batalha(acao); break;
        case 'minigame': await this.minigame(acao); break;
        case 'loja': await this.jogo.abrirLoja(acao.id); this.travar(); break;
        case 'torre': await this.jogo.torre?.abrir(acao.tela); this.travar(); break;
        case 'hub': await this.jogo.abrirHub(); this.travar(); break;
        case 'entrar_grupo': await this.entrarNoGrupo(acao.personagem); break;
        default: this.proxima = this.aplicarDireto(acao) || this.proxima;
      }
    }
  }

  // Telas abertas no meio da cena destravam o jogo ao fechar; aqui a cena retoma o controle.
  travar() { if (this.jogo.cutsceneAtiva) this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true; }

  // 'flag', '!flag', 'item:coxinha', 'contos:20' ou 'ativo:danilo'
  condicao(c) {
    const j = this.jogo;
    if (c.startsWith('!')) return !this.condicao(c.slice(1));
    const [tipo, valor] = c.split(':');
    if (valor === undefined) return !!j.flags[c];
    if (tipo === 'item') return j.rpg.qtd(valor) > 0;
    if (tipo === 'contos') return j.rpg.d.contos >= Number(valor);
    if (tipo === 'ativo') return j.rpg.d.ativos.includes(valor);
    if (tipo === 'equipe') return j.rpg.d.equipe.includes(valor);
    return false;
  }

  async escolher(acao) {
    const j = this.jogo, opcoes = acao.opcoes.filter(o => !o.se || [].concat(o.se).every(c => this.condicao(c)));
    j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; j.aguardarAvanco = null;
    const ator = j.encontrarPersonagem(acao.personagem) || { ...(j.dados.personagens[acao.personagem] || {}), id: acao.personagem };
    const i = await new Promise(resolve => {
      const retrato = j.ui.mostrarEscolhas(acao.nome || ator.name || 'Escolha', acao.texto, opcoes, resolve);
      j.sprites.retrato(retrato, ator, acao.expressao || j.sprites.expressao(ator, acao.texto)); j.audio?.voz(ator.palette || acao.personagem);
    });
    j.ui.limpar(); j.dialogoAtivo = false; this.pulada = false;
    await this.rodar(opcoes[i]?.acoes);
  }

  // O Gordão quase descobre que está em um filme: as provas sobem a desconfiança, e a conclusão dele derruba.
  async ficha(acao) {
    const j = this.jogo; j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; j.aguardarAvanco = null; j.teclas?.clear?.();
    const op = await new Promise(resolve => { const rosto = j.ui.mostrarFicha(acao, resolve, j.audio); const pinta = e => j.sprites.retrato(rosto, { id: 'rodrigo', spriteId: 'rodrigo', faceId: 'rodrigo' }, e); pinta('confuso'); j.ui.aoMudarFicha = pinta; });
    j.ui.limpar(); j.dialogoAtivo = false; this.travar(); this.pulada = false;
    if (acao.chave) { j.flags[`ficha_${acao.chave}`] = true; j.salvarProgresso?.(); }
    await this.rodar(op?.acoes); await this.rodar(acao.depois);
  }

  async batalha(acao) {
    const j = this.jogo;
    const r = await j.combate.lutar({ inimigos: acao.inimigos, titulo: acao.titulo, mensagem: acao.mensagem, boss: acao.boss, musica: acao.musica, aleatorio: acao.aleatorio, treino: acao.treino, fugir: acao.fugir, contador: acao.contador,
      aoVencer: () => { for (const f of acao.flagsVitoria || []) j.flags[f] = true; } });
    this.pulada = false;
    if (r === 'derrota') { this.interrompida = true; return; }
    this.travar(); await this.rodar(r === 'vitoria' ? acao.vitoria : acao.fuga);
  }

  async minigame(acao) {
    const r = await this.jogo.jogarMinigame(acao.id, acao.arg); this.travar(); this.pulada = false;
    this.ultimo = r; await this.rodar(r?.venceu ? (r.nota > 0.85 && acao.perfeito) || acao.venceu : acao.perdeu); await this.rodar(acao.depois);
  }

  // Cena de tela cheia (data/cinema.json). Pular a fita não pula a conversa que vem depois dela.
  async cinema(acao) { await this.jogo.passarCena(acao.id); this.travar(); }

  async entrarNoGrupo(id) {
    const j = this.jogo, m = MEMBROS[id]; if (!m || j.rpg.d.equipe.includes(id)) return;
    const onde = j.rpg.entrar(id);
    j.audio?.vitoriaBatalha(); j.salvarProgresso();
    if (onde === 'ativo') j.recarregarGrupo();
    j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const ok = () => { j.ui.limpar(); j.aguardarAvanco = null; j.dialogoAtivo = false; this.travar(); resolve(); };
      const tela = j.ui.mostrarNovoMembro(id, onde, MAX_GRUPO, ok); j.sprites.retrato(tela, { id }, 'neutro'); j.aguardarAvanco = ok;
    });
    j.atualizarHUD();
  }
  // Efeito final de uma ação, sem animação. Devolve a próxima cena, se houver.
  aplicarDireto(acao) {
    const p = acao.acao === 'mover_personagem' ? this.jogo.jogador : this.jogo.encontrarPersonagem(acao.personagem);
    switch (acao.acao) {
      case 'mover_personagem':
      case 'mover_npc': if (p) { p.x = acao.x; p.y = acao.y; p.destino = null; } break;
      case 'teleportar': this.jogo.teleportar(acao); break;
      case 'spawn_npc': if (p) p.visible = acao.visivel !== false; break;
      case 'cinema': this.jogo.marcarCena(acao.id); break;
      case 'sincronizar': this.jogo.sincronizarCena(); break;
      case 'posicionar': if (p) { p.x = acao.x; p.y = acao.y; p.destino = null; } break;
      case 'direcao': if (p) p.direcao = { x: { esquerda: -1, direita: 1 }[acao.valor] || 0, y: { cima: -1, baixo: 1 }[acao.valor] || 0 }; break;
      case 'set_follower': if (p) { p.follower = !!acao.valor; if (p.follower) p.interactable = false; } break;
      case 'set_flag':
        this.jogo.flags[acao.chave] = !!acao.valor;
        this.jogo.salvarProgresso();
        if (acao.chave === 'cafeinado') this.jogo.cafeinado = !!acao.valor;
        this.jogo.atualizarHUD();
        break;
      case 'entrar_grupo': if (this.jogo.rpg.entrar(acao.personagem) === 'ativo') this.jogo.recarregarGrupo(); break;
      case 'premio': this.jogo.recompensar(acao); break;
      case 'premio_unico': if (this.jogo.rpg.primeiraVez(acao.chave)) this.jogo.recompensar(acao); break;
      case 'tirar_item': this.jogo.rpg.dar(acao.item, -(acao.qtd || 1)); this.jogo.salvarProgresso(); this.jogo.atualizarHUD(); break;
      case 'curar': this.jogo.rpg.curarGrupo(acao.valor ?? 1); this.jogo.salvarProgresso(); this.jogo.atualizarHUD(); break;
      case 'cansar': for (const id of this.jogo.rpg.d.ativos) this.jogo.rpg.d.hp[id] = Math.max(0.15, this.jogo.rpg.vida(id) - acao.valor); this.jogo.salvarProgresso(); this.jogo.atualizarHUD(); break;
      case 'aviso': this.jogo.mostrarAviso(acao.texto, 3600); break;
      case 'musica': this.jogo.audio?.setCena(acao.cena); break;
      case 'tela_transicao': this.jogo.mostrarTransicao(acao.titulo, acao.texto); break;
      case 'trocar_cena': return acao.spawn ? { cena: acao.cena, spawn: acao.spawn } : acao.cena;
      case 'se': { let cena = null; for (const a of ([].concat(acao.flag).every(f => this.condicao(f)) ? acao.entao : acao.senao) || []) cena = this.aplicarDireto(a) || cena; return cena; }
    }
    return null;
  }
  // Quem é da turma mas ficou em casa continua dando palpite, por mensagem de áudio.
  nomeAusente(id) { const n = this.jogo.dados.personagens[id]?.name; return !n ? 'Narrador' : this.jogo.rpg.d.equipe.includes(id) && id !== 'rodrigo' && !this.jogo.cena?.todosPresentes ? `${n} (áudio no grupo)` : n; }
  async falar(acao) {
    const personagem = this.jogo.encontrarPersonagem(acao.personagem);
    if (!/\?/.test(acao.nome || '')) conhecer(this.jogo, acao.personagem); // quem falou já disse quem é
    const chavePaleta = personagem?.palette || (acao.personagem === 'rodrigo' ? 'rodrigo' : acao.personagem);
    this.jogo.dialogoAtivo = true; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const avancar = () => { this.jogo.ui.limpar(); this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.cutsceneAtiva; resolve(); };
      const retrato = this.jogo.ui.mostrarDialogo(acao.nome || personagem?.name || this.nomeAusente(acao.personagem), acao.texto, avancar, this.jogo.dados.dialogoPaleta[chavePaleta]);
      const ator = personagem || this.jogo.dados.personagens[acao.personagem];
      const expressao = acao.expressao || this.jogo.sprites.expressao(ator, acao.texto, personagem?.animacao);
      if (personagem) personagem.expressaoAtual = expressao;
      this.jogo.sprites.retrato(retrato, ator, expressao, ator?.look);
      this.jogo.definirEmote(personagem, acao.emote, performance.now(), 1800);
      this.jogo.audio?.voz(chavePaleta);
      this.jogo.aguardarAvanco = avancar;
    });
    this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.cutsceneAtiva; this.jogo.bloqueadoEntrada = this.jogo.cutsceneAtiva;
    if (personagem) personagem.expressaoAtual = '';
  }
  async aguardar(duracao) {
    await new Promise(resolve => { const timer = setTimeout(resolve, duracao); this.resolverEspera = () => { clearTimeout(timer); resolve(); }; });
    this.resolverEspera = null;
  }
  async fade(texto, duracao) { this.jogo.textoCinema = texto; await this.aguardar(duracao); this.jogo.textoCinema = ''; }
  async tremer(duracao) { this.jogo.tremerAte = performance.now() + duracao; await this.aguardar(duracao); }
  async mover(id, x, y) {
    const pessoa = this.jogo.encontrarPersonagem(id); if (!pessoa) return;
    pessoa.destino = { x, y };
    await new Promise(resolve => {
      let pronto = false;
      const terminar = forcar => { if (pronto) return; pronto = true; clearTimeout(timer); this.resolverEspera = null; if (forcar) { pessoa.x = x; pessoa.y = y; } pessoa.destino = null; pessoa.aoChegar = null; resolve(); };
      const timer = setTimeout(() => terminar(true), 2500);
      this.resolverEspera = () => terminar(true);
      pessoa.aoChegar = () => terminar(false);
      if (this.pulada) terminar(true);
      const encerrar = pessoa.aoChegar;
      pessoa.aoChegar = () => { this.resolverEspera = null; encerrar(); };
    });
  }
  async animar(acao) {
    const pessoa = this.jogo.encontrarPersonagem(acao.personagem); if (!pessoa) return;
    pessoa.animacao = acao.nome;
    if (acao.nome === 'tomar_cafe') pessoa.seguraCaneca = true;
    if (acao.nome === 'coçar_bumbum') pessoa.emote = '...';
    await this.aguardar(acao.duracao || 500);
    pessoa.animacao = pessoa.animacaoBase || 'parado'; pessoa.seguraCaneca = false; pessoa.emote = '';
  }
  async mostrarPainelAmigos() {
    this.jogo.dialogoAtivo = true; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const fechar = () => { this.jogo.ui.limpar(); this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.cutsceneAtiva; this.jogo.bloqueadoEntrada = this.jogo.cutsceneAtiva; resolve(); };
      this.jogo.ui.mostrarPainelAmigos(fechar, this.jogo.rpg.d.equipe, this.jogo.flags); this.jogo.aguardarAvanco = fechar;
    });
  }
  async mostrarReels(acao) {
    this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const fechar = () => { this.jogo.ui.limpar(); this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = this.jogo.cutsceneAtiva; resolve(); };
      this.jogo.ui.mostrarReels(acao.texto || 'Reels recebido no banheiro', fechar); this.jogo.aguardarAvanco = fechar;
    });
  }
}

// Estas sempre acontecem, mesmo quando a cena é pulada.
const OBRIGATORIAS = ['conclusao_capitulo', 'escolha', 'batalha', 'minigame', 'loja', 'hub', 'torre', 'se', 'sortear', 'entrar_grupo'];
