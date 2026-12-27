// A manha de cada inimigo comum: um golpe especial próprio, avisado uma rodada antes, como o dos chefes, só que mais leve.
// Fica fora de dados.js porque parte de dados.js é refeita pelas ferramentas de equilíbrio. `quebradoPor: 'fraco'` usa a fraqueza do dono.
import { INIMIGOS } from './dados.js?v=44';
import { ESPECIAIS } from './especiais.js?v=44';

const MANHAS = {
  // Capítulo 2
  panfleteiro: { nome: 'Chuva de Panfleto', icone: '📄', area: true, dano: 0.55, esquiva: 0.8, status: { marcado: 1 }, quebra: 0.16, texto: 'Todo mundo de mão cheia. Quem segura papel apanha 30% a mais.' },
  bebado: { nome: 'Abraço Molhado', icone: '🤗', dano: 0.8, esquiva: 1, status: { preso: 1 }, quebra: 0.17, texto: '“Vocês são meus irmãos.” Quem leva em cheio perde a próxima vez.' },
  vendedor_oculos: { nome: 'Mostruário Aberto', icone: '🕶️', escudo: 0.2, quebradoPor: 'fraco', quebra: 0.15, texto: 'Ele se protege atrás de quarenta óculos originais. O golpe em que ele é fraco quebra em dobro.' },
  tio_amendoim: { nome: 'Prova Grátis', icone: '🥜', alvos: 2, dano: 0.7, esquiva: 0.8, status: { mofo: 2 }, quebra: 0.16, texto: 'Salgado demais. Com essa sede, toda cura vale metade.' },
  morador_rua: { nome: 'Pergunta Sem Resposta', icone: '🤔', recarga: 1, quebra: 0.14, texto: 'O grupo inteiro para para pensar. Golpe com espera fica travado mais uma rodada.' },
  hipster: { nome: 'Degustação Orientada', icone: '🍺', cura: 0.16, quebra: 0.13, texto: 'Notas de cevada, madeira e superioridade. Ele se recupera.' },
  capanga_retrovisor: { nome: 'Farol Alto no Espelho', icone: '🪞', dano: 0.75, esquiva: 1, status: { zonzo: 1 }, quebra: 0.2, texto: 'O reflexo pega no olho. Quem leva em cheio fica zonzo.' },
  capanga_corta_giro: { nome: 'Corta-Giro Desregulado', icone: '🏍️', escudo: 0.15, quebradoPor: 'fraco', quebra: 0.2, texto: 'Ele some dentro da própria fumaça.' },
  // Capítulo 3
  seguranca: { nome: 'Acompanhar até a Porta', icone: '🚪', dano: 0.9, esquiva: 1, status: { preso: 1 }, quebra: 0.14, texto: 'A mão no ombro. Quem leva em cheio perde a próxima vez.' },
  locutor: { nome: 'Oferta Relâmpago', icone: '📢', area: true, dano: 0.7, esquiva: 0.7, som: true, status: { zonzo: 1 }, quebra: 0.15, texto: 'NO MICROFONE. NO TALO. Quem levou fica zonzo.' },
  baleiro: { nome: 'Bala de Iogurte Vencida', icone: '🍬', alvos: 2, dano: 0.5, esquiva: 1, status: { encanto: 1 }, quebra: 0.15, texto: 'Quem leva em cheio fica de boca aberta olhando o papel e perde a vez.' },
  profeta: { nome: 'Previsão de Baldeação', icone: '🔮', alvos: 2, dano: 0.8, esquiva: 0.7, status: { marcado: 2 }, quebra: 0.15, texto: '“Eu vi vocês apanhando!” Quem foi visto leva 30% a mais.' },
  // Capítulo 4
  sudito: { nome: 'Prove um Pedaço', icone: '🍔', dano: 1.1, esquiva: 0.7, suga: 0.7, quebra: 0.14, texto: 'Quem prova é ele. Recupera boa parte do que tirou.' },
  estagiario: { nome: 'Banco de Horas', icone: '🕘', escudo: 0.14, quebradoPor: 'fraco', quebra: 0.16, texto: 'Ele não pode cair antes das seis.' },
  // Capítulo 5
  garcom_comanda: { nome: 'Couvert Artístico', icone: '🧾', area: true, dano: 0.55, esquiva: 0.8, status: { marcado: 2 }, quebra: 0.14, texto: 'Ninguém pediu, todo mundo paga. Quem está na comanda leva 30% a mais.' },
  garcom_andar: { nome: 'Bandeja na Frente', icone: '🍽️', escudo: 0.22, quebradoPor: 'fraco', quebra: 0.14, texto: 'Inox legítimo. O golpe em que ele é fraco amassa em dobro.' },
  marido_fuga: { nome: 'Ela Está Ligando!', icone: '📞', area: true, dano: 0.5, esquiva: 0.7, status: { chorando: 2 }, quebra: 0.14, texto: 'Dá tanta pena que o grupo bate mais fraco.' },
  // Capítulo 6
  estatua_viva: { nome: 'Voltar a Ser Estátua', icone: '🗽', escudo: 0.26, quebradoPor: 'fraco', quebra: 0.14, texto: 'Parou de respirar. Só volta se rasgar a pose, ou com moeda.' },
  alternativo: { nome: 'Olhar de Julgamento', icone: '🙄', area: true, dano: 0.6, esquiva: 0.7, status: { chorando: 2 }, quebra: 0.14, texto: '“Que... comum.” O grupo sente e bate mais fraco.' }
};
for (const [id, m] of Object.entries(MANHAS)) {
  const d = INIMIGOS[id]; if (!d || d.especiais) continue;
  ESPECIAIS[`m_${id}`] = m.quebradoPor === 'fraco' ? { ...m, quebradoPor: d.fraco } : m; d.especiais = { fase1: [`m_${id}`], fase2: [`m_${id}`] };
}
