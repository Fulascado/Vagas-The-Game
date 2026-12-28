// A árvore de habilidades: vale na história inteira e também na torre.
//
// Cada pessoa tem três ramos (o Gordão, quatro). Cada ramo tem três habilidades, em ordem, que custam 1, 2 e 3 pontos.
// Dá para misturar os ramos à vontade. Os papéis da torre (builds.js) usam as mesmas chaves dos ramos: quem aprende duas do mesmo ramo pode ir atrás do papel dele.
// Efeitos: hp/atk/cura/moedas em fração; def, crit, janela somam; `libera` = golpe novo. O resto usa os mesmos nomes dos equipamentos.
import { GOLPES } from './dados.js?v=54';

export const CUSTO = [1, 2, 3];
export const CUSTO_REFAZER = 15; // contos por ponto devolvido
export const PARA_PAPEL = 2;     // quantas do ramo a pessoa precisa saber para procurar o papel na torre

const h = (icone, nome, desc, ef) => ({ icone, nome, desc, ef });
export const RAMOS = {
  rodrigo: {
    fumante: { nome: 'Calma', icone: '💨', lista: [
      h('🫁', 'Pulmão de Ferro', 'O nargas e as outras curas dele rendem 50% a mais.', { cura: 0.5 }),
      h('😮‍💨', 'Baforada na Cara', 'Golpe novo: dano e fumaça no olho. O adversário fica cego.', { libera: 'baforada' }),
      h('🛋️', 'Nada É Urgente', 'O grupo todo recupera 2% da paciência no fim de cada rodada.', { regenGrupo: 0.02 })] },
    bombado: { nome: 'Força', icone: '💪', lista: [
      h('✊', 'Mão Pesada', '+15% de ataque, e os alvos dos minijogos dele ficam 30% maiores.', { atk: 0.15, facil: 0.3 }),
      h('🔨', 'Murro na Mesa', 'Golpe novo: o mais pesado dele fora da torre.', { libera: 'murro' }),
      h('😤', 'Perdeu a Paciência', 'Bate 35% mais forte com menos de 35% da paciência.', { raiva: 0.35 })] },
    cavaleiro: { nome: 'Casca', icone: '🛡️', lista: [
      h('🧱', 'Couro Grosso', '+20% de paciência máxima.', { hp: 0.2 }),
      h('🙋', 'Deixa Comigo', 'Golpe novo: puxa os ataques, e o próximo golpe em cada um do grupo dói metade.', { libera: 'deixa_comigo' }),
      h('🌵', 'Casca Grossa', '+10% de defesa, e devolve 20% do dano que leva.', { def: 0.1, espinhos: 0.2 })] },
    gala: { nome: 'Estrela', icone: '⭐', lista: [
      h('🕶️', 'Lado Bom do Rosto', '+8% de crítico. Os dois lados são o lado bom.', { crit: 0.08 }),
      h('🫃', 'Barrigada Diplomática', 'Golpe novo: dano e boa chance de atordoar.', { libera: 'barrigada' }),
      h('🎖️', 'Protagonismo', 'Uma vez por luta, aguenta o golpe final com 1 de paciência.', { teimoso: true })] },
    bochecha: { nome: 'Birra', icone: '🧢', lista: [
      h('🍭', 'Mamãe Mandou Comer', '+20% de paciência máxima.', { hp: 0.2 }),
      h('😤', 'Bochecha de Balão', 'Golpe novo: enche, segura e estoura no ouvido de todos.', { libera: 'bochechada' }),
      h('🧱', 'Não Me Misturo', '+8% de defesa, e bate 25% mais forte com menos de 35% da paciência.', { def: 0.08, raiva: 0.25 })] }
  },
  cinegrafista: {
    diretor: { nome: 'Direção', icone: '🎬', lista: [
      h('🔋', 'Bateria Extra', 'Começa a luta com 35 de Zoom.', { zoomInicial: 35 }),
      h('⏪', 'Replay', 'Golpe novo: zera a espera do resto do grupo.', { libera: 'replay' }),
      h('🎞️', 'Corte do Diretor', 'O Zoom Dramático dói 30% a mais.', { zoomForte: 0.3 })] },
    paparazzi: { nome: 'Flagrante', icone: '📸', lista: [
      h('🎯', 'Foco Manual', '+10% de crítico, e os alvos dos minijogos dele ficam 40% maiores.', { crit: 0.1, facil: 0.4 }),
      h('🪴', 'Câmera Escondida', 'Golpe novo: dano, e abre a guarda por 2 rodadas.', { libera: 'camera_escondida' }),
      h('📼', 'Fita sem Fim', 'O Zoom enche 25% mais rápido.', { zoomGanho: 0.25 })] },
    documentarista: { nome: 'Paciência', icone: '🦉', lista: [
      h('🔦', 'Luz de Cinema', '+15% de ataque.', { atk: 0.15 }),
      h('💬', 'Legenda Errada', 'Golpe novo: ninguém entende o que ele disse, nem ele. Confunde.', { libera: 'legenda' }),
      h('👁️', 'Olho de Diretor', 'Todo o grupo tem 12% mais tempo para desviar.', { janelaGrupo: 0.12 })] }
  },
  octaviano: {
    medico: { nome: 'Consultório', icone: '💊', lista: [
      h('📝', 'Receita Controlada', '+20% de paciência máxima.', { hp: 0.2 }),
      h('📄', 'Atestado Médico', 'Golpe novo: cura quem estiver pior e tira tudo de ruim do grupo.', { libera: 'atestado' }),
      h('🩺', 'Plantão', 'As curas dele rendem 30% a mais, e +6% de defesa.', { cura: 0.3, def: 0.06 })] },
    golpista: { nome: 'Golpe', icone: '🪵', lista: [
      h('🪵', 'Cara de Pau', '+15% de ataque.', { atk: 0.15 }),
      h('💇', 'Peruca Voadora', 'Golpe novo: o mais forte (e mais calvo) dele.', { libera: 'peruca' }),
      h('🧠', 'Plano Infalível', 'A guarda aberta por ele faz sofrer +50% em vez de +35%.', { abreForte: true })] },
    ator: { nome: 'Teatro', icone: '🎭', lista: [
      h('💬', 'Decoreba', 'As setas ficam 60% mais tempo na tela, e +10% de chance de desviar das abordagens na rua.', { desvio: 0.1, facil: 0.6 }),
      h('😭', 'Choro Falso', 'Golpe novo: em todos. Eles ficam com pena e batem mais fraco.', { libera: 'choro' }),
      h('🎪', 'Improviso', '12% de chance de desviar sozinho, e +6% de crítico.', { sorte: 0.12, crit: 0.06 })] },
    peruano: { nome: 'Altitude', icone: '🦙', lista: [
      h('⛰️', 'Fôlego de Altitude', '+20% de paciência máxima. Ele nasceu em Osasco.', { hp: 0.2 }),
      h('🦙', 'Lhama de Estimação', 'Golpe novo: ela cospe. Dano, e cega por 2 rodadas.', { libera: 'lhama' }),
      h('🧣', 'Poncho de Família', '+8% de defesa, e o grupo recupera 1,5% por rodada.', { def: 0.08, regenGrupo: 0.015 })] }
  },
  danilo: {
    mestre: { nome: 'Torneira', icone: '🍺', lista: [
      h('👅', 'Paladar Treinado', 'As curas dele rendem 25% a mais.', { cura: 0.25 }),
      h('🥃', 'Litrinho da Coragem', 'Golpe novo: o grupo bate 30% mais forte.', { libera: 'litrinho' }),
      h('🌙', 'Saideira', 'Depois de cada vitória, o grupo recupera 15%.', { saideira: 0.15 })] },
    viking: { nome: 'Garrafada', icone: '🪓', lista: [
      h('🍻', 'Colarinho Perfeito', '+18% de ataque.', { atk: 0.18 }),
      h('🛢️', 'Barril Rolando', 'Golpe novo: boliche com os adversários.', { libera: 'barril_rolando' }),
      h('🥩', 'Estômago de Viking', 'Recupera 10% do dano que causa.', { roubaVida: 0.1 })] },
    fugitivo: { nome: 'Correria', icone: '🐕', lista: [
      h('👟', 'Fuga de Cachorro', '+18% de tempo para ele desviar, e os alvos dos minijogos dele ficam 35% maiores.', { janela: 0.18, facil: 0.35 }),
      h('👉', 'Olha o Cachorro!', 'Golpe novo: não tem cachorro. Confunde e abre a guarda.', { libera: 'olha_cachorro' }),
      h('🦵', 'Perna de Corredor', '15% de chance de desviar sozinho.', { sorte: 0.15 })] },
    braco: { nome: 'Braço Forte', icone: '💪', lista: [
      h('✊', 'Punho de Campeão', '+15% de ataque.', { atk: 0.15 }),
      h('🍽️', 'Bandeja numa Mão Só', 'Golpe novo: serve o grupo todo sem derramar.', { libera: 'bandeja' }),
      h('🏅', 'Mão Boa', '+10% de crítico, e os alvos dos minijogos dele ficam 30% maiores.', { crit: 0.1, facil: 0.3 })] }
  },
  lusga: {
    sofrencia: { nome: 'Sofrência', icone: '💔', lista: [
      h('❤️‍🩹', 'Coração Calejado', '+20% de paciência máxima. Cada ex ajudou um pouco.', { hp: 0.2 }),
      h('🎼', 'Sofrência em Ré Menor', 'Golpe novo: dano em todos, e eles podem chorar.', { libera: 'sofrencia' }),
      h('🫗', 'A Dor que Sustenta', 'Golpe de música bate 15% mais forte e devolve 6% do dano como paciência.', { doTipo: { musica: 0.15 }, roubaVida: 0.06 })] },
    roqueiro: { nome: 'Volume', icone: '🎸', lista: [
      h('🔺', 'Palheta da Sorte', '+12% de crítico, e os alvos dos minijogos dele ficam 35% maiores.', { crit: 0.12, facil: 0.35 }),
      h('🤘', 'Riff no Ouvido', 'Golpe novo: dano forte, e às vezes atordoa.', { libera: 'riff' }),
      h('🔊', 'Pé na Caixa', '18% de chance de o golpe ecoar com metade da força.', { eco: 0.18 })] },
    artista: { nome: 'Calçada', icone: '🎩', lista: [
      h('🎩', 'Couvert Artístico', '+20% de contos nas vitórias.', { moedas: 0.2 }),
      h('🗯️', 'Repente', 'Golpe novo: rima na cara. Enfraquece e abre a guarda.', { libera: 'repente' }),
      h('🏷️', 'Cliente Antigo', '15% de desconto nas lojas, e 8% de chance de desviar sozinho.', { desconto: 0.15, sorte: 0.08 })] },
    palhaco: { nome: 'Picadeiro', icone: '🤡', lista: [
      h('🎈', 'Rir para Não Chorar', '+15% de paciência máxima, e +5% de crítico.', { hp: 0.15, crit: 0.05 }),
      h('🍮', 'Piada do Pavê', 'Golpe novo: todos já conhecem, e mesmo assim dói. Confunde.', { libera: 'piada' }),
      h('👞', 'Sapato 58', '12% de chance de desviar sozinho, tropeçando.', { sorte: 0.12 })] }
  },
  muriludo: {
    competidor: { nome: 'Fome', icone: '🏆', lista: [
      h('🥫', 'Molho Extra', '+18% de ataque, e os alvos dos minijogos dele ficam 25% maiores.', { atk: 0.18, facil: 0.25 }),
      h('📣', 'Arroto Sonoro', 'Golpe novo: em todos, e às vezes atordoa. Pede desculpa depois.', { libera: 'arroto' }),
      h('🍽️', 'Raspa do Prato', 'Bate 30% mais forte em quem tem menos de 35% da paciência.', { execucao: 0.3 })] },
    chef: { nome: 'Chapa', icone: '👨‍🍳', lista: [
      h('🎟️', 'Cupom Vitalício', '10% de desconto nas lojas, e as curas dele rendem 15% a mais.', { desconto: 0.1, cura: 0.15 }),
      h('👑', 'Combo Gigante', 'Golpe novo: alimenta e anima o grupo.', { libera: 'combo' }),
      h('🍦', 'Sobremesa', 'O grupo recupera 10% depois de cada vitória, e 1% por rodada.', { saideira: 0.1, regenGrupo: 0.01 })] },
    churrasco: { nome: 'Brasa', icone: '🔥', lista: [
      h('🕳️', 'Estômago sem Fundo', '+20% de paciência máxima.', { hp: 0.2 }),
      h('🌶️', 'Molho de Pimenta', 'Golpe novo: dano, e quase sempre queima.', { libera: 'pimenta' }),
      h('♨️', 'Mão de Carvão', 'Todo golpe dele tem 18% de chance de queimar.', { queima: 0.18 })] },
    pirata: { nome: 'Pirataria', icone: '🏴‍☠️', lista: [
      h('🗺️', 'Mapa do Rodízio', '+20% de contos nas vitórias.', { moedas: 0.2 }),
      h('🦜', 'Papagaio Fofoqueiro', 'Golpe novo: conta o segredo do adversário. Abre a guarda e enfraquece.', { libera: 'papagaio' }),
      h('⚓', 'Pé no Convés', '+12% de ataque, e recupera 6% do dano que causa.', { atk: 0.12, roubaVida: 0.06 })] }
  },
  pradola: {
    gala: { nome: 'Charme', icone: '😘', lista: [
      h('🧴', 'Perfume Importado', '+12% de crítico, e os alvos dos minijogos dele ficam 30% maiores. Importado de Osasco.', { crit: 0.12, facil: 0.3 }),
      h('📱', 'Anota Meu Número', 'Golpe novo: ele fica esperando a mensagem. Confunde e enfraquece.', { libera: 'telefone' }),
      h('💘', 'Charme Natural', 'Crítico dele tem 30% de chance de encantar.', { encantaCrit: 0.3 })] },
    laminas: { nome: 'Canivete', icone: '🔪', lista: [
      h('🪒', 'Fio Novo', '+12% de ataque.', { atk: 0.12 }),
      h('🍊', 'Laranja numa Tira Só', 'Golpe novo: quatro cortes seguidos.', { libera: 'laranja' }),
      h('🧶', 'Coração de Crochê', '+15% de ataque e +8% de defesa. Remendado segura melhor.', { atk: 0.15, def: 0.08 })] },
    terapeuta: { nome: 'Juízo', icone: '🧘', lista: [
      h('🧘', 'Cabeça no Lugar', '+20% de paciência máxima. Ele é o mais ajuizado. Ninguém entende.', { hp: 0.2 }),
      h('🤗', 'Abraço de Urso', 'Golpe novo: cura o grupo todo e segura metade do próximo golpe.', { libera: 'abraco' }),
      h('🫂', 'Ombro Amigo', 'As curas dele rendem 35% a mais.', { cura: 0.35 })] },
    grego: { nome: 'Olimpo', icone: '🏛️', lista: [
      h('🗿', 'Postura de Estátua', '+10% de defesa, e +10% de paciência máxima.', { def: 0.1, hp: 0.1 }),
      h('🎵', 'Lira de Orfeu', 'Golpe novo: em todos, e às vezes dormem.', { libera: 'lira' }),
      h('🌿', 'Coroa de Louros', '+8% de crítico, e o grupo recupera 1% por rodada.', { crit: 0.08, regenGrupo: 0.01 })] }
  },
  zelington: {
    tv: { nome: 'Antena', icone: '📺', lista: [
      h('📡', 'Palha de Aço na Antena', 'Começa a luta com 30 de Zoom. O sinal da sintonia fica mais largo e puxa o ponteiro sozinho.', { zoomInicial: 30, facil: 0.35, ima: true }),
      h('🤖', 'TV na Cabeça', 'Golpe novo: veste a TV e aumenta o volume.', { libera: 'tvcabeca' }),
      h('📶', 'Sinal Digital', 'O Zoom enche 20% mais rápido, e +8% de crítico.', { zoomGanho: 0.2, crit: 0.08 })] },
    dj: { nome: 'Grave', icone: '🎧', lista: [
      h('🔊', 'Grave no Talo', '+18% de ataque.', { atk: 0.18 }),
      h('💿', 'Arranhada no Disco', 'Golpe novo: dano forte, e a vista dele treme junto.', { libera: 'scratch' }),
      h('📦', 'Caixa de Som', '18% de chance de o golpe ecoar com metade da força.', { eco: 0.18 })] },
    tecnico: { nome: 'Oficina', icone: '🔧', lista: [
      h('🥾', 'Bota de Couro', '+20% de paciência máxima.', { hp: 0.2 }),
      h('🔥', 'Ponto de Solda', 'Golpe novo: dano, queima e enfraquece.', { libera: 'solda' }),
      h('⏯️', 'Controle Remoto', 'Todo o grupo tem 12% mais tempo para desviar. Ele pausa a vida.', { janelaGrupo: 0.12 })] },
    vampiro: { nome: 'Meia-Noite', icone: '🧛', lista: [
      h('💅', 'Beleza Eterna', '+20% de paciência máxima. Trezentos anos e nenhuma ruga.', { hp: 0.2 }),
      h('✨', 'Nuvem de Purpurina', 'Golpe novo: em todos. Cega por 2 rodadas e não sai nunca mais da roupa.', { libera: 'purpurina' }),
      h('🌹', 'Sede Elegante', 'Recupera 8% do dano que causa, e +6% de crítico.', { roubaVida: 0.08, crit: 0.06 })] }
  },
  gato: {
    ninja: { nome: 'Garra', icone: '🥷', lista: [
      h('🗡️', 'Garra Afiada', '+18% de ataque, e os alvos dos minijogos dele ficam 35% maiores.', { atk: 0.18, facil: 0.35 }),
      h('🦶', 'Passar Entre as Pernas', 'Golpe novo: dano, e boa chance de derrubar.', { libera: 'rasteira' }),
      h('⚡', 'Reflexo Felino', '+20% de tempo para ele desviar, e a esquiva perfeita devolve uma patada.', { janela: 0.2, contraPerfeito: 0.7 })] },
    rei: { nome: 'Majestade', icone: '👑', lista: [
      h('🐾', 'Almofadinha', '+20% de paciência máxima.', { hp: 0.2 }),
      h('⏰', 'Miado às Cinco da Manhã', 'Golpe novo: em todos. Ninguém dormiu, ninguém bate direito.', { libera: 'cinco_manha' }),
      h('👑', 'Dono da Casa', '+15% de crítico.', { crit: 0.15 })] },
    colo: { nome: 'Colo', icone: '💤', lista: [
      h('💗', 'Motorzinho', 'As curas dele rendem 25% a mais.', { cura: 0.25 }),
      h('🎁', 'Presente na Porta', 'Golpe novo: ninguém pergunta o que é. Confunde.', { libera: 'presente' }),
      h('😇', 'Sete Vidas', 'Golpe novo: recupera tudo.', { libera: 'setevidas' })] }
  }
};
// Lista corrida por membro, com id fixo (vai para o save): h_<membro>_<ramo>_<n>.
export const HABILIDADES = Object.fromEntries(Object.entries(RAMOS).map(([m, rs]) => [m, Object.entries(rs).flatMap(([r, x]) => x.lista.map((d, i) => Object.assign(d, { id: `h_${m}_${r}_${i + 1}`, ramo: r, n: i + 1, custo: CUSTO[i] })))]));

// ---- golpes que a árvore libera. O minijogo de cada um está em jogos.js ----
Object.assign(GOLPES, {
  bochechada: { nome: 'Bochecha de Balão', icone: '😤', alvo: 'todos', pot: 1.25, tipo: 'marra', atordoa: 0.25, recarga: 3, comando: 'barra', estilo: { modo: 'onda', grito: 'PRRRRR!' }, pose: 3, desc: 'Dano em todos, com 25% de chance de atordoar.', fala: '“Isso foi a BOCA?”', texto: 'Ele enche as duas, segura, fica roxo. Quando solta, três chapéus voam.' },
  lhama: { nome: 'Lhama de Estimação', icone: '🦙', alvo: 'um', pot: 1.6, tipo: 'labia', cega: 2, recarga: 2, comando: 'barra', estilo: { modo: 'jato', grito: 'PTUUU!', cor: '#c9e08a' }, pose: 3, desc: 'Dano, e cega por 2 rodadas.', fala: '“Ela mirou no OLHO!”', texto: 'A lhama se chama Doutora Sônia. Ela não erra, não perdoa e não pede desculpa.' },
  bandeja: { nome: 'Bandeja numa Mão Só', icone: '🍽️', alvo: 'grupo', cura: 0.16, coragem: 1, recarga: 3, comando: 'setas', desc: 'Cura 16% do grupo, e todos batem 30% mais forte por 1 rodada.', texto: 'Oito copos, uma porção e a conta. Nenhuma gota no chão. O garçom do bar tira o chapéu.' },
  piada: { nome: 'Piada do Pavê', icone: '🍮', alvo: 'um', pot: 1.3, tipo: 'zoeira', confunde: 0.55, fraqueja: 1, recarga: 2, comando: 'setas', estilo: { modo: 'longe', icone: '🍮', grito: 'É PRA COMÊ!' }, pose: 3, desc: 'Dano, 55% de chance de confundir, e bate mais fraco por 1 rodada.', fala: '“Não. Não. NÃO.”', texto: 'O adversário tenta segurar o riso e a raiva ao mesmo tempo. Não tem mão para os dois.' },
  papagaio: { nome: 'Papagaio Fofoqueiro', icone: '🦜', alvo: 'um', pot: 1.2, tipo: 'gula', abre: 2, fraqueja: 1, recarga: 2, comando: 'barra', estilo: { modo: 'longe', icone: '🦜', grito: 'CURRUPACO!', marca: 'estrela' }, desc: 'Dano, abre a guarda por 2 rodadas e enfraquece por 1.', fala: '“QUEM contou pra esse bicho?!”', texto: '“Ele dorme de meia! Ele dorme de meia!” O adversário perde a pose. O papagaio ganha um biscoito.' },
  lira: { nome: 'Lira de Orfeu', icone: '🎵', alvo: 'todos', pot: 0.85, tipo: 'charme', sono: 0.4, recarga: 3, comando: 'foco', estilo: { modo: 'onda', grito: 'PLIIIM!', cor: '#ffe27a' }, pose: 3, desc: 'Dano leve em todos, com 40% de chance de perderem a vez.', fala: '“Que coisa mais... zzz...”', texto: 'Ele só sabe uma música, e é de propaganda de margarina. Na lira, parece sagrada.' },
  purpurina: { nome: 'Nuvem de Purpurina', icone: '✨', alvo: 'todos', pot: 1.15, tipo: 'chiado', cega: 2, recarga: 3, comando: 'foco', estilo: { modo: 'chuva', icone: '✨', grito: 'BRILHA!', cor: '#ff6ac8' }, pose: 7, desc: 'Dano em todos, e cega por 2 rodadas.', fala: '“Nunca mais vou ficar SEM BRILHO!”', texto: 'Purpurina é para sempre. Daqui a dez anos eles ainda vão achar uma no sapato e lembrar do Zelington.' },
  baforada: { nome: 'Baforada na Cara', icone: '😮‍💨', alvo: 'um', pot: 1.3, tipo: 'marra', cega: 2, recarga: 2, comando: 'barra', estilo: { modo: 'onda', grito: 'FUUU!', cor: '#cfe0ea' }, pose: 3, desc: 'Dano, e cega por 2 rodadas: fica mais fácil desviar dele.', fala: '“Isso é MENTA?”', texto: 'Uma nuvem só, com sabor. O adversário tosse e pede o nome da essência.' },
  murro: { nome: 'Murro na Mesa', icone: '🔨', alvo: 'um', pot: 2.7, tipo: 'marra', recarga: 2, comando: 'barra', estilo: { modo: 'corpo', grito: 'TÁ BOM!' }, desc: 'Dano alto. Fim da conversa.', fala: '“A mesa era minha!”', texto: 'Não tinha mesa. Gordão bate no ar, e o ar passa o recado adiante.' },
  deixa_comigo: { nome: 'Deixa Comigo', icone: '🙋', alvo: 'grupo', guarda: true, escudo: 0.5, recarga: 4, comando: 'barra', desc: 'Puxa os ataques e leva metade nesta rodada. O próximo golpe em cada um dói metade.', texto: '“Relaxa que eu resolvo.” Ele não tem plano. Tem tamanho.' },
  camera_escondida: { nome: 'Câmera Escondida', icone: '🪴', alvo: 'um', pot: 1.5, tipo: 'flash', abre: 2, recarga: 2, zoom: 10, comando: 'foco', estilo: { modo: 'flash', grito: 'TE PEGUEI!' }, desc: 'Dano, e abre a guarda por 2 rodadas. +10 de Zoom.', fala: '“Esse vaso estava AQUI?”', texto: 'O vaso de planta tem lente, tripé e uma luzinha vermelha. Ninguém nunca repara.' },
  legenda: { nome: 'Legenda Errada', icone: '💬', alvo: 'um', pot: 1.1, tipo: 'flash', confunde: 0.55, recarga: 2, zoom: 10, comando: 'foco', estilo: { modo: 'longe', icone: '💬', grito: '???' }, desc: 'Dano, e 55% de chance de confundir. +10 de Zoom.', fala: '“Eu não disse ISSO!”', texto: 'A legenda aparece embaixo dele. Todo mundo acredita na legenda.' },
  atestado: { nome: 'Atestado Médico', icone: '📄', alvo: 'aliado', cura: 0.3, limpa: true, recarga: 3, comando: 'setas', desc: 'Cura 30% de quem estiver pior e tira tudo de ruim do grupo.', texto: '“Repouso de três dias, começando ontem.” O paciente melhora só de ler.' },
  choro: { nome: 'Choro Falso', icone: '😭', alvo: 'todos', pot: 0.7, tipo: 'labia', fraqueja: 2, recarga: 3, comando: 'setas', estilo: { modo: 'onda', grito: 'BUÁÁÁ!' }, desc: 'Dano leve em todos, e eles batem 35% mais fraco por 2 rodadas.', fala: '“Ai, coitado...”', texto: 'Uma lágrima só, no olho certo. Ele aprendeu isso para não pagar estacionamento.' },
  barril_rolando: { nome: 'Barril Rolando', icone: '🛢️', alvo: 'todos', pot: 1.3, tipo: 'zoeira', recarga: 3, comando: 'barra', estilo: { modo: 'onda', grito: 'STRIKE!' }, desc: 'Dano bom em todos.', fala: '“SAI DA FRENTE!”', texto: 'O barril desce, os pinos sobem. Danilo comemora como quem treinou.' },
  olha_cachorro: { nome: 'Olha o Cachorro!', icone: '👉', alvo: 'um', pot: 1.0, tipo: 'zoeira', confunde: 0.5, abre: 1, recarga: 2, comando: 'barra', estilo: { modo: 'longe', icone: '👉', grito: 'ALI!' }, desc: 'Dano leve, 50% de chance de confundir, e abre a guarda.', fala: '“Cadê?! CADÊ?!”', texto: 'Não tem cachorro nenhum. Danilo também olha, só por garantia.' },
  riff: { nome: 'Riff no Ouvido', icone: '🤘', alvo: 'um', pot: 2.1, tipo: 'musica', atordoa: 0.25, recarga: 2, comando: 'foco', estilo: { modo: 'longe', icone: '⚡', grito: 'DJENT!' }, desc: 'Dano forte, com 25% de chance de atordoar.', fala: '“MEU OUVIDO BOM!”', texto: 'Três notas, muito alto, muito perto. O vizinho do vizinho reclama.' },
  repente: { nome: 'Repente', icone: '🗯️', alvo: 'um', pot: 1.3, tipo: 'musica', fraqueja: 1, abre: 2, recarga: 2, comando: 'foco', estilo: { modo: 'longe', icone: '🗯️', grito: 'ÊÊÊTA!' }, desc: 'Dano, enfraquece por 1 rodada e abre a guarda por 2.', fala: '“Essa doeu, e rimou!”', texto: 'Dois versos, uma humilhação e uma viola. O adversário aplaude sem querer.' },
  arroto: { nome: 'Arroto Sonoro', icone: '📣', alvo: 'todos', pot: 1.2, tipo: 'gula', atordoa: 0.2, recarga: 3, comando: 'barra', estilo: { modo: 'onda', grito: 'BUUURP!' }, desc: 'Dano em todos, com 20% de chance de atordoar.', fala: '“Isso foi CALABRESA?”', texto: 'Três janelas tremem. “Desculpa”, diz Murilo, muito educado.' },
  pimenta: { nome: 'Molho de Pimenta', icone: '🌶️', alvo: 'um', pot: 1.5, tipo: 'gula', queima: 0.8, recarga: 2, comando: 'barra', estilo: { modo: 'jato', grito: 'AAARDE!', cor: '#ff5a3a' }, desc: 'Dano, com 80% de chance de queimar.', fala: '“ÁGUA! LEITE! PÃO!”', texto: 'O vidro não tem rótulo. Tem só uma caveira de óculos escuros.' },
  telefone: { nome: 'Anota Meu Número', icone: '📱', alvo: 'um', pot: 1.0, tipo: 'charme', confunde: 0.5, fraqueja: 2, recarga: 3, comando: 'foco', estilo: { modo: 'longe', icone: '📱', grito: 'ME LIGA!' }, pose: 3, desc: 'Dano leve, 50% de chance de confundir, e bate mais fraco por 2 rodadas.', fala: '“Ele visualizou...”', texto: 'Ele anota no próprio braço. Falta um dígito. Ele só vai perceber em casa.' },
  abraco: { nome: 'Abraço de Urso', icone: '🤗', alvo: 'grupo', cura: 0.13, escudo: 0.5, recarga: 4, comando: 'setas', desc: 'Cura 13% do grupo, e o próximo golpe em cada um dói metade.', texto: '“Vem cá, todo mundo.” Cabe todo mundo. O Gordão ocupa dois lugares.' },
  scratch: { nome: 'Arranhada no Disco', icone: '💿', alvo: 'um', pot: 2.0, tipo: 'chiado', cega: 1, recarga: 1, comando: 'foco', estilo: { modo: 'raio', grito: 'WIKI WIKI!' }, desc: 'Dano forte, e cega por 1 rodada.', fala: '“Volta a MÚSICA!”', texto: 'Para frente, para trás, para frente. O disco era raro. Agora é mais.' },
  solda: { nome: 'Ponto de Solda', icone: '🔥', alvo: 'um', pot: 1.6, tipo: 'chiado', queima: 0.6, fraqueja: 1, recarga: 2, comando: 'setas', estilo: { modo: 'raio', grito: 'TZZZT!', cor: '#ffb36b' }, desc: 'Dano, 60% de chance de queimar, e enfraquece por 1 rodada.', fala: '“Você me SOLDOU?!”', texto: '“Agora não solta mais.” Ninguém tinha pedido para prender.' },
  rasteira: { nome: 'Passar Entre as Pernas', icone: '🦶', alvo: 'um', pot: 1.6, tipo: 'fofura', atordoa: 0.35, recarga: 2, comando: 'foco', estilo: { modo: 'corpo', grito: 'OPA!' }, desc: 'Dano, com 35% de chance de atordoar.', fala: '“Quase pisei nele!”', texto: 'Ele passa na hora exata do passo. Sempre foi de propósito.' },
  cinco_manha: { nome: 'Miado às Cinco da Manhã', icone: '⏰', alvo: 'todos', pot: 0.9, tipo: 'fofura', fraqueja: 2, recarga: 3, comando: 'foco', estilo: { modo: 'onda', grito: 'MIAAAU!', marca: 'nada' }, desc: 'Dano em todos, e eles batem 35% mais fraco por 2 rodadas.', fala: '“São CINCO da manhã!”', texto: 'O pote está cheio. Ele só queria que alguém visse o pote.' },
  presente: { nome: 'Presente na Porta', icone: '🎁', alvo: 'um', pot: 1.4, tipo: 'fofura', confunde: 0.5, recarga: 2, comando: 'foco', estilo: { modo: 'longe', icone: '🎁', grito: 'PLOC.' }, desc: 'Dano, com 50% de chance de confundir.', fala: '“Isso ainda se MEXE?”', texto: 'Ele deixa no pé do adversário e espera o elogio. O elogio demora.' }
});
