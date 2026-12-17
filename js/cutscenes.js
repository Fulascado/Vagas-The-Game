// Executor de eventos roteirizados em JSON, sem cenas codificadas no motor.
export class ExecutorCutscene {
  constructor(jogo) { this.jogo = jogo; this.pulada = false; this.resolverEspera = null; }
  pular() { this.pulada = true; this.resolverEspera?.(); this.resolverEspera = null; this.jogo.aguardarAvanco?.(); }
  // `aoTerminar` roda no fim, mesmo que a cena seja pulada.
  async executar(acoes = [], aoTerminar = null) {
    let proximaCena = null;
    this.pulada = false; this.jogo.cutsceneAtiva = true; this.jogo.emCutscene = true; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    try {
      for (const acao of acoes) {
        // Pular só corta a encenação: posições, flags e troca de cena continuam valendo.
        if (this.pulada && acao.acao !== 'conclusao_capitulo') { proximaCena = this.aplicarDireto(acao) || proximaCena; continue; }
        switch (acao.acao) {
          case 'barras_cinema': this.jogo.barrasCinema = acao.valor; break;
          case 'rec_piscando': this.jogo.recAtivo = acao.valor; break;
          case 'fade_texto': await this.fade(acao.texto, acao.duracao || 1000); break;
          case 'esperar': await this.aguardar(acao.duracao || 0); break;
          case 'tremer_tela': await this.tremer(acao.duracao || 350); break;
          case 'fala': await this.falar(acao); break;
          case 'mover_npc': await this.mover(acao.personagem, acao.x, acao.y); break;
          case 'mover_personagem': await this.mover('rodrigo', acao.x, acao.y); break;
          case 'animacao': await this.animar(acao); break;
          case 'painel_amigos': await this.mostrarPainelAmigos(); break;
          case 'mostrar_reels': await this.mostrarReels(acao); break;
          case 'equipar_item': await this.equiparItem(acao); break;
          case 'conclusao_capitulo': await this.jogo.mostrarConclusaoCap2(); break;
          case 'som':
            if (acao.nome === 'gole_cafe') this.jogo.audio?.goleCafe();
            if (acao.nome === 'campainha') this.jogo.audio?.campainha();
            if (acao.nome === 'nargas') this.jogo.audio?.nargas();
            if (acao.nome === 'miado') this.jogo.audio?.miado();
            if (acao.nome === 'chave') this.jogo.audio?.chaveBanheiro();
            if (acao.nome === 'descarga') this.jogo.audio?.descarga();
            break;
          default: proximaCena = this.aplicarDireto(acao) || proximaCena;
        }
      }
    } finally {
      this.jogo.barrasCinema = false; this.jogo.recAtivo = false; this.jogo.textoCinema = '';
      this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.cutsceneAtiva = false;
      this.jogo.emCutscene = false; this.jogo.cutsceneAtiva = false; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = false; this.jogo.bloqueadoEntrada = false; this.jogo.teclas.clear();
      for (const p of [this.jogo.jogador, ...this.jogo.npcs]) { p.destino = null; p.aoChegar = null; p.animacao = p.animacaoBase || 'parado'; p.seguraCaneca = false; }
      this.jogo.reiniciarTrilha();
    }
    aoTerminar?.();
    if (proximaCena) this.jogo.trocarCena(proximaCena);
  }
  // Efeito final de uma ação, sem animação. Devolve a próxima cena, se houver.
  aplicarDireto(acao) {
    const p = acao.acao === 'mover_personagem' ? this.jogo.jogador : this.jogo.encontrarPersonagem(acao.personagem);
    switch (acao.acao) {
      case 'mover_personagem':
      case 'mover_npc': if (p) { p.x = acao.x; p.y = acao.y; p.destino = null; } break;
      case 'teleportar': this.jogo.teleportar(acao); break;
      case 'equipar_item': this.jogo.save.equipado = acao.nome; this.jogo.salvarProgressoCap2(); this.jogo.atualizarHUD(); break;
      case 'spawn_npc': if (p) p.visible = acao.visivel !== false; break;
      case 'set_follower': if (p) { p.follower = !!acao.valor; if (p.follower) p.interactable = false; } break;
      case 'set_flag':
        this.jogo.flags[acao.chave] = !!acao.valor;
        this.jogo.salvarProgressoCap2?.();
        if (acao.chave === 'cafeinado') this.jogo.cafeinado = !!acao.valor;
        this.jogo.atualizarHUD();
        break;
      case 'set_team':
        if (acao.personagem && !this.jogo.save.equipe.includes(acao.personagem)) this.jogo.save.equipe.push(acao.personagem);
        this.jogo.salvarProgressoCap2?.();
        break;
      case 'add_item':
        this.jogo.save.inventario ||= [];
        if (acao.item && !this.jogo.save.inventario.includes(acao.item)) this.jogo.save.inventario.push(acao.item);
        this.jogo.salvarProgressoCap2?.();
        break;
      case 'add_points': this.jogo.pontos += Math.max(0, Number(acao.valor) || 0); this.jogo.salvarPontos?.(); this.jogo.atualizarHUD(); break;
      case 'musica': this.jogo.audio?.setCena(acao.cena); break;
      case 'tela_transicao': this.jogo.mostrarTransicao(acao.titulo, acao.texto); break;
      case 'trocar_cena': return acao.cena;
    }
    return null;
  }
  async falar(acao) {
    const personagem = this.jogo.encontrarPersonagem(acao.personagem);
    const chavePaleta = personagem?.palette || (acao.personagem === 'rodrigo' ? 'rodrigo' : acao.personagem);
    this.jogo.dialogoAtivo = true; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const avancar = () => { this.jogo.ui.limpar(); this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.cutsceneAtiva; resolve(); };
      const retrato = this.jogo.ui.mostrarDialogo(acao.nome || personagem?.name || 'Narrador', acao.texto, avancar, this.jogo.dados.dialogoPaleta[chavePaleta]);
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
      this.jogo.ui.mostrarPainelAmigos(fechar, { danilo: this.jogo.save.equipe.includes('danilo') }); this.jogo.aguardarAvanco = fechar;
    });
  }
  async mostrarReels(acao) {
    this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => {
      const fechar = () => { this.jogo.ui.limpar(); this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = this.jogo.bloqueadoEntrada = this.jogo.cutsceneAtiva; resolve(); };
      this.jogo.ui.mostrarReels(acao.texto || 'Reels recebido no banheiro', fechar); this.jogo.aguardarAvanco = fechar;
    });
  }
  async equiparItem(acao) {
    this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true;
    await new Promise(resolve => this.jogo.ui.mostrarItemEquipavel(acao.nome, acao.descricao, () => {
      this.jogo.save.equipado = acao.nome; this.jogo.salvarProgressoCap2?.(); this.jogo.atualizarHUD();
      this.jogo.ui.limpar(); this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = this.jogo.cutsceneAtiva; resolve();
    }));
  }
}
