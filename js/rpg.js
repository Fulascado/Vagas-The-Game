// Estado do grupo: nível, XP, contos, itens, equipamentos, habilidades e quem está ativo.
import { MEMBROS, ITENS, HABILIDADES, MAX_GRUPO, ESPACOS } from './dados.js?v=29';

export function rpgInicial() {
  return {
    nivel: 1, xp: 0, pontos: 0, contos: 0,
    habs: [], hp: {}, equipe: ['rodrigo', 'cinegrafista'], ativos: ['rodrigo', 'cinegrafista'],
    itens: {}, equip: {}, feitos: {}, buffs: {}, vistos: []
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
    if (!this.d.equipe.includes(id)) this.d.equipe.push(id);
    if (this.d.ativos.includes(id)) return 'ativo';
    if (this.d.ativos.length >= MAX_GRUPO) return 'reserva';
    this.d.ativos.push(id); return 'ativo';
  }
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
  curarGrupo(fracao) { for (const id of this.d.ativos) this.d.hp[id] = Math.min(1, this.vida(id) + fracao); }
  descansar() { for (const id of this.d.equipe) this.d.hp[id] = 1; this.d.buffs = {}; }
  get cansaco() { return Math.min(...this.d.ativos.map(id => this.vida(id))); }

  // ---- habilidades ----
  temHab(id) { return this.d.habs.includes(id); }
  podeAprender(membro, h) {
    if (this.temHab(h.id) || this.d.pontos < 1) return false;
    if (h.req && !this.temHab(h.req)) return false;
    if (h.final && HABILIDADES[membro].filter(x => this.temHab(x.id)).length < 3) return false;
    return true;
  }
  aprender(membro, idHab) {
    const h = HABILIDADES[membro]?.find(x => x.id === idHab);
    if (!h || !this.podeAprender(membro, h)) return false;
    this.d.habs.push(idHab); this.d.pontos--; return true;
  }
  efeitosHab(id) { return (HABILIDADES[id] || []).filter(h => this.temHab(h.id)).map(h => h.ef); }
  // Efeito que vale para o grupo inteiro, vindo de qualquer membro ativo.
  efeitoGrupo(chave) { return this.d.ativos.flatMap(id => this.efeitosHab(id)).reduce((t, ef) => t + (Number(ef[chave]) || 0), 0); }

  // ---- equipamentos e itens ----
  equipDe(id) { return this.d.equip[id] ||= {}; }
  itensEquipados(id) { return Object.values(this.equipDe(id)).map(i => ITENS[i]).filter(Boolean); }
  somaEquip(chave) { return this.d.ativos.flatMap(id => this.itensEquipados(id)).reduce((t, i) => t + (i.ef?.[chave] || 0), 0) + (['moedas'].includes(chave) ? this.efeitoGrupo(chave) : 0); }
  qtd(item) { return this.d.itens[item] || 0; }
  dar(item, n = 1) { if (ITENS[item]) this.d.itens[item] = Math.max(0, this.qtd(item) + n); if (!this.d.itens[item]) delete this.d.itens[item]; }
  podeUsarEquip(membro, item) { const i = ITENS[item]; return i?.tipo === 'equip' && (!i.quem || i.quem.includes(membro)); }
  equipar(membro, item) {
    if (!this.podeUsarEquip(membro, item) || !this.qtd(item)) return false;
    const espaco = ITENS[item].espaco; this.desequipar(membro, espaco);
    this.dar(item, -1); this.equipDe(membro)[espaco] = item; return true;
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
      hp: Math.round(m.hp * (1 + 0.08 * n) * (1 + hab('hp')) + eq('hp')),
      atk: (m.atk * (1 + 0.065 * n) + eq('atk')) * (1 + hab('atk')),
      def: Math.min(0.45, hab('def') + eq('def')),
      crit: hab('crit') + eq('crit'),
      janela: 1 + hab('janela') + eq('janela') + this.efeitoGrupo('janelaGrupo'),
      cura: 1 + hab('cura') + eq('cura'),
      zoom: 1 + this.somaEquip('zoom')
    };
  }
  golpes(id) {
    const extra = [...this.efeitosHab(id).map(e => e.libera), ...this.itensEquipados(id).map(i => i.libera)].filter(Boolean);
    return [...MEMBROS[id].golpes, ...extra];
  }
  tem(id, efeito) { return this.efeitosHab(id).some(e => e[efeito]); }
  preco(item) { return Math.max(1, Math.round((ITENS[item]?.preco || 0) * (1 - Math.min(0.3, this.efeitoGrupo('desconto'))))); }
  precoVenda(item) { return Math.max(1, Math.round((ITENS[item]?.preco || 30) * 0.4)); }
}

// Preenche o que faltar em saves de versões anteriores.
function completar(d) {
  const base = rpgInicial();
  if (!d || typeof d !== 'object') return base;
  for (const [k, v] of Object.entries(base)) if (d[k] === undefined || d[k] === null || (typeof v === 'number' && !Number.isFinite(d[k]))) d[k] = v;
  d.equipe = [...new Set(['rodrigo', 'cinegrafista', ...d.equipe])].filter(id => MEMBROS[id]);
  d.ativos = [...new Set(['rodrigo', 'cinegrafista', ...d.ativos])].filter(id => d.equipe.includes(id)).slice(0, MAX_GRUPO);
  return d;
}
