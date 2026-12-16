// Executor de eventos roteirizados em JSON, sem cenas codificadas no motor.
export class ExecutorCutscene {
  constructor(jogo) { this.jogo = jogo; this.pulada = false; this.resolverEspera = null; }
  pular() { this.pulada = true; this.resolverEspera?.(); this.resolverEspera = null; this.jogo.aguardarAvanco?.(); }
  async executar(acoes = []) {
    this.pulada = false; this.jogo.cutsceneAtiva = true; this.jogo.emCutscene = true; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = true; this.jogo.bloqueadoEntrada = true;
    try {
      for (const acao of acoes) {
        if (this.pulada) break;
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
          case 'set_flag': if (acao.chave === 'cafeinado') { this.jogo.cafeinado = !!acao.valor; this.jogo.atualizarHUD(); } break;
          case 'som': if (acao.nome === 'gole_cafe') this.jogo.audio?.goleCafe(); break;
          case 'musica': this.jogo.audio?.setCena(acao.cena); break;
        }
      }
    } finally {
      this.jogo.barrasCinema = false; this.jogo.recAtivo = false; this.jogo.textoCinema = '';
      this.jogo.aguardarAvanco = null; this.jogo.dialogoAtivo = false; this.jogo.cutsceneAtiva = false;
      this.jogo.emCutscene = false; this.jogo.cutsceneAtiva = false; this.jogo.dialogoAtivo = false; this.jogo.bloqueado = false; this.jogo.bloqueadoEntrada = false; this.jogo.teclas.clear();
      for (const p of [this.jogo.jogador, ...this.jogo.npcs]) { p.destino = null; p.aoChegar = null; p.animacao = 'parado'; p.seguraCaneca = false; }
      this.jogo.historia = [{ t: performance.now(), x: this.jogo.jogador.x, y: this.jogo.jogador.y }];
    }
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
    pessoa.animacao = 'parado'; pessoa.seguraCaneca = false; pessoa.emote = '';
  }
}
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
