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
  greve_geral: { nome: 'Greve Geral', icone: '✊', recarga: 2, quebra: 0.11, texto: 'Piquete! Todo golpe com espera fica travado por 2 rodadas.' },
  // Torre do Filipo
  t_tosse: { nome: 'Tosse Real', icone: '😮‍💨', area: true, dano: 0.8, esquiva: 0.55, status: { zonzo: 1 }, abreSi: 1, quebra: 0.12, texto: 'A fumaça deixa o grupo zonzo, e ele perde o fôlego: guarda aberta. É a hora de bater!' },
  t_bonde: { nome: 'Bonde da Bike', icone: '🚲', area: true, dano: 1.05, esquiva: 0.6, quebra: 0.13, texto: 'A gangue da bicicleta atravessa a sala. Ninguém deu sinal com o braço.' },
  t_jardim: { nome: 'Jardim Hostil', icone: '🌿', area: true, dano: 0.7, esquiva: 0.5, status: { erva: 3 }, quebra: 0.12, texto: 'Nasce erva-daninha em todo mundo. Ela cresce a cada rodada.' },
  t_raizes: { nome: 'Raiz Forte', icone: '🌱', area: true, dano: 0.8, esquiva: 0.5, status: { raiz: 2 }, quebra: 0.12, texto: 'O chão segura o pé do grupo: sem esquiva perfeita por 2 rodadas.' },
  t_poda: { nome: 'Poda Radical', icone: '✂️', dano: 1.9, esquiva: 0.65, quebra: 0.13, texto: 'Um golpe só. Enorme. Com tesoura de jardim.' },
  t_mofo: { nome: 'Arquivo Mofado', icone: '🍄', area: true, dano: 0.75, esquiva: 0.5, status: { mofo: 3 }, quebra: 0.11, texto: 'Quem leva fica mofado: toda cura vale metade.' },
  t_alvo: { nome: 'Lista Negra', icone: '🎯', alvos: 2, dano: 0.9, esquiva: 0.6, status: { marcado: 3 }, quebra: 0.11, texto: 'Quem entra na lista leva 30% a mais.' },
  t_muda: { nome: 'Plantar Mudas', icone: '🪴', invoca: ['t_muda_brava', 't_muda_brava_2'], quebra: 0.09, texto: 'Duas mudas brotam do rejunte. Já nascem bravas.' },
  t_estufa: { nome: 'Efeito Estufa', icone: '🏡', cura: 0.1, escudo: 0.12, quebradoPor: ['flash', 'gula'], quebra: 0.11, texto: 'O ar esquenta. Ele se recupera e cria uma casca.' },
  t_boleto: { nome: 'Boleto Vencido', icone: '🧾', area: true, dano: 0.7, esquiva: 0.55, status: { marcado: 2 }, quebra: 0.035, texto: 'Com juros, multa e correção. Quem recebe fica marcado.' },
  t_marretada: { nome: 'Marretada de Barro', icone: '🏺', dano: 2, esquiva: 0.65, status: { zonzo: 1 }, quebra: 0.09, texto: 'O braço inteiro desce. Quebrar o braço acaba com este golpe.' },
  t_bafo: { nome: 'Bafo de Adubo', icone: '💨', area: true, dano: 0.85, esquiva: 0.5, status: { erva: 2 }, quebra: 0.09, texto: 'Sai da boca dele e fica na roupa. Quebrar a cabeça acaba com este golpe.' },
  t_terremoto: { nome: 'Pisão', icone: '🦶', area: true, dano: 1, esquiva: 0.5, quebra: 0.1, texto: 'O andar de baixo reclamou do barulho.' },
  t_livrada: { nome: 'Avalanche de Livros', icone: '📚', area: true, dano: 0.95, esquiva: 0.5, status: { zonzo: 1 }, quebra: 0.09, texto: 'Capa dura. Quebrar o braço que arremessa acaba com este golpe.' },
  t_silencio: { nome: 'SHHHH Definitivo', icone: '🤫', recarga: 2, quebra: 0.08, texto: 'Golpe com espera fica proibido por 2 rodadas. Quebrar a cabeça acaba com este golpe.' },
  t_decreto: { nome: 'Decreto Verde nº 1', icone: '📜', recarga: 2, quebra: 0.11, texto: 'Fica proibido golpe com espera por 2 rodadas. Revogam-se as disposições em contrário.' },
  t_badalada: { nome: 'Badalada na Orelha', icone: '🔔', area: true, dano: 0.95, esquiva: 0.5, som: true, status: { zonzo: 1 }, quebra: 0.12, texto: 'BLÉÉÉM. O dente de todo mundo vibra na mesma nota.' },
  t_agudo: { nome: 'Agudo Final', icone: '🎶', area: true, dano: 0.8, esquiva: 0.5, som: true, status: { chorando: 2 }, quebra: 0.12, texto: 'Ele segura a nota até alguém chorar. Demora pouco.' },
  t_malha: { nome: 'Malha Fina', icone: '🧮', alvos: 2, dano: 0.95, esquiva: 0.6, status: { marcado: 3 }, quebra: 0.11, texto: 'Ele achou uma coxinha não declarada. Quem caiu na malha fica marcado.' },
  t_fofoca: { nome: 'Fofoca de Mármore', icone: '🪦', area: true, dano: 0.7, esquiva: 0.55, status: { chorando: 2 }, quebra: 0.11, texto: 'Ela contou tudo. De todo mundo. Em ordem alfabética.' },
  t_cha: { nome: 'Chá de Boldo Compulsório', icone: '🍵', area: true, dano: 0.75, esquiva: 0.5, status: { mofo: 2 }, quebra: 0.11, texto: 'Desce amargo e fica: toda cura vale metade.' },
  t_sermao: { nome: 'Sermão de Três Horas', icone: '🧘', recarga: 2, quebra: 0.1, texto: 'Ninguém pode levantar. Golpe com espera fica travado por 2 rodadas.' },
  t_sombrinha: { nome: 'Sombrinhada Fúnebre', icone: '☂️', dano: 1.7, esquiva: 0.65, status: { zonzo: 1 }, quebra: 0.12, texto: 'A ponta é de ferro. Os modos também.' },
  t_visita: { nome: 'Dia de Visita', icone: '💐', area: true, dano: 0.8, esquiva: 0.5, status: { raiz: 2 }, quebra: 0.12, texto: 'Uma mão sai da terra para cada um e segura o tornozelo. Sem esquiva perfeita por 2 rodadas.' },
  t_plantao: { nome: 'Dobra de Plantão', icone: '🕕', cura: 0.12, quebra: 0.09, texto: 'Ele emenda um turno no outro e volta com mais disposição que antes.' },
  t_bicuda: { nome: 'Bicuda no Ângulo', icone: '⚽', dano: 1.7, esquiva: 0.65, quebra: 0.12, texto: 'Pegou na veia. A bola ainda não voltou.' },
  t_cuspe: { nome: 'Labareda de Coice', icone: '🔥', alvos: 2, dano: 1, esquiva: 0.6, status: { queimado: 2 }, quebra: 0.12, texto: 'Sai fogo pela cabeça que ela TEM.' },
  t_caos: { nome: 'CAOS TOTAL', icone: '🌪️', area: true, dano: 1.25, esquiva: 0.55, status: { erva: 2, marcado: 1 }, quebra: 0.14, texto: 'Folha, terra, vaso e móvel. Tudo voando.' }
};

// Estados que os especiais deixam no grupo, e o que tira cada um.
export const ESTADOS = {
  queimado: { nome: 'Queimado', icone: '♨️', desc: 'Perde vida no fim de cada rodada. Pomada, Harmonização e Conselho tiram. Babador protege.' },
  zonzo: { nome: 'Zonzo', icone: '😵', desc: 'Menos tempo para desviar. Chiclete e Conselho tiram. Protetor de Ouvido protege.' },
  chorando: { nome: 'Chorando', icone: '😭', desc: 'Bate mais fraco. Chiclete, Harmonização e Conselho tiram. Medalha do Pelado protege.' },
  preso: { nome: 'Preso', icone: '🐻', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' },
  praga: { nome: 'Praga', icone: '🦇', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' },
  encanto: { nome: 'Encanto', icone: '💘', desc: 'Perde a próxima vez. Chiclete e Conselho tiram. Coração de Pedra protege.' },
  // Estados da torre
  erva: { nome: 'Erva-daninha', icone: '🌿', desc: 'Perde vida no fim da rodada, e cada rodada dói mais que a anterior. Pomada, Harmonização e Conselho tiram.' },
  raiz: { nome: 'Enraizado', icone: '🌱', desc: 'O pé está preso: a esquiva perfeita vira esquiva comum. Chiclete e Conselho tiram.' },
  mofo: { nome: 'Mofado', icone: '🍄', desc: 'Toda cura vale metade. Pomada e Conselho tiram.' },
  marcado: { nome: 'Marcado', icone: '🎯', desc: 'Leva 30% a mais de dano. Chiclete e Conselho tiram.' }
};

// Escolha em Opções. `cada`: de quantas em quantas rodadas o chefe prepara um especial na primeira fase.
export const DIFICULDADE = {
  facil: { nome: 'Tranquila', desc: 'Para curtir a história', hp: 0.85, dano: 0.75, cada: 4, quebra: 0.75 },
  normal: { nome: 'Normal', desc: 'Pede estratégia e itens nos chefes', hp: 1, dano: 1, cada: 3, quebra: 1 },
  dificil: { nome: 'Pesada', desc: 'Cada luta é uma briga de verdade', hp: 1.12, dano: 1.22, cada: 2, quebra: 1.25 }
};
