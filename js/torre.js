// A Torre do Filipo: a subida (run), o baú, a carteira de folhas e o que o bibliotecário vende.
// As contas ficam aqui; as telas, em torre_telas.js; e o que é sorteado, em gerador.js.
//
// save.torre = { folhas, espacos, marmita, carteirinha, recorde, subidas, vitorias, prox, bau: [ids], itens: { id: item }, traje, run }
// run.modo = 'mapa': andares explorados a pé, em masmorra.js. 'rapida' (ou nada): as portas daqui.
// run (só durante a subida) = { semente, andar, sala, estado: 'andar' | 'biblioteca', livros: [ids], golpes: { membro: [ids] }, golpesDef, folhas, guardado, compras, banca, chance }
import { ITENS, GOLPES, INIMIGOS, MEMBROS } from './dados.js?v=54';
import { salvarSave } from './storage.js?v=54';
import { pedirPoses } from './poses.js?v=54';
import { sorteador, semear, gerarAndar, gerarGrupo, gerarItem, gerarGolpe, gerarInimigo, gerarMuda, gerarNpc, gerarLacrado, abrirLacrado, gerarDono, LACRES, sortearLivros, melhorar, ehChefe, doNivel, SALAS, RARIDADES, REGRAS_ANDAR, LIVROS, NOITE, REGRAS_NOITE, juntarRegras, FORCA } from './gerador.js?v=54';
import { PROVAS, RELIQUIAS, GOLPES_UNICOS, itemUnico } from './provas.js?v=54';
import * as GERADOR from './gerador.js?v=54';
import { SKINS } from './skins.js?v=54';
import { escolherPremios, prepararEscolha } from './premios.js?v=54';
import { CAMINHOS, PRATELEIRAS, prateleiraDe, poderesDe } from './builds.js?v=54';
import { carregarArte } from './imagens.js?v=54';
import { treinar } from './trancas.js?v=54';
import { Papeis } from './papeis.js?v=54';
import * as T from './torre_telas.js?v=54';
import { retomar, proximoAndar, prosa } from './masmorra.js?v=54';
import { depoisDeLutar, efeitosDaMesa, encher, etiquetasDaMesa } from './comida.js?v=54';
import { sortearLugares, temaDo } from './masmorra_mapa.js?v=54';
import { pagarParcela } from './filipo.js?v=54';

// Espaços do baú: preço em folhas e o andar que o grupo já precisa ter vencido.
export const ESPACOS_BAU = [[0, 0], [0, 0], [30, 1], [60, 2], [100, 3], [150, 4], [210, 5], [280, 6], [360, 7], [450, 8], [550, 9], [700, 10]];
export const MARMITA = [[6, 0], [8, 45], [10, 110], [12, 220]];
// Começar do 6 em diante pula cinco andares de luta, então sobe menos comida. A bolsa térmica aumenta esse limite.
export const TERMICA = [[2, 0], [4, 50], [6, 120], [9, 240]];
export const CARTEIRINHA = [[0, 0], [1, 120], [2, 300]];
// Estudo: melhora permanente, só dentro da torre. Cada aula dá +4% de ataque e de paciência.
export const ESTUDO = { max: 12, passo: 0.04, preco: n => 25 + 20 * n };
const CONSUMO = [['coxinha', 5], ['cafe', 4], ['pomada', 3], ['chiclete', 3], ['guarana', 3], ['energetico', 1.5], ['rei_burger', 2], ['amendoim', 2], ['agua_benta', 1.5], ['sopa', 1], ['pf', 1]];
const MUSICAS = ['luta_torre', 'luta_oz', 'luta_torre', 'luta_casarao', 'luta_torre', 'luta_hotline'], TINTAS = ['#2c5a2422', '#1f4a5a33', '#5a3a1f33', '#4a1f5a33', '#5a1f2a33'];
// O elevador da sala leva de volta quem já está no meio de uma subida. Sem subida, ele só faz charme.
const ELEVADOR = ['Ele só leva quem já subiu a pé. A primeira vez é pela escada verde.', 'O elevador busca quem cai e devolve quem descansa. Vocês não fizeram nem uma coisa nem outra.', 'Apertar o botão mais vezes não adianta. Eu já tentei. Por trinta anos.'];
const LEMBRETES = ['Shhh. Isto é uma biblioteca. Também é um elevador, mas principalmente uma biblioteca.', 'Devolução em quinze dias. Ou em quinze andares.', 'O Filipo nunca devolveu um livro. É daí que vem o caos.', 'Eu leio o final antes. O de vocês está com a página colada.', 'Se ouvirem barulho nas estantes, são só as estantes.'];

export const torreNova = () => ({ folhas: 0, espacos: 2, marmita: 0, termica: 0, carteirinha: 0, estudo: 0, dono: { vida: 1, quedas: 0, vistos: 0 }, recorde: 0, subidas: 0, vitorias: 0, prox: 1, bau: [], itens: {}, traje: {}, run: null, noite: { recorde: 0, vitorias: 0 }, provas: {}, unicos: [], golpesU: [], unicoEm: {} });
export const ehDaTorre = id => !!ITENS[id]?.torre;

export class Torre {
  constructor(jogo) {
    this.jogo = jogo; this.d = jogo.save.torre = { ...torreNova(), ...(jogo.save.torre || {}) }; jogo.rpg.extra = this;
    for (const [k, v] of Object.entries(torreNova())) if (this.d[k] === null && k !== 'run') this.d[k] = v;
    this.provando = null; this.papeis = new Papeis(this); this.limparOrfaos(); this.registrar(); if (!this.run) this.recolherUnicos();
    if (this.d.vitorias) this.ganharVisual('rodrigo_verde');
  }
  get run() { return this.d.run; }
  get rpg() { return this.jogo.rpg; }
  get subindo() { return !!this.d.run || !!this.provando; }
  get deNoite() { return !!this.d.run?.noite; }
  // Força do andar: o décimo da noite pesa como o décimo quarto do dia.
  get nivel() { return this.provando ? this.provando.nivel : (this.run?.andar || 1) + (this.deNoite ? NOITE : 0); }
  // Recordes separados para o dia e para a noite.
  get marcas() { return this.deNoite ? this.d.noite : this.d; }
  // Parou no meio de um andar: ao voltar para o jogo, as portas abrem de novo.
  get noMeio() { return this.d.run?.estado === 'andar'; }

  // ---- o que o Grupo consulta (rpg.js) ----
  livros(membro) { return !this.subindo ? [] : [...(this.d.estudo ? [{ ef: { atkPct: this.d.estudo * ESTUDO.passo, hpPct: this.d.estudo * ESTUDO.passo } }] : []), ...(this.run?.livros || []).map(k => LIVROS[k]).filter(l => l?.ef), ...poderesDe(this.run?.livros).map(p => ({ ef: p.poder.ef })), ...(this.provando ? [] : efeitosDaMesa(this, membro))]; }
  golpesDaSubida(id) { return this.run?.golpes?.[id] || []; }
  golpes(id) { return this.subindo ? [...this.golpesDaSubida(id), ...this.d.golpesU.filter(g => GOLPES_UNICOS[g]?.de === id)] : []; }
  // Vestiu item da torre por cima de um da cidade: guarda qual era, para devolver quando a subida acabar.
  aoVestir(membro, espaco, antes, novo) { if (ehDaTorre(novo) && antes && !ehDaTorre(antes)) (this.d.traje[membro] ||= {})[espaco] = antes; else if (!ehDaTorre(novo)) delete this.d.traje[membro]?.[espaco]; }

  // ---- registro: item e golpe sorteados entram nas mesmas tabelas dos feitos à mão ----
  registrar() { Object.assign(ITENS, this.d.itens); Object.assign(GOLPES, GOLPES_UNICOS, this.run?.golpesDef || {}); this.acertarUnicos(); }
  // ---- prêmios únicos: visual, golpe e relíquia ----
  ganharVisual(id) { const v = this.jogo.save.visual ||= { tem: [], usa: {} }; if (!SKINS[id] || v.tem.includes(id)) return false; v.tem.push(id); return true; }
  // Relíquia cresce com o andar: os números são refeitos toda vez que a altura muda.
  acertarUnicos() { for (const id of Object.keys(RELIQUIAS)) ITENS[id] = itemUnico(id, FORCA.item(this.nivel), this.nivel); }
  distribuirUnicos() {
    this.acertarUnicos(); for (const id of this.d.unicos) if (!this.rpg.temItem(id)) this.rpg.dar(id, 1);
    for (const [id, m] of Object.entries(this.d.unicoEm)) if (this.rpg.qtd(id) && this.rpg.ativos.includes(m)) this.rpg.equipar(m, id);
  }
  // Fora da torre, as relíquias ficam com o Cleitovisque. Ele lembra com quem cada uma estava.
  recolherUnicos() { this.d.unicoEm = {}; for (const [m, e] of Object.entries(this.rpg.d.equip)) for (const id of Object.values(e)) if (RELIQUIAS[id]) this.d.unicoEm[id] = m; for (const id of Object.keys(RELIQUIAS)) this.tirar(id); this.vestirTraje(); }
  ganharUnicos(p) {
    const novos = []; if (p.skin && this.ganharVisual(p.skin)) novos.push({ ...SKINS[p.skin], skin: p.skin, classe: 'visual' });
    if (p.golpe && !this.d.golpesU.includes(p.golpe)) { this.d.golpesU.push(p.golpe); novos.push({ ...GOLPES_UNICOS[p.golpe], classe: 'golpe' }); }
    if (p.item && !this.d.unicos.includes(p.item)) { this.d.unicos.push(p.item); this.acertarUnicos(); if (this.run) this.rpg.dar(p.item, 1); novos.push({ ...ITENS[p.item], classe: 'item' }); }
    return novos;
  }
  // Itens da torre que o grupo carrega: na mochila e vestidos.
  carregados() { const r = this.rpg.d, l = Object.keys(r.itens).filter(i => this.d.itens[i]).map(id => ({ id })); for (const [m, e] of Object.entries(r.equip)) for (const [s, id] of Object.entries(e)) if (this.d.itens[id]) l.push({ id, membro: m, espaco: s }); return l; }
  limparOrfaos() {
    const usados = new Set([...this.d.bau, ...this.carregados().map(c => c.id)]); for (const id of Object.keys(this.d.itens)) if (!usados.has(id)) { delete this.d.itens[id]; delete ITENS[id]; }
    // Referência a item que não existe mais (save trocado, capítulo recomeçado) sai do grupo.
    const r = this.rpg.d, some = id => /^t_\d+$/.test(id) && !this.d.itens[id]; for (const id of Object.keys(r.itens)) if (some(id)) delete r.itens[id];
    for (const e of Object.values(r.equip)) for (const s of Object.keys(e)) if (some(e[s])) delete e[s];
    this.d.bau = this.d.bau.filter(id => this.d.itens[id]);
  }
  criarItem(def) { const id = `t_${this.d.prox++}`; def = { ...def, id }; this.d.itens[id] = def; ITENS[id] = def; this.rpg.dar(id, 1); return def; }
  tirar(id) { const r = this.rpg.d; if (r.itens[id]) delete r.itens[id]; for (const e of Object.values(r.equip)) for (const s of Object.keys(e)) if (e[s] === id) delete e[s]; }
  destruir(id) { this.tirar(id); this.d.bau = this.d.bau.filter(x => x !== id); delete this.d.itens[id]; delete ITENS[id]; }
  reciclar(id) { const v = this.valor(id); this.destruir(id); this.vestirTraje(); this.ganhar(v, false); return v; }
  valor(id) { const it = this.d.itens[id]; return RARIDADES[it?.raro]?.folhas || LACRES[it?.lacre]?.folhas || 3; }
  ganhar(v, comBonus = true) {
    if (comBonus && this.run) v *= 1 + this.run.livros.reduce((t, k) => t + (LIVROS[k]?.folhas || 0), 0);
    v = Math.round(v); this.d.folhas += v; if (this.run) this.run.folhas += v; return v;
  }
  pagar(v) { if (this.d.folhas < v) return false; this.d.folhas -= v; return true; }
  sorte() { return this.run ? this.run.livros.reduce((t, k) => t + (LIVROS[k]?.sorte || 0), 0) + (this.regra().sorte || 0) : 0; }

  // ---- baú: o único lugar que sobrevive a uma queda ----
  guardar(id) { if (this.d.bau.length >= this.d.espacos || !this.d.itens[id] || this.d.bau.includes(id)) return false; this.tirar(id); this.d.bau.push(id); this.vestirTraje(); return true; }
  pegar(id) { if (!this.d.bau.includes(id)) return false; this.d.bau = this.d.bau.filter(x => x !== id); this.rpg.dar(id, 1); return true; }
  proximoEspaco() { const e = ESPACOS_BAU[this.d.espacos]; return e ? { preco: e[0], andar: e[1], pode: this.d.recorde >= e[1] && this.d.folhas >= e[0], falta: this.d.recorde < e[1] } : null; }
  comprarEspaco() { const e = this.proximoEspaco(); if (!e?.pode) return false; this.pagar(e.preco); this.d.espacos++; return true; }
  proximaMarmita() { const m = MARMITA[this.d.marmita + 1]; return m ? { cabe: m[0], preco: m[1], pode: this.d.folhas >= m[1] } : null; }
  comprarMarmita() { const m = this.proximaMarmita(); if (!m?.pode) return false; this.pagar(m.preco); this.d.marmita++; return true; }
  proximaCarteirinha() { const m = CARTEIRINHA[this.d.carteirinha + 1]; return m ? { livros: m[0], preco: m[1], pode: this.d.folhas >= m[1] } : null; }
  comprarCarteirinha() { const m = this.proximaCarteirinha(); if (!m?.pode) return false; this.pagar(m.preco); this.d.carteirinha++; return true; }
  proximaAula() { const n = this.d.estudo; return n < ESTUDO.max ? { nivel: n + 1, preco: ESTUDO.preco(n), pode: this.d.folhas >= ESTUDO.preco(n) } : null; }
  comprarAula() { const m = this.proximaAula(); if (!m?.pode) return false; this.pagar(m.preco); this.d.estudo++; return true; }
  proximaTermica() { const m = TERMICA[this.d.termica + 1]; return m ? { cabe: m[0], preco: m[1], pode: this.d.folhas >= m[1] } : null; }
  comprarTermica() { const m = this.proximaTermica(); if (!m?.pode) return false; this.pagar(m.preco); this.d.termica++; return true; }
  get cabeNaTermica() { return TERMICA[this.d.termica][0]; }
  cabeNaMarmita(andar = 1) { const m = MARMITA[this.d.marmita][0]; return andar >= 6 ? Math.min(m, this.cabeNaTermica) : m; }
  // Devolve a roupa da cidade a quem ficou com o espaço vazio.
  vestirTraje() {
    for (const [m, e] of Object.entries(this.d.traje)) for (const [s, id] of Object.entries(e)) { const atual = this.rpg.equipDe(m)[s]; if (atual && ehDaTorre(atual)) continue; if (!atual && this.rpg.qtd(id)) this.rpg.equipar(m, id); delete e[s]; }
  }
  // Saiu pela porta da rua: item da torre só existe na torre, então volta para o baú.
  devolverTudo() { if (this.run) return; for (const { id } of this.carregados()) if (!this.guardar(id)) this.reciclar(id); this.vestirTraje(); }

  // Item lacrado: o Cleitovisque abre, e o tipo de quem encosta no pacote puxa o resultado.
  lacrados() { return this.carregados().filter(c => this.d.itens[c.id].lacre).map(c => c.id); }
  abrirLacre(id, membro) { const it = this.d.itens[id]; if (!it?.lacre || !this.pagar(LACRES[it.lacre].preco)) return null; this.destruir(id); return this.criarItem(abrirLacrado(it, MEMBROS[membro].tipo)); }

  // ---- a subida ----
  // Do 6 em diante, só depois de vencer o chefe do andar anterior.
  partidas(noite = false) { const l = [1]; for (let a = 6; a <= (noite ? this.d.noite : this.d).recorde + 1; a += 5) l.push(a); return l; }
  get temNoite() { return this.d.vitorias > 0; }
  comecar({ andar = 1, noite = false, marmita = {}, semente = Math.floor(Math.random() * 4294967296) } = {}) {
    const r = this.rpg.d, guardado = {}, cabe = this.cabeNaMarmita(andar); let levou = 0;
    for (const id of Object.keys(r.itens)) if (ITENS[id]?.tipo === 'uso') { const leva = Math.min(r.itens[id], marmita[id] || 0, cabe - levou); levou += leva; if (r.itens[id] - leva) guardado[id] = r.itens[id] - leva; if (leva) r.itens[id] = leva; else delete r.itens[id]; }
    this.d.subidas++; this.d.run = { semente, noite: noite && this.temNoite, inicio: andar, andar, sala: 0, estado: 'andar', livros: [], golpes: {}, golpesDef: {}, folhas: 0, guardado, vencidos: 0, barriga: 80, sede: 10, garrafas: { pilsen: 1 } }; this.run.lugares = sortearLugares(this.sorteio('lugares'), this.d.lugares);
    // Quem chega de mãos vazias ganha o lanche do bibliotecário. No alto, ele só manda uma coxinha.
    if (andar >= 6) { if (!levou) this.rpg.dar('coxinha', 1); } else if (levou < 3) { this.rpg.dar('coxinha', 2); this.rpg.dar('guarana', 1); }
    // Começou no alto: recebe itens da altura, senão seria só uma queda mais rápida.
    const rr = this.sorteio('partida'), ganhos = []; if (andar > 1 || this.deNoite) for (const espaco of this.deNoite ? ['mao', 'corpo', 'trambique', 'mao', 'corpo'] : ['mao', 'corpo', 'trambique']) ganhos.push(this.criarItem(gerarItem(rr, this.nivel - 1, { raro: andar > 6 || this.deNoite ? 'epico' : 'raro', espaco })));
    this.distribuirUnicos(); this.rpg.descansar(); this._andar = null; this.salvar(); return ganhos;
  }
  livrosIniciais() { return 1 + CARTEIRINHA[this.d.carteirinha][0] + (this.run.inicio > 1 ? Math.floor((this.run.inicio - 1) / 5) * 3 : 0) + (this.deNoite ? 6 : 0); }
  sorteio(...k) { return sorteador(semear(this.run.semente, this.run.andar, this.run.sala, ...(this.run.mapa ? ['m', this.run.mapa.volta || 0, this.run.mapa.n] : []), ...k)); }
  andar() { const r = this.run; if (this._andar?.n !== r.andar || this._andar.s !== r.semente) this._andar = { n: r.andar, s: r.semente, ...gerarAndar(r.semente, r.andar, r.noite) }; return this._andar; }
  regra() { if (!this.run || this.run.estado !== 'andar') return {}; const a = this.andar(); return juntarRegras(REGRAS_ANDAR[a.regra], REGRAS_NOITE[a.regraNoite]); }
  // O caminho de quem está na subida puxa livro da prateleira dele: um dos três sempre combina com alguém.
  prateleirasDaTurma() { return [...new Set(this.rpg.emCena.map(m => CAMINHOS[m]?.[this.rpg.caminho(m)]?.tema).filter(Boolean))]; }
  opcoesLivro(n = 0) {
    const r = this.sorteio('livros', n, this.run.livros.length), ops = sortearLivros(r, this.run.livros), temas = this.prateleirasDaTurma(); if (!temas.length || ops.some(k => temas.includes(prateleiraDe(k)))) return ops;
    const bons = PRATELEIRAS[r.um(temas)].livros.filter(k => !(LIVROS[k].unico && this.run.livros.includes(k))); return [r.um(bons), ...ops.slice(1)];
  }
  lerLivro(k) { if (LIVROS[k]) this.run.livros.push(k); }

  grupoDaPorta(porta) { return ['luta', 'forte', 'guardiao', 'chefe'].includes(porta.tipo) ? gerarGrupo(porta, this.run.andar, this.andar().regra, this.deNoite, this.run.mapa ? temaDo(this.run.andar, this.run.semente, this.run.lugares) : null) : []; }
  prepararLuta(grupo, tipo) {
    const vemDono = ['luta', 'forte'].includes(tipo) && (this.run.modo === 'mapa' ? !!this.run.mapa?.dono : this.andar().dono === this.run.sala);
    if (vemDono) grupo = [...grupo, gerarDono(this.nivel, this.d.dono.quedas)];
    const a = this.run.andar, regra = this.regra(), chefe = grupo.find(e => e.chefe);
    for (const id of Object.keys(INIMIGOS)) if (id.startsWith('t_')) delete INIMIGOS[id];
    for (const e of grupo) INIMIGOS[e.id] = e;
    pedirPoses([...grupo.map(e => e.sprite), ...(chefe ? ['muda_brava'] : [])]);
    for (const id of ['t_muda_brava', 't_muda_brava_2']) INIMIGOS[id] = gerarMuda(this.nivel, id);
    this.pesar();
    return { torre: true, noite: this.deNoite, inimigos: grupo.filter(e => !e.invasor).map(e => e.id), invasor: vemDono ? { id: 't_dono', vida: this.d.dono.vida, rodada: 2, fica: 4 } : null, aoInvasor: vida => this.marcarDono(vida), titulo: chefe ? chefe.nome.toUpperCase() : `${this.deNoite ? '🌙 NOITE • ' : ''}ANDAR ${a}`, boss: chefe?.id, musica: chefe ? 'boss' : MUSICAS[(this.run.semente + a) % MUSICAS.length], regra, eventos: [this.andar().regra, this.andar().regraNoite].filter(Boolean), mesa: this.provando ? '' : etiquetasDaMesa(this.run), tinta: TINTAS[a % TINTAS.length],
      palco: chefe?.sprite === 'filipo' && this.jogo.fundos['palcoBatalha:torre_topo'] ? 'palcoBatalha:torre_topo' : null, aoPremiar: (s, nota) => this.premiar(grupo.filter(e => !e.invasor), tipo, nota, s) };
  }
  // A torre acompanha uma parte do nível do grupo, e reage a cada papel vestido: ele muda o jeito de jogar, não vira passe livre.
  pesar() { const n = doNivel(this.rpg.d.nivel), [vida, bate] = this.papeis.peso, k = n * vida, kd = n * bate; for (const id of Object.keys(INIMIGOS)) if (id.startsWith('t_')) INIMIGOS[id] = { ...INIMIGOS[id], hp: Math.round(INIMIGOS[id].hp * k), dano: Math.round(INIMIGOS[id].dano * kd) }; }
  // Guarda quanto o Dono ainda tem de vida. Zerou: prêmio na hora, e ele volta mais forte em outra subida.
  marcarDono(vida) { const d = this.d.dono; d.vistos++; d.vida = vida; if (vida <= 0) { d.vida = 1; d.quedas++; d.caiu = true; } else if (vida < 1) d.apanhou = true; this.run.viuDono = true; }
  // Prêmio de cada luta. Roda uma vez, no instante em que a luta é decidida.
  premiar(grupo, tipo, nota, s = { inimigos: [] }) {
    const r = this.run, rr = this.sorteio('premio', tipo), a = this.nivel, extra = { S: 0.25, A: 0.12 }[nota.letra] || 0, achou = [], lanches = [];
    const partes = s.inimigos.filter(e => e.def.parte && e.hp <= 0).length, avisos = [];
    const folhas = this.ganhar(grupo.reduce((t, e) => t + e.folhas, 0) * nota.mult * (1 + partes * 0.2) * (s.invadiu ? 1.5 : 1) * (r.modo === 'mapa' ? 0.75 : 1) * (this.regra().folhas || 1)); r.vencidos += grupo.length;
    const item = (sorte, raro) => achou.push(this.criarItem(gerarItem(rr, a, { sorte: sorte + this.sorte() + (this.deNoite ? 0.8 : 0), raro })).id), lacre = n => achou.push(this.criarItem(gerarLacrado(rr, a, n)).id), lanche = () => { const id = rr.peso(CONSUMO); this.rpg.dar(id, 1); lanches.push(id); };
    // Três prêmios na mesa, um só vai embora com a turma (premios.js). Nota boa melhora os três.
    const escolha = (min = null) => { prepararEscolha(this, tipo, { min, chave: rr.entre(1, 2147483647), sorte: extra * 2 + this.sorte() + (this.deNoite ? 0.8 : 0) }); avisos.push('🎁 Três prêmios na mesa: vocês levam um'); };
    if (tipo === 'chefe') { const min = grupo[0].sprite === 'filipo' ? 'epico' : 'raro'; escolha(min); lacre(grupo[0].sprite === 'filipo' ? 3 : 2); for (let i = 0; i < partes; i++) if (rr.chance(0.4)) lacre(rr.chance(0.35) ? 3 : 2); if (partes) avisos.push(`Partes quebradas: ${partes}/3`); lanche(); lanche(); }
    else if (tipo === 'guardiao') { escolha(); lanche(); if (rr.chance(0.4 + extra)) lanche(); }
    else if (tipo === 'forte') { escolha(); if (rr.chance(0.5 + extra)) lanche(); }
    else if (tipo === 'mimico') escolha();
    else { if (rr.chance(0.38 + extra)) { if (rr.chance(0.3)) lacre(1); else item(0); } if (rr.chance(0.42 + extra)) lanche(); }
    if (this.d.dono.caiu) { this.d.dono.caiu = false; item(5, 'lendario'); this.ganhar(150); this.rpg.d.pontos++; avisos.push('O DONO DA TORRE CAIU! Lendário, 150 folhas e 1 ponto de malandragem'); } else if (s.invadiu) avisos.push('Sobreviveram ao Dono: +50% de folhas');
    if (tipo === 'chefe') this.papeis.venceuChefe(); const pagina = this.papeis.achar(tipo, this.sorteio('papel', tipo)); if (pagina) avisos.push(pagina);
    r.ultima = { rodadas: s.rodada, caidos: s.caidos || 0, nota: nota.letra }; // o Filipo confere as apostas por aqui
    this.d.achados = achou; return { folhas, itens: achou, lanches, extra: avisos.join(' • ') };
  }
  terminarSala() {
    const r = this.run; if (!r) return; r.sala++; if (r.sala < SALAS) { this.salvar(); return; }
    this.papeis.encadernar(); const venceu = r.andar; r.sala = 0; r.andar++; r.estado = 'biblioteca'; r.chegou = venceu; r.banca = null; r.cha = false;
    const m = this.marcas; if (venceu > m.recorde) { m.recorde = venceu; if (ehChefe(venceu)) { this.rpg.d.pontos++; r.pontoNovo = true; } }
    if (venceu % 10 === 0) m.vitorias++; this.acertarUnicos();
    this.rpg.curarGrupo(0.3); this.limparFeitos(); this.salvar();
  }
  limparFeitos() { for (const k of Object.keys(this.rpg.d.feitos)) if (k.startsWith('tipo_t_')) delete this.rpg.d.feitos[k]; }
  // Fim da subida. 'queda': perde tudo que não está no baú e metade das folhas da subida. 'descida': o resto vira folhas.
  terminar(como) {
    const r = this.run; if (!r) return null; this.recolherUnicos(); const itens = this.carregados(), resumo = { como, andar: r.estado === 'biblioteca' ? r.andar - 1 : r.andar, folhas: r.folhas, noite: !!r.noite, perdidas: 0, itens: itens.length, recicladas: 0, vencidos: r.vencidos, paginas: this.papeis.desceu(), nomes: itens.map(i => this.d.itens[i.id].nome) };
    if (como === 'queda') { resumo.perdidas = Math.min(this.d.folhas, Math.floor(r.folhas / 2)); this.d.folhas -= resumo.perdidas; for (const { id } of itens) this.destruir(id); for (const id of Object.keys(this.rpg.d.itens)) if (ITENS[id]?.tipo === 'uso') delete this.rpg.d.itens[id]; }
    else for (const { id } of itens) { resumo.recicladas += this.valor(id); this.d.folhas += this.valor(id); this.destruir(id); }
    for (const [id, n] of Object.entries(r.guardado)) this.rpg.dar(id, n);
    for (const id of Object.keys(r.golpesDef)) delete GOLPES[id];
    this.d.run = null; this._andar = null; this.d.achados = []; this.vestirTraje(); this.limparFeitos(); this.rpg.descansar(); this.salvar(); return resumo;
  }
  sortearLanche(rr) { return rr.peso(CONSUMO); }
  salvar() { if (this.jogo.cena) this.jogo.salvarProgresso(); else salvarSave(this.jogo.save); }

  // ---- golpes novos, banca e NPCs ----
  aprender(membro, def) {
    const r = this.run, id = `tg_${this.d.prox++}`, l = r.golpes[membro] ||= []; if (l.length >= 2) { const velho = l.shift(); delete r.golpesDef[velho]; delete GOLPES[velho]; }
    r.golpesDef[id] = GOLPES[id] = { ...def, id }; l.push(id); return id;
  }
  bancaDoAndar() {
    const r = this.run; if (r.banca) return r.banca; const rr = this.sorteio('banca');
    return r.banca = [...Array.from({ length: 3 }, () => { const def = gerarItem(rr, Math.max(1, this.nivel - 1), { sorte: 0.6 + this.sorte() }); return { def, preco: Math.round(def.preco * rr.real(0.85, 1.15)) }; }), ...rr.varios(CONSUMO.map(c => c[0]), 3).map(uso => ({ uso, preco: Math.max(4, Math.round(ITENS[uso].preco * 0.32)) }))];
  }
  comprarDaBanca(i) { const o = this.bancaDoAndar()[i]; if (!o || o.vendido || !this.pagar(o.preco)) return null; o.vendido = true; if (o.uso) { this.rpg.dar(o.uso, 1); return { uso: o.uso }; } return { item: this.criarItem(o.def) }; }
  precoCha() { return 10 + 2 * this.nivel; }
  tomarCha() { if (this.run.cha || !this.pagar(this.precoCha())) return false; this.run.cha = true; encher(this.run, 50); this.rpg.curarGrupo(1); return true; }

  // ================= telas e história =================
  async abrir(tela) {
    const j = this.jogo; j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; j.aguardarAvanco = null; j.cutscene.pulada = false; j.controlesVisiveis(false);
    try {
      // Fim da história: o Cinegrafista larga a câmera e vira gente do grupo.
      if (!this.rpg.d.camera && !this.run) { await this.cenas('camera'); if (!this.rpg.d.camera) await j.cutscene.entrarNoGrupo('cinegrafista'); j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; j.controlesVisiveis(false); }
      if (typeof tela === 'function') await tela(this);
      else if (tela === 'bau') await T.telaBau(this);
      else if (tela === 'balcao') await T.telaBalcao(this, LEMBRETES[Math.floor(Math.random() * LEMBRETES.length)]);
      else if (tela === 'lacres') await T.telaLacres(this);
      else if (tela === 'banca') { if (this.run) await T.telaBanca(this); else await this.contar('cleitovisque', 'A estante só abre durante a subida. Regra da casa. Eu que fiz.'); }
      else if (tela === 'mesa') { if (this.run) await this.contar('cleitovisque', 'No meio da subida, não. Quem começou o livro termina o livro.'); else await j.abrirHub(); }
      else if (tela === 'gavetas') await treinar(this);
      else if (tela === 'escada') await this.escada();
      else if (tela === 'elevador') { if (this.run) await this.escada(); else await this.contar('cleitovisque', ELEVADOR[Math.floor(Math.random() * ELEVADOR.length)]); }
      else if (tela === 'provas') { if (this.run) await this.contar('cleitovisque', 'Prova é para quem está descansado. Terminem a subida ou desçam.'); else await this.quadro(); }
      else if (tela.startsWith('prosa:')) await prosa(this, tela.slice(6));
      else if (tela === 'rua') await this.sairParaRua();
    } finally { if (j.estado === 'jogando') { j.ui.limpar(); j.dialogoAtivo = false; j.controlesVisiveis(true); this.salvar(); j.atualizarHUD(); } }
  }
  contar(personagem, texto, expressao) { return this.jogo.cutscene.falar({ personagem, texto, expressao }).then(() => { this.jogo.dialogoAtivo = this.jogo.bloqueado = this.jogo.bloqueadoEntrada = true; }); }
  cenas(nome) { const l = this.jogo.dados.torre?.[nome]; return l ? this.jogo.cutscene.rodar(l) : null; }
  async sairParaRua() {
    if (this.run) {
      const ok = await T.perguntar(this, { icone: '🚪', titulo: 'Descer da torre?', texto: `A subida acaba aqui, no andar ${this.run.andar - 1}. Item da torre só existe na torre: o que está no baú fica guardado, e o que está com vocês vira folhas.`, sim: 'Descer e reciclar o resto', nao: 'Ficar' });
      if (!ok) return; await T.telaFim(this, this.terminar('descida'));
    } else this.devolverTudo();
    this.jogo.cutscene.proxima = { cena: 'overworld', spawn: { x: 0.4583, y: 0.905 } };
  }
  async escada() {
    if (!this.run) {
      const p = await T.telaPartida(this); if (!p) return;
      const modo = this.jogo.save?.opcoes?.torreRapida ? 'rapida' : 'mapa', ganhos = this.comecar(p); this.run.modo = modo; this.run.pendentes = this.livrosIniciais(); this.salvar();
      if (p.andar === 1 && this.d.subidas === 1) await this.cenas(modo === 'mapa' ? 'primeiraMapa' : 'primeira');
      if (this.deNoite && !this.jogo.flags.viuNoite) { this.jogo.flags.viuNoite = true; await this.cenas('noite'); }
      if (modo === 'mapa') { this.d.achados = ganhos.map(g => g.id); proximoAndar(this); return; }
      for (const def of ganhos) await T.telaAchado(this, def.id);
    } else if (this.run.modo === 'mapa') { retomar(this); return; }
    else if (this.run.estado === 'biblioteca') { this.run.estado = 'andar'; this.salvar(); }
    await this.laco();
  }
  async laco() {
    const j = this.jogo;
    while (this.run?.estado === 'andar' && j.estado === 'jogando') {
      while (this.run.pendentes > 0) { const k = await T.telaLivros(this, this.opcoesLivro(this.run.pendentes), this.run.pendentes); this.lerLivro(k); this.run.pendentes--; this.salvar(); }
      await escolherPremios(this); for (const id of [...(this.d.achados || [])]) { if (this.d.itens[id]) await T.telaAchado(this, id); this.d.achados = this.d.achados.filter(x => x !== id); this.salvar(); }
      const { regra, portas, regraNoite } = this.andar(), opcoes = portas[this.run.sala];
      const i = await T.telaPortas(this, opcoes, [REGRAS_ANDAR[regra], REGRAS_NOITE[regraNoite]].filter(Boolean), this.andar().dono !== null && this.run.sala <= this.andar().dono);
      if (i === 'menu') { await T.menuGrupo(this); continue; }
      const res = await this.entrar(opcoes[i]);
      if (res === 'fuga') await T.recado(this, { icone: '🏃', titulo: 'Correram na hora certa', texto: 'A sala ficou para trás, e o prêmio também. As pancadas que o Dono levou continuam nele.' });
      if (res === 'derrota') { const fim = this.terminar('queda'); await T.telaFim(this, fim); if (this.d.subidas <= 3) await this.cenas(`queda_${this.d.subidas}`); break; }
      this.terminarSala(); if (this.run?.viuDono && !this.jogo.flags.falouDono) { this.jogo.flags.falouDono = true; await this.cenas('dono'); }
    }
    await escolherPremios(this); for (const id of [...(this.d.achados || [])]) if (this.d.itens[id]) await T.telaAchado(this, id); this.d.achados = [];
    if (this.run?.estado === 'biblioteca') await this.chegada();
    j.cutscene.proxima = 'biblioteca';
  }
  async chegada() {
    const r = this.run, a = r.chegou;
    if (this.deNoite) {
      const premio = a === 5 ? { skin: 'zelington_cometa', golpe: 'gu_saturno' } : a === 10 ? { skin: 'rodrigo_pijama', item: 'u_contrato' } : null; if (a % 10 === 0) await this.cenas(this.d.noite.vitorias === 1 ? 'noiteVitoria' : 'noiteDeNovo');
      if (premio) for (const n of this.ganharUnicos(premio)) await T.telaUnico(this, n); this.salvar();
    }
    else if (a % 10 === 0) { const primeira = !this.jogo.flags.filipoVencido; this.jogo.flags.filipoVencido = true; this.salvar(); await this.cenas(primeira ? 'vitoria' : 'vitoriaDeNovo'); await pagarParcela(this); for (const n of this.ganharUnicos({ skin: 'rodrigo_verde' })) await T.telaUnico(this, n); }
    else if (a === 1 && this.d.recorde === 1 && r.modo !== 'mapa') await this.cenas('andar1');
    else if (a === 5 && r.pontoNovo) await this.cenas('andar5');
    r.pontoNovo = false; if (!r.leu || r.leu < a) { const k = await T.telaLivros(this, this.opcoesLivro(9), 1, a); this.lerLivro(k); r.leu = a; this.salvar(); }
  }
  async lutar(grupo, tipo) {
    const j = this.jogo; if (tipo === 'chefe' && grupo[0].sprite === 'filipo') { await j.fundos.garantir?.('torre_topo')?.catch?.(() => {}); await this.cenas(this.deNoite ? 'filipoNoite' : this.d.vitorias ? 'filipoDeNovo' : 'filipo'); }
    for (const e of grupo) if (e.arte && !j.fundos[e.arte]) j.fundos[e.arte] = await carregarArte(`./assets/${e.arte}.png`).catch(() => null);
    const res = await j.combate.lutar(this.prepararLuta(grupo, tipo)); if (this.run && !this.provando && res !== 'derrota') depoisDeLutar(this, tipo, j.combate.ultimaRodada); j.controlesVisiveis(false); j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; j.cutscene.pulada = false; return res;
  }
  async entrar(porta) {
    const rr = sorteador(porta.semente + 1), a = this.nivel;
    switch (porta.tipo) {
      case 'luta': case 'forte': case 'guardiao': case 'chefe': return this.lutar(this.grupoDaPorta(porta), porta.tipo);
      case 'cozinha': this.rpg.curarGrupo(0.35); encher(this.run, 20); this.jogo.audio?.goleCafe(); await T.recado(this, { icone: '🍲', titulo: 'Cozinha do andar', texto: `${rr.um(['A panela está no fogo e não tem ninguém. Vocês não perguntam.', 'Um bilhete: “podem comer, eu desisti”.', 'Sopa verde. Quem perguntou o que era não comeu.'])} O grupo recupera 35% da paciência.` }); return 'ok';
      case 'tesouro':
        if (rr.chance(0.2)) { const m = gerarInimigo(rr, a, { id: `t_mimico_${porta.semente}`, elite: true, mods: 1 }); Object.assign(m, { nome: 'Baú que Morde', sprite: 'mimico', familia: 'planta', golpes: ['NHAC!', 'Tampada!'] }); await T.recado(this, { icone: '🎁', titulo: 'O baú tem dentes', texto: 'A tampa abre sozinha. A língua também.', botao: 'Encarar' }); return this.lutar([m], 'mimico'); }
        this.d.achados = [this.criarItem(gerarItem(rr, a, { sorte: Math.max(0, 0.8 + (porta.sorte || 0) + this.sorte()) })).id]; this.salvar(); return 'ok';
      case 'livro': { const def = gerarGolpe(rr, a, {}); const quem = await T.telaGolpe(this, def); if (quem) { this.aprender(quem, def); this.salvar(); } else this.ganhar(8); return 'ok'; }
      case 'altar': {
        const ok = await T.perguntar(this, { icone: '🛏️', titulo: 'Altar do Travesseiro', texto: 'Uma cama arrumada no meio do corredor. O travesseiro sussurra: “um lendário, por um pouquinho do seu descanso”. Cada um perde 10% da paciência máxima até o fim da subida.', sim: 'Deitar', nao: 'Não estou com sono' });
        if (ok) { this.lerLivro('altar'); this.d.achados = [this.criarItem(gerarItem(rr, a, { raro: 'lendario' })).id]; } return 'ok';
      }
      case 'sonho': {
        await T.recado(this, { icone: '💤', titulo: 'Sonho Estranho', texto: rr.um(['Todos sonham com a mesma prova de matemática. Vocês acordam sabendo uma coisa nova e cansados.', 'No sonho, o Octaviano dirigia um filme sobre o Octaviano. Durou seis horas.', 'Vocês sonharam que estavam dormindo. Não descansou nada.']) });
        for (const m of this.rpg.d.ativos) this.rpg.d.hp[m] = Math.max(0.08, this.rpg.vida(m) * 0.8); this.lerLivro(await T.telaLivros(this, this.opcoesLivro(5))); this.salvar(); return 'ok';
      }
      case 'npc': return this.conversar(gerarNpc(rr, a), rr);
    }
    return 'ok';
  }
  // ---- provas: luta com condição, fora da subida ----
  provaAberta(p) { return this.d.recorde >= p.recorde; }
  async quadro() { for (;;) { const p = await T.telaProvas(this, PROVAS); if (!p) return; const time = await this.escalar(p); if (time) await this.fazerProva(p, time); } }
  async escalar(p) {
    if (p.time === 'solo') return ['rodrigo'];
    if (p.time === 'camera') return this.rpg.d.equipe.includes('cinegrafista') ? ['rodrigo', 'cinegrafista'] : null;
    if (p.time === 'dupla') { const quem = await T.escolherPessoa(this, 'Quem vai com o Gordão?', this.rpg.d.equipe.filter(m => m !== 'rodrigo')); return quem ? ['rodrigo', quem] : null; }
    return [...this.rpg.d.ativos];
  }
  // Monta as lutas da prova. O nível dela é fixo: quem volta depois de ficar forte sente a diferença.
  ondasDaProva(p, semente = Math.floor(Math.random() * 4294967296)) { return p.ondas(sorteador(semear(semente, p.id)), GERADOR, p.nivel); }
  cfgDaProva(p, grupo, ultima) {
    for (const id of Object.keys(INIMIGOS)) if (id.startsWith('t_')) delete INIMIGOS[id]; const [h, d] = p.peso || [1, 1]; for (const e of grupo) INIMIGOS[e.id] = { ...e, hp: Math.round(e.hp * h), dano: Math.round(e.dano * d) }; for (const id of ['t_muda_brava', 't_muda_brava_2']) INIMIGOS[id] = gerarMuda(p.nivel, id); this.pesar();
    const boss = grupo.find(e => e.chefe); return { torre: true, inimigos: grupo.map(e => e.id), titulo: `${p.icone} ${p.nome}`, mensagem: p.cond, boss: boss?.id, musica: boss ? 'boss' : MUSICAS[p.recorde % MUSICAS.length], regra: p.regra || {}, tinta: '#5a3a1f33',
      aoPremiar: () => { const primeira = !this.d.provas[p.id]; return { folhas: ultima ? this.ganhar(primeira ? 80 : 30, false) : 0, itens: ultima && !primeira ? [this.criarItem(gerarLacrado(this.sorteioLivre(), Math.max(1, this.d.recorde), 2)).id] : [], lanches: [], extra: ultima ? '' : 'Tem mais. Respirem fundo.' }; } };
  }
  sorteioLivre() { return sorteador(Math.floor(Math.random() * 4294967296)); }
  async fazerProva(p, time) {
    const j = this.jogo; this.provando = p; this.rpg.escalados = time; let res = 'vitoria', motivo = '', novos = [];
    try {
      this.distribuirUnicos(); this.rpg.descansar(); const ondas = this.ondasDaProva(p);
      for (let i = 0; i < ondas.length && res === 'vitoria' && j.estado === 'jogando'; i++) { const cfg = this.cfgDaProva(p, ondas[i], i === ondas.length - 1); res = await j.combate.lutar(cfg); motivo = cfg.motivo; j.controlesVisiveis(false); j.dialogoAtivo = j.bloqueado = j.bloqueadoEntrada = true; }
    } finally { this.recolherUnicos(); this.provando = null; this.rpg.escalados = null; this.rpg.descansar(); this.acertarUnicos(); }
    if (j.estado !== 'jogando') return;
    if (res === 'vitoria') { const primeira = !this.d.provas[p.id]; this.d.provas[p.id] = (this.d.provas[p.id] || 0) + 1; if (primeira) this.rpg.d.pontos++; novos = this.ganharUnicos(p.premio); this.salvar(); for (const n of novos) await T.telaUnico(this, n); if (primeira && PROVAS.every(x => this.d.provas[x.id])) await this.cenas('provasFim'); }
    else { this.salvar(); await T.recado(this, { icone: motivo === 'tempo' ? '⏰' : '📋', titulo: motivo === 'tempo' ? 'Acabou o tempo' : 'Reprovados', texto: motivo === 'tempo' ? 'O Cleitovisque apaga a luz às seis em ponto. Rodadas.' : 'O Cleitovisque carimba “tentar de novo” na testa do Gordão. Não custou nada: prova é de graça.', botao: 'Voltar ao quadro' }); }
  }
  // Cada oferta de NPC. `suspeito` tem folha no dente: é gente do Filipo disfarçada.
  async conversar(n, rr) {
    const a = this.nivel, meus = this.carregados().filter(c => !this.d.itens[c.id].lacre), opcoes = [], barato = Math.round((14 + 3 * a) * rr.real(0.8, 1.2)), item = (sorte, raro) => gerarItem(rr, a, { sorte: sorte + this.sorte(), raro });
    if (n.oferta === 'troca') { if (meus.length) opcoes.push({ id: 'troca', texto: 'Trocar um item', nota: 'Volta outro, uma raridade acima' }); }
    else if (n.oferta === 'aposta') opcoes.push({ id: 'aposta', texto: `Apostar ${barato} 🍃`, nota: '50%: item raro ou melhor. 50%: nada', trava: this.d.folhas < barato });
    else if (n.oferta === 'mestre') opcoes.push({ id: 'mestre', texto: 'Aprender o golpe', nota: 'Alguém do grupo ganha um golpe novo' });
    else if (n.oferta === 'curandeira') opcoes.push({ id: 'cha1', texto: 'Chá para o Gordão', nota: 'De graça: recupera toda a paciência dele' }, { id: 'cha4', texto: `Chá para todos • ${barato} 🍃`, nota: 'O grupo recupera 60%', trava: this.d.folhas < barato });
    else if (n.oferta === 'vendedor') { n.def = item(1.5); const p = Math.round(n.def.preco * 0.75); opcoes.push({ id: 'compra', preco: p, def: n.def, texto: `Comprar • ${p} 🍃`, nota: n.def.nome, trava: this.d.folhas < p }); }
    else opcoes.push({ id: 'pacto', texto: 'Aceitar o pacto', nota: 'Todos perdem 30% da paciência atual. Vem um item épico' });
    opcoes.push({ id: 'desconfiar', texto: 'Desconfiar', nota: 'Se for gente do Filipo, vocês batem primeiro' }, { id: 'sair', texto: 'Agradecer e seguir', nota: 'Nada acontece' });
    const op = await T.telaNpc(this, n, opcoes);
    if (op === 'sair') return 'ok';
    if (n.suspeito || op === 'desconfiar') {
      if (!n.suspeito) { await T.recado(this, { icone: '😳', titulo: n.nome, texto: 'Era só uma pessoa. Uma pessoa ofendida. Ela vai embora e leva a oferta junto.' }); return 'ok'; }
      const e = gerarInimigo(rr, a, { id: `t_traidor_${rr.entre(1, 1e6)}`, elite: true }); Object.assign(e, { nome: `${n.nome.split(' ').slice(0, 2).join(' ')} (Verde)`, sprite: n.sprite, familia: 'planta', aura: '#7ee25a' }); if (op === 'desconfiar') e.hp = Math.round(e.hp * 0.7);
      await T.recado(this, { icone: '🌿', titulo: 'Folha no dente!', texto: op === 'desconfiar' ? 'Vocês notaram a tempo. O disfarce cai, e ele já começa cansado.' : 'A pele descasca e embaixo é tudo folha. Era gente do Filipo.', botao: 'Encarar' }); return this.lutar([e], 'forte');
    }
    if (op === 'aposta') { this.pagar(barato); if (rr.chance(0.5)) this.d.achados = [this.criarItem(item(1, rr.chance(0.25) ? 'epico' : 'raro')).id]; else await T.recado(this, { icone: '🪙', titulo: 'Deu coroa', texto: 'A moeda tinha duas coroas. Tarde demais.' }); }
    else if (op === 'mestre') { const def = gerarGolpe(rr, a, { raro: rr.chance(0.35) ? 'epico' : 'raro' }), quem = await T.telaGolpe(this, def); if (quem) this.aprender(quem, def); }
    else if (op === 'cha1') this.rpg.d.hp.rodrigo = 1;
    else if (op === 'cha4') { this.pagar(barato); this.rpg.curarGrupo(0.6); }
    else if (op === 'compra') { const o = opcoes.find(x => x.id === 'compra'); this.pagar(o.preco); this.d.achados = [this.criarItem(o.def).id]; }
    else if (op === 'pacto') { for (const m of this.rpg.d.ativos) this.rpg.d.hp[m] = Math.max(0.05, this.rpg.vida(m) * 0.7); this.d.achados = [this.criarItem(item(1, 'epico')).id]; }
    else if (op === 'troca') { const id = await T.escolherItem(this, meus, 'Qual item vai embora?'); if (id) { const raro = melhorar(this.d.itens[id].raro); this.destruir(id); this.d.achados = [this.criarItem(item(0, raro)).id]; } }
    this.salvar(); await T.recado(this, { rosto: n.sprite, titulo: n.nome, texto: n.fecha }); return 'ok';
  }
}
export { MEMBROS };
