// Papéis da torre: como a turma conquista as builds de builds.js. Fora da torre nada disto vale, e todo mundo é quem sempre foi.
//
// 1. Aprender PARA_PAPEL habilidades do ramo (habilidades.js) deixa procurar o roteiro daquele papel. Um de cada vez.
// 2. As páginas aparecem na subida: guardião, forte, chefe, baú que morde, sala trancada e segredo. Página solta se perde na queda; terminar o andar encaderna.
// 3. Com o roteiro completo vem o ensaio: uma tarefa de luta dentro da mesma subida. Passou, o papel é da pessoa para sempre.
// 4. Vencer um chefe vestindo o papel abre a segunda parte dele.
//
// torre.d.papeis = { tem: { 'm_papel': 1 | 2 }, usa: { m: 'papel' }, busca, paginas: { 'm_papel': n }, soltas, ensaio, fila: [['roteiro' | 'papel' | 'final', 'm_papel']] }
import { MEMBROS } from './dados.js?v=54';
import { CAMINHOS } from './builds.js?v=54';
import { RAMOS, PARA_PAPEL } from './habilidades.js?v=54';
import * as T from './torre_telas.js?v=54';

export const PAGINAS = 5;
// Quantas páginas cada coisa rende. Fração é chance.
const RENDE = { forte: 0.45, guardiao: 1, chefe: 2, mimico: 1, sala: 1, segredo: 1 };
export const papeisNovo = () => ({ tem: {}, usa: {}, busca: null, paginas: {}, soltas: 0, ensaio: 0, fila: [] });
const partes = id => { const i = id.indexOf('_'); return [id.slice(0, i), id.slice(i + 1)]; };
export const papelPor = id => { if (!id) return null; const [m, k] = partes(id), P = CAMINHOS[m]?.[k]; return P ? { ...P, id, m, k, quem: MEMBROS[m].nome } : null; };

export class Papeis {
  constructor(torre) {
    this.t = torre; const d = this.d = torre.d.papeis = { ...papeisNovo(), ...(torre.d.papeis || {}) };
    for (const id of Object.keys(d.tem)) if (!papelPor(id)) delete d.tem[id];
    for (const [m, k] of Object.entries(d.usa)) if (!d.tem[`${m}_${k}`]) delete d.usa[m];
    if (!papelPor(d.busca) || d.tem[d.busca]) this.largarBusca();
    // Até a versão 49 a build era escolhida na árvore. Quem já tinha uma começa com duas páginas do roteiro dela.
    const g = torre.rpg.d; for (const id of g.papeisAntigos || []) if (papelPor(id) && !d.tem[id]) d.paginas[id] = Math.max(2, d.paginas[id] || 0); delete g.papeisAntigos;
  }
  // Vale na subida, nas provas e na biblioteca (para a roupa e o menu mostrarem o que vai subir).
  get vale() { return this.t.subindo || ['biblioteca', 'masmorra'].includes(this.t.jogo.cenaId); }
  papelDe(m) { return this.vale ? this.d.usa[m] || null : null; }
  grau(id) { return this.d.tem[id] || 0; }
  efeitos(m) { const k = this.papelDe(m), P = k && CAMINHOS[m][k]; return P ? [P.ef, ...(this.grau(`${m}_${k}`) > 1 && P.final.ef ? [P.final.ef] : [])] : []; }
  golpes(m, lista) {
    const k = this.papelDe(m), P = k && CAMINHOS[m][k]; if (!P) return lista;
    const l = [...lista], i = l.indexOf(P.troca); if (i >= 0) l[i] = P.golpe; else l.push(P.golpe);
    if (this.grau(`${m}_${k}`) > 1 && P.final.golpe) l.push(P.final.golpe); return l;
  }
  sabe(m, k) { return (RAMOS[m]?.[k]?.lista || []).filter((_, i) => this.t.rpg.temHab(`h_${m}_${k}_${i + 1}`)).length; }
  podeProcurar(id) { const [m, k] = partes(id); return !this.d.tem[id] && this.sabe(m, k) >= PARA_PAPEL; }
  get algum() { return Object.keys(CAMINHOS).some(m => Object.keys(CAMINHOS[m]).some(k => this.podeProcurar(`${m}_${k}`))); }

  // Quanto os adversários da torre crescem por papel vestido: [vida, dano].
  get peso() { let v = 1, b = 1; for (const m of this.t.rpg.emCena) { const g = this.papelDe(m) ? this.grau(`${m}_${this.papelDe(m)}`) : 0; v += [0, 0.03, 0.05][g]; b += [0, 0.02, 0.03][g]; } return [v, b]; }

  // ---- procurar ----
  // Trocar de roteiro no meio do andar solta as páginas que ainda não foram encadernadas.
  procurar(id) { if (!this.podeProcurar(id)) return false; Object.assign(this.d, { busca: id, soltas: 0, ensaio: 0 }); return true; }
  largarBusca() { Object.assign(this.d, { busca: null, soltas: 0, ensaio: 0 }); }
  paginas(id) { return Math.min(PAGINAS, (this.d.paginas[id] || 0) + (this.d.busca === id ? this.d.soltas : 0)); }
  completo(id) { return (this.d.paginas[id] || 0) >= PAGINAS; }
  // Devolve a frase para mostrar, ou nada. `r` é o sorteio da sala.
  achar(onde, r) {
    if (!this.t.run) return ''; const v = RENDE[onde] || 0, n = v >= 1 ? v : r.chance(v) ? 1 : 0; if (!n) return '';
    const P = papelPor(this.d.busca);
    if (!P) return this.algum ? '📜 Página solta de um roteiro. Escolham um papel para procurar no menu Habilidades' : '';
    const falta = PAGINAS - this.paginas(P.id); if (falta <= 0) return ''; const q = Math.min(n, falta); this.d.soltas += q;
    return `📜 +${q} página${q > 1 ? 's' : ''} de ${P.nome} (${this.paginas(P.id)}/${PAGINAS}). Terminem o andar para não perder`;
  }
  encadernar() { const id = this.d.busca; if (!id || !this.d.soltas) return; this.d.paginas[id] = this.paginas(id); this.d.soltas = 0; if (this.completo(id)) { this.d.ensaio = 0; this.d.fila.push(['roteiro', id]); } }
  // Fim da subida: página solta fica para trás e o ensaio recomeça na próxima.
  desceu() { const perdeu = this.d.soltas; this.d.soltas = 0; this.d.ensaio = 0; return perdeu; }

  // ---- ensaio ----
  anotar(evento, n = 1) {
    const P = papelPor(this.d.busca); if (!P || !this.t.run || this.t.provando || !this.completo(P.id) || P.ensaio[0] !== evento || !this.t.rpg.emCena.includes(P.m)) return;
    this.d.ensaio += n; if (this.d.ensaio < P.ensaio[1]) return;
    this.d.tem[P.id] = 1; delete this.d.paginas[P.id]; this.largarBusca(); this.d.fila.push(['papel', P.id]);
    const c = this.t.jogo.combate, a = c?.estado?.aliados.find(x => x.id === P.m); if (a) c.flutuar(a, '🎬 PAPEL CONQUISTADO!', '#ffd84a', true);
  }
  venceuChefe() { for (const m of this.t.rpg.emCena) { const k = this.d.usa[m], id = `${m}_${k}`; if (k && this.d.tem[id] === 1) { this.d.tem[id] = 2; this.d.fila.push(['final', id]); } } }

  // ---- vestir: só onde dá para trocar de roupa com calma ----
  get podeTrocar() { const r = this.t.run; return this.vale && !this.t.provando && (!r || r.estado === 'biblioteca' || r.mapa?.tipo === 'refugio'); }
  vestir(m, k) { if (k && !this.d.tem[`${m}_${k}`]) return false; if (k) this.d.usa[m] = k; else delete this.d.usa[m]; this.t.jogo.vestirCaminhos(); return true; }

  // Telas que ficaram esperando a luta acabar.
  async mostrar() { while (this.d.fila.length) { const [tipo, id] = this.d.fila.shift(), P = papelPor(id); if (P) { this.t.salvar(); await T.telaPapel(this.t, tipo, P); } } }
}
