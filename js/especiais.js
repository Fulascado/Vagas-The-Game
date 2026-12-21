// Golpes especiais dos chefes e mini-chefes, estados e dificuldade.
// Ficam fora de dados.js porque parte de dados.js é refeita pelas ferramentas de equilíbrio.
//
// Especial: o chefe avisa uma rodada antes (balão roxo ⚠️ e barra roxa de concentração).
//   quebra: quanto da vida máxima dele é preciso tirar, nessa rodada, para cortar o golpe.
//   dano: multiplica o dano normal dele (sem `dano` = não machuca, acontece direto).
//   esquiva: quanto a esquiva perfeita tira (1 = tira tudo; 0,5 = metade). A boa tira metade disso.
//   area: em todo mundo • alvos: quantas pessoas • status: estado e por quantas rodadas • som: barulho (Protetor de Ouvido reduz)
//   suga: parte do dano que ele recupera (Alho impede) • invoca: chama ajudantes • cura: cura toda a turma dele
//   escudo: parte da vida dele em escudo (quebradoPor: tipo de golpe que rasga em dobro) • recarga: trava os golpes com espera
export const ESPECIAIS = {
  // Capítulo 2: Clube da Mobilete
  randandan_ensurdecedor: { nome: 'Randandan Ensurdecedor', icone: '📢', area: true, dano: 1.05, esquiva: 0.5, som: true, status: { zonzo: 1 }, quebra: 0.12, texto: 'O escapamento sem abafador estoura no ouvido de todo mundo. Quem levou fica zonzo.' },
  chama_gangue: { nome: 'Chama a Gangue', icone: '📣', invoca: ['capanga_retrovisor', 'capanga_corta_giro'], quebra: 0.09, texto: '“Ô, RAPAZIADA!” Os capangas voltam empurrando a mobilete.' },
  // Capítulo 3: Berê e Sosô
  abraco_urso: { nome: 'Abraço de Urso', icone: '🐻', dano: 1.2, esquiva: 0.6, status: { preso: 1 }, quebra: 0.12, texto: 'Com rebites. Quem é abraçado perde a próxima vez.' },
  coturnada: { nome: 'Coturnada Geral', icone: '🥾', area: true, dano: 0.95, esquiva: 0.5, quebra: 0.13, texto: 'Ela pula. O chão do bar inteiro sente.' },
  praga_meia_noite: { nome: 'Praga da Meia-Noite', icone: '🦇', alvos: 2, dano: 0.7, esquiva: 1, status: { praga: 1 }, quebra: 0.11, texto: 'Quem leva em cheio fica amaldiçoado e perde a vez olhando o celular.' },
  visualizou: { nome: 'Visualizou e Não Respondeu', icone: '📱', area: true, dano: 0.8, esquiva: 0.5, status: { chorando: 2 }, quebra: 0.12, texto: 'Dois tracinhos azuis. O grupo inteiro fica chorando e bate mais fraco.' },
  // Capítulo 4: Five Kings
  bandeirao: { nome: 'Bandeirão do Verdão', icone: '🚩', escudo: 0.2, quebradoPor: 'zoeira', quebra: 0.11, texto: 'Ele se enrola no bandeirão. Zoeira rasga o pano em dobro.' },
  corneta: { nome: 'Corneta no Ouvido', icone: '📯', area: true, dano: 1.05, esquiva: 0.5, som: true, status: { zonzo: 1 }, quebra: 0.12, texto: 'PÓÓÓÓ! Ninguém escuta mais nada. Quem levou fica zonzo.' },
  reuniao: { nome: 'Reunião de Alinhamento', icone: '📅', recarga: 2, quebra: 0.11, texto: 'Todo golpe com espera fica travado por 2 rodadas. Podia ser um e-mail.' },
  cafezinho: { nome: 'Cafezinho de Duas Horas', icone: '☕', cura: 0.2, quebra: 0.09, texto: 'A turma dele para para um café e volta recuperada.' },
  cebola: { nome: 'Chuva de Cebola Roxa', icone: '🧅', area: true, dano: 0.85, esquiva: 0.5, status: { chorando: 2 }, quebra: 0.12, texto: 'Todo mundo chorando. Ninguém sabe se é emoção.' },
  suditos: { nome: 'Convocar Súditos', icone: '🍔', invoca: ['estagiario', 'estagiario'], quebra: 0.09, texto: '“Súditos! Ao trono!” Os estagiários voltam ajeitando o boné.' },
  cheddar: { nome: 'Cheddar Fervendo', icone: '🧀', dano: 1.7, esquiva: 0.6, status: { queimado: 3 }, quebra: 0.13, texto: 'Direto do balde. Queima por três rodadas.' },
  // Capítulo 5: Casarão
  patada: { nome: 'Patada de Crachá', icone: '🪪', dano: 1.6, esquiva: 0.65, status: { zonzo: 1 }, quebra: 0.13, texto: 'O crachá bate antes da mão. Quem levou fica zonzo.' },
  encanto_massa: { nome: 'Encanto em Massa', icone: '💘', area: true, dano: 0.5, esquiva: 1, status: { encanto: 1 }, quebra: 0.12, texto: 'Quem leva em cheio fica encantado e perde a vez.' },
  coracao_partido: { nome: 'Coração Partido', icone: '💔', area: true, dano: 0.75, esquiva: 0.5, status: { chorando: 2 }, quebra: 0.13, texto: '“Eu nunca te amei.” O grupo inteiro chora junto.' },
  leque: { nome: 'Leque na Testa', icone: '🪭', alvos: 2, dano: 1.1, esquiva: 0.6, quebra: 0.12, texto: 'Dois de uma vez. O leque é de madeira maciça.' },
  // Capítulo 6: Hotline
  mordidinha: { nome: 'Mordidinha Social', icone: '🧛', dano: 1.5, esquiva: 0.6, suga: 0.6, quebra: 0.12, texto: 'Ele recupera boa parte do que morde. Alho no pescoço impede.' },
  mordida_social: { nome: 'Mordida Social', icone: '🩸', dano: 1.6, esquiva: 0.6, suga: 0.7, quebra: 0.12, texto: 'O Conde recupera quase tudo o que morde. Alho no pescoço impede.' },
  baile_morcegos: { nome: 'Baile dos Morcegos', icone: '🦇', invoca: ['morcego', 'morcego'], quebra: 0.09, texto: 'Ele bate palma duas vezes e o teto responde.' },
  grave_alem: { nome: 'Grave do Além', icone: '🔊', area: true, dano: 1.05, esquiva: 0.5, som: true, status: { zonzo: 1 }, quebra: 0.13, texto: 'O grave sai do caixão. Quem levou fica zonzo.' },
  // Capítulo 7: figurantes em greve
  nota_fiscal: { nome: 'Nota Fiscal do Cachê', icone: '🧾', alvos: 2, dano: 1.3, esquiva: 0.6, status: { chorando: 2 }, quebra: 0.12, texto: 'O valor da nota faz qualquer um chorar.' },
  hora_extra: { nome: 'Hora Extra', icone: '⏰', cura: 0.15, quebra: 0.09, texto: 'Os figurantes cobram hora extra e voltam renovados.' },
  greve_geral: { nome: 'Greve Geral', icone: '✊', recarga: 2, quebra: 0.11, texto: 'Piquete! Todo golpe com espera fica travado por 2 rodadas.' }
};

// Estados que os especiais deixam no grupo, e o que tira cada um.
export const ESTADOS = {
  queimado: { nome: 'Queimado', icone: '♨️', desc: 'Perde vida no fim de cada rodada. Pomada, Harmonização e Conselho tiram. Babador protege.' },
  zonzo: { nome: 'Zonzo', icone: '😵', desc: 'Menos tempo para desviar. Chiclete e Conselho tiram. Protetor de Ouvido protege.' },
  chorando: { nome: 'Chorando', icone: '😭', desc: 'Bate mais fraco. Chiclete, Harmonização e Conselho tiram. Medalha do Pelado protege.' },
  preso: { nome: 'Preso', icone: '🐻', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' },
  praga: { nome: 'Praga', icone: '🦇', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' },
  encanto: { nome: 'Encanto', icone: '💘', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' }
};

// Escolha em Opções. `cada`: de quantas em quantas rodadas o chefe prepara um especial na primeira fase.
export const DIFICULDADE = {
  facil: { nome: 'Tranquila', desc: 'Para curtir a história', hp: 0.85, dano: 0.75, cada: 4, quebra: 0.75 },
  normal: { nome: 'Normal', desc: 'Pede estratégia e itens nos chefes', hp: 1, dano: 1, cada: 3, quebra: 1 },
  dificil: { nome: 'Pesada', desc: 'Cada luta é uma briga de verdade', hp: 1.12, dano: 1.22, cada: 2, quebra: 1.25 }
};
