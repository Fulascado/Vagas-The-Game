// Save global: capítulos concluídos e equipe recrutada.
const SAVE_KEY = 'braulios-save-v1';

export function carregarSave() {
  try {
    const dados = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      capitulosConcluidos: Array.isArray(dados.capitulosConcluidos) ? dados.capitulosConcluidos : [],
      equipe: Array.isArray(dados.equipe) ? dados.equipe : [],
      ultimaCena: dados.ultimaCena || 'menu'
    };
  } catch { return { capitulosConcluidos: [], equipe: [], ultimaCena: 'menu' }; }
}

export function salvarSave(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}
