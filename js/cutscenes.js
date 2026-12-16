// Executor de eventos roteirizados em JSON, sem cenas codificadas no motor.
export class ExecutorCutscene {
  constructor(jogo) { this.jogo = jogo; }
  async executar(acoes = []) {
    this.jogo.emCutscene = true;
    for (const acao of acoes) {
      switch (acao.acao) {
        case 'barras_cinema': this.jogo.barrasCinema = acao.valor; break;
        case 'rec_piscando': this.jogo.recAtivo = acao.valor; break;
        case 'fade_texto': await this.fade(acao.texto, acao.duracao || 1000); break;
        case 'esperar': await esperar(acao.duracao || 0); break;
        case 'tremer_tela': await this.tremer(acao.duracao || 350); break;
        case 'fala': await this.falar(acao); break;
        case 'mover_npc': await this.mover(acao.personagem, acao.x, acao.y); break;
        case 'mover_personagem': await this.mover('rodrigo', acao.x, acao.y); break;
        case 'animacao': await this.animar(acao); break;
        case 'som': if (acao.nome === 'gole_cafe') this.jogo.audio?.goleCafe(); break;
        case 'musica': this.jogo.audio?.setCena(acao.cena); break;
      }
    }
    this.jogo.emCutscene = false;
  }
  async falar(acao) {
    const personagem = this.jogo.encontrarPersonagem(acao.personagem);
    const chavePaleta = personagem?.palette || (acao.personagem === 'rodrigo' ? 'rodrigo' : acao.personagem);
    await new Promise(resolve => {
      const avancar = () => { this.jogo.ui.limpar(); resolve(); };
      const retrato = this.jogo.ui.mostrarDialogo(acao.nome || personagem?.name || 'Narrador', acao.texto, avancar, this.jogo.dados.dialogoPaleta[chavePaleta]);
      const ator = personagem || this.jogo.dados.personagens[acao.personagem];
      const expressao = this.jogo.sprites.expressao(ator, acao.texto, personagem?.animacao);
      if (personagem) personagem.expressaoAtual = `retrato_${expressao}`;
      this.jogo.sprites.retrato(retrato, ator, expressao, ator?.look);
      this.jogo.audio?.voz(chavePaleta);
      this.jogo.aguardarAvanco = avancar;
    });
    this.jogo.aguardarAvanco = null;
    if (personagem) personagem.expressaoAtual = '';
  }
  async fade(texto, duracao) { this.jogo.textoCinema = texto; await esperar(duracao); this.jogo.textoCinema = ''; }
  async tremer(duracao) { this.jogo.tremerAte = performance.now() + duracao; await esperar(duracao); }
  async mover(id, x, y) {
    const pessoa = this.jogo.encontrarPersonagem(id); if (!pessoa) return;
    pessoa.destino = { x, y };
    await new Promise(resolve => { pessoa.aoChegar = resolve; });
  }
  async animar(acao) {
    const pessoa = this.jogo.encontrarPersonagem(acao.personagem); if (!pessoa) return;
    pessoa.animacao = acao.nome;
    if (acao.nome === 'tomar_cafe') pessoa.seguraCaneca = true;
    await esperar(acao.duracao || 500);
    pessoa.animacao = 'parado'; pessoa.seguraCaneca = false;
  }
}
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
