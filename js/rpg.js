// Estado do grupo: nível, XP, contos, itens, equipamentos, habilidades e quem está ativo.
import { MEMBROS, ITENS, MAX_GRUPO, ESPACOS } from './dados.js?v=54';
import { HABILIDADES, CUSTO_REFAZER } from './habilidades.js?v=54';
import { CAMINHOS } from './builds.js?v=54';

export function rpgInicial() {
  return {
    nivel: 1, xp: 0, pontos: 0, contos: 0,
    habs: [], hp: {}, equipe: ['rodrigo'], ativos: ['rodrigo'],
    itens: {}, equip: {}, feitos: {}, buffs: {}, vistos: [], arvore: 3
  };
}

export class Grupo {
  constructor(dados) { this.d = completar(dados); }

  // ---- nível ----
  get xpParaSubir() { return 65 + 65 * (this.d.nivel - 1); }
  ganharXP(valor) {
    const bonus = 1 + this.somaEquip('xp');
    const ganho = Math.max(0, Math.round((Number(valor) || 0) * bonus));
    this.d.xp += ganho;
    let subiu = 0;
    while (this.d.xp >= this.xpParaSubir) {
      this.d.xp -= this.xpParaSubir; this.d.nivel++; this.d.pontos++; subiu++;
      // Subir de nível dá um respiro, mas não cura tudo.
      for (const id of this.d.equipe) this.d.hp[id] = Math.min(1, this.vida(id) + 0.35);
    }
    return { ganho, subiu };
  }
  ganharContos(valor, comBonus = false) {
    const ganho = Math.round((Number(valor) || 0) * (comBonus ? 1 + this.somaEquip('moedas') : 1));
    this.d.contos = Math.max(0, this.d.contos + ganho);
    return ganho;
  }

  // Recompensa que só vale uma vez por partida, para ninguém ficar rico falando com o mesmo gato.
  primeiraVez(chave) { if (this.d.feitos[chave]) return false; this.d.feitos[chave] = 1; return true; }

  // ---- grupo ----
  entrar(id) {
    if (!MEMBROS[id]) return 'nada';
    if (id === 'cinegrafista') this.d.camera = true;
    if (!this.d.equipe.includes(id)) this.d.equipe.push(id);
    if (this.d.ativos.includes(id)) return 'ativo';
    if (this.d.ativos.length >= MAX_GRUPO) return 'reserva';
    this.d.ativos.push(id); return 'ativo';
  }
  // O Cinegrafista filma de fora: não ocupa vaga e não apanha. Depois do fim da história ele pode entrar no grupo (`camera`).
  get noApoio() { return this.ativos.includes('cinegrafista') ? [] : ['cinegrafista']; }
  get emCena() { return [...this.ativos, ...this.noApoio]; }
  get turma() { return [...new Set([...this.d.equipe, 'cinegrafista'])]; } // quem tem habilidades e equipamento para arrumar
  // Prova da torre escala só alguns. Não vai para o save: fechou o jogo, o grupo volta inteiro.
  get ativos() { return this.escalados || this.d.ativos; }
  get reservas() { return this.d.equipe.filter(id => !this.d.ativos.includes(id)); }
  trocar(sai, entra) {
    if (sai && MEMBROS[sai]?.fixo) return false;
    if (sai) this.d.ativos = this.d.ativos.filter(id => id !== sai);
    if (entra && this.d.equipe.includes(entra) && !this.d.ativos.includes(entra) && this.d.ativos.length < MAX_GRUPO) this.d.ativos.push(entra);
    return true;
  }

  // ---- paciência (vida), guardada em fração para acompanhar mudanças de equipamento ----
  vida(id) { return this.d.hp[id] ?? 1; }
  hpAtual(id) { return Math.round(this.vida(id) * this.stats(id).hp); }
  curar(id, pontos) { this.d.hp[id] = Math.min(1, Math.max(0, this.vida(id) + pontos / this.stats(id).hp)); }
  curarGrupo(fracao) { for (const id of this.ativos) this.d.hp[id] = Math.min(1, this.vida(id) + fracao); }
  descansar() { for (const id of this.d.equipe) this.d.hp[id] = 1; this.d.buffs = {}; }
  get cansaco() { return Math.min(...this.d.ativos.map(id => this.vida(id))); }

  // ---- habilidades ----
  temHab(id) { return this.d.habs.includes(id); }
  podeAprender(membro, h) {
    return !this.temHab(h.id) && this.d.pontos >= h.custo && this.liberada(membro, h);
  }
  // Dentro de um ramo, uma habilidade abre a seguinte.
  liberada(membro, h) { return h.n === 1 || this.temHab(`h_${membro}_${h.ramo}_${h.n - 1}`); }
  // Papel vestido (papeis.js). Só existe na torre: em qualquer outro lugar não há nenhum.
  caminho(membro) { return this.extra?.papeis?.papelDe(membro) || null; }
  // Roupa de cada um conforme o papel (skins.js).
  roupas() { return Object.fromEntries(this.turma.map(id => [id, this.caminho(id)]).filter(([, c]) => c).map(([id, c]) => [id, `b_${id}_${c}`])); }
  pontosEm(membro) { return (HABILIDADES[membro] || []).filter(h => this.temHab(h.id)).reduce((t, h) => t + h.custo, 0); }
  custoRefazer(membro) { return this.pontosEm(membro) * CUSTO_REFAZER; }
  refazer(membro) {
    const n = this.pontosEm(membro), preco = this.custoRefazer(membro); if (!n || this.d.contos < preco) return false;
    const vida = this.vida(membro); this.d.contos -= preco; this.d.pontos += n; this.d.habs = this.d.habs.filter(id => !HABILIDADES[membro].some(h => h.id === id)); this.d.hp[membro] = vida; return true;
  }
  aprender(membro, idHab) {
    const h = HABILIDADES[membro]?.find(x => x.id === idHab);
    if (!h || !this.podeAprender(membro, h)) return false;
    this.d.habs.push(idHab); this.d.pontos -= h.custo; return true;
  }
  efeitosHab(id) { return [...(HABILIDADES[id] || []).filter(h => this.temHab(h.id)).map(h => h.ef), ...(this.extra?.papeis?.efeitos(id) || [])]; }
  // Efeito que vale para o grupo inteiro, vindo de qualquer membro ativo.
  efeitoGrupo(chave) { return this.emCena.flatMap(id => this.efeitosHab(id)).reduce((t, ef) => t + (Number(ef[chave]) || 0), 0); }

  // ---- equipamentos e itens ----
  equipDe(id) { return this.d.equip[id] ||= {}; }
  // `extra` vem da torre: livros valem como itens do grupo inteiro, e golpes aprendidos entram na lista de quem aprendeu.
  itensEquipados(id) { return [...Object.values(this.equipDe(id)).map(i => ITENS[i]).filter(Boolean), ...(this.extra?.livros(id) || [])]; }
  somaEquip(chave) { return this.emCena.flatMap(id => this.itensEquipados(id)).reduce((t, i) => t + (i.ef?.[chave] || 0), 0) + (['moedas'].includes(chave) ? this.efeitoGrupo(chave) : 0); }
  qtd(item) { return this.d.itens[item] || 0; }
  dar(item, n = 1) { if (ITENS[item]) this.d.itens[item] = Math.max(0, this.qtd(item) + n); if (!this.d.itens[item]) delete this.d.itens[item]; }
  podeUsarEquip(membro, item) { const i = ITENS[item]; return i?.tipo === 'equip' && (!i.quem || i.quem.includes(membro)); }
  equipar(membro, item) {
    if (!this.podeUsarEquip(membro, item) || !this.qtd(item)) return false;
    const espaco = ITENS[item].espaco, antes = this.equipDe(membro)[espaco]; this.desequipar(membro, espaco);
    this.dar(item, -1); this.equipDe(membro)[espaco] = item; this.extra?.aoVestir(membro, espaco, antes, item); return true;
  }
  desequipar(membro, espaco) {
    const atual = this.equipDe(membro)[espaco];
    if (!atual || !ESPACOS[espaco]) return;
    delete this.d.equip[membro][espaco]; this.dar(atual, 1);
  }
  temItem(item) { return this.qtd(item) > 0 || Object.values(this.d.equip).some(e => Object.values(e).includes(item)); }

  stats(id) {
    const m = MEMBROS[id], n = this.d.nivel - 1, habs = this.efeitosHab(id), itens = this.itensEquipados(id).map(i => i.ef || {});
    const hab = k => habs.reduce((t, e) => t + (Number(e[k]) || 0), 0), eq = k => itens.reduce((t, e) => t + (Number(e[k]) || 0), 0);
    return {
      hp: Math.round((m.hp * (1 + 0.08 * n) * (1 + hab('hp')) + eq('hp')) * Math.max(0.4, 1 + eq('hpPct'))),
      atk: (m.atk * (1 + 0.065 * n) + eq('atk')) * (1 + hab('atk')) * (1 + eq('atkPct')),
      def: Math.min(this.extra?.subindo ? 0.6 : 0.45, hab('def') + eq('def')),
      crit: hab('crit') + eq('crit') + this.efeitoGrupo('critGrupo'),
      janela: 1 + hab('janela') + eq('janela') + this.efeitoGrupo('janelaGrupo'),
      cura: 1 + hab('cura') + eq('cura'),
      zoom: Math.max(0.4, 1 + this.somaEquip('zoom') + this.efeitoGrupo('zoomGanho'))
    };
  }
  golpes(id) {
    const sabe = [...MEMBROS[id].golpes, ...this.efeitosHab(id).map(e => e.libera).filter(Boolean)];
    return [...(this.extra?.papeis?.golpes(id, sabe) || sabe), ...this.itensEquipados(id).map(i => i.libera).filter(Boolean), ...(this.extra?.golpes(id) || [])];
  }
  tem(id, efeito) { return this.efeitosHab(id).some(e => e[efeito]); }
  preco(item) { return Math.max(1, Math.round((ITENS[item]?.preco || 0) * (1 - Math.min(0.3, this.efeitoGrupo('desconto'))))); }
  precoVenda(item) { return Math.max(1, Math.round((ITENS[item]?.preco || 30) * 0.4)); }
}

// Preenche o que faltar em saves de versões anteriores.
function completar(d) {
  const base = rpgInicial();
  if (!d || typeof d !== 'object') return base;
  // A árvore já mudou duas vezes (versões 43 e 50): os pontos gastos na anterior voltam inteiros. Na da 43 cada degrau custava 1, e o terceiro era a build escolhida.
  if (d.arvore !== 3) {
    const habs = Array.isArray(d.habs) ? d.habs : [], n = habs.length; if (d.arvore === 2) d.papeisAntigos = Object.keys(CAMINHOS).flatMap(m => Object.keys(CAMINHOS[m]).filter(c => habs.includes(`${m}_${c}_3`)).map(c => `${m}_${c}`));
    d.pontos = (Number(d.pontos) || 0) + n; d.habs = []; d.arvore = 3; if (n) d.devolvidos = n;
  }
  for (const [k, v] of Object.entries(base)) if (d[k] === undefined || d[k] === null || (typeof v === 'number' && !Number.isFinite(d[k]))) d[k] = v;
  const cabe = id => MEMBROS[id] && (id !== 'cinegrafista' || d.camera); // até a versão 31 ele ocupava uma vaga
  d.equipe = [...new Set(['rodrigo', ...d.equipe])].filter(cabe);
  const vagou = !d.camera && d.ativos.includes('cinegrafista');
  d.ativos = [...new Set(['rodrigo', ...d.ativos])].filter(id => d.equipe.includes(id)).slice(0, MAX_GRUPO);
  // Save antigo: a vaga que era da câmera vai para quem estava no sofá.
  if (vagou && d.ativos.length < MAX_GRUPO) { const r = d.equipe.find(id => !d.ativos.includes(id)); if (r) d.ativos.push(r); }
  return d;
}
