// Save global: capítulos concluídos e equipe recrutada.
const SAVE_KEY = 'braulios-save-v1';

export function carregarSave() {
  try {
    const dados = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const inventario = Array.isArray(dados.inventario) ? dados.inventario.map(item => item === 'Chave do Banheiro' ? '🔑 Chave do Banheiro da Oz' : item) : [];
    const equipado = dados.equipado === 'Escapamento Cromado 2T' ? 'escapamento_cromado' : (dados.equipado || null);
    return {
      capitulosConcluidos: Array.isArray(dados.capitulosConcluidos) ? dados.capitulosConcluidos : [],
      equipe: Array.isArray(dados.equipe) ? dados.equipe : [],
      ultimaCena: dados.ultimaCena || 'menu',
      inventario,
      equipado,
      cap2: dados.cap2 && typeof dados.cap2 === 'object' ? dados.cap2 : {}
    };
  } catch { return { capitulosConcluidos: [], equipe: [], ultimaCena: 'menu', inventario: [], equipado: null, cap2: {} }; }
}

export function salvarSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* navegação privada ou sem espaço: joga sem salvar */ }
}

// Começar o capítulo 2 do zero: sem isto o Danilo já nascia no grupo e a gangue, "derrotada", sumia dos fundos.
export function reiniciarCap2(save) {
  save.cap2 = {};
  save.equipe = save.equipe.filter(id => id !== 'danilo');
  save.inventario = save.inventario.filter(item => !['🔑 Chave do Banheiro da Oz', 'escapamento_cromado'].includes(item));
  save.equipado = null;
  salvarSave(save);
}
