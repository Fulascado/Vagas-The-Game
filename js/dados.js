// Números e textos do RPG: grupo, golpes, itens, habilidades e adversários.
// Tudo que é balanceamento mora aqui. Mexeu num número, salvou, recarregou: já vale.

// Golpes especiais, estados e dificuldade moram em especiais.js (as ferramentas de equilíbrio refazem partes deste arquivo).
export { ESPECIAIS, ESTADOS, DIFICULDADE } from './especiais.js?v=41';

export const MAX_GRUPO = 4;
export const MOEDA = 'contos';

// Cada tipo de golpe funciona melhor contra uns adversários e pior contra outros (`fraco` / `resiste`).
export const TIPOS = {
  marra: { nome: 'Marra', icone: '💪' },
  labia: { nome: 'Lábia', icone: '🗣️' },
  flash: { nome: 'Flash', icone: '📸' },
  zoeira: { nome: 'Zoeira', icone: '🍺' },
  musica: { nome: 'Música', icone: '🎸' },
  fofura: { nome: 'Fofura', icone: '🐾' },
  gula: { nome: 'Gula', icone: '🍔' },
  charme: { nome: 'Charme', icone: '😏' },
  chiado: { nome: 'Chiado', icone: '📺' }
};

// hp e atk são do nível 1. `fixo`: não sai do grupo de jeito nenhum.
export const MEMBROS = {
  rodrigo: {
    nome: 'Gordão', papel: 'Protagonista • segura a bronca', tipo: 'marra', comando: 'barra', jeito: 'Marretada: solte quando o peso passar no dourado e toque o sino.', hp: 110, atk: 10, fixo: true,
    golpes: ['direto', 'paisagem', 'nargas'],
    bio: 'Percepção -10, barriga +10. Chama a atenção do adversário e aguenta o tranco. Se ele cai, acabou o filme.',
    recusa: ['Poh, mermão, eu sou o protagonista! Vai trocar o nome do jogo também?', 'Poh, mermão... a casa é MINHA. Quem sai é você.', 'Poh, mermão, sem mim isso aqui vira documentário.']
  },
  cinegrafista: {
    nome: 'Cinegrafista', papel: 'Câmera • filma de fora e solta o Zoom Dramático', tipo: 'flash', comando: 'foco', jeito: 'Foco: aperte quando o anel encaixar no alvo.', hp: 82, atk: 8,
    golpes: ['filmar', 'luz', 'zoom'],
    bio: 'Ninguém sabe o nome dele. Não ocupa vaga e não apanha: filma a briga, enche o Zoom sozinho, cega o adversário e solta o clarão.',
    entra: 'Alguém segura a câmera? Ninguém? Tá, eu bato com ela na mão.', sai: 'Volto pra trás da lente. Lá ninguém me acerta.'
  },
  octaviano: {
    nome: 'Octaviano', papel: 'Enrolador • abre a guarda', tipo: 'labia', comando: 'memoria', jeito: 'Enrolação: decore as setas e a mentira que vem com elas. No fim, alguém desconfia e pergunta.', hp: 75, atk: 7,
    golpes: ['historia', 'documentario', 'laudo'],
    bio: 'Médico nas horas vagas, ator nas horas erradas. Enrola o adversário para o resto do grupo bater mais forte.',
    entra: 'Voltei, mermão! O plano continua de pé. Que plano? Nenhum, esquece.', sai: 'Tá bom, eu fico. Mas vou ficar mandando mensagem no grupo.'
  },
  danilo: {
    nome: 'Danilo', papel: 'Sommelier • cura o grupo', tipo: 'zoeira', comando: 'colarinho', jeito: 'Colarinho: toque para servir e toque de novo para parar no colarinho.', hp: 85, atk: 8,
    golpes: ['espuma', 'harmonizar', 'palestra'],
    bio: 'Sobreviveu ao banheiro da Oz. Cura com cerveja artesanal e derruba com palestra sobre lúpulo.',
    entra: 'Tô dentro! Só me avisa se tiver cachorro no caminho.', sai: 'Fechou, eu fico aqui tomando conta da geladeira. Só da geladeira.'
  },
  lusga: {
    nome: 'Lusga', papel: 'Violeiro sofredor • encanta e adormece', tipo: 'musica', comando: 'ritmo', jeito: 'Ritmo: toque quando cada nota passar pela linha.', hp: 80, atk: 9,
    golpes: ['dedilhado', 'acorde', 'serenata'],
    bio: 'Toca violão, sofre por amor e não aprende. Tem um fraco por góticas e malucas, de preferência as duas coisas na mesma pessoa.',
    entra: 'Tô dentro! Só não passa perto de loja de coturno, que eu me apaixono.', sai: 'Beleza, eu fico. Vou terminar uma música sobre isso. Já tem nome: “Vocês Também”.'
  },
  muriludo: {
    nome: 'Murilo', papel: 'Comilão • bate, alimenta e divide (pouco)', tipo: 'gula', comando: 'mastigar', jeito: 'Mastigada: toque o mais rápido que der até o tempo acabar.', hp: 92, atk: 9,
    golpes: ['mordida', 'batata', 'lanche'],
    bio: 'No grupo ele é o Muriludo. Na vida, Murilinho. Ama hambúrguer, foge do Wallacke e do Mitsunga e nunca, jamais, dividiu a batata. Até agora.',
    entra: 'Bora! Tem lugar pra comer no caminho? Se não tiver, eu levo.', sai: 'Beleza, eu fico. Cozinha tá liberada, né? Já tô nela.'
  },
  pradola: {
    nome: 'Pradoca', papel: 'Galanteador • crítico e canivete', tipo: 'charme', comando: 'corte', jeito: 'A faca corre pelas duas laranjas: corte em cima de cada linha pontilhada.', hp: 88, atk: 10,
    golpes: ['canivete', 'piscada', 'conselho'],
    bio: 'O mais namorador e, contra todas as provas, o mais ajuizado do grupo. Abre e fecha o canivete o dia inteiro. Só usa para descascar laranja. Coração remendado em crochê.',
    entra: '(clic) Bora. Mas se tocar sertanejo triste, eu espero lá fora. (clic)', sai: '(clic) De boa. Vou descascar uma laranja e responder umas mensagens. Umas quarenta.'
  },
  zelington: {
    nome: 'Zelington', papel: 'DJ das TVs • chiado em todo mundo', tipo: 'chiado', comando: 'sintonia', jeito: 'Sintonia: segure o ponteiro dentro do sinal com ◀ ▶.', hp: 84, atk: 9,
    golpes: ['tubo', 'chiadao', 'faixa'],
    bio: 'Não é gótico: é alternativo. Corrente, bota de couro e uma TV de 1982 nas costas, por precaução. Toca com outra TV na cabeça. Todo trabalho dele é “um trampo difícil”.',
    entra: 'Fechou. Esse aí vai dar trabalho, hein. Adoro.', sai: 'Suave. Sua TV está com a imagem puxando para o verde. Eu resolvo. Vai dar trabalho.'
  },
  gato: {
    nome: 'Gato do Barril', papel: 'Gato • faz o que quer', tipo: 'fofura', comando: 'bote', jeito: 'Bote: espere o “!” aparecer e toque na hora. Antes disso, o rato foge.', hp: 55, atk: 9,
    golpes: ['arranhao', 'julgar', 'ronrom'],
    bio: 'Ex-olheiro do Clube da Mobilete. Arranha várias vezes, julga em silêncio e cura com ronrom.',
    entra: 'Miau. (tradução: sardinha adiantada.)', sai: 'Miau. (já estava dormindo no sofá antes de você perguntar.)'
  }
};

// alvo: um | todos | aliado | grupo | si.   comando: 'nenhum' não tem minijogo; os outros usam o minijogo de quem golpeia (MEMBROS.comando).
// pot multiplica o ataque do membro.   recarga em rodadas.
export const GOLPES = {
  direto: { nome: 'Já Tenho, Valeu Mermão!', icone: '✋', alvo: 'um', pot: 2.0, tipo: 'marra', comando: 'barra', desc: 'Curto e grosso. Dano forte.', fala: '“Já tenho, valeu mermão!”', texto: 'Gordão encerra o assunto antes de o assunto começar.' },
  paisagem: { nome: 'Cara de Paisagem', icone: '🗿', alvo: 'um', pot: 0.9, tipo: 'marra', comando: 'barra', guarda: true, desc: 'Puxa os ataques para ele e leva metade do dano nesta rodada.', fala: '“...”', texto: 'Gordão olha para o horizonte. O horizonte fica sem graça.' },
  nargas: { nome: 'Puxar um Nargas', icone: '💨', alvo: 'si', cura: 0.28, recarga: 3, comando: 'nenhum', desc: 'Recupera 28% da própria paciência.', texto: 'Gordão dá uma puxada e lembra que nada é tão urgente assim.' },
  barrigada: { nome: 'Barrigada Diplomática', icone: '🫃', alvo: 'um', pot: 1.6, tipo: 'marra', comando: 'barra', atordoa: 0.6, recarga: 3, desc: 'Dano e 60% de chance de atordoar (100% no crítico). Atordoar cancela golpe especial.', fala: '“Dá licença, chefia!”', texto: 'A barriga chega primeiro. A diplomacia, depois.' },
  randandan: { nome: 'RANDANDAN!', icone: '🔧', alvo: 'todos', pot: 1.35, tipo: 'marra', comando: 'barra', atordoa: 0.35, recarga: 3, desc: 'O Escapamento Cromado estoura no ouvido de todo mundo.', fala: '“RANDANDANDAN!”', texto: 'O escapamento cromado estoura. Três alarmes de carro respondem.' },

  filmar: { nome: 'Filmar a Vergonha', icone: '🎥', alvo: 'um', pot: 1.1, tipo: 'flash', comando: 'foco', zoom: 30, desc: 'Dano leve e +30 de Zoom.', fala: '“Isso vai pro corte final...”', texto: 'O Cinegrafista chega tão perto que aparece no reflexo.' },
  luz: { nome: 'Luz na Cara', icone: '🔦', alvo: 'um', pot: 0.7, tipo: 'flash', comando: 'foco', cega: 2, recarga: 2, zoom: 10, desc: 'Cega por 2 rodadas: fica mais fácil desviar dele.', fala: '“Minha vista!”', texto: 'Refletor de 300 watts, sem aviso e sem permissão da prefeitura.' },
  zoom: { nome: 'ZOOM DRAMÁTICO', icone: '🎬', alvo: 'todos', pot: 4.2, tipo: 'flash', comando: 'nenhum', custoZoom: 100, atordoa: 1, desc: 'Precisa do Zoom em 100%. Dano alto em todos, que perdem a vez.', fala: '“CORTA!”', texto: 'ZOOM DRAMÁTICO! O clarão apaga até a vontade de vender coisa.' },
  replay: { nome: 'Replay', icone: '⏪', alvo: 'grupo', zera: true, zoom: 15, recarga: 4, comando: 'nenhum', desc: 'Zera a espera dos golpes do resto do grupo.', texto: '“Vamos de novo, do começo, com mais emoção!”' },

  historia: { nome: 'História Mal Contada', icone: '🤥', alvo: 'um', pot: 1.3, tipo: 'labia', comando: 'setas', abre: 2, desc: 'Dano e abre a guarda: ele sofre +35% por 2 rodadas.', fala: '“Essa história não fecha...”', texto: 'Octaviano conta três versões do mesmo fato. Nenhuma tem final.' },
  documentario: { nome: 'Documentário sobre Silêncio', icone: '🤫', alvo: 'todos', pot: 0.6, tipo: 'labia', comando: 'setas', confunde: 0.45, recarga: 3, desc: 'Em todos. 45% de chance de confundir, e quem está confuso pode perder a vez.', fala: '“Pode falar? Não pode?”', texto: '“Estamos gravando um documentário sobre silêncio.” Ninguém sabe se pode responder.' },
  laudo: { nome: 'Laudo Falso', icone: '📋', alvo: 'um', pot: 1.0, tipo: 'labia', comando: 'setas', fraqueja: 2, recarga: 3, desc: 'Diagnóstico na hora: o ataque dele cai 35% por 2 rodadas.', fala: '“Eu só tenho mais um rolê?!”', texto: '“Receio que o senhor só tenha tempo para mais uma venda.” Heheehe.' },
  peruca: { nome: 'Peruca Voadora', icone: '💇', alvo: 'um', pot: 2.5, tipo: 'labia', comando: 'setas', recarga: 3, desc: 'Dano alto. A peruca volta, quase sempre.', fala: '“Tem cabelo na minha boca!”', texto: 'A peruca do Dr. Octaviano ganha vida própria.' },

  espuma: { nome: 'Banho de Espuma', icone: '🍺', alvo: 'um', pot: 1.7, tipo: 'zoeira', comando: 'barra', desc: 'Dano bom, com colarinho.', fala: '“Que desperdício!”', texto: 'Danilo sacode o litrinho. Perdeu-se cerveja, ganhou-se moral.' },
  harmonizar: { nome: 'Harmonização', icone: '🧀', alvo: 'grupo', cura: 0.18, recarga: 3, limpa: ['queimado', 'chorando', 'erva'], comando: 'setas', desc: 'Cura 18% de todo o grupo e tira queimadura e choro.', texto: '“Notas de malte, coragem e calabresa.” O grupo inteiro respira.' },
  palestra: { nome: 'Palestra de Lúpulo', icone: '🌿', alvo: 'todos', pot: 0.95, tipo: 'zoeira', comando: 'setas', recarga: 2, sono: 0.25, desc: 'Dano em todos, com 25% de chance de dar sono.', fala: '“Ainda está no slide 2?”', texto: 'Quarenta minutos sobre IBU condensados em quatro segundos. Pior ainda.' },
  litrinho: { nome: 'Litrinho da Coragem', icone: '🥃', alvo: 'grupo', coragem: 2, recarga: 4, comando: 'nenhum', desc: 'Todo o grupo bate 30% mais forte por 2 rodadas.', texto: 'Uma rodada para todos. Coragem líquida, juízo evaporado.' },

  dedilhado: { nome: 'Dedilhado Sofrido', icone: '🎸', alvo: 'um', pot: 1.6, tipo: 'musica', comando: 'foco', furta: [2, 6], desc: 'Dano. E ainda rende uns contos de couvert artístico.', fala: '“Essa é pra quem já foi trocado...”', texto: 'Lusga dedilha uma tristeza tão específica que o adversário paga o couvert.' },
  acorde: { nome: 'Acorde Errado', icone: '🎲', alvo: 'um', tipo: 'musica', comando: 'foco', sorte: [0.8, 1.6, 2.4, 3.4], recarga: 2, pot: 1.6, desc: 'Pode sair um ruído ou um solo histórico. Nem ele sabe.', fala: '“Isso é um Si ou um pedido de socorro?”', texto: 'Lusga erra o acorde com toda a convicção do mundo.' },
  serenata: { nome: 'Serenata na Janela', icone: '🌹', alvo: 'grupo', escudo: 0.5, recarga: 4, comando: 'nenhum', desc: 'O próximo golpe que cada um do grupo levar dói metade.', texto: 'Uma serenata para o grupo. Quem já levou balde de água da janela aguenta qualquer coisa.' },
  sofrencia: { nome: 'Sofrência em Ré Menor', icone: '💔', alvo: 'todos', pot: 1.2, tipo: 'musica', comando: 'foco', recarga: 3, sono: 0.3, desc: 'Dano em todos, com 30% de chance de perderem a vez chorando.', fala: '“Eu também já fui o Lusga...”', texto: 'Onze minutos de música sobre uma moça de coturno. Há relatos de lágrimas.' },

  mordida: { nome: 'Mordida Voraz', icone: '🍔', alvo: 'um', pot: 1.8, tipo: 'gula', comando: 'barra', desc: 'Dano forte, com guardanapo.', fala: '“Ele me MORDEU?!”', texto: 'Murilo confunde o adversário com o almoço. Não foi bem confusão.' },
  batata: { nome: 'Chuva de Batata', icone: '🍟', alvo: 'todos', pot: 1.05, tipo: 'gula', comando: 'setas', recarga: 2, cega: 1, desc: 'Dano em todos, e o sal cega por 1 rodada.', fala: '“É com cheddar!”', texto: 'Uma porção grande voa pelos ares. Murilo chora cada batata.' },
  lanche: { nome: 'Dividir o Lanche', icone: '🥪', alvo: 'aliado', cura: 0.36, recarga: 2, comando: 'nenhum', desc: 'Cura 36% de quem estiver pior. Para ele, é um sacrifício.', texto: 'Murilo divide o lanche no meio. O meio dele é maior.' },
  combo: { nome: 'Combo Gigante', icone: '👑', alvo: 'grupo', cura: 0.15, coragem: 2, recarga: 4, comando: 'nenhum', desc: 'Cura 15% do grupo e todos batem 30% mais forte por 2 rodadas.', texto: '“QUATRO COMBOS! E um refri pro câmera!” O grupo inteiro acredita de novo.' },

  canivete: { nome: 'Clic do Canivete', icone: '🔪', alvo: 'um', pot: 1.6, crit: 0.18, tipo: 'charme', comando: 'barra', desc: 'Dano bom e crítico mais fácil. Corta cadarço, alça e clima.', fala: '“Meu cadarço! Os DOIS!”', texto: 'Clic. O Pradoca corta o cadarço do adversário sem tirar o olho do dele.' },
  piscada: { nome: 'Piscada Fatal', icone: '😉', alvo: 'um', pot: 0.9, tipo: 'charme', comando: 'foco', confunde: 0.6, recarga: 2, desc: 'Dano leve e 60% de chance de confundir. Funciona até em poste.', fala: '“É... é comigo?”', texto: 'Uma piscada só. O adversário ajeita o cabelo e esquece por que estava brigando.' },
  conselho: { nome: 'Conselho de Amigo', icone: '🫂', alvo: 'aliado', cura: 0.3, limpa: true, recarga: 2, comando: 'setas', desc: 'Cura 30% de quem estiver pior e tira praga, encanto, tontura e queimadura de todo mundo.', texto: '“Olha pra mim. Bebe uma água. Ela não vale isso tudo.” Estranhamente, funciona.' },
  laranja: { nome: 'Laranja numa Tira Só', icone: '🍊', alvo: 'um', pot: 0.68, vezes: 4, crit: 0.1, tipo: 'charme', comando: 'barra', recarga: 2, desc: 'Quatro cortes. A casca sai inteira. O adversário, nem tanto.', fala: '“Como ele FEZ isso?!”', texto: 'Zip, zip, zip, zip. A casca cai no chão formando um coração. Remendado.' },

  tubo: { nome: 'Choque de Tubo', icone: '⚡', alvo: 'um', pot: 1.75, tipo: 'chiado', comando: 'barra', atordoa: 0.12, desc: 'Dano forte. Às vezes atordoa. Não encoste atrás da TV.', fala: '“Meu CABELO!”', texto: 'A TV de 1982 ainda guarda energia de 1982. O adversário descobre isso.' },
  chiadao: { nome: 'Chiado Branco', icone: '📺', alvo: 'todos', pot: 1.1, tipo: 'chiado', comando: 'foco', cega: 1, recarga: 2, desc: 'Dano em todos, e o chuvisco cega por 1 rodada.', fala: '“Tira do canal 3!”', texto: 'KSSSSSSH. Todo mundo leva a mão ao ouvido. O Zelington balança a cabeça no ritmo.' },
  faixa: { nome: 'Solta a Faixa', icone: '🎧', alvo: 'grupo', coragem: 2, zoom: 25, recarga: 4, comando: 'nenhum', desc: 'Todo o grupo bate 30% mais forte por 2 rodadas, e +25 de Zoom.', texto: '“Essa é inédita.” É a mesma de sempre. Ninguém liga: o grave resolve.' },
  tvcabeca: { nome: 'TV na Cabeça', icone: '🤖', alvo: 'todos', pot: 1.9, tipo: 'chiado', comando: 'setas', atordoa: 0.3, recarga: 3, desc: 'Coloca a TV, aumenta o volume. Dano alto em todos e 30% de chance de atordoar.', fala: '“Ele virou um ELETRODOMÉSTICO!”', texto: 'O Zelington veste a TV. A tela acende com um sorriso. Alguém vai chorar.' },

  arranhao: { nome: 'Arranhão Triplo', icone: '🐾', alvo: 'um', pot: 0.62, vezes: 3, tipo: 'fofura', comando: 'barra', desc: 'Três arranhões seguidos.', fala: '“Ai! Ai! Ai!”', texto: 'Zap. Zap. Zap. O gato olha para a própria pata, satisfeito.' },
  julgar: { nome: 'Olhar de Julgamento', icone: '😼', alvo: 'um', pot: 0.8, tipo: 'fofura', comando: 'foco', abre: 1, fraqueja: 1, recarga: 2, desc: 'Abre a guarda e enfraquece por 1 rodada. Ninguém aguenta.', fala: '“Por que ele está me olhando assim?”', texto: 'O gato olha. Só isso. É suficiente.' },
  ronrom: { nome: 'Ronrom Terapêutico', icone: '💤', alvo: 'aliado', cura: 0.32, recarga: 2, comando: 'nenhum', desc: 'Cura 32% de quem estiver pior.', texto: 'O gato deita em cima de quem mais precisa. Nem perguntou.' },
  setevidas: { nome: 'Sete Vidas', icone: '😇', alvo: 'si', cura: 1, recarga: 6, comando: 'nenhum', desc: 'O gato volta com a paciência cheia.', texto: 'Gastou uma. Faltam seis. Ou cinco, ele não conta.' }
};

// Árvore de malandragem: cada membro tem dois caminhos e um final. Um ponto por nível.
// Efeitos: hp/atk em fração; def, crit, janela, cura, moedas e xp em fração; libera = golpe novo.
export const HABILIDADES = {
  rodrigo: [
    { id: 'r1', nome: 'Couro Grosso', icone: '🛡️', desc: '+20% de paciência máxima.', ef: { hp: 0.2 } },
    { id: 'r2', nome: 'Barrigada Diplomática', icone: '🫃', desc: 'Libera o golpe que atordoa.', req: 'r1', ef: { libera: 'barrigada' } },
    { id: 'r3', nome: 'Mão Pesada', icone: '✊', desc: '+15% de ataque, e a faixa dourada da marretada fica 30% maior.', ef: { atk: 0.15, facil: 0.3 } },
    { id: 'r4', nome: 'Pulmão de Ferro', icone: '💨', desc: 'O nargas cura 50% a mais.', req: 'r3', ef: { cura: 0.5 } },
    { id: 'r5', nome: 'Protagonismo', icone: '⭐', desc: 'Uma vez por luta, Gordão aguenta o golpe final com 1 de paciência.', final: true, ef: { teimoso: true } }
  ],
  cinegrafista: [
    { id: 'c1', nome: 'Bateria Extra', icone: '🔋', desc: 'Começa a luta com 35 de Zoom.', ef: { zoomInicial: 35 } },
    { id: 'c2', nome: 'Replay', icone: '⏪', desc: 'Libera o golpe que zera as esperas.', req: 'c1', ef: { libera: 'replay' } },
    { id: 'c3', nome: 'Olho de Diretor', icone: '👁️', desc: 'Todo o grupo tem 12% mais tempo para desviar.', ef: { janelaGrupo: 0.12 } },
    { id: 'c4', nome: 'Foco Manual', icone: '🎯', desc: '+10% de crítico, e o anel do foco fica 40% mais fácil.', req: 'c3', ef: { crit: 0.1, facil: 0.4 } },
    { id: 'c5', nome: 'Corte do Diretor', icone: '🎬', desc: 'O Zoom Dramático dói 30% a mais.', final: true, ef: { zoomForte: 0.3 } }
  ],
  octaviano: [
    { id: 'o1', nome: 'Cara de Pau', icone: '🪵', desc: '+15% de ataque.', ef: { atk: 0.15 } },
    { id: 'o2', nome: 'Peruca Voadora', icone: '💇', desc: 'Libera o golpe mais forte (e mais calvo) dele.', req: 'o1', ef: { libera: 'peruca' } },
    { id: 'o3', nome: 'Decoreba', icone: '💬', desc: 'As setas ficam 60% mais tempo na tela, sobra mais tempo para responder, e +10% de chance de desviar das abordagens na rua.', ef: { desvio: 0.1, facil: 0.6 } },
    { id: 'o4', nome: 'Receita Controlada', icone: '💊', desc: '+20% de paciência máxima.', req: 'o3', ef: { hp: 0.2 } },
    { id: 'o5', nome: 'Plano Infalível', icone: '🧠', desc: 'A guarda aberta por ele faz sofrer +50% em vez de +35%.', final: true, ef: { abreForte: true } }
  ],
  danilo: [
    { id: 'd1', nome: 'Paladar Treinado', icone: '👅', desc: 'Curas dele rendem 25% a mais.', ef: { cura: 0.25 } },
    { id: 'd2', nome: 'Litrinho da Coragem', icone: '🥃', desc: 'Libera o golpe que anima o grupo.', req: 'd1', ef: { libera: 'litrinho' } },
    { id: 'd3', nome: 'Fuga de Cachorro', icone: '🐕', desc: '+18% de tempo para ele desviar, e o colarinho fica mais largo.', ef: { janela: 0.18, facil: 0.35 } },
    { id: 'd4', nome: 'Colarinho Perfeito', icone: '🍺', desc: '+18% de ataque.', req: 'd3', ef: { atk: 0.18 } },
    { id: 'd5', nome: 'Saideira', icone: '🌙', desc: 'Depois de cada vitória, o grupo recupera 15%.', final: true, ef: { saideira: 0.15 } }
  ],
  lusga: [
    { id: 'l1', nome: 'Couvert Artístico', icone: '🎩', desc: '+20% de contos nas vitórias.', ef: { moedas: 0.2 } },
    { id: 'l2', nome: 'Sofrência em Ré Menor', icone: '💔', desc: 'Libera o golpe em área que faz chorar.', req: 'l1', ef: { libera: 'sofrencia' } },
    { id: 'l3', nome: 'Palheta da Sorte', icone: '🔺', desc: '+12% de crítico, e as notas têm 35% mais folga.', ef: { crit: 0.12, facil: 0.35 } },
    { id: 'l4', nome: 'Coração Calejado', icone: '❤️‍🩹', desc: '+20% de paciência máxima. Cada ex ajudou um pouco.', req: 'l3', ef: { hp: 0.2 } },
    { id: 'l5', nome: 'Cliente Antigo', icone: '🏷️', desc: '15% de desconto em todas as lojas.', final: true, ef: { desconto: 0.15 } }
  ],
  muriludo: [
    { id: 'm1', nome: 'Estômago sem Fundo', icone: '🕳️', desc: '+20% de paciência máxima.', ef: { hp: 0.2 } },
    { id: 'm2', nome: 'Combo Gigante', icone: '👑', desc: 'Libera o golpe que alimenta e anima o grupo.', req: 'm1', ef: { libera: 'combo' } },
    { id: 'm3', nome: 'Molho Extra', icone: '🥫', desc: '+18% de ataque, e a mastigada pede 25% menos mordidas.', ef: { atk: 0.18, facil: 0.25 } },
    { id: 'm4', nome: 'Cupom Vitalício', icone: '🎟️', desc: '10% de desconto em todas as lojas.', req: 'm3', ef: { desconto: 0.1 } },
    { id: 'm5', nome: 'Sobremesa', icone: '🍦', desc: 'Depois de cada vitória, o grupo recupera 10%.', final: true, ef: { saideira: 0.1 } }
  ],
  pradola: [
    { id: 'p1', nome: 'Perfume Importado', icone: '🧴', desc: '+12% de crítico, e as faixas do corte ficam 30% maiores. Importado de Osasco.', ef: { crit: 0.12, facil: 0.3 } },
    { id: 'p2', nome: 'Laranja numa Tira Só', icone: '🍊', desc: 'Libera o golpe de quatro cortes.', req: 'p1', ef: { libera: 'laranja' } },
    { id: 'p3', nome: 'Cabeça no Lugar', icone: '🧘', desc: '+20% de paciência máxima. Ele é o mais ajuizado. Ninguém entende.', ef: { hp: 0.2 } },
    { id: 'p4', nome: 'Ombro Amigo', icone: '🫂', desc: 'Os conselhos dele curam 35% a mais.', req: 'p3', ef: { cura: 0.35 } },
    { id: 'p5', nome: 'Coração de Crochê', icone: '🧶', desc: '+18% de ataque e 8% menos dano. Remendado segura melhor.', final: true, ef: { atk: 0.18, def: 0.08 } }
  ],
  zelington: [
    { id: 'z1', nome: 'Palha de Aço na Antena', icone: '📡', desc: 'Começa a luta com 30 de Zoom. O sinal da sintonia fica bem mais largo e puxa o ponteiro sozinho.', ef: { zoomInicial: 30, facil: 0.35, ima: true } },
    { id: 'z2', nome: 'TV na Cabeça', icone: '🤖', desc: 'Libera o golpe em que ele veste o capacete.', req: 'z1', ef: { libera: 'tvcabeca' } },
    { id: 'z3', nome: 'Bota de Couro', icone: '🥾', desc: '+20% de paciência máxima.', ef: { hp: 0.2 } },
    { id: 'z4', nome: 'Grave no Talo', icone: '🔊', desc: '+18% de ataque.', req: 'z3', ef: { atk: 0.18 } },
    { id: 'z5', nome: 'Controle Remoto', icone: '⏯️', desc: 'Todo o grupo tem 12% mais tempo para desviar. Ele pausa a vida.', final: true, ef: { janelaGrupo: 0.12 } }
  ],
  gato: [
    { id: 'g1', nome: 'Garra Afiada', icone: '🗡️', desc: '+18% de ataque, e o bote tem mais tempo.', ef: { atk: 0.18, facil: 0.35 } },
    { id: 'g2', nome: 'Reflexo Felino', icone: '⚡', desc: '+20% de tempo para ele desviar.', req: 'g1', ef: { janela: 0.2 } },
    { id: 'g3', nome: 'Almofadinha', icone: '🐾', desc: '+20% de paciência máxima.', ef: { hp: 0.2 } },
    { id: 'g4', nome: 'Sete Vidas', icone: '😇', desc: 'Libera o golpe que recupera tudo.', req: 'g3', ef: { libera: 'setevidas' } },
    { id: 'g5', nome: 'Dono da Casa', icone: '👑', desc: '+15% de chance de crítico.', final: true, ef: { crit: 0.15 } }
  ]
};

export const ESPACOS = { mao: 'Na mão', corpo: 'No corpo', trambique: 'Trambique' };

// tipo: equip | uso | chave.   quem: só esses membros usam.
export const ITENS = {
  // Equipamentos
  escapamento_cromado: { nome: 'Escapamento Cromado 2T', icone: '🔧', tipo: 'equip', espaco: 'mao', quem: ['rodrigo'], ef: { atk: 5 }, libera: 'randandan', preco: 0, desc: 'Lembrança do Zé do Cano. Libera o RANDANDAN!' },
  chinelo: { nome: 'Chinelo da Mãe', icone: '🩴', tipo: 'equip', espaco: 'mao', ef: { atk: 2, crit: 0.06, interrompe: 0.5 }, preco: 48, desc: 'Precisão de trinta metros, com curva. Ninguém termina o que começou depois de levar uma chinelada.' },
  taco: { nome: 'Taco do Campeão', icone: '🎱', tipo: 'equip', espaco: 'mao', ef: { atk: 3, crit: 0.06 }, preco: 90, desc: 'Só quem limpa a mesa da Oz leva para casa.' },
  boom: { nome: 'Microfone Boom', icone: '🎤', tipo: 'equip', espaco: 'mao', quem: ['cinegrafista'], ef: { atk: 3, zoom: 0.3 }, preco: 75, desc: 'Entra no quadro o tempo todo. O Zoom enche 30% mais rápido.' },
  peixeira_plastico: { nome: 'Espeto de Churrasco', icone: '🍢', tipo: 'equip', espaco: 'mao', ef: { atk: 4 }, preco: 95, desc: 'Ainda com gosto de coração de galinha.' },
  coturno: { nome: 'Coturno da Cripta', icone: '🥾', tipo: 'equip', espaco: 'mao', ef: { atk: 6, crit: 0.06 }, preco: 0, desc: 'Plataforma de 12 cm. Na mão, é arma. No pé, é coragem.' },
  sardinha_dourada: { nome: 'Vara de Pesca do Canal', icone: '🎣', tipo: 'equip', espaco: 'mao', ef: { atk: 2, moedas: 0.15 }, preco: 60, desc: 'Já pescou três pneus e um diploma.' },

  camisa_varzea: { nome: 'Camisa da Várzea', icone: '👕', tipo: 'equip', espaco: 'corpo', ef: { hp: 24 }, preco: 50, desc: 'Número 8, sem nome, com história.' },
  jaleco: { nome: 'Jaleco do Dr. Octaviano', icone: '🥼', tipo: 'equip', espaco: 'corpo', quem: ['octaviano'], ef: { hp: 20, def: 0.08 }, preco: 60, desc: 'Alugado. A multa já passou do valor.' },
  colete_moto: { nome: 'Colete do Clube', icone: '🦺', tipo: 'equip', espaco: 'corpo', ef: { hp: 34, def: 0.1, espinhos: 0.15 }, preco: 125, desc: 'Cheira a óleo dois tempos e autoridade. Quem bate, se arranha nos rebites.' },
  capa_chuva: { nome: 'Capa de Chuva Transparente', icone: '🧥', tipo: 'equip', espaco: 'corpo', ef: { hp: 12, def: 0.12 }, preco: 90, desc: 'Protege de tudo, menos do olhar dos outros.' },
  bota_canal: { nome: 'Bota do Canal', icone: '🥾', tipo: 'equip', espaco: 'corpo', ef: { hp: 8, def: 0.07, janela: 0.06 }, preco: 40, desc: 'Só a esquerda. Veio com um peixe dentro.' },

  rayban: { nome: 'Ray-Ban Original de Osasco', icone: '🕶️', tipo: 'equip', espaco: 'trambique', ef: { crit: 0.08 }, preco: 50, desc: 'Escrito “Roy-Bom”. Três por cinquenta.' },
  santinho: { nome: 'Cartãozinho sem Compromisso', icone: '📇', tipo: 'equip', espaco: 'trambique', ef: { xp: 0.12, hp: 8 }, preco: 50, desc: '“Compro ouro.” +12% de XP, vai entender.' },
  chaveiro_biz: { nome: 'Chaveiro da Biz', icone: '🔑', tipo: 'equip', espaco: 'trambique', ef: { janela: 0.12 }, preco: 75, desc: 'Cabe embaixo do banco. Reflexo de quem foge de cachorro.' },
  relogio: { nome: 'Relógio que Marca Ontem', icone: '⌚', tipo: 'equip', espaco: 'trambique', ef: { moedas: 0.2, hp: 10 }, preco: 85, desc: 'Certo duas vezes por semana. +20% de contos.' },
  fitinha: { nome: 'Fitinha da Sorte', icone: '🎗️', tipo: 'equip', espaco: 'trambique', ef: { hp: 14, crit: 0.04 }, preco: 45, desc: 'Três pedidos. Dois já foram em sinuca.' },
  coleira: { nome: 'Coleira do Caramelo', icone: '🦴', tipo: 'equip', espaco: 'trambique', ef: { def: 0.08, atk: 2 }, preco: 0, desc: 'O Caramelo agora é seu padrinho.' },
  hashtag: { nome: 'Selo de Influencer', icone: '✅', tipo: 'equip', espaco: 'trambique', ef: { zoom: 0.25, xp: 0.06 }, preco: 0, desc: 'Verificado por você mesmo.' },

  colar_cripta: { nome: 'Gargantilha da Cripta', icone: '🦇', tipo: 'equip', espaco: 'trambique', ef: { crit: 0.08, atk: 2 }, preco: 95, desc: 'Couro legítimo de guarda-chuva.' },
  sobretudo: { nome: 'Sobretudo de Verão', icone: '🖤', tipo: 'equip', espaco: 'corpo', ef: { hp: 46, def: 0.08 }, preco: 145, desc: 'Faz 34 graus. A escuridão não tem estação.' },

  // Uso
  bala: { nome: 'Bala Sem Rótulo', icone: '🍬', tipo: 'uso', cura: 10, coragem: 3, preco: 14, desc: 'Coragem por 3 rodadas. O Baleiro jura que é hortelã. É hortelã.' },
  cafe: { nome: 'Café de Garrafa', icone: '☕', tipo: 'uso', cura: 35, preco: 9, desc: 'Recupera 35 de paciência de uma pessoa.' },
  coxinha: { nome: 'Coxinha de Ontem', icone: '🍗', tipo: 'uso', cura: 60, preco: 16, desc: 'Recupera 60. Catupiry de origem desconhecida.' },
  pf: { nome: 'PF Completo', icone: '🍛', tipo: 'uso', curaGrupo: 0.5, preco: 42, desc: 'Arroz, feijão e união: metade da paciência de todo o grupo.' },
  amendoim: { nome: 'Amendoim Torrado', icone: '🥜', tipo: 'uso', cura: 18, coragem: 2, preco: 12, desc: 'Recupera 18 e dá coragem por 2 rodadas.' },
  guarana: { nome: 'Guaraná Ressuscita-Defunto', icone: '🥤', tipo: 'uso', levanta: 0.5, preco: 28, desc: 'Levanta quem caiu, com metade da paciência.' },
  litrao: { nome: 'Litrinho Trincando', icone: '🍺', tipo: 'uso', zoomMais: 50, preco: 18, desc: '+50 de Zoom Dramático na hora.' },

  // Missão
  chave_banheiro: { nome: 'Chave do Banheiro da Oz', icone: '🗝️', tipo: 'chave', desc: 'Grudenta. Não pergunte.' },
  sardinha: { nome: 'Lata de Sardinha', icone: '🐟', tipo: 'chave', preco: 14, desc: 'Alguém no fundo da Oz mataria por isso.' },
  pizza: { nome: 'Pizza Esfriando', icone: '🍕', tipo: 'chave', desc: 'Meia calabresa, meia arrependimento. É do Dono da Oz.' },
  fotos_cabine: { nome: 'Tira de Fotos', icone: '🎞️', tipo: 'chave', desc: 'Foto 1: ele e a Berê. Foto 2: ele e a Sosô. Foto 3: os três. Foto 4: só um tênis.' },
  palheta_lusga: { nome: 'Palheta Mordida', icone: '🔺', tipo: 'chave', desc: 'É do Lusga. Ele morde quando está nervoso. Esta quase não existe mais.' },
  // Capítulo 4 (entram sempre no FIM da lista: a ordem é a da folha de ícones)
  coroa_papel: { nome: 'Coroa de Papel', icone: '👑', tipo: 'equip', espaco: 'trambique', ef: { hp: 30, crit: 0.08, coragemInicial: 2 }, preco: 130, desc: 'Vem com o combo. O respeito é cobrado à parte.' },
  espatula: { nome: 'Espátula Real', icone: '🍳', tipo: 'equip', espaco: 'mao', ef: { atk: 9, crit: 0.06, queima: 0.3 }, desc: 'Era do Rei. Ainda quente: às vezes queima quem apanha.' },
  chapeu_fivela: { nome: 'Chapéu de Oito Segundos', icone: '🤠', tipo: 'equip', espaco: 'trambique', ef: { janela: 0.14, hp: 28, sorte: 0.08 }, desc: 'Só usa quem ficou em cima do touro.' },
  camisa_parmeira: { nome: 'Camisa do Parmeira de 99', icone: '🎽', tipo: 'equip', espaco: 'corpo', ef: { hp: 60, def: 0.08, reduzArea: 0.25 }, desc: 'Nunca foi lavada. É por isso que protege, principalmente de golpe em todo mundo.' },
  tenis_falsificado: { nome: 'Tênis com Cinco Listras', icone: '👟', tipo: 'equip', espaco: 'corpo', ef: { hp: 48, janela: 0.1, def: 0.06 }, preco: 165, desc: 'Duas listras a mais, de brinde.' },
  laco: { nome: 'Laço de Rodeio', icone: '🪢', tipo: 'equip', espaco: 'mao', ef: { atk: 7, janela: 0.05, interrompe: 0.4 }, preco: 160, desc: 'Laça boi, cadeira e garçom distraído. Atrapalha quem está se concentrando.' },
  rei_burger: { nome: 'Rei Burger', icone: '🍔', tipo: 'uso', cura: 110, preco: 28, desc: 'Recupera 110. O normal, sem feitiço. Você perguntou duas vezes.' },
  bombom: { nome: 'Bombom de Shopping', icone: '🍫', tipo: 'uso', cura: 45, coragem: 2, preco: 20, desc: 'Recupera 45 e dá coragem por 2 rodadas. Vencido não é estragado.' },
  pao_99: { nome: 'Pão de 99', icone: '🥯', tipo: 'chave', desc: 'Ingrediente lendário. Assado no dia do título. Ainda macio. Ninguém investiga.' },
  blend_boi: { nome: 'Blend do Boi Bandido', icone: '🥩', tipo: 'chave', desc: 'Ingrediente lendário. 180 gramas de pura falta de paciência.' },
  queijo_mimosa: { nome: 'Queijo da Mimosa', icone: '🧀', tipo: 'chave', desc: 'Ingrediente lendário. Pago com farinha e um bolinho vencido. Sem nota.' },
  picles_canal: { nome: 'Picles do Canal', icone: '🥒', tipo: 'chave', desc: 'Ingrediente lendário. Curtido no canal desde 1994. Ele pisca às vezes.' },
  molho_cida: { nome: 'Molho da Vó da Cida', icone: '🥫', tipo: 'chave', desc: 'Ingrediente lendário. O único tempero é a verdade. E páprica.' },
  farinha: { nome: 'Farinha da Esposa', icone: '🌾', tipo: 'chave', desc: 'Um quilo. Ela anotou. Com data e assinatura.' },
  bolinho: { nome: 'Bolinho Vencido', icone: '🧁', tipo: 'chave', desc: 'Venceu na gestão passada. O Evandrildo vai adorar.' },
  gelo: { nome: 'Saco de Gelo', icone: '🧊', tipo: 'chave', desc: '“TRAGAM GELO.” Trouxemos. Não pergunte para onde ele vai.' },
  // Capítulos 5 e 6
  roupao: { nome: 'Roupão da Suíte Executiva', icone: '🥋', tipo: 'equip', espaco: 'corpo', ef: { hp: 78, def: 0.1 }, preco: 260, desc: 'Bordado “PROPRIEDADE DO CASARÃO”. Você não achou. Ele te achou.' },
  canivete_reserva: { nome: 'Canivete Reserva do Pradoca', icone: '🔪', tipo: 'equip', espaco: 'mao', ef: { atk: 10, crit: 0.08 }, desc: 'Ele tem outro. E outro. Só para laranja.' },
  leque_su: { nome: 'Leque da Sú', icone: '🪭', tipo: 'equip', espaco: 'trambique', ef: { crit: 0.12, hp: 46, encantaCrit: 0.35 }, desc: 'Abana e intimida ao mesmo tempo. No crítico, pode deixar o adversário encantado.' },
  baralho: { nome: 'Baralho da Samara', icone: '🃏', tipo: 'equip', espaco: 'trambique', ef: { janela: 0.14, crit: 0.06, sorte: 0.12 }, desc: 'Tem cinco ases. Ela nunca explicou. Às vezes desvia sozinho.' },
  corrente: { nome: 'Corrente de Portão', icone: '⛓️', tipo: 'equip', espaco: 'mao', ef: { atk: 11, def: 0.04, quebraEscudo: 1 }, preco: 330, desc: 'Era do portão da Dona Rute. Arrebenta escudo em dobro.' },
  bota_couro: { nome: 'Bota da Dona Rute', icone: '🥾', tipo: 'equip', espaco: 'corpo', ef: { hp: 96, janela: 0.06, def: 0.06 }, preco: 390, desc: 'Vinte e duas fivelas. Leva uma hora para calçar e duas para desistir.' },
  antena_aco: { nome: 'Antena com Palha de Aço', icone: '📡', tipo: 'equip', espaco: 'trambique', ef: { zoom: 0.35, crit: 0.07, hp: 30 }, preco: 310, desc: 'Pega até canal que já fechou.' },
  capa_conde: { nome: 'Capa do Conde Loop', icone: '🧛', tipo: 'equip', espaco: 'corpo', ef: { hp: 110, def: 0.12, atk: 4, roubaVida: 0.12 }, desc: 'Forro de cetim. Cheira a 1893 e gelo seco. Quem veste recupera um pouco do que bate.' },
  fone_dourado: { nome: 'Fone Dourado da Hotline', icone: '🎧', tipo: 'equip', espaco: 'trambique', ef: { atk: 6, crit: 0.1, zoomCrit: 12 }, desc: 'Quem usa balança a cabeça sozinho. Crítico enche mais o Zoom.' },
  medalha_pelado: { nome: 'Medalha do Cara Pelado', icone: '🏅', tipo: 'equip', espaco: 'trambique', ef: { hp: 70, def: 0.07, moedas: 0.1, imune: ['chorando'] }, desc: 'Ninguém pergunta onde ele guardava. Quem usa não tem mais vergonha de nada, nem de chorar.' },
  sopa: { nome: 'Sopa do Casarão', icone: '🍲', tipo: 'uso', cura: 170, preco: 34, desc: 'Recupera 170. Tem gente que só vem pela sopa. O Seu Genival, por exemplo.' },
  suco_tomate: { nome: 'Suco de Tomate (é tomate)', icone: '🍅', tipo: 'uso', cura: 130, coragem: 2, preco: 40, desc: 'Recupera 130 e dá coragem por 2 rodadas. É tomate. Juram que é tomate.' },
  caco_confianca: { nome: 'Caco de Coração: Confiança', icone: '💔', tipo: 'chave', desc: 'Um terço do coração do Pradoca. Estava de broche na gravata do garçom.' },
  caco_coragem: { nome: 'Caco de Coração: Coragem', icone: '❣️', tipo: 'chave', desc: 'Um terço do coração do Pradoca. Era prêmio de máquina. Bate quando ouve cantada.' },
  caco_memoria: { nome: 'Caco de Coração: Memória', icone: '❤️‍🩹', tipo: 'chave', desc: 'Um terço do coração do Pradoca. O maior. Ficava no cofre, por segurança dele.' },
  coracao_croche: { nome: 'Coração de Crochê', icone: '🧶', tipo: 'chave', desc: 'Três cacos, um novelo e uma senhora muito paciente.' },
  colher: { nome: 'Colher da Sorte', icone: '🥄', tipo: 'chave', desc: 'Do Seu Genival. Torta para o lado certo.' },
  ficha: { nome: 'Ficha de Orelhão', icone: '🪙', tipo: 'chave', desc: 'Com três, dá para ligar para a cabine do DJ. É a Hotline. Faz sentido lá.' },
  kit_alternativo: { nome: 'Kit Alternativo', icone: '🧷', tipo: 'chave', desc: 'Corrente, lápis de olho e uma opinião forte sobre shoegaze.' },
  // Versão 29: itens contra golpes especiais e tipos de adversário
  alho: { nome: 'Réstia de Alho', icone: '🧄', tipo: 'equip', espaco: 'trambique', ef: { hp: 20, contra: { vampiro: 0.35 }, antiSuga: true }, preco: 110, desc: 'Pendurada no pescoço. Vampiro não consegue sugar quem usa e apanha 35% a mais.' },
  protetor: { nome: 'Protetor de Ouvido de Espuma', icone: '🎧', tipo: 'equip', espaco: 'trambique', ef: { hp: 12, resisteSom: 0.5 }, preco: 65, desc: 'Golpe de barulho dói metade e não deixa zonzo.' },
  babador: { nome: 'Babador de Plástico', icone: '🦞', tipo: 'equip', espaco: 'corpo', ef: { hp: 30, def: 0.04, imune: ['queimado'] }, preco: 90, desc: 'Cheddar, molho, sopa: nada queima quem usa.' },
  coracao_pedra: { nome: 'Coração de Pedra (bijuteria)', icone: '🪨', tipo: 'equip', espaco: 'trambique', ef: { crit: 0.04, imune: ['encanto', 'praga', 'preso'] }, preco: 150, desc: 'Imune a encanto, praga e abraço. A bijuteria não sente nada.' },
  agua_benta: { nome: 'Água Benta (garrafa PET)', icone: '💧', tipo: 'uso', arremesso: { familia: 'vampiro', dano: 0.16 }, interrompe: true, preco: 40, desc: 'Jogue no adversário: corta na hora o golpe especial que ele prepara. Em vampiro, ainda queima um bom pedaço da paciência dele (no chefe, menos).' },
  pomada: { nome: 'Pomada de Bolso', icone: '🧴', tipo: 'uso', cura: 40, limpa: ['queimado', 'erva', 'mofo'], preco: 22, desc: 'Recupera 40 e tira queimadura, erva-daninha e mofo.' },
  chiclete: { nome: 'Chiclete de Hortelã Forte', icone: '🫧', tipo: 'uso', cura: 20, limpa: ['praga', 'zonzo', 'chorando', 'preso', 'raiz', 'marcado'], preco: 18, desc: 'Recupera 20 e acorda de praga, encanto, tontura, choro, raiz e marca.' },
  energetico: { nome: 'Energético Genérico', icone: '⚡', tipo: 'uso', zera: true, preco: 35, desc: 'Zera a espera de todos os golpes de uma pessoa.' },
  caixa_tv: { nome: 'Caixa do Trampo Difícil', icone: '📦', tipo: 'chave', desc: 'O Zelington não diz o que tem dentro. Só suspira. Faz “tlim”.' }
};

// fraco/resiste: tipos de golpe.   ataques: golpes por rodada.   finta: chance de falso sinal.
// area: chance de atingir todo o grupo.   tropeco: chance de perder a vez sozinho.
export const INIMIGOS = {
  doutor: { nome: 'Dr. Octaviano (martelinho)', sprite: 'medico', hp: 46, dano: 7, janela: 900, aviso: [900, 1500], ritmo: 1400, golpes: ['Reflexo do joelho!', 'Diga trinta e três!'], xp: 25, contos: 10, fraco: 'marra' },

  panfleteiro: { nome: 'Panfleteiro', sprite: 'panfleteiro', hp: 140, dano: 30, ataques: 2, janela: 560, ritmo: 1150, golpes: ['Pega sem compromisso!', 'É rapidinho, patrão!'], fraco: 'zoeira', resiste: 'labia', xp: 40, contos: [12, 18], forca: 1, nivel: 1, drop: ['santinho', 1], dica: 'Ele já ouviu toda lábia do mundo, mas não aguenta uma boa zoeira.' },
  bebado: { nome: 'Bêbado do Boteco', sprite: 'bebado', hp: 175, dano: 45, ataques: 2, janela: 540, aviso: [350, 1900], tropeco: 0.2, ritmo: 1100, golpes: ['História Sem Fim de Ex', 'Bafo de Cerveja Choca', 'Abraço Molhado'], fraco: 'flash', resiste: 'zoeira', xp: 50, contos: [10, 20], forca: 1, nivel: 2, drop: ['litrao', 1], dica: 'Zoeira é o habitat natural dele. Luz na cara, não.' },
  vendedor_oculos: { nome: 'Vendedor de Óculos', sprite: 'vendedor_oculos', hp: 170, dano: 30, ataques: 3, janela: 500, ritmo: 980, golpes: ['Original, original!', 'Leva um pra viagem, chefe!'], fraco: 'marra', resiste: 'flash', xp: 50, contos: [16, 24], forca: 1, nivel: 2, drop: ['rayban', 1], dica: 'De óculos escuros, flash nem faz cócega. Tem que ser na marra.' },
  tio_amendoim: { nome: 'Tio do Amendoim', sprite: 'tio_amendoim', hp: 170, dano: 42, ataques: 2, finta: 0.35, janela: 520, ritmo: 1050, golpes: ['Amendoim fresquinho!', 'Só provar não paga, patrão!'], fraco: 'labia', resiste: 'marra', xp: 50, contos: [14, 20], forca: 1, nivel: 2, drop: ['amendoim', 2], dica: 'Ele finge que vai e não vai. Calma no dedo.' },
  morador_rua: { nome: 'Filósofo da Rua', sprite: 'morador_rua', hp: 245, dano: 52, ataques: 2, finta: 0.3, janela: 500, ritmo: 1000, golpes: ['E se a pergunta for a resposta?', 'Você já pensou... mas pensou MESMO?'], fraco: 'labia', resiste: 'marra', xp: 66, contos: [4, 8], forca: 2, nivel: 3, dica: 'Contra filosofia, só mais filosofia.' },
  hipster: { nome: 'Hipster do Litrinho', sprite: 'hipster', hp: 260, dano: 52, ataques: 2, janela: 530, ritmo: 1100, golpes: ['Meu copo é mais artesanal que o seu', 'Nota de degustação interminável'], fraco: 'fofura', resiste: 'zoeira', xp: 66, contos: [18, 28], forca: 2, nivel: 3, drop: ['litrao', 1], estatico: true, dica: 'Finge que não gosta de gato.' },

  // Encontros aleatórios do mapa
  cobrador: { nome: 'Cobrador do Carnê', sprite: 'cobrador', hp: 170, dano: 42, ataques: 2, janela: 530, ritmo: 1050, golpes: ['Parcela 37 de 12!', 'Juros sobre juros!'], fraco: ['flash', 'musica'], resiste: 'fofura', xp: 46, contos: [20, 30], forca: 1, nivel: 2, rua: true, dica: 'Cobrador foge de câmera. E desaba com música triste.' },
  coach: { nome: 'Coach Quântico', sprite: 'coach', hp: 170, dano: 38, ataques: 2, finta: 0.4, janela: 520, ritmo: 980, golpes: ['Saia da zona de conforto!', 'Mindset de tubarão!', 'O não você já tem!'], fraco: ['zoeira', 'chiado'], resiste: 'labia', xp: 48, contos: [14, 24], forca: 1, nivel: 2, rua: true, drop: ['santinho', 0.5], dica: 'Motivacional demais para ouvir conversa dos outros.' },
  rifa: { nome: 'Moço da Rifa', sprite: 'rifa', hp: 155, dano: 30, ataques: 3, janela: 520, ritmo: 1080, golpes: ['Falta só um número!', 'Concorre a um frango!'], fraco: ['marra', 'charme'], resiste: 'labia', xp: 44, contos: [14, 24], forca: 1, nivel: 2, rua: true, drop: ['fitinha', 0.35], dica: 'Conversa é com ele mesmo. Melhor um “não” bem dado.' },
  pombo: { nome: 'Pombo Fiscal', sprite: 'pombo', hp: 115, dano: 28, ataques: 3, janela: 470, aviso: [250, 900], ritmo: 900, golpes: ['Prrrru!', 'Bombardeio aéreo!'], fraco: ['fofura', 'chiado'], resiste: 'labia', xp: 36, contos: [4, 12], forca: 1, nivel: 1, rua: true, dica: 'Pombo não escuta argumento. Gato resolve.' },

  // Clube da Mobilete
  capanga_retrovisor: { nome: 'Capanga do Retrovisor', sprite: 'capanga_retrovisor', hp: 140, dano: 25, janela: 540, ritmo: 1000, golpes: ['Olha o retrovisor!', 'Troco por dois espelhos!'], fraco: 'flash', resiste: 'labia', xp: 40, contos: [10, 16], forca: 1, nivel: 3, tam: 84 },
  chefe_mobilete: { nome: 'Zé do Cano Estralado', sprite: 'ze_cano', especiais: { fase1: ['randandan_ensurdecedor'], fase2: ['chama_gangue', 'randandan_ensurdecedor'] }, drop: ['colete_moto', 1], hp: 468, dano: 34, ataques: 2, finta: 0.2, janela: 540, ritmo: 1000, golpes: ['Oferta de troca suspeita!', 'Escapamento sem abafador!'], furia: { limite: 0.5, dano: 1.2, janela: 0.9, area: 0.4, golpe: 'Randandan Ensurdecedor!', aviso: 'MODO CORTA-GIRO! Zé do Cano puxa o RANDANDAN ENSURDECEDOR!' }, fraco: 'labia', resiste: 'marra', xp: 180, contos: [70, 90], forca: 4, nivel: 4, chefe: true, nivelBase: 4, tam: 112 },
  capanga_corta_giro: { nome: 'Capanga Corta-Giro', sprite: 'capanga_corta_giro', hp: 140, dano: 25, finta: 0.25, janela: 540, ritmo: 1000, golpes: ['Corta-giro no ouvido!', 'Randandandan!'], fraco: 'zoeira', resiste: 'flash', xp: 40, contos: [10, 16], forca: 1, nivel: 3, tam: 84 },

  // Calçadão
  seguranca: { nome: 'Segurança de Loja', sprite: 'seguranca', hp: 430, dano: 102, ataques: 2, janela: 520, ritmo: 1000, golpes: ['Posso ajudar? (não quer ajudar)', 'Só tô olhando você olhar!'], fraco: ['zoeira', 'musica'], resiste: 'marra', xp: 104, contos: [26, 38], forca: 2, nivel: 6, drop: ['capa_chuva', 0.5], dica: 'Na marra ele é profissional. Agora, zoeira e música desmontam o homem.' },
  locutor: { nome: 'Locutor de Loja', sprite: 'locutor', hp: 275, dano: 61, ataques: 3, area: 0.3, janela: 500, ritmo: 960, golpes: ['É SÓ HOJE, FREGUESA!', 'NÃO TEM, NÃO TEM, NÃO TEM... TEM!'], fraco: 'labia', resiste: 'zoeira', xp: 76, contos: [20, 30], forca: 1, nivel: 6, drop: ['boom', 1], dica: 'Só cala a boca para ouvir história melhor que a dele.' },
  baleiro: { nome: 'Baleiro Suspeito', sprite: 'baleiro', hp: 270, dano: 91, ataques: 2, finta: 0.4, janela: 520, ritmo: 1000, golpes: ['Psiu. Quer um docinho?', 'Esse aqui é do bom! (é de iogurte)'], fraco: 'flash', resiste: 'labia', xp: 74, contos: [20, 30], forca: 1, nivel: 5, drop: ['bala', 2], dica: 'Ele detesta câmera. Ninguém sabe por quê. Todo mundo imagina.' },
  profeta: { nome: 'Profeta do Ponto de Ônibus', sprite: 'profeta', hp: 270, dano: 67, ataques: 3, tropeco: 0.15, janela: 520, aviso: [300, 1700], ritmo: 1050, golpes: ['O FIM ESTÁ PRÓXIMO! O ônibus, não!', 'EU VI O FUTURO! TEM BALDEAÇÃO!'], fraco: 'fofura', resiste: 'zoeira', xp: 74, contos: [6, 16], forca: 1, nivel: 5, drop: ['capa_chuva', 0.5], dica: 'Mais maluco que ele, só se for um gato.' },
  berenice: { nome: 'Berê, a Grandona', sprite: 'berenice', especiais: { fase1: ['abraco_urso'], fase2: ['coturnada', 'abraco_urso'] }, drop: ['coracao_pedra', 1], hp: 577, dano: 80, janela: 540, ritmo: 1000, area: 0.25, golpes: ['Abraço de Urso (com rebites)', 'Coturno no Peito!'], furia: { limite: 0.01, dano: 1.25, janela: 0.92, area: 0.45, golpe: 'ELE ME PROMETEU UMA MÚSICA!', aviso: 'A Berê ficou sozinha na briga. E agora é PESSOAL.' }, fraco: ['zoeira', 'musica'], resiste: 'marra', xp: 170, contos: [50, 65], forca: 4, nivel: 7, chefe: true, nivelBase: 7, tam: 108 },
  soraia: { nome: 'Sosô, a Magrela', sprite: 'soraia', especiais: { fase1: ['praga_meia_noite'], fase2: ['visualizou', 'praga_meia_noite'] }, drop: ['laco', 1], hp: 452, dano: 53, ataques: 2, finta: 0.4, janela: 500, ritmo: 940, golpes: ['Praga da Meia-Noite!', 'Visualizou e NÃO respondeu?!'], furia: { limite: 0.01, dano: 1.25, janela: 0.92, area: 0.35, golpe: 'A MESMA MÚSICA PRAS DUAS?!', aviso: 'A Sosô ficou sozinha na briga. O clima esfriou três graus.' }, carimba: 0.4, fraco: 'labia', resiste: 'flash', xp: 170, contos: [50, 65], forca: 4, nivel: 7, chefe: true, nivelBase: 7, tam: 98 },

  // Five Kings e Avenida da Arena
  sudito: { nome: 'Súdito Encantado', sprite: 'sudito', hp: 380, dano: 104, ataques: 2, janela: 520, ritmo: 1000, golpes: ['Prove... o Encantado...', 'É por conta... da casa...'], fraco: ['flash', 'gula'], resiste: 'labia', xp: 104, contos: [22, 34], forca: 1, nivel: 8, drop: ['rei_burger', 0.6], dica: 'Conversa não entra na cabeça dele: já tem hambúrguer lá. Clarão acorda.' },
  estagiario: { nome: 'Estagiário Encantado', sprite: 'sudito', hp: 310, dano: 60, janela: 530, ritmo: 1000, golpes: ['Pelo Rei... e pelo vale-transporte...', 'Guardanapo... voador...'], fraco: ['flash', 'gula'], resiste: 'labia', xp: 64, contos: [14, 22], forca: 1, nivel: 9, tam: 88 },
  fanatico: { nome: 'Tonhão Verdão', sprite: 'fanatico', especiais: { fase1: ['bandeirao'], fase2: ['corneta', 'bandeirao'] }, hp: 882, dano: 128, ataques: 2, finta: 0.25, area: 0.2, janela: 530, ritmo: 980, golpes: ['É PARMEIRAAAA!', 'Corneta no ouvido!', 'SAI, ZICA!'], fraco: ['zoeira', 'musica'], resiste: 'marra', xp: 210, contos: [45, 60], forca: 3, nivel: 9, drop: ['camisa_parmeira', 1], furia: { limite: 0.45, dano: 1.15, janela: 0.92, area: 0.35, golpe: 'É CAMPEÃÃÃO!', aviso: 'O Tonhão tirou a camisa e rodou na cabeça. AGORA É FINAL!' }, tam: 98, dica: 'Na marra ele cresce. Zoe o time dele que ele perde a linha.' },
  wallacke: { nome: 'Wallacke do Trampo', sprite: 'wallacke', especiais: { fase1: ['reuniao'], fase2: ['reuniao'] }, drop: ['energetico', 1], hp: 560, dano: 140, ataques: 2, janela: 520, ritmo: 1000, golpes: ['Você viu meu e-mail?', 'É coisa rápida: cinco planilhas!'], fraco: ['musica', 'marra'], resiste: 'labia', xp: 130, contos: [28, 40], forca: 3, nivel: 10, dica: 'Reunião ele aguenta o dia todo. Música, nem dois minutos.' },
  mitsunga: { nome: 'Mitsunga do Trampo', sprite: 'mitsunga', especiais: { fase1: ['cafezinho'], fase2: ['cafezinho'] }, hp: 490, dano: 96, ataques: 3, finta: 0.35, janela: 500, ritmo: 940, golpes: ['Bora um alinhamento?', 'Só um cafezinho... de duas horas!', 'Te marquei na planilha!'], fraco: ['flash', 'zoeira'], resiste: 'musica', xp: 130, contos: [28, 40], forca: 3, nivel: 10, drop: ['cafe', 2], dica: 'Ele finge que já vai embora. Nunca vai.' },
  rei_five: { nome: 'Rei Cheddarico V', sprite: 'rei_five', especiais: { fase1: ['cebola'], fase2: ['suditos', 'cheddar', 'cheddar'] }, hp: 1092, dano: 80, ataques: 2, finta: 0.25, area: 0.2, janela: 530, ritmo: 980, golpes: ['Cetro de Espátula!', 'Chuva de Cebola Roxa!', 'De joelhos! E com batata!'], furia: { limite: 0.5, dano: 1.2, janela: 0.9, area: 0.45, golpe: 'DECRETO DO CHEDDAR FERVENTE!', aviso: 'O Rei virou a chapa no MÁXIMO! Lá vem o CHEDDAR FERVENTE!' }, fraco: ['gula', 'zoeira'], resiste: 'marra', xp: 380, contos: [130, 160], forca: 4, nivel: 10, drop: ['espatula', 1], chefe: true, nivelBase: 10, tam: 122, dica: 'O Rei não admite que comam a comida dele sem pagar. Gula dói.' },

  // Casarão
  leao_chacara: { nome: 'Leão de Chácara', sprite: 'leao_chacara', especiais: { fase1: ['patada'], fase2: ['patada'] }, hp: 680, dano: 140, ataques: 2, janela: 520, ritmo: 1000, golpes: ['É uma DANCETERIA!', 'Patada de Crachá!', 'Nome na lista?!'], fraco: ['fofura', 'charme'], resiste: 'marra', xp: 190, contos: [40, 55], forca: 2, nivel: 13, drop: ['sopa', 0.6], tam: 98, dica: 'Na marra ele é profissional. Mas é um gato grande: carinho e charme amolecem.' },
  garcom_comanda: { nome: 'Garçom da Comanda', sprite: 'garcom_comanda', hp: 620, dano: 118, ataques: 3, janela: 510, ritmo: 1000, golpes: ['Couvert artístico!', 'Taxa de cadeira!', 'Dez por cento. De NOVECENTOS!'], fraco: ['labia', 'gula'], resiste: 'charme', xp: 150, contos: [60, 80], forca: 1, nivel: 13, dica: 'Ele cobra até o charme. Uma boa conversa derruba qualquer conta.' },
  garcom_andar: { nome: 'Garçom do Corredor', sprite: 'garcom_comanda', hp: 620, dano: 118, ataques: 3, janela: 510, ritmo: 1000, golpes: ['Taxa de corredor!', 'Aluguel de tapete!', 'Pedágio da maçaneta!'], fraco: ['labia', 'gula'], resiste: 'charme', xp: 150, contos: [50, 70], forca: 1, nivel: 13, dica: 'Primo do outro. Mesma comanda, mesmo ponto fraco: uma boa conversa.' },
  marido_fuga: { nome: 'Marido em Fuga', sprite: 'marido_fuga', hp: 560, dano: 135, ataques: 2, finta: 0.45, janela: 520, ritmo: 1020, golpes: ['Você NÃO me viu!', 'Eu vim ver o ENCANAMENTO!', 'Meu nome é... Roberto! NÃO! Gilberto!'], fraco: 'flash', resiste: 'labia', xp: 146, contos: [40, 60], forca: 1, nivel: 12, dica: 'O maior medo dele é uma câmera. Que sorte a sua.' },
  madame_su: { nome: 'Madame Sú', sprite: 'madame_su', especiais: { fase1: ['encanto_massa'], fase2: ['leque', 'coracao_partido', 'encanto_massa'] }, hp: 1482, dano: 84, ataques: 2, finta: 0.25, area: 0.2, janela: 530, ritmo: 980, golpes: ['Beijinho no Ombro (o seu)!', 'Leque na Testa!', 'Me dá esse coração AQUI!'], encanto: { chance: 0.4, marca: '💘 ENCANTO!', icone: '💘', texto: 'está ENCANTADO, suspirando para o nada, e perde a vez.', imunes: ['pradola', 'gato'] }, furia: { limite: 0.5, dano: 1.2, janela: 0.9, area: 0.45, golpe: 'CORAÇÃO PARTIDO EM MASSA!', aviso: 'A Sú abre as asas! O salão inteiro lembra da ex AO MESMO TEMPO!' }, fraco: ['fofura', 'zoeira', 'chiado'], resiste: 'charme', xp: 620, contos: [190, 230], forca: 4, nivel: 15, nivelBase: 15, chefe: true, drop: ['leque_su', 1], tam: 128, dica: 'Charme ela tem de sobra. Zoeira e bicho fofo ela nunca recebeu. O Pradoca já está vacinado.' },
  // Centro e Hotline
  estatua_viva: { nome: 'Estátua Viva', sprite: 'estatua_viva', hp: 700, dano: 190, ataques: 2, finta: 0.5, janela: 510, aviso: [500, 2600], ritmo: 1050, golpes: ['(não se mexe)', '(se mexeu!)', 'Uma moeda. UMA. É pedir muito?'], fraco: ['zoeira', 'musica'], resiste: 'flash', xp: 196, contos: [50, 70], forca: 1, nivel: 16, tam: 94, dica: 'Ele fica parado até você relaxar. Não relaxe. E faça ele rir.' },
  alternativo: { nome: 'Alternativa Blasé', sprite: 'alternativo', hp: 680, dano: 132, ataques: 3, janela: 510, ritmo: 1000, golpes: ['Você nem conhece o lado B!', 'Eu já brigava antes de ser modinha.', 'Que mainstream...'], fraco: ['fofura', 'gula'], resiste: 'labia', xp: 200, contos: [50, 70], forca: 1, nivel: 16, drop: ['suco_tomate', 0.5], dica: 'Nada impressiona ela. Exceto um gato. Ou uma coxinha sem ironia.' },
  vampiro: { nome: 'Vampiro Disfarçado', sprite: 'vampiro', especiais: { fase1: ['mordidinha'], fase2: ['mordidinha'] }, familia: 'vampiro', hp: 980, dano: 170, ataques: 2, suga: 0.45, janela: 520, ritmo: 1000, golpes: ['Só uma mordidinha social!', 'Eu NÃO sou vampiro! (morde)', 'Que pescoço... digo, que colar bonito!'], fraco: ['flash', 'gula'], resiste: 'musica', xp: 260, contos: [60, 80], forca: 2, nivel: 17, drop: ['suco_tomate', 1], tam: 98, dica: 'Cada golpe que acerta devolve vida para ele. Desvie! Clarão e cheiro de alho (o Murilo tem) acabam com a festa.' },
  fig_rei: { nome: 'Rei (figurante)', sprite: 'rei_five', especiais: { fase1: ['nota_fiscal'], fase2: ['nota_fiscal'] }, drop: ['energetico', 1], hp: 760, dano: 120, finta: 0.2, area: 0.15, janela: 540, ritmo: 1000, golpes: ['Cadê meu cachê?!', 'Coroa na testa!'], furia: { limite: 0.01, dano: 1.2, janela: 0.92, area: 0.4, golpe: 'NOTA FISCAL NA CARA!', aviso: 'Os figurantes leram o contrato. Estava escrito “visibilidade”.' }, fraco: ['gula', 'zoeira'], resiste: 'marra', xp: 420, contos: [120, 150], forca: 4, nivel: 21, nivelBase: 21, chefe: true, tam: 116, dica: 'Três contra quatro: derrube um por vez e guarde a defesa para quando os três atacarem.' },
  fig_su: { nome: 'Sú (figurante)', sprite: 'madame_su', especiais: { fase1: ['hora_extra'], fase2: ['hora_extra'] }, drop: ['agua_benta', 2], hp: 730, dano: 115, finta: 0.2, area: 0.15, janela: 540, ritmo: 1000, golpes: ['Leque no contrato!', 'Eu fiz TEATRO!'], furia: { limite: 0.01, dano: 1.2, janela: 0.92, area: 0.4, golpe: 'HORA EXTRA!', aviso: 'A Sú pediu hora extra. Com ADICIONAL NOTURNO.' }, fraco: ['fofura', 'chiado'], resiste: 'labia', xp: 420, contos: [120, 150], forca: 4, nivel: 21, nivelBase: 21, chefe: true, tam: 110 },
  fig_conde: { nome: 'Conde (figurante)', sprite: 'conde_loop', especiais: { fase1: ['greve_geral'], fase2: ['greve_geral'] }, familia: 'vampiro', drop: ['chiclete', 2], hp: 820, dano: 125, finta: 0.2, area: 0.15, janela: 540, ritmo: 1000, golpes: ['A dentadura é MINHA!', 'Eu dancei três dias!'], furia: { limite: 0.01, dano: 1.2, janela: 0.92, area: 0.4, golpe: 'GREVE GERAL!', aviso: 'O Conde tirou a capa. Embaixo: camiseta do SINDICATO.' }, fraco: ['flash', 'musica'], resiste: 'zoeira', xp: 460, contos: [130, 160], forca: 4, nivel: 21, nivelBase: 21, chefe: true, tam: 116 },
  conde_loop: { nome: 'Conde Loop', sprite: 'conde_loop', especiais: { fase1: ['mordida_social'], fase2: ['baile_morcegos', 'grave_alem', 'mordida_social', 'grave_alem'] }, familia: 'vampiro', hp: 2480, dano: 130, ataques: 2, finta: 0.2, area: 0.2, suga: 0.2, loop: true, janela: 530, ritmo: 980, golpes: ['De novo! DE NOVO!', 'Solta o grave do além!', 'Mordida em quatro por quatro!'], furia: { limite: 0.5, dano: 1.2, janela: 0.9, area: 0.5, golpe: 'REFRÃO INFINITO!', aviso: 'O Conde acelera o disco! O LOOP agora é em 160 por minuto!' }, fraco: ['flash', 'chiado', 'musica'], resiste: 'zoeira', xp: 900, contos: [260, 320], forca: 4, nivel: 19, nivelBase: 19, chefe: true, drop: ['capa_conde', 1], tam: 126, dica: 'Ele repete os MESMOS alvos toda rodada: decore o loop. Um crítico de Música ou Chiado risca o disco e ele perde a vez.' },
  // Turma de cada um: fracos, um ataque por rodada. Ficam juntos no fim da lista.
  aprendiz: { nome: 'Aprendiz de Panfleto', sprite: 'panfleteiro', hp: 62, dano: 22, janela: 560, ritmo: 1080, golpes: ['É meu primeiro dia!', 'Caiu tudo no chão!'], fraco: 'marra', resiste: 'zoeira', xp: 12, contos: [2, 5], forca: 1, ajudante: true, tam: 76 },
  compadre: { nome: 'Compadre do Bêbado', sprite: 'bebado', hp: 78, dano: 29, janela: 560, ritmo: 1080, golpes: ['Eu te AMO, cara!', 'Segura aqui meu copo!'], fraco: 'labia', resiste: 'fofura', xp: 14, contos: [2, 6], forca: 1, ajudante: true, tam: 76 },
  primo_oculos: { nome: 'Primo do Vendedor', sprite: 'vendedor_oculos', hp: 72, dano: 25, janela: 560, ritmo: 1080, golpes: ['Meu primo disse que é original!', 'Leva, é de família!'], fraco: 'zoeira', resiste: 'flash', xp: 14, contos: [4, 8], forca: 1, ajudante: true, tam: 76 },
  pombo_penetra: { nome: 'Pombo Penetra', sprite: 'pombo', hp: 52, dano: 23, janela: 560, ritmo: 1080, golpes: ['Prrru?', 'Roubou um amendoim!'], fraco: ['fofura', 'flash'], resiste: 'labia', xp: 10, contos: [0, 3], forca: 1, ajudante: true, rua: true, tam: 76 },
  cobrador_jr: { nome: 'Cobrador Júnior', sprite: 'cobrador', hp: 66, dano: 25, janela: 560, ritmo: 1080, golpes: ['Só uma assinaturinha!', 'Meu chefe está olhando!'], fraco: 'zoeira', resiste: 'labia', xp: 13, contos: [4, 8], forca: 1, ajudante: true, rua: true, tam: 76 },
  mentorado: { nome: 'Mentorado do Coach', sprite: 'panfleteiro', hp: 66, dano: 24, janela: 560, ritmo: 1080, golpes: ['Eu larguei meu emprego!', 'Acorda às quatro!'], fraco: 'labia', resiste: 'marra', xp: 13, contos: [2, 6], forca: 1, ajudante: true, rua: true, tam: 76 },
  socio_rifa: { nome: 'Sócio da Rifa', sprite: 'rifa', hp: 62, dano: 23, janela: 560, ritmo: 1080, golpes: ['O frango é real!', 'Restam mil números!'], fraco: 'flash', resiste: 'fofura', xp: 12, contos: [4, 8], forca: 1, ajudante: true, rua: true, tam: 76 },
  trainee: { nome: 'Segurança Trainee', sprite: 'seguranca', hp: 130, dano: 54, janela: 560, ritmo: 1080, golpes: ['Documento! Digo... por favor?', 'Vou chamar meu supervisor!'], fraco: 'labia', resiste: 'marra', xp: 20, contos: [6, 12], forca: 1, ajudante: true, tam: 76 },
  eco: { nome: 'Eco do Locutor', sprite: 'locutor', hp: 100, dano: 42, janela: 560, ritmo: 1080, golpes: ['...FREGUESA!', '...TEM! TEM! TEM!'], fraco: 'musica', resiste: 'zoeira', xp: 18, contos: [5, 10], forca: 1, ajudante: true, tam: 76 },
  olheiro: { nome: 'Olheiro do Baleiro', sprite: 'baleiro', hp: 100, dano: 46, janela: 560, ritmo: 1080, golpes: ['Lá vem a viatura! (é um táxi)', 'Psiu! Disfarça!'], fraco: 'marra', resiste: 'labia', xp: 18, contos: [5, 10], forca: 1, ajudante: true, tam: 76 },
  fiel: { nome: 'Fiel do Profeta', sprite: 'profeta', hp: 96, dano: 44, janela: 560, ritmo: 1080, golpes: ['EU CREIO NO CIRCULAR!', 'É o fim! Da linha!'], fraco: ['labia', 'fofura'], resiste: 'zoeira', xp: 18, contos: [1, 6], forca: 1, ajudante: true, tam: 76 },
  amostra: { nome: 'Súdito de Primeira Mordida', sprite: 'sudito', hp: 155, dano: 62, janela: 560, ritmo: 1080, golpes: ['Só mais... uma...', 'Tem... catchup?'], fraco: ['flash', 'gula'], resiste: 'labia', xp: 28, contos: [6, 12], forca: 1, ajudante: true, tam: 76 },
  torcedor: { nome: 'Torcedor de Domingo', sprite: 'fanatico', hp: 250, dano: 62, janela: 560, ritmo: 1080, golpes: ['JUIZ LADRÃO! (não tem juiz)', 'Segura minha bandeira!'], fraco: ['labia', 'zoeira'], resiste: 'marra', xp: 34, contos: [8, 14], forca: 1, ajudante: true, tam: 76 },
  filhote: { nome: 'Filhote de Chácara', sprite: 'leao_chacara', hp: 300, dano: 78, janela: 560, ritmo: 1080, golpes: ['Meu pai é segurança!', 'Rawr! (tosse)'], fraco: ['fofura', 'charme'], resiste: 'marra', xp: 50, contos: [8, 14], forca: 1, ajudante: true, tam: 76 },
  comim: { nome: 'Comim do Garçom', sprite: 'garcom_comanda', hp: 230, dano: 74, janela: 560, ritmo: 1080, golpes: ['Eu só anoto!', 'Guardanapo na cara!'], fraco: ['gula', 'labia'], resiste: 'zoeira', xp: 40, contos: [10, 16], forca: 1, ajudante: true, tam: 76 },
  cunhado: { nome: 'Cunhado Cúmplice', sprite: 'marido_fuga', hp: 220, dano: 76, janela: 560, ritmo: 1080, golpes: ['Ele está comigo!', 'A gente estava no FUTEBOL!'], fraco: ['flash', 'charme'], resiste: 'marra', xp: 40, contos: [8, 14], forca: 1, ajudante: true, tam: 76 },
  amiga_blase: { nome: 'Amiga Mais Blasé', sprite: 'alternativo', hp: 250, dano: 86, janela: 560, ritmo: 1080, golpes: ['(revira os olhos)', 'Prefiro o vinil.'], fraco: ['zoeira', 'gula'], resiste: 'labia', xp: 54, contos: [10, 18], forca: 1, ajudante: true, tam: 76 },
  morcego: { nome: 'Morcego Residente', sprite: 'morcego', hp: 230, dano: 88, janela: 560, ritmo: 1080, golpes: ['Squiiii!', 'Rasante no topete!'], fraco: ['chiado', 'musica'], resiste: 'labia', xp: 50, contos: [4, 12], forca: 1, ajudante: true, tam: 76 }
};
















// Quando o grupo tem 3 ou 4, quem aborda chega acompanhado (`max` ajudantes) e o líder fica com parte da força (`lider`).
export const TURMAS = {
  panfleteiro: { quem: ['aprendiz'], max: 2, fala: '“Chama os aprendizes! Hoje a meta é quinhentos!”' },
  bebado: { quem: ['compadre'], max: 1, fala: '“Ô, compadre! Vem conhecer meus novos melhores amigos!”' },
  vendedor_oculos: { quem: ['primo_oculos'], max: 2, fala: '“Primo! PRIMOOO! Cliente difícil!”' },
  tio_amendoim: { quem: ['pombo_penetra'], max: 2, fala: 'Um amendoim cai no chão. Dois pombos tomam partido.' },
  morador_rua: { quem: ['pombo_penetra'], max: 1, lider: 0.85, fala: '“Este é Aristóteles. Ele arrulha, mas com conteúdo.”' },
  cobrador: { quem: ['cobrador_jr'], max: 2, fala: '“Os juniores vieram aprender. Anotem!”' },
  coach: { quem: ['mentorado'], max: 2, fala: '“Mentorados, formação de TUBARÃO!”' },
  rifa: { quem: ['socio_rifa'], max: 2, fala: '“Sócios! Alguém aqui não quer concorrer ao frango!”' },
  pombo: { quem: ['pombo_penetra'], max: 2, fala: '“Prrru!” (reforços)' },
  seguranca: { quem: ['trainee'], max: 1, lider: 0.85, fala: '“Trainee, observa e aprende.”' },
  locutor: { quem: ['eco'], max: 2, fala: '“E ELE NÃO ESTÁ SOZINHO, FREGUESA!”' },
  baleiro: { quem: ['olheiro'], max: 2, fala: '“Psiu. Rapaziada. Cliente curioso.”' },
  profeta: { quem: ['fiel'], max: 2, fala: '“MEUS FIÉIS! O CIRCULAR CHEGOU!”' },
  sudito: { quem: ['amostra'], max: 2, fala: '“Mais... bocas... Mais... súditos...”' },
  fanatico: { quem: ['torcedor'], max: 1, lider: 0.85, fala: '“DOMINGO! Vem cá! Tem gente falando mal do Parmeira!”' },
  leao_chacara: { quem: ['filhote'], max: 2, lider: 0.8, fala: '“Filho, vem ver o papai trabalhar.”' },
  garcom_comanda: { quem: ['comim'], max: 1, lider: 0.8, fala: '“Comim! Anota tudo. ATÉ O SOCO.”' },
  garcom_andar: { quem: ['comim'], max: 1, lider: 0.8, fala: '“Comim! Mede o corredor!”' },
  marido_fuga: { quem: ['cunhado'], max: 1, lider: 0.8, fala: '“Cunhado! Diz que eu estava com você! DIZ!”' },
  estatua_viva: { quem: ['pombo_penetra'], max: 2, lider: 0.8, fala: 'Dois pombos descem do ombro dele. São sócios.' },
  alternativo: { quem: ['amiga_blase'], max: 1, lider: 0.8, fala: '“Amiga, olha esses aqui. Que... normais.”' },
  vampiro: { quem: ['morcego'], max: 2, lider: 0.8, fala: '“Que morcegos? Esses são... pombos. Pombos góticos.”' }
};
// Força de quem aparece em qualquer capítulo (`rua: true`), pela posição do capítulo: 0, 1, 2, 3, 4...
export const FORCA_CAPITULO = [1, 1, 1, 1.6, 2.2, 2.9, 3.6];
export const FORCAS = { 1: ['👊', 'Comum'], 2: ['💪', 'Forte'], 3: ['⭐', 'Mini-chefe'], 4: ['👑', 'Chefe'] };

// Estoques. `sorteia`: quantos itens aparecem por visita.
export const LOJAS = {
  lojinha: { nome: 'Lojinha da Avenida', dono: 'Seu Osvaldo', icone: '🏪', falas: ['Pode olhar. Mexer já é outra conversa.', 'Tudo original. O original de quê, aí é com você.', 'Trocado ajuda, viu?'], itens: ['cafe', 'coxinha', 'guarana', 'litrao', 'sardinha', 'camisa_varzea', 'chinelo', 'fitinha', 'boom', 'protetor', 'chiclete', 'energetico'] },
  tiao: { nome: 'Tião Tem-de-Tudo', dono: 'Tião', icone: '🎒', falas: ['Achei você antes de você me achar. Coincidência? Estratégia.', 'Hoje eu tenho o que ontem eu não tinha. Amanhã, nem eu sei.', 'Não aceito cartão. Nem pergunta.', 'Esse aqui caiu do caminhão. O caminhão era meu.'], sorteia: 5, sempre: ['sardinha'], itens: ['cafe', 'coxinha', 'pf', 'amendoim', 'guarana', 'litrao', 'relogio', 'chaveiro_biz', 'colete_moto', 'capa_chuva', 'peixeira_plastico', 'sardinha_dourada', 'jaleco', 'rayban', 'bota_canal', 'fitinha', 'alho', 'agua_benta', 'energetico', 'protetor', 'babador'] },
  churros: { nome: 'Churros da Dona Cida', dono: 'Dona Cida', icone: '🥖', falas: ['Recheio até o final, só se pagar o final.', 'Tá quentinho! Tá até demais.'], itens: ['cafe', 'coxinha', 'pf', 'amendoim', 'guarana', 'litrao', 'pomada', 'babador'] },
  dogao: { nome: 'Dogão da Madrugada', dono: 'Dogueiro', icone: '🌭', falas: ['Purê, batata palha e esperança.', 'Completo? Aqui o simples já é demais.'], itens: ['cafe', 'coxinha', 'pf', 'guarana', 'litrao', 'pomada', 'babador'] },
  baleiro: { nome: 'Tabuleiro do Baleiro', dono: 'Baleiro', icone: '🍬', falas: ['Psiu. É hortelã. Sempre foi hortelã. Por que ninguém acredita?', 'Olha pros dois lados antes de comprar. É que passa carro.', 'Tenho do azul, do verde e do que gruda no dente.'], itens: ['bala', 'amendoim', 'cafe', 'guarana', 'litrao', 'rayban', 'chiclete'] },
  cripta: { nome: 'CRIPTA Acessórios', dono: 'Berê e Sosô', icone: '🦇', falas: ['Amigo do Lusga paga o dobro. Brincadeira. Paga o triplo.', 'Tudo preto. Se quiser colorido, tem preto-azulado.', 'A gente atende das dezoito às seis. Da manhã.'], itens: ['colar_cripta', 'sobretudo', 'relogio', 'chaveiro_biz', 'capa_chuva', 'colete_moto', 'peixeira_plastico', 'fitinha', 'guarana', 'pf', 'coracao_pedra', 'alho'] },
  sebo: { nome: 'Sebo do Vinil', dono: 'Seu Raul do Sebo', icone: '💿', falas: ['Esse disco está riscado. É a melhor versão.', 'Vendo violão, guitarra e arrependimento.'], itens: ['boom', 'santinho', 'camisa_varzea', 'chinelo', 'cafe', 'amendoim', 'protetor'] },
  five: { nome: 'Balcão do Five Kings', dono: 'Súdita do Caixa', icone: '🍔', falas: ['Bem-vindo... ao reino... aceita... batata...', 'O Encantado é grátis. Os outros são caros. Estranho, né? Digo... próximo!', 'Pisque duas vezes se quiser guardanapo. Eu não consigo piscar.'], itens: ['rei_burger', 'guarana', 'coxinha', 'pf', 'coroa_papel', 'pomada', 'babador'] },
  country: { nome: 'Balcão do Boi na Linha', dono: 'Zé Fivela', icone: '🤠', falas: ['Aqui a cerveja é gelada e o leite também. Só o touro é quente.', 'Pendura? Só se for o chapéu.'], itens: ['litrao', 'guarana', 'amendoim', 'pf', 'laco', 'colete_moto', 'fitinha', 'energetico', 'protetor'] },
  tenis: { nome: 'Tênis & Cia Ltda', dono: 'Vendedor do Tênis', icone: '👟', falas: ['Tem 42? Tem 40 e boa vontade.', 'É original. O original da cópia.'], itens: ['tenis_falsificado', 'camisa_varzea', 'capa_chuva', 'rayban', 'relogio', 'chinelo', 'coracao_pedra'] },
  bombom: { nome: 'Quiosque Bombom', dono: 'Moça do Bombom', icone: '🍫', falas: ['Leva três e paga três! É uma promoção honesta.', 'Está geladinho, recheadinho e um pouquinho vencidinho.'], itens: ['bombom', 'cafe', 'bala', 'amendoim', 'guarana', 'chiclete', 'pomada'] },
  casarao: { nome: 'Bar do Casarão', dono: 'Garçom da Comanda', icone: '🍸', falas: ['A água é 900. A sopa é 34. Não me pergunte, eu não fiz o cardápio.', 'Quer dançar? Aqui só se dança. (pisca) É sério, é só isso mesmo.', 'Vai abrir comanda? A última abriu sozinha.'], itens: ['sopa', 'guarana', 'litrao', 'pf', 'bombom', 'roupao', 'coracao_pedra', 'chiclete'] },
  rute: { nome: 'Dona Rute do Rock', dono: 'Dona Rute', icone: '🤘', falas: ['Meu filho, isso aí não é preto, é azul-marinho. Aqui a gente leva a sério.', 'Eu furei orelha de três gerações. E o dedo, uma vez.', 'No meu tempo, gótico andava de ônibus e não reclamava.'], itens: ['corrente', 'bota_couro', 'antena_aco', 'sobretudo', 'colar_cripta', 'sopa', 'guarana', 'alho', 'agua_benta', 'protetor'] },
  hotline: { nome: 'Bar da Hotline', dono: 'Barman Pálido', icone: '🍅', falas: ['Suco de tomate. Só suco de tomate. Por que você está me olhando assim?', 'Alho? AQUI? Saia. Digo... acabou. Tenta a Dona Rute, na Galeria.', 'A casa fecha quando nascer o s... quando fechar.'], itens: ['suco_tomate', 'guarana', 'litrao', 'rei_burger', 'bala', 'energetico', 'chiclete'] }
};

// Missões: aparecem na aba Missões. `feita` e as etapas são flags da história.
export const MISSOES = {
  principal2: { nome: 'Resgatar o Danilo', tipo: 'Principal', cap: 2, etapas: [[null, 'Descubra por onde anda a turma.'], ['rotaDefinida', 'Siga até a Oz Cervejaria Nota Mil.'], ['ozQuestApresentada', 'Pegue a chave com o Clube da Mobilete.'], ['chaveBanheiro', 'Abra o banheiro da Oz.']], feita: 'daniloResgatado' },
  principal3: { nome: 'O Encontro Duplo do Lusga', tipo: 'Principal', cap: 3, etapas: [[null, 'Desça a Augusta atrás do Lusga.'], ['pistaAugusta', 'Entre no galpão do calçadão e refaça o roteiro de encontro dele.'], ['roteiroCompleto', 'Bata na porta da Cripta.'], ['criptaAberta', 'Solte o Lusga: encare a Berê e a Sosô.'], ['lusgaLivre', 'Volte para a casa do Gordão e monte o grupo.']], feita: 'reuniaoFeita' },
  principal4: { nome: 'O Feitiço do Five Kings', tipo: 'Principal', cap: 4, etapas: [[null, 'Vá até o Five Kings, na Avenida da Arena.'], ['feiticoVisto', 'Reúna os 5 ingredientes lendários do Contra-Hambúrguer.'], ['cincoIngredientes', 'Volte ao Five Kings e monte o Contra-Hambúrguer na chapa.'], ['muriloLivre', 'Derrote o Rei Cheddarico V.'], ['reiDerrotado', 'Volte para casa e faça a reunião com o Murilo.']], feita: 'reuniaoMurilo' },
  principal5: { nome: 'O Coração do Pradoca', tipo: 'Principal', cap: 5, etapas: [[null, 'Vá até o Casarão, no mapa. É uma danceteria. É sério.'], ['casaraoAberto', 'Entre e procure o Pradoca.'], ['cacosVistos', 'Junte os 3 cacos do coração: a gravata do garçom, a Máquina de Cantadas e o cofre do andar que não existe.'], ['tresCacos', 'A Dona Neide, do caixa, sabe costurar. Leve os cacos para ela.'], ['coracaoPronto', 'Devolva o coração para o Pradoca, no balcão.'], ['pradocaLivre', 'Encare a Madame Sú.'], ['suDerrotada', 'Volte para casa e faça a reunião com o Pradoca.']], feita: 'reuniaoPradoca' },
  colher: { nome: 'A Colher da Sorte', tipo: 'Amizade', inicio: 'colherPedida', etapas: [[null, 'O Seu Genival perdeu a colher dele lá fora. Ele jogou uma moeda na fonte do cupido... ou achou que era uma moeda.'], ['colherAchada', 'Devolva a colher para o Seu Genival, no salão.']], feita: 'colherEntregue', premio: 'Ele distrai o segurança da escada' },
  truco: { nome: 'Truco, Marreco!', tipo: 'Bar', inicio: 'trucoVisto', etapas: [[null, 'Ganhe da Samara na Sala do Truco, no andar que não existe.']], feita: 'trucoVencido', premio: 'Baralho da Samara' },
  principal6: { nome: 'Alô, Hotline?', tipo: 'Principal', cap: 6, etapas: [[null, 'Pegue o trem na Estação, no mapa da cidade, até o Centro.'], ['centroVisto', 'A Hotline é a porta de neon vermelho. Fale com a Morgana, da lista.'], ['barrado', 'Arrume um visual alternativo na Galeria do Barulho.'], ['visualPronto', 'Volte para a porta da Hotline com o visual novo.'], ['hotlineAberta', 'Tem vampiro disfarçado na pista. Desmascare três e junte 3 fichas.'], ['tresFichas', 'Ligue para a cabine no telefone vermelho e desafie o DJ.'], ['tuboVencido', 'Duele com o Conde Loop, agora em dupla com o Zelington.'], ['condeDuelo', 'Derrote o Conde Loop.']], feita: 'zelingtonLivre' },
  duastvs: { nome: 'Um Trampo Difícil', tipo: 'Principal', cap: 6, inicio: 'zelingtonLivre', etapas: [[null, 'O Zelington precisa de ajuda em um trabalho. Pegue a caixa na Tubo & Cia, na Galeria.'], ['caixaPega', 'Volte para a Estação com a caixa. Vai dar trabalho.'], ['caixaNoTrem', 'Leve a caixa até a Laje da Bia, no mapa da cidade.'], ['lajeVista', 'Instale as TVs na parede da laje.']], feita: 'duasTvs' },
  pelado: { nome: 'O Cara Pelado Está em Todas', tipo: 'Mistério', inicio: 'pelado1', etapas: [[null, 'Um senhor aparece pelado em todo lugar do Centro, e todo mundo acha ok. Encontre-o mais três vezes.']], feita: 'peladoFim', premio: 'Uma medalha. Não pergunte' },
  ing_pao: { nome: 'Ingrediente: Pão de 99', tipo: 'Lendário', inicio: 'feiticoVisto', etapas: [[null, 'O Tonhão Verdão guarda o pão dentro da Arena do Parmeira.']], feita: 'temPao' },
  ing_carne: { nome: 'Ingrediente: Blend do Boi Bandido', tipo: 'Lendário', inicio: 'feiticoVisto', etapas: [[null, 'No Boi na Linha, fique 8 segundos no touro mecânico.']], feita: 'temCarne' },
  ing_queijo: { nome: 'Ingrediente: Queijo da Mimosa', tipo: 'Lendário', inicio: 'feiticoVisto', etapas: [[null, 'Um gigante na calçada da Avenida da Arena tem o queijo. Converse com ele.'], ['trocaEvandrildo', 'O Evandrildo só aceita troca: farinha (peça em casa) e um bolinho vencido (Quiosque Bombom, no shopping).']], feita: 'temQueijo' },
  ing_picles: { nome: 'Ingrediente: Picles do Canal', tipo: 'Lendário', inicio: 'feiticoVisto', etapas: [[null, 'Há um pote afundado no canal da cidade, perto da praça. Pesque.']], feita: 'temPicles' },
  ing_molho: { nome: 'Ingrediente: Molho da Vó da Cida', tipo: 'Lendário', inicio: 'feiticoVisto', etapas: [[null, 'A Dona Cida, do galpão lá embaixo da Augusta, tem a receita da avó.']], feita: 'temMolho' },
  gelo: { nome: 'Tragam Gelo', tipo: 'Amizade', inicio: 'geloPedido', etapas: [[null, 'O Murilo pediu gelo. Deve ter em um isopor por aí. Estádio sempre tem.'], ['geloNaMao', 'Leve o gelo para o Murilo, no Five Kings.']], feita: 'geloEntregue', premio: 'Gratidão e um Rei Burger' },
  trampo: { nome: 'Fora do Expediente', tipo: 'Amizade', inicio: 'trampoVisto', etapas: [[null, 'O Wallacke e o Mitsunga estão na cola do Murilo. Uma hora eles se encontram na rua.']], feita: 'trampoFim', premio: 'Férias. De um dia.' },
  shirley: { nome: 'Um Café para a Shirley', tipo: 'Amizade', inicio: 'shirleyFrio', etapas: [[null, 'A Shirley está na esquina desde cedo e faz frio. Leve um café.']], feita: 'shirleyCafe', premio: 'A proteção da rua inteira' },
  controle: { nome: 'O Controle Sumiu', tipo: 'Casa', inicio: 'controleSumiu', etapas: [[null, 'A esposa quer o controle remoto. Procure pela casa.'], ['controleAchado', 'Devolva o controle para a esposa.']], feita: 'controleEntregue', premio: '15 contos e paz conjugal' },
  gato: { nome: 'Miau, Sócio', tipo: 'Amizade', inicio: 'gatoQuest', etapas: [[null, 'O Gato do Barril quer sardinha. A Lojinha e o Tião vendem.'], ['sardinhaNaMao', 'Leve a sardinha ao gato, nos fundos da Oz.']], feita: 'gatoRecrutado', premio: 'Um membro novo para o grupo' },
  caramelo: { nome: 'O Caramelo da Praça', tipo: 'Amizade', inicio: 'carameloVisto', etapas: [[null, 'O cachorro caramelo está de olho na sua coxinha.']], feita: 'carameloAmigo', premio: 'Proteção canina' },
  pizza: { nome: 'Entrega Sem Entregador', tipo: 'Bico', inicio: 'pizzaPega', etapas: [[null, 'Leve a pizza para o Dono da Oz antes que vire pizza gelada.']], feita: 'pizzaEntregue', premio: '30 contos' },
  orelhao: { nome: 'Alô, Quem Fala?', tipo: 'Mistério', inicio: 'orelhaoAtendido', etapas: [[null, 'A voz do orelhão mandou jogar uma moeda na fonte da praça.'], ['fonteSegredo', 'Volte ao orelhão da avenida.']], feita: 'orelhaoFim', premio: 'Uma pista sobre o Grilo' },
  sinuca: { nome: 'Respeito na Sinuca', tipo: 'Bar', inicio: 'sinucaVista', etapas: [[null, 'Vença o Cliente da Sinuca na mesa da Oz.']], feita: 'sinucaVencida', premio: 'Taco do Campeão' },
  danca: { nome: 'Vai Viralizar', tipo: 'Bar', inicio: 'dancaVista', etapas: [[null, 'Faça a dancinha da Criadora de Reels.']], feita: 'dancaFeita', premio: 'Selo de Influencer' }
};

// Artes opcionais. Enquanto estiver null, o jogo usa emoji ou desenha sozinho.
// Quando o arquivo existir em assets/, escreva o caminho. Ex.: itens: './assets/itens.png'
export const ARTES_OPCIONAIS = { itens: './assets/itens.png', trono: './assets/banheiro_trono.png', sinuca: './assets/mesa_sinuca.png', danca: './assets/palco_danca.png', hamburguer: null, touro: './assets/fundo_touro.png' };
