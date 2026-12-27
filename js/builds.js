// Caminhos (builds) da turma: a árvore de cada pessoa, os golpes novos e as prateleiras da torre. A conta da luta fica em battle.js.
//
// Cada caminho tem 4 degraus, um ponto cada. Os dois primeiros podem ser misturados com os dos outros caminhos.
// O terceiro escolhe o caminho: fecha os degraus 3 e 4 dos outros, cobra um preço e muda a roupa (skins.js, `b_<membro>_<caminho>`).
// Efeitos: hp/atk/cura/moedas em fração; def, crit, janela somam; `libera` = golpe novo; `troca` = golpe de sempre que sai no lugar dele.
// O resto (`ef`) usa os mesmos nomes dos equipamentos e livros. Novos daqui: embalo, provoca, regenGrupo, contraPerfeito, tela, zoomVolta, critGrupo, zoomGanho, meiaCura.
import { GOLPES } from './dados.js?v=49';

const degrau = (icone, nome, desc, ef) => ({ icone, nome, desc, ef });
export const CAMINHOS = {
  rodrigo: {
    fumante: { nome: 'Gordão Fumante', icone: '💨', tema: 'cuidado', resumo: 'A fumaça cura o grupo e atrapalha quem está do outro lado.', perde: 'bate 20% mais fraco', degraus: [
      degrau('🫁', 'Pulmão de Ferro', 'As curas dele rendem 40% a mais.', { cura: 0.4 }),
      degrau('🌫️', 'Cortina de Nargas', 'Golpe novo: fumaça que cura o grupo e cega todo mundo.', { libera: 'cortina', troca: 'nargas' }),
      degrau('💨', 'Vida de Fumaça', 'O grupo recupera 4% no fim de cada rodada. Ele bate 20% mais fraco.', { regenGrupo: 0.04, atk: -0.2 }),
      degrau('⭕', 'Anel Perfeito', 'Golpe novo: anéis de fumaça que dão sono em todos.', { libera: 'aneis' })] },
    bombado: { nome: 'Gordão Bombado', icone: '💪', tema: 'porrada', resumo: 'Bate cada vez mais forte enquanto não parar de bater.', perde: '12% de defesa e metade da própria cura', degraus: [
      degrau('✊', 'Mão Pesada', '+15% de ataque, e a faixa dourada da marretada fica 30% maior.', { atk: 0.15, facil: 0.3 }),
      degrau('🏋️', 'Supino no Inimigo', 'Golpe novo: levanta o adversário três séries de dez.', { libera: 'supino', troca: 'paisagem' }),
      degrau('💪', 'Hoje Tem Treino', 'Cada ataque seguido bate 14% mais forte, até 5 vezes. Parou, esfriou. Perde 12% de defesa e metade da cura.', { embalo: 0.14, def: -0.12, cura: -0.5 }),
      degrau('🥵', 'Série Até a Falha', 'Golpe novo: cinco pancadas. A falha é do outro.', { libera: 'serie' })] },
    cavaleiro: { nome: 'Gordão Cavaleiro', icone: '🛡️', tema: 'muralha', resumo: 'Puxa todos os ataques para ele e devolve parte da pancada.', perde: '15% de ataque e 10% do tempo para desviar', degraus: [
      degrau('🍳', 'Couro Grosso', '+20% de paciência máxima.', { hp: 0.2 }),
      degrau('🥘', 'Escudo de Tampa de Panela', 'Golpe novo: bate com a tampa e fica atrás dela.', { libera: 'tampa', troca: 'direto' }),
      degrau('🛡️', 'Armadura de Assadeira', 'Todo ataque sozinho vem nele, com +15% de defesa, e 40% do dano volta. Bate 15% mais fraco e tem 10% menos tempo para desviar.', { provoca: true, espinhos: 0.4, def: 0.15, atk: -0.15, janela: -0.1 }),
      degrau('🛒', 'Investida de Carrinho', 'Golpe novo: justa medieval com carrinho de mercado.', { libera: 'justa' })] },
    gala: { nome: 'Gordão Galã', icone: '⭐', tema: 'truque', resumo: 'O filme é dele. Com ele em pé, o grupo inteiro brilha.', perde: '15% de paciência máxima', degraus: [
      degrau('🕶️', 'Lado Bom do Rosto', '+12% de crítico. Os dois lados são o lado bom.', { crit: 0.12 }),
      degrau('🫃', 'Barrigada Diplomática', 'Golpe novo: dano e boa chance de atordoar.', { libera: 'barrigada', troca: 'paisagem' }),
      degrau('⭐', 'A Câmera Me Ama', 'O grupo todo ganha 10% de crítico e o Zoom enche 30% mais rápido. Perde 15% de paciência.', { critGrupo: 0.1, zoomGanho: 0.3, hp: -0.15 }),
      degrau('🎖️', 'Protagonismo', 'Uma vez por luta, aguenta o golpe final com 1 de paciência. E entra em cena já com coragem.', { teimoso: true, coragemInicial: 2 })] }
  },
  cinegrafista: {
    diretor: { nome: 'Diretor de Ação', icone: '🎬', tema: 'porrada', resumo: 'Tudo gira em torno do Zoom Dramático.', perde: '6% do tempo do grupo para desviar', degraus: [
      degrau('🔋', 'Bateria Extra', 'Começa a luta com 35 de Zoom.', { zoomInicial: 35 }),
      degrau('⏪', 'Replay', 'Golpe novo: zera a espera do resto do grupo.', { libera: 'replay', troca: 'luz' }),
      degrau('🎬', 'Corte do Diretor', 'O Zoom Dramático dói 45% a mais. O grupo tem 6% menos tempo para desviar: ele quer realismo.', { zoomForte: 0.45, janelaGrupo: -0.06 }),
      degrau('2️⃣', 'Take Dois', 'Depois do Zoom Dramático, a barra volta com 40.', { zoomVolta: 40 })] },
    paparazzi: { nome: 'Paparazzi', icone: '📸', tema: 'truque', resumo: 'Fotografa o vexame e vende. Bate e rende contos.', perde: 'o Zoom enche 25% mais devagar', degraus: [
      degrau('🎯', 'Foco Manual', '+10% de crítico, e o anel do foco fica 40% mais fácil.', { crit: 0.1, facil: 0.4 }),
      degrau('📸', 'Flash no Flagra', 'Golpe novo: dano, cega e ainda vende a foto.', { libera: 'flagra', troca: 'luz' }),
      degrau('🗞️', 'Contato na Revista', '+45% de ataque e +20% de contos nas vitórias. O Zoom enche 25% mais devagar.', { atk: 0.45, moedas: 0.2, zoomGanho: -0.25 }),
      degrau('📰', 'Capa da Semana', 'Golpe novo: a foto que acaba com uma carreira.', { libera: 'capa' })] },
    documentarista: { nome: 'Documentarista de Bicho', icone: '🦉', tema: 'cuidado', resumo: 'Observa em silêncio. O grupo desvia melhor e cansa menos.', perde: 'bate 40% mais fraco, Zoom incluído', degraus: [
      degrau('👁️', 'Olho de Diretor', 'Todo o grupo tem 12% mais tempo para desviar.', { janelaGrupo: 0.12 }),
      degrau('🐌', 'Câmera Lenta', 'Golpe novo: todos eles batem mais fraco.', { libera: 'lenta', troca: 'luz' }),
      degrau('🦉', 'Não Interfira na Natureza', 'O grupo ganha mais 10% de tempo para desviar e recupera 2,5% por rodada. Ele bate 40% mais fraco.', { janelaGrupo: 0.1, regenGrupo: 0.025, atk: -0.4 }),
      degrau('🎙️', 'Narração em Off', 'Golpe novo: coragem e proteção para o grupo.', { libera: 'narracao' })] }
  },
  octaviano: {
    medico: { nome: 'Doutor de Mentira', icone: '💊', tema: 'cuidado', resumo: 'Não é médico, mas o remédio funciona porque a pessoa acredita.', perde: 'bate 25% mais fraco', degraus: [
      degrau('📝', 'Receita Controlada', '+20% de paciência máxima.', { hp: 0.2 }),
      degrau('💊', 'Placebo Forte', 'Golpe novo: cura muito quem estiver pior. É farinha.', { libera: 'placebo', troca: 'documentario' }),
      degrau('🩺', 'Plantão Fantasma', 'As curas dele rendem 45% a mais e o grupo recupera 2% por rodada. Bate 25% mais fraco.', { cura: 0.45, regenGrupo: 0.02, atk: -0.25 }),
      degrau('🔪', 'Cirurgia sem Diploma', 'Golpe novo: dano alto, enfraquece e abre a guarda. Literalmente.', { libera: 'cirurgia' })] },
    golpista: { nome: 'Rei do Golpe', icone: '🪵', tema: 'porrada', resumo: 'Abre a guarda de todo mundo e lucra em cima.', perde: '15% de paciência máxima', degraus: [
      degrau('🪵', 'Cara de Pau', '+15% de ataque.', { atk: 0.15 }),
      degrau('💇', 'Peruca Voadora', 'Golpe novo: o mais forte (e mais calvo) dele.', { libera: 'peruca', troca: 'laudo' }),
      degrau('🧠', 'Plano Infalível', 'A guarda aberta por ele faz sofrer +50% em vez de +35%, e ele bate 10% mais forte. Perde 15% de paciência.', { abreForte: true, atk: 0.1, hp: -0.15 }),
      degrau('🔺', 'Pirâmide Financeira', 'Golpe novo: dano em todos, e todos ainda pagam.', { libera: 'piramide' })] },
    ator: { nome: 'Ator de Novela', icone: '🎭', tema: 'truque', resumo: 'Finge tão bem que nem a morte dele é de verdade.', perde: 'bate 15% mais fraco', degraus: [
      degrau('💬', 'Decoreba', 'As setas ficam 60% mais tempo na tela, e +10% de chance de desviar das abordagens na rua.', { desvio: 0.1, facil: 0.6 }),
      degrau('📺', 'Cena das Nove', 'Golpe novo: abre a guarda e pode confundir.', { libera: 'novela', troca: 'historia' }),
      degrau('🎭', 'Morte Falsa', 'Uma vez por luta ele cai, chora, e levanta com 30%. Também tem 15% de chance de desviar sozinho. Bate 15% mais fraco.', { fenix: true, sorte: 0.15, atk: -0.15 }),
      degrau('🎬', 'Último Capítulo', 'Golpe novo: dano em todos, com a plateia dormindo ou chorando.', { libera: 'ultimo' })] }
  },
  danilo: {
    mestre: { nome: 'Mestre Cervejeiro', icone: '🍺', tema: 'cuidado', resumo: 'Serve, anima e cura. Ninguém sai com sede.', perde: 'bate 20% mais fraco', degraus: [
      degrau('👅', 'Paladar Treinado', 'Curas dele rendem 25% a mais.', { cura: 0.25 }),
      degrau('🥃', 'Litrinho da Coragem', 'Golpe novo: o grupo bate 30% mais forte.', { libera: 'litrinho', troca: 'palestra' }),
      degrau('🌙', 'Saideira', 'Depois de cada vitória, o grupo recupera 15%. Curas +20%. Ele bate 20% mais fraco.', { saideira: 0.15, cura: 0.2, atk: -0.2 }),
      degrau('🛢️', 'Abre o Barril', 'Golpe novo: cura grande e coragem para o grupo.', { libera: 'barril' })] },
    viking: { nome: 'Viking de Boteco', icone: '🪓', tema: 'porrada', resumo: 'Quanto mais apanha, mais bate. E bebe no processo.', perde: '10% de defesa', degraus: [
      degrau('🍻', 'Colarinho Perfeito', '+18% de ataque.', { atk: 0.18 }),
      degrau('🍺', 'Canecada', 'Golpe novo: caneca de um litro, de vidro grosso.', { libera: 'canecada', troca: 'espuma' }),
      degrau('🪓', 'Fúria do Lúpulo', 'Bate 60% mais forte com menos de 35% da paciência, e recupera 12% do dano que causa. Perde 10% de defesa.', { raiva: 0.6, roubaVida: 0.12, def: -0.1 }),
      degrau('⚔️', 'Saque ao Boteco', 'Golpe novo: dano alto em todos, e leva o caixa.', { libera: 'saque' })] },
    fugitivo: { nome: 'Corredor de Caramelo', icone: '🐕', tema: 'muralha', resumo: 'Os cachorros correm atrás dele. Ele corre na direção do inimigo.', perde: '15% de paciência máxima', degraus: [
      degrau('👟', 'Fuga de Cachorro', '+18% de tempo para ele desviar, e o colarinho fica mais largo.', { janela: 0.18, facil: 0.35 }),
      degrau('🐕', 'Chama o Caramelo', 'Golpe novo: o cachorro morde duas vezes e confunde.', { libera: 'caramelo', troca: 'palestra' }),
      degrau('💨', 'Sebo nas Canelas', 'Esquiva perfeita dele vira contra-ataque. +12% de tempo para desviar. Perde 15% de paciência.', { contraPerfeito: 1.6, janela: 0.12, hp: -0.15 }),
      degrau('🐾', 'Matilha Completa', 'Golpe novo: a rua inteira late junto.', { libera: 'matilha' })] }
  },
  lusga: {
    sofrencia: { nome: 'Rei da Sofrência', icone: '💔', tema: 'cuidado', resumo: 'Canta a dor dele até doer nos outros.', perde: '10% de crítico', degraus: [
      degrau('❤️‍🩹', 'Coração Calejado', '+20% de paciência máxima. Cada ex ajudou um pouco.', { hp: 0.2 }),
      degrau('🎼', 'Sofrência em Ré Menor', 'Golpe novo: dano em todos, e eles podem chorar.', { libera: 'sofrencia', troca: 'acorde' }),
      degrau('💔', 'Choro Coletivo', 'Os golpes de música batem 25% mais forte e devolvem 12% do dano como paciência. Perde 10% de crítico.', { doTipo: { musica: 0.25 }, roubaVida: 0.12, crit: -0.1 }),
      degrau('🎤', 'Karaokê dos Traídos', 'Golpe novo: todo mundo canta junto e ninguém luta.', { libera: 'karaoke' })] },
    roqueiro: { nome: 'Roqueiro de Garagem', icone: '🎸', tema: 'porrada', resumo: 'Volume no onze. Os golpes às vezes saem duas vezes.', perde: '12% do tempo para desviar', degraus: [
      degrau('🔺', 'Palheta da Sorte', '+12% de crítico, e as notas têm 35% mais folga.', { crit: 0.12, facil: 0.35 }),
      degrau('🎸', 'Solo de Guitarra', 'Golpe novo: quatro notas, quatro pancadas.', { libera: 'solo', troca: 'dedilhado' }),
      degrau('🔊', 'Amplificador no Onze', '35% de chance de o golpe ecoar com metade da força. Tem 12% menos tempo para desviar: não ouve mais nada.', { eco: 0.35, janela: -0.12 }),
      degrau('💥', 'Quebra o Violão', 'Golpe novo: o mais forte dele. O violão era emprestado.', { libera: 'quebra' })] },
    artista: { nome: 'Artista de Rua', icone: '🎩', tema: 'truque', resumo: 'Ganha contos, desconto e a simpatia da calçada.', perde: 'bate 10% mais fraco', degraus: [
      degrau('🎩', 'Couvert Artístico', '+20% de contos nas vitórias.', { moedas: 0.2 }),
      degrau('🪙', 'Passa o Chapéu', 'Golpe novo: dano leve em todos, e todos contribuem.', { libera: 'chapeu', troca: 'acorde' }),
      degrau('🏷️', 'Cliente Antigo', '15% de desconto nas lojas e 20% de chance de desviar sozinho. Bate 10% mais fraco.', { desconto: 0.15, sorte: 0.2, atk: -0.1 }),
      degrau('👏', 'Bis! Bis!', 'Golpe novo: zera a espera do grupo e protege todo mundo.', { libera: 'bis' })] }
  },
  muriludo: {
    competidor: { nome: 'Campeão de Rodízio', icone: '🏆', tema: 'porrada', resumo: 'Come o adversário aos poucos. Depois, de uma vez.', perde: 'metade da cura que ele faz', degraus: [
      degrau('🥫', 'Molho Extra', '+18% de ataque, e a mastigada pede 25% menos mordidas.', { atk: 0.18, facil: 0.25 }),
      degrau('😮', 'Engole Inteiro', 'Golpe novo: dano forte, e um quarto dele vira paciência.', { libera: 'engole', troca: 'mordida' }),
      degrau('🏆', 'Fome de Ontem', 'Bate 50% mais forte em quem tem menos de 35% da paciência, e recupera 8% do dano que causa. Metade da cura.', { execucao: 0.5, roubaVida: 0.08, cura: -0.5 }),
      degrau('🍖', 'Rodízio Completo', 'Golpe novo: seis pratos seguidos no mesmo cliente.', { libera: 'rodizio' })] },
    chef: { nome: 'Chef de Podrão', icone: '👨‍🍳', tema: 'cuidado', resumo: 'A chapa nunca esfria e o grupo nunca passa fome.', perde: 'bate 20% mais fraco', degraus: [
      degrau('🎟️', 'Cupom Vitalício', '10% de desconto nas lojas, e as curas dele rendem 15% a mais.', { desconto: 0.1, cura: 0.15 }),
      degrau('👑', 'Combo Gigante', 'Golpe novo: alimenta e anima o grupo.', { libera: 'combo', troca: 'batata' }),
      degrau('🍦', 'Sobremesa', 'O grupo recupera 3% por rodada e mais 10% depois de cada vitória. Ele bate 20% mais fraco.', { regenGrupo: 0.03, saideira: 0.1, atk: -0.2 }),
      degrau('🍔', 'Podrão Completo', 'Golpe novo: cura enorme em uma pessoa. Ovo é opcional.', { libera: 'podrao' })] },
    churrasco: { nome: 'Churrasqueiro', icone: '🔥', tema: 'truque', resumo: 'Tudo pega fogo, de propósito ou não.', perde: '12% do tempo para desviar', degraus: [
      degrau('🕳️', 'Estômago sem Fundo', '+20% de paciência máxima.', { hp: 0.2 }),
      degrau('🍢', 'Espeto Corrido', 'Golpe novo: dano em todos, com boa chance de queimar.', { libera: 'espeto', troca: 'batata' }),
      degrau('🔥', 'Carvão Eterno', 'Todo golpe dele tem 35% de chance de queimar, e os de gula batem 15% mais forte. Tem 12% menos tempo para desviar: é a fumaça.', { queima: 0.35, doTipo: { gula: 0.15 }, janela: -0.12 }),
      degrau('🧯', 'Álcool na Churrasqueira', 'Golpe novo: ninguém devia fazer isso. Ele fez.', { libera: 'alcool' })] }
  },
  pradola: {
    gala: { nome: 'Galã de Moletom', icone: '😘', tema: 'truque', resumo: 'Encanta sem querer. Principalmente querendo.', perde: '10% de paciência máxima', degraus: [
      degrau('🧴', 'Perfume Importado', '+12% de crítico, e as faixas do corte ficam 30% maiores. Importado de Osasco.', { crit: 0.12, facil: 0.3 }),
      degrau('💌', 'Cantada Infalível', 'Golpe novo: confunde quase sempre e abre a guarda.', { libera: 'cantada', troca: 'piscada' }),
      degrau('😘', 'Irresistível', 'Crítico dele tem 50% de chance de encantar, e ele desvia sozinho 20% das vezes. Perde 10% de paciência.', { encantaCrit: 0.5, sorte: 0.2, hp: -0.1 }),
      degrau('💋', 'Beijo no Ar', 'Golpe novo: um beijo para todo mundo. Ninguém se defende.', { libera: 'beijo' })] },
    laminas: { nome: 'Rei do Corte', icone: '🔪', tema: 'porrada', resumo: 'Corta rápido, corta fino e termina o serviço.', perde: '6% de defesa e metade da cura', degraus: [
      degrau('🪒', 'Fio Novo', '+15% de ataque.', { atk: 0.15 }),
      degrau('🍊', 'Laranja numa Tira Só', 'Golpe novo: quatro cortes seguidos.', { libera: 'laranja', troca: 'piscada' }),
      degrau('🔪', 'Corte Limpo', '+12% de crítico, e 45% mais dano em quem tem menos de 35% da paciência. Perde 6% de defesa e metade da cura.', { crit: 0.12, execucao: 0.45, def: -0.06, cura: -0.5 }),
      degrau('🥗', 'Salada de Frutas', 'Golpe novo: três cortes em cada um deles.', { libera: 'salada' })] },
    terapeuta: { nome: 'Terapeuta de Bar', icone: '🧘', tema: 'cuidado', resumo: 'O mais ajuizado da turma cuida de todo mundo.', perde: 'bate 25% mais fraco', degraus: [
      degrau('🧘', 'Cabeça no Lugar', '+20% de paciência máxima. Ele é o mais ajuizado. Ninguém entende.', { hp: 0.2 }),
      degrau('🪑', 'Sessão em Grupo', 'Golpe novo: cura o grupo e tira tudo de ruim.', { libera: 'sessao', troca: 'conselho' }),
      degrau('🫂', 'Ombro Amigo', 'As curas dele rendem 40% a mais, e ele ganha 10% de defesa. Bate 25% mais fraco.', { cura: 0.4, def: 0.1, atk: -0.25 }),
      degrau('🧶', 'Cobertor de Crochê', 'Golpe novo: cura e protege o grupo inteiro. Remendado segura melhor.', { libera: 'cobertor' })] }
  },
  zelington: {
    tv: { nome: 'Cabeça de TV', icone: '📺', tema: 'truque', resumo: 'Veste a TV e não tira mais. Cada rodada passa um canal, e cada canal faz uma coisa.', perde: 'comida nele cura metade, porque a boca virou tela', degraus: [
      degrau('📡', 'Palha de Aço na Antena', 'Começa a luta com 30 de Zoom. O sinal da sintonia fica bem mais largo e puxa o ponteiro sozinho.', { zoomInicial: 30, facil: 0.35, ima: true }),
      degrau('🤖', 'TV na Cabeça', 'Golpe novo: veste a TV e aumenta o volume.', { libera: 'tvcabeca', troca: 'chiadao' }),
      degrau('📺', 'Nunca Mais Tirou', 'A cada rodada a tela liga num canal, com um efeito para o grupo. Imune a praga, encanto e tontura: não tem rosto. Comida nele cura metade.', { tela: true, imune: ['praga', 'encanto', 'zonzo'], meiaCura: true }),
      degrau('🎛️', 'Troca de Canal', 'Golpe novo: ninguém sabe o que está passando. Nem ele.', { libera: 'canal' })] },
    dj: { nome: 'DJ de Laje', icone: '🎧', tema: 'porrada', resumo: 'O grave bate, volta e bate de novo.', perde: '15% de paciência máxima', degraus: [
      degrau('🔊', 'Grave no Talo', '+18% de ataque.', { atk: 0.18 }),
      degrau('💿', 'Solta o Drop', 'Golpe novo: dano em todos, com chance de atordoar.', { libera: 'drop', troca: 'chiadao' }),
      degrau('🎧', 'Baile sem Fim', '30% de chance de o golpe ecoar, e o Zoom enche 25% mais rápido. Perde 15% de paciência.', { eco: 0.3, zoomGanho: 0.25, hp: -0.15 }),
      degrau('🏙️', 'Baile na Laje', 'Golpe novo: coragem comprida para o grupo e muito Zoom.', { libera: 'baile' })] },
    tecnico: { nome: 'Técnico de Eletrônica', icone: '🔧', tema: 'muralha', resumo: 'Conserta gente com fita isolante e pausa o que incomoda.', perde: 'bate 15% mais fraco', degraus: [
      degrau('🥾', 'Bota de Couro', '+20% de paciência máxima.', { hp: 0.2 }),
      degrau('🩹', 'Gambiarra', 'Golpe novo: conserta quem estiver pior.', { libera: 'gambiarra', troca: 'faixa' }),
      degrau('⏯️', 'Controle Remoto', 'Todo o grupo tem 14% mais tempo para desviar, e ele corta golpe especial 50% mais rápido. Bate 15% mais fraco.', { janelaGrupo: 0.14, interrompe: 0.5, atk: -0.15 }),
      degrau('⏸️', 'Pausa a Vida', 'Golpe novo: o adversário para no meio da frase.', { libera: 'pausa' })] }
  },
  gato: {
    ninja: { nome: 'Gato Ninja', icone: '🥷', tema: 'muralha', resumo: 'Ninguém acerta. Quem tenta leva de volta.', perde: '15% de paciência máxima', degraus: [
      degrau('🗡️', 'Garra Afiada', '+18% de ataque, e o bote tem mais tempo.', { atk: 0.18, facil: 0.35 }),
      degrau('🧶', 'Bola de Pelo', 'Golpe novo: três de longe, e uma acerta o olho.', { libera: 'bolapelo', troca: 'julgar' }),
      degrau('⚡', 'Reflexo Felino', 'Esquiva perfeita dele vira contra-ataque. +22% de tempo para desviar. Perde 15% de paciência.', { contraPerfeito: 1.7, janela: 0.22, hp: -0.15 }),
      degrau('🌙', 'Desceu do Telhado', 'Golpe novo: some, volta por cima e quase sempre é crítico.', { libera: 'telhado' })] },
    rei: { nome: 'Dono da Casa', icone: '👑', tema: 'truque', resumo: 'Todos trabalham para ele. Trabalham melhor, inclusive.', perde: 'bate 15% mais fraco', degraus: [
      degrau('🐾', 'Almofadinha', '+20% de paciência máxima.', { hp: 0.2 }),
      degrau('🥛', 'Derruba o Copo', 'Golpe novo: olhou no olho e empurrou. Enfraquece.', { libera: 'copo', troca: 'arranhao' }),
      degrau('👑', 'Criadagem', 'O grupo todo ganha 8% de crítico e 8% mais tempo para desviar. Ele bate 15% mais fraco: tem quem faça.', { critGrupo: 0.08, janelaGrupo: 0.08, atk: -0.15 }),
      degrau('😇', 'Sete Vidas', 'Golpe novo: recupera tudo. E se cair, levanta com 30% uma vez por luta.', { libera: 'setevidas', fenix: true })] },
    colo: { nome: 'Gato de Colo', icone: '💤', tema: 'cuidado', resumo: 'Um motorzinho ligado que cura quem estiver perto.', perde: 'bate 20% mais fraco', degraus: [
      degrau('💗', 'Motorzinho', 'As curas dele rendem 25% a mais, e +12% de paciência máxima.', { cura: 0.25, hp: 0.12 }),
      degrau('🍞', 'Amassa Pãozinho', 'Golpe novo: cura o grupo inteiro, um por um.', { libera: 'paozinho', troca: 'ronrom' }),
      degrau('💤', 'Cobertor Vivo', 'O grupo recupera 4,5% por rodada, e as curas dele rendem mais 20%. Bate 20% mais fraco.', { regenGrupo: 0.045, cura: 0.2, atk: -0.2 }),
      degrau('🛌', 'Dormiu em Cima', 'Golpe novo: ninguém se mexe com um gato dormindo no colo.', { libera: 'dormiu' })] }
  }
};
// Lista corrida por membro, com id fixo (vai para o save): <membro>_<caminho>_<degrau>.
export const HABILIDADES = Object.fromEntries(Object.entries(CAMINHOS).map(([m, cs]) => [m, Object.entries(cs).flatMap(([c, x]) => x.degraus.map((d, i) => Object.assign(d, { id: `${m}_${c}_${i + 1}`, caminho: c, n: i + 1 })))]));
export const ESCOLHE = 3; // degrau que fecha os outros caminhos
export const CUSTO_REFAZER = 15; // contos por ponto devolvido

// ================= golpes novos =================
// Regra: cada pessoa precisa ficar com pelo menos um golpe sem espera, em qualquer mistura de caminhos.
// `jogo`: minijogo próprio, no lugar do de sempre da pessoa. `arte`: o que aparece nele. `dica`: a frase da vez. `estilo`/`pose`: como o corpo se mexe.
Object.assign(GOLPES, {
  cortina: { nome: 'Cortina de Nargas', icone: '🌫️', alvo: 'todos', pot: 0.45, tipo: 'marra', comando: 'barra', jogo: 'colarinho', arte: ['fumaca', 'puxar', 'soltar no ponto'], dica: 'Toque para puxar. Toque de novo para soltar a fumaça no ponto.', cega: 2, curaGrupo: 0.13, recarga: 2, estilo: { modo: 'onda', grito: 'FUUUUU', cor: '#cfe0ea' }, pose: 3, desc: 'Fumaça em todos: cega por 2 rodadas e cura 13% do grupo.', fala: '“Cadê todo mundo?!”', texto: 'Sabor menta com alguma coisa. Ninguém enxerga nada, e o grupo respira aliviado.' },
  aneis: { nome: 'Anel Perfeito', icone: '⭕', alvo: 'todos', pot: 1.15, tipo: 'marra', comando: 'barra', jogo: 'colarinho', arte: ['fumaca', 'puxar', 'soltar o anel'], dica: 'Toque para puxar. Toque de novo para soltar o anel.', sono: 0.45, recarga: 3, estilo: { modo: 'chuva', icone: '⭕', grito: 'PUF!', cor: '#cfe0ea' }, pose: 3, desc: 'Dano em todos, com 45% de chance de dar sono e perderem a vez.', fala: '“Que coisa... bonita... zzz”', texto: 'Um anel dentro do outro. Gordão nem sabe como fez. Os adversários dormem em paz.' },
  supino: { nome: 'Supino no Inimigo', icone: '🏋️', alvo: 'um', pot: 2.2, tipo: 'marra', comando: 'barra', jogo: 'mastigar', arte: ['🏋️', 'repetições'], dica: 'BORA! Toque o mais rápido que der!', estilo: { modo: 'corpo', grito: 'BIIIRL!' }, recarga: 1, desc: 'Dano forte. Levanta o adversário como se fosse barra.', fala: '“Me põe no CHÃO!”', texto: '“Três de dez, sem roubar!” O adversário é a barra. E o peso.' },
  serie: { nome: 'Série Até a Falha', icone: '🥵', alvo: 'um', pot: 0.75, vezes: 5, tipo: 'marra', comando: 'barra', jogo: 'mastigar', arte: ['💪', 'repetições'], dica: 'Só mais uma! E mais uma! Toque sem parar!', estilo: { modo: 'corpo', grito: 'MAIS UMA!' }, recarga: 3, desc: 'Cinco pancadas no mesmo adversário.', fala: '“Quem CONTA até cinco assim?!”', texto: 'Uma, duas, três, três, três... Gordão se perde na conta e recomeça.' },
  tampa: { nome: 'Escudo de Tampa de Panela', icone: '🥘', alvo: 'um', pot: 1.35, tipo: 'marra', comando: 'barra', jogo: 'bote', arte: ['🥊'], dica: 'Espere o “!”... e meta a tampa na frente.', guarda: true, estilo: { modo: 'corpo', grito: 'TÓIN!' }, desc: 'Dano e guarda: puxa os ataques e leva metade nesta rodada.', fala: '“Isso é de PRESSÃO?!”', texto: 'TÓIN. A tampa é da mãe dele. Se amassar, aí sim ele vai ter um problema.' },
  justa: { nome: 'Investida de Carrinho', icone: '🛒', alvo: 'um', pot: 2.4, tipo: 'marra', comando: 'barra', atordoa: 0.6, abre: 1, recarga: 3, estilo: { modo: 'corpo', grito: 'POR BRAULIOS!', barriga: true }, desc: 'Dano alto, 60% de chance de atordoar e abre a guarda.', fala: '“Isso é do MERCADO!”', texto: 'Uma roda do carrinho não gira. A investida sai torta, e por isso mesmo ninguém desvia.' },

  flagra: { nome: 'Flash no Flagra', icone: '📸', alvo: 'um', pot: 1.7, tipo: 'flash', comando: 'foco', cega: 2, furta: [3, 8], recarga: 2, zoom: 10, estilo: { modo: 'flash', grito: 'CLIQUE!' }, desc: 'Dano, cega por 2 rodadas e rende uns contos.', fala: '“Apaga isso AGORA!”', texto: 'A foto já foi vendida. A legenda foi inventada no caminho.' },
  capa: { nome: 'Capa da Semana', icone: '📰', alvo: 'um', pot: 2.8, tipo: 'flash', comando: 'foco', abre: 2, recarga: 3, zoom: 10, estilo: { modo: 'flash', grito: 'EXCLUSIVO!' }, desc: 'Dano alto e abre a guarda por 2 rodadas.', fala: '“Minha MÃE assina essa revista!”', texto: '“VENDEDOR É FLAGRADO SENDO VENDEDOR.” Página dupla, com infográfico.' },
  lenta: { nome: 'Câmera Lenta', icone: '🐌', alvo: 'todos', pot: 0.5, tipo: 'flash', comando: 'foco', fraqueja: 2, recarga: 3, zoom: 15, estilo: { modo: 'flash', grito: 'NÃÃÃOOO...' }, desc: 'Em todos: batem 35% mais fraco por 2 rodadas.', fala: '“Pooor queee eeeuuu...”', texto: 'Tudo fica em câmera lenta. Até o suor do Gordão ganha trilha sonora.' },
  narracao: { nome: 'Narração em Off', icone: '🎙️', alvo: 'grupo', coragem: 2, escudo: 0.5, recarga: 4, comando: 'nenhum', desc: 'O grupo bate 30% mais forte por 2 rodadas, e o próximo golpe em cada um dói metade.', texto: '“Aqui vemos o macho dominante. Ele não sabe que é observado. Ele não sabe muita coisa.”' },

  placebo: { nome: 'Placebo Forte', icone: '💊', alvo: 'aliado', cura: 0.36, recarga: 2, comando: 'setas', desc: 'Cura 36% de quem estiver pior.', texto: '“Toma dois e não lê a bula.” Não tem bula. Tem gosto de farinha, e funciona.' },
  cirurgia: { nome: 'Cirurgia sem Diploma', icone: '🔪', alvo: 'um', pot: 2.5, tipo: 'labia', comando: 'setas', fraqueja: 2, abre: 1, recarga: 3, estilo: { modo: 'corpo', marca: 'corte', grito: 'BISTURI!' }, desc: 'Dano alto, enfraquece por 2 rodadas e abre a guarda.', fala: '“O senhor é MÉDICO mesmo?!”', texto: 'Ele tirou alguma coisa. Ninguém sabe o quê. O adversário diz que sente falta.' },
  piramide: { nome: 'Pirâmide Financeira', icone: '🔺', alvo: 'todos', pot: 1.35, tipo: 'labia', comando: 'setas', furta: [4, 9], confunde: 0.35, recarga: 3, estilo: { modo: 'chuva', icone: '💸', grito: 'RENDA EXTRA!' }, desc: 'Dano em todos, leva contos de cada um e pode confundir.', fala: '“Só preciso trazer mais três?”', texto: '“Não é pirâmide. É um triângulo de oportunidades.” Todos assinam.' },
  novela: { nome: 'Cena das Nove', icone: '📺', alvo: 'um', pot: 1.25, tipo: 'labia', comando: 'setas', abre: 2, confunde: 0.4, estilo: { modo: 'longe', icone: '🎭', grito: 'VOCÊ?!' }, desc: 'Dano, abre a guarda por 2 rodadas e 40% de chance de confundir.', fala: '“Eu sou seu IRMÃO?!”', texto: '“O exame deu positivo, Ricardo.” Ninguém ali se chama Ricardo.' },
  ultimo: { nome: 'Último Capítulo', icone: '🎬', alvo: 'todos', pot: 1.75, tipo: 'labia', comando: 'setas', sono: 0.4, recarga: 4, estilo: { modo: 'onda', grito: 'FIM!' }, desc: 'Dano alto em todos, com 40% de chance de perderem a vez.', fala: '“Ela ficou com o OUTRO?!”', texto: 'Casamento, tiro, gêmeo e viagem para Paris em nove segundos. A plateia desaba.' },

  barril: { nome: 'Abre o Barril', icone: '🛢️', alvo: 'grupo', cura: 0.26, coragem: 2, recarga: 5, comando: 'setas', dica: 'Toque para servir. Toque de novo para parar no colarinho.', desc: 'Cura 26% do grupo, e todos batem 30% mais forte por 2 rodadas.', texto: 'Trinta litros, gelados, sem copo suficiente. O grupo se organiza em segundos.' },
  canecada: { nome: 'Canecada', icone: '🍺', alvo: 'um', pot: 1.95, tipo: 'zoeira', comando: 'barra', atordoa: 0.15, estilo: { modo: 'corpo', grito: 'CLONC!' }, desc: 'Dano forte, com 15% de chance de atordoar.', fala: '“Isso é VIDRO!”', texto: 'CLONC. A caneca não quebra. Danilo confere a caneca antes de conferir o adversário.' },
  saque: { nome: 'Saque ao Boteco', icone: '⚔️', alvo: 'todos', pot: 1.85, tipo: 'zoeira', comando: 'barra', furta: [3, 8], recarga: 3, estilo: { modo: 'onda', grito: 'POR ODIN! E PELA SAIDEIRA!' }, desc: 'Dano alto em todos, e leva contos de cada um.', fala: '“Ele levou até os PALITOS!”', texto: 'Danilo saqueia o lugar, lava os copos e deixa dez por cento.' },
  caramelo: { nome: 'Chama o Caramelo', icone: '🐕', alvo: 'um', pot: 0.95, vezes: 2, tipo: 'zoeira', comando: 'barra', jogo: 'bote', arte: ['🐕'], dica: 'Espere o cachorro olhar... e assobie no “!”.', confunde: 0.35, recarga: 1, estilo: { modo: 'longe', icone: '🐕', grito: 'AU!' }, desc: 'Duas mordidas e 35% de chance de confundir.', fala: '“Ele é seu? TIRA ele!”', texto: 'O caramelo não é dele. Não é de ninguém. O caramelo só gosta de confusão.' },
  matilha: { nome: 'Matilha Completa', icone: '🐾', alvo: 'todos', pot: 0.55, vezes: 3, tipo: 'zoeira', comando: 'barra', jogo: 'bote', arte: ['🐩'], dica: 'Espere a rua inteira latir... e corra no “!”.', fraqueja: 1, recarga: 3, estilo: { modo: 'chuva', icone: '🐕', grito: 'AU AU AU!' }, desc: 'Três mordidas em cada um, e eles batem 35% mais fraco por 1 rodada.', fala: '“São DOZE!”', texto: 'Doze cachorros e um pombo que se empolgou. Danilo passa correndo na frente.' },

  solo: { nome: 'Solo de Guitarra', icone: '🎸', alvo: 'um', pot: 0.48, vezes: 4, tipo: 'musica', comando: 'foco', crit: 0.1, estilo: { modo: 'longe', icone: '⚡', grito: 'NHÉÉÉM!' }, desc: 'Quatro notas, quatro pancadas, e crítico mais fácil.', fala: '“Isso é VIOLÃO, como ele faz isso?!”', texto: 'É um violão. O som é de guitarra. A ciência não quis comentar.' },
  quebra: { nome: 'Quebra o Violão', icone: '💥', alvo: 'um', pot: 3.3, tipo: 'musica', comando: 'foco', atordoa: 0.45, recarga: 4, estilo: { modo: 'corpo', grito: 'CRÁÁÁSH!' }, desc: 'O golpe mais forte dele, com 45% de chance de atordoar.', fala: '“O violão era BOM!”', texto: 'Muito rock. O dono do violão ainda não sabe. Lusga já compôs uma música sobre isso.' },
  chapeu: { nome: 'Passa o Chapéu', icone: '🪙', alvo: 'todos', pot: 0.95, tipo: 'musica', comando: 'foco', furta: [2, 6], recarga: 2, estilo: { modo: 'chuva', icone: '🪙', grito: 'PLIM!' }, desc: 'Dano em todos, e cada um deixa uns contos no chapéu.', fala: '“Eu nem ouvi a música toda!”', texto: 'O chapéu passa. Uns dão moeda, outros dão botão. Lusga aceita os dois.' },
  karaoke: { nome: 'Karaokê dos Traídos', icone: '🎤', alvo: 'todos', pot: 1.6, tipo: 'musica', comando: 'foco', confunde: 0.5, recarga: 3, estilo: { modo: 'onda', grito: 'E NESSA LOUCURAAA!' }, desc: 'Dano em todos, com 50% de chance de confundir.', fala: '“Essa é a MINHA música!”', texto: 'O adversário pega o microfone e não devolve. Nota 47. Ele pede de novo.' },
  bis: { nome: 'Bis! Bis!', icone: '👏', alvo: 'grupo', zera: true, escudo: 0.5, recarga: 5, comando: 'nenhum', desc: 'Zera a espera do resto do grupo, e o próximo golpe em cada um dói metade.', texto: 'Ninguém pediu bis. Lusga ouviu assim mesmo e o grupo inteiro recomeça.' },

  engole: { nome: 'Engole Inteiro', icone: '😮', alvo: 'um', pot: 1.8, suga: 0.25, tipo: 'gula', comando: 'barra', estilo: { modo: 'corpo', marca: 'dente', grito: 'GLUP!' }, desc: 'Dano forte, e um quarto dele vira paciência para o Murilo.', fala: '“Está ESCURO aqui!”', texto: 'GLUP. Ele devolve logo depois. Faltou sal.' },
  rodizio: { nome: 'Rodízio Completo', icone: '🍖', alvo: 'um', pot: 0.62, vezes: 6, tipo: 'gula', comando: 'barra', recarga: 3, estilo: { modo: 'corpo', marca: 'dente', grito: 'MAIS PICANHA!' }, desc: 'Seis mordidas no mesmo adversário.', fala: '“Eu não sou o COUVERT!”', texto: 'A plaquinha está no verde desde 2019. O garçom já desistiu de perguntar.' },
  podrao: { nome: 'Podrão Completo', icone: '🍔', alvo: 'aliado', cura: 0.7, limpa: true, recarga: 3, comando: 'nenhum', desc: 'Cura 70% de quem estiver pior e tira tudo de ruim do grupo.', texto: 'Dois ovos, purê, vinagrete, milho e uma decisão. A pessoa volta à vida para reclamar da batata palha.' },
  espeto: { nome: 'Espeto Corrido', icone: '🍢', alvo: 'todos', pot: 1.05, queima: 0.5, tipo: 'gula', comando: 'barra', recarga: 2, estilo: { modo: 'chuva', icone: '🍢', grito: 'TSSSS!' }, desc: 'Dano em todos, com 50% de chance de queimar.', fala: '“Quente, quente, QUENTE!”', texto: 'Coração de galinha para todos os lados. Murilo come um no caminho.' },
  alcool: { nome: 'Álcool na Churrasqueira', icone: '🔥', alvo: 'todos', pot: 1.9, queima: 1, tipo: 'gula', comando: 'barra', recarga: 3, estilo: { modo: 'jato', grito: 'FUUUUSH!', cor: '#ff8a3a' }, desc: 'Dano alto em todos, e todos pegam fogo.', fala: '“Minha SOBRANCELHA!”', texto: '“Só um pouquinho.” Foi a garrafa toda. A sobrancelha do Murilo também foi.' },

  cantada: { nome: 'Cantada Infalível', icone: '💌', alvo: 'um', pot: 1.15, tipo: 'charme', comando: 'foco', confunde: 0.75, abre: 1, recarga: 2, estilo: { modo: 'longe', icone: '💘', grito: 'UI!' }, pose: 3, desc: 'Dano, 75% de chance de confundir, e abre a guarda.', fala: '“Ninguém nunca me disse isso...”', texto: '“Você vem sempre aqui bater nos meus amigos?” Funcionou. Sempre funciona.' },
  beijo: { nome: 'Beijo no Ar', icone: '💋', alvo: 'todos', pot: 1.35, tipo: 'charme', comando: 'foco', confunde: 0.5, fraqueja: 1, recarga: 3, estilo: { modo: 'chuva', icone: '💋', grito: 'SMACK!' }, pose: 3, desc: 'Dano em todos, 50% de chance de confundir, e batem mais fraco por 1 rodada.', fala: '“Foi pra MIM!” “Não, foi pra MIM!”', texto: 'Um beijo só, soprado no geral. Eles brigam entre si para ver de quem era.' },
  salada: { nome: 'Salada de Frutas', icone: '🥗', alvo: 'todos', pot: 0.6, vezes: 3, crit: 0.1, tipo: 'charme', comando: 'barra', recarga: 3, estilo: { modo: 'chuva', icone: '🍓', marca: 'corte', grito: 'ZIP ZIP ZIP!' }, desc: 'Três cortes em cada um deles, e crítico mais fácil.', fala: '“Tem KIWI no meu olho!”', texto: 'Ele joga tudo para cima e corta no ar. Cai pronta, no potinho, com hortelã.' },
  sessao: { nome: 'Sessão em Grupo', icone: '🪑', alvo: 'grupo', cura: 0.17, limpa: true, recarga: 2, comando: 'setas', desc: 'Cura 17% do grupo e tira tudo de ruim de todo mundo.', texto: 'Cadeiras em roda. “Quem quer começar?” Gordão começa. Ninguém consegue terminar.' },
  cobertor: { nome: 'Cobertor de Crochê', icone: '🧶', alvo: 'grupo', cura: 0.24, escudo: 0.5, recarga: 4, comando: 'nenhum', desc: 'Cura 24% do grupo, e o próximo golpe em cada um dói metade.', texto: 'Ele mesmo fez, no ônibus. Cabe a turma inteira e tem cheiro de casa.' },

  canal: { nome: 'Troca de Canal', icone: '🎛️', alvo: 'todos', pot: 1.7, tipo: 'chiado', comando: 'setas', recarga: 2, estilo: { modo: 'raio' }, desc: 'Dano em todos e um efeito sorteado, conforme o canal: jornal, desenho, novela, luta livre, culinária ou televendas.', fala: '“O que está PASSANDO?!”', texto: 'CLIC.', canais: [
    { icone: '📰', pot: 1.9, fraqueja: 2, texto: 'PLANTÃO URGENTE! Só a musiquinha já tira a força das pernas de todo mundo.', fala: '“Quem MORREU?!”' },
    { icone: '🐤', pot: 1.5, curaGrupo: 0.14, texto: 'Desenho das oito da manhã. O grupo inteiro volta a ter sete anos e joelho bom.', fala: '“Eu via ESSE!”' },
    { icone: '💔', pot: 1.7, confunde: 0.6, texto: 'Novela, capítulo 143. Ninguém larga antes de saber quem é o pai.', fala: '“Não acredito que ele VOLTOU!”' },
    { icone: '🤼', pot: 2.6, texto: 'Luta livre! Cadeirada pela tela. A cadeira era de verdade.', fala: '“Saiu da TELA!”' },
    { icone: '🍲', pot: 1.6, queima: 1, texto: 'Programa de culinária. A receita pede fogo alto. O apresentador não disse onde.', fala: '“Isso está QUENTE!”' },
    { icone: '🛒', pot: 1.5, furta: [5, 12], texto: 'Televendas! Todos compram um jogo de facas em doze vezes. Ligue já.', fala: '“E ainda ganho a CENTRÍFUGA?”' }] },
  drop: { nome: 'Solta o Drop', icone: '💿', alvo: 'todos', pot: 1.3, tipo: 'chiado', comando: 'foco', atordoa: 0.25, recarga: 2, estilo: { modo: 'onda', grito: 'TUM TUM TUM!' }, desc: 'Dano em todos, com 25% de chance de atordoar.', fala: '“Meu PEITO tremeu!”', texto: 'Silêncio de dois segundos. Todo mundo sabe o que vem. Mesmo assim, ninguém estava pronto.' },
  baile: { nome: 'Baile na Laje', icone: '🏙️', alvo: 'grupo', coragem: 3, zoom: 40, recarga: 5, comando: 'nenhum', desc: 'O grupo bate 30% mais forte por 3 rodadas, e +40 de Zoom.', texto: 'A laje treme, o vizinho liga para a polícia, a polícia pede música.' },
  gambiarra: { nome: 'Gambiarra', icone: '🩹', alvo: 'aliado', cura: 0.34, escudo: 0.5, recarga: 3, comando: 'setas', desc: 'Cura 34% de quem estiver pior, e o próximo golpe em cada um do grupo dói metade.', texto: 'Fita isolante, um clipe e muita fé. “Não mexe que segura.”' },
  pausa: { nome: 'Pausa a Vida', icone: '⏸️', alvo: 'um', pot: 1.0, tipo: 'chiado', comando: 'foco', atordoa: 1, recarga: 4, estilo: { modo: 'raio', grito: 'CLIC!' }, desc: 'O adversário perde a vez, sempre. Também cancela golpe especial.', fala: '“...”', texto: 'CLIC. Ele para com a boca aberta. O grupo aproveita para desenhar um bigode.' },

  bolapelo: { nome: 'Bola de Pelo', icone: '🧶', alvo: 'um', pot: 0.42, vezes: 3, tipo: 'fofura', comando: 'foco', cega: 1, estilo: { modo: 'longe', icone: '🧶', grito: 'HÁ!' }, desc: 'Três bolas de pelo, e a vista fica embaçada por 1 rodada.', fala: '“Está ÚMIDA!”', texto: 'Três, em leque, sem olhar. Os antigos mestres fariam igual, se tivessem pelo.' },
  telhado: { nome: 'Desceu do Telhado', icone: '🌙', alvo: 'um', pot: 2.5, crit: 0.35, tipo: 'fofura', comando: 'barra', recarga: 3, estilo: { modo: 'corpo', marca: 'garra', grito: '...MIAU.' }, desc: 'Dano alto e crítico muito mais fácil.', fala: '“De ONDE ele veio?!”', texto: 'O gato estava ali. Depois não estava. Depois estava, e era tarde demais.' },
  copo: { nome: 'Derruba o Copo', icone: '🥛', alvo: 'um', pot: 1.7, tipo: 'fofura', comando: 'barra', fraqueja: 1, estilo: { modo: 'longe', icone: '🥛', grito: 'CRÁS!' }, desc: 'Dano bom, e ele bate 35% mais fraco por 1 rodada.', fala: '“Ele olhou pra mim e EMPURROU!”', texto: 'Sem piscar. O copo cai. O gato observa a gravidade trabalhar para ele.' },
  paozinho: { nome: 'Amassa Pãozinho', icone: '🍞', alvo: 'grupo', cura: 0.16, recarga: 2, comando: 'nenhum', desc: 'Cura 16% do grupo inteiro.', texto: 'Uma patinha, depois a outra. Tem unha no meio, mas ninguém tem coragem de reclamar.' },
  dormiu: { nome: 'Dormiu em Cima', icone: '🛌', alvo: 'todos', pot: 0.7, tipo: 'fofura', comando: 'foco', sono: 0.65, recarga: 4, estilo: { modo: 'onda', grito: 'RONNNN', marca: 'nada' }, desc: 'Dano leve em todos, com 65% de chance de perderem a vez.', fala: '“Shhh. Não acorda ele.”', texto: 'O gato dormiu no colo do inimigo. A regra é clara: ninguém pode se levantar.' }
});

// ---- canais da Cabeça de TV: um por rodada, no começo dela. `battle.js` sabe cumprir cada um. ----
export const CANAIS = [
  { id: 'desenho', icone: '🐤', nome: 'DESENHO', texto: 'Desenho animado! O grupo recupera um pouco de paciência.' },
  { id: 'futebol', icone: '⚽', nome: 'FUTEBOL', texto: 'Gol do Brasil! O grupo inteiro bate mais forte nesta rodada.' },
  { id: 'chuvisco', icone: '📡', nome: 'CHUVISCO', texto: 'Saiu do ar. Os adversários não enxergam direito nesta rodada.' },
  { id: 'novela', icone: '💔', nome: 'NOVELA', texto: 'Novela! Um adversário parou para assistir e ficou confuso.' },
  { id: 'filme', icone: '🎬', nome: 'FILME DE AÇÃO', texto: 'Filme de ação dublado! O Zoom sobe.' }
];

// ================= torre: prateleiras =================
// Cada livro é de uma prateleira. Três da mesma, na mesma subida, soltam um poder que dura até descer.
export const PRATELEIRAS = {
  porrada: { nome: 'Porrada', icone: '👊', livros: ['soco', 'alvo', 'estreia', 'fim', 'raiva', 'contrato', 'pressa'], poder: { nome: 'Biblioteca da Porrada', desc: 'Um crítico em cada três faz a pessoa agir de novo.', ef: { folego: 0.33 } } },
  cuidado: { nome: 'Cuidado', icone: '🍵', livros: ['sopa', 'canudo', 'camomila', 'fenix'], poder: { nome: 'Farmácia da Vovó', desc: 'O grupo recupera 4% por rodada, e as curas rendem 25% a mais.', ef: { regen: 0.04, cura: 0.25 } } },
  muralha: { nome: 'Muralha', icone: '🧱', livros: ['couro', 'cacto', 'reflexo', 'reuniao'], poder: { nome: 'Capa Dura', desc: 'Todos começam a luta com proteção, e golpe em área dói 30% menos.', ef: { brota: true, reduzArea: 0.3 } } },
  truque: { nome: 'Truque', icone: '🃏', livros: ['fogo', 'horta', 'eco', 'poupanca', 'garimpo', 'dieta'], poder: { nome: 'Página Marcada', desc: '15% de chance de desviar sozinho e 15% de o golpe ecoar.', ef: { sorte: 0.15, eco: 0.15 } } }
};
export const PARA_PODER = 3;
export const prateleiraDe = k => Object.keys(PRATELEIRAS).find(p => PRATELEIRAS[p].livros.includes(k));
export const contarPrateleira = (livros, p) => (livros || []).filter(k => PRATELEIRAS[p].livros.includes(k)).length;
export const poderesDe = livros => Object.keys(PRATELEIRAS).filter(p => contarPrateleira(livros, p) >= PARA_PODER).map(p => PRATELEIRAS[p]);
