// Eventos aleatórios do mapa da cidade. Os textos e as escolhas ficam em data/mundo.json, na lista `eventos`.
// `passos`: quanto o grupo anda (em pixels do mapa) entre um evento e outro. `pausa`: tempo mínimo, em segundos. A cidade tem 960 de largura.
export const FREQUENCIAS = {
  raros: { nome: 'Raros', passos: [8500, 12500], pausa: 300 },
  normal: { nome: 'De vez em quando', passos: [4200, 6600], pausa: 150 },
  muitos: { nome: 'Toda hora', passos: [1100, 2000], pausa: 30 }
};
const temBriga = ev => ev.briga ??= JSON.stringify(ev.acoes).includes('"batalha"');
export class Eventos {
  constructor(jogo) { this.jogo = jogo; this.andado = 0; this.recentes = []; this.pronto = false; this.ultimaBriga = false; this.desde = performance.now(); this.limite = this.sorteio(); }
  get ritmo() { return FREQUENCIAS[this.jogo.save?.opcoes?.eventos] || FREQUENCIAS.normal; }
  sorteio() { const [a, b] = this.ritmo.passos; return a + Math.random() * (b - a); }
  // Entrar e sair de um lugar não zera nem adianta a contagem. Só garante um respiro na chegada ao mapa.
  entrou() { this.pronto = false; this.limite = Math.max(this.limite, this.andado + 500); }
  andou(px) {
    if (this.jogo.mapa?.modo !== 'overworld') return;
    this.andado += px;
    if (this.andado > this.limite && performance.now() - this.desde > this.ritmo.pausa * 1000) this.pronto = true;
  }
  atualizar() {
    const j = this.jogo;
    if (!this.pronto || !j.livre || j.semEventos || j.alvoProximo()) return;
    this.pronto = false; this.andado = 0; this.limite = this.sorteio(); this.desde = performance.now();
    const ev = this.sortear(); if (ev) this.disparar(ev);
  }
  sortear() {
    const j = this.jogo, f = j.flags;
    const podem = (j.dados.eventos || []).filter(e => (e.requer || []).every(x => f[x]) && !(e.ate || []).some(x => f[x]) && !(e.umaVez && f[`ev_${e.id}`]) && !this.recentes.includes(e.id) && !(this.ultimaBriga && temBriga(e))); // nunca duas brigas seguidas
    let r = Math.random() * podem.reduce((t, e) => t + (e.peso || 1), 0);
    return podem.find(e => (r -= e.peso || 1) <= 0);
  }
  disparar(ev) {
    const j = this.jogo;
    this.recentes.push(ev.id); if (this.recentes.length > 6) this.recentes.shift(); this.ultimaBriga = temBriga(ev);
    j.definirEmote(j.jogador, '!', performance.now(), 900);
    j.cutscene.executar(ev.acoes, () => { j.flags[`ev_${ev.id}`] = true; j.salvarProgresso(); });
  }
}
