// Músicas gravadas. A chave é o campo `musica` da cena (ou da luta); sem arquivo aqui, toca a versão de videogame de audio.js.
// `entrada`: onde a repetição começa (o que vem antes toca uma vez só). `volta`: duração do loop em segundos.
// Chaves diferentes podem usar o mesmo arquivo: ao trocar entre elas, a música continua sem recomeçar.
// `abafada`: o som chega como se viesse do outro lado da parede (corta o agudo a partir desse valor, em Hz). O passeio usa
// a versão abafada da música de luta do lugar; quando a briga começa, a mesma música abre, sem recomeçar.
const rua = { arquivo: 'luta_rua.mp3', entrada: 2.76236, volta: 41.14286, ganho: 0.5 };
const calcadao = { arquivo: 'calcadao.mp3', entrada: 2.90145, volta: 32.84211, ganho: 0.5 };
const cidade = { arquivo: 'cidade.mp3', entrada: 4.37063, volta: 55.94819, ganho: 0.5, reserva: 'batalha' };
const titulo = { arquivo: 'titulo.mp3', entrada: 5.20955, volta: 40.0, ganho: 0.5, reserva: 'batalha' };
const oz = { arquivo: 'luta_oz.mp3', entrada: 7.86857, volta: 32.72728, ganho: 0.5, reserva: 'batalha' };
const casarao = { arquivo: 'luta_casarao.mp3', entrada: 6.39925, volta: 20.21054, ganho: 0.5, reserva: 'batalha' };
const hotline = { arquivo: 'luta_hotline.mp3', entrada: 15.57556, volta: 24.54544, ganho: 0.5, reserva: 'batalha' };
// Estas e as da v48 (casa, clinica, country, feira, acampamento, topo, templo, cemiterio, centro) foram compostas em código (ferramentas/musicas/). Para trocar por uma gravada, ponha o arquivo e a `volta` novos aqui.
const biblioteca = { arquivo: 'biblioteca.mp3', volta: 41.73914, ganho: 0.55, reserva: 'memoria' };
const horta = { arquivo: 'horta.mp3', volta: 36.22642, ganho: 0.48, reserva: 'country' };
const jardim = { arquivo: 'jardim.mp3', volta: 41.14286, ganho: 0.6, reserva: 'memoria' };
const refugio = { arquivo: 'refugio.mp3', volta: 45.71429, ganho: 0.58, reserva: 'bar_oz' };
const chefe = { arquivo: 'luta_chefe.mp3', volta: 41.73914, ganho: 0.46, reserva: 'boss' };
const casa = { arquivo: 'casa.mp3', volta: 40.85107, ganho: 0.52, reserva: 'bar_oz' };
const clinica = { arquivo: 'clinica.mp3', volta: 35.55556, ganho: 0.54, reserva: 'memoria' };
const country = { arquivo: 'country.mp3', volta: 30.96773, ganho: 0.44 };
const feira = { arquivo: 'feira.mp3', volta: 38.4, ganho: 0.52, reserva: 'galeria' };
const acampamento = { arquivo: 'acampamento.mp3', volta: 36.92308, ganho: 0.58, reserva: 'memoria' };
const topo = { arquivo: 'topo.mp3', volta: 40.0, ganho: 0.54, reserva: 'boss' };
const templo = { arquivo: 'templo.mp3', volta: 55.65218, ganho: 0.6, reserva: 'memoria' };
const cemiterio = { arquivo: 'cemiterio.mp3', volta: 45.71429, ganho: 0.54, reserva: 'memoria' };
const centro = { arquivo: 'centro.mp3', volta: 37.64705, ganho: 0.46, reserva: 'batalha' };
export const MUSICAS = {
  titulo, cidade, calcadao, augusta: calcadao,
  avenida_arena: rua, luta_rua: rua, arena: { ...rua, abafada: 750, ganho: 0.62 },
  five_kings: { arquivo: 'fivekings.mp3', volta: 47.11605, ganho: 0.5, reserva: 'batalha' },
  rei: { arquivo: 'fivekings_chefe.mp3', volta: 33.65433, ganho: 0.55, reserva: 'boss' },
  shopping: { arquivo: 'fivekings_salao.mp3', volta: 47.11605, ganho: 0.34 }, // a praça de alimentação toca o jingle da concorrência
  luta_oz: oz, bar_oz: { ...oz, abafada: 900, ganho: 0.5 },
  luta_casarao: casarao, casarao: { ...casarao, abafada: 620, ganho: 0.62 },
  luta_hotline: hotline, hotline: { ...hotline, abafada: 1100, ganho: 0.52 }, galeria: { ...hotline, abafada: 480, ganho: 0.6 },
  centro, laje: { ...titulo, abafada: 1600, ganho: 0.44 },
  casa, clinica, country, boss: chefe,
  biblioteca, horta, jardim, refugio, feira, acampamento, topo, templo, cemiterio,
  ciclofaixa: { arquivo: 'ciclofaixa.mp3', volta: 33.10345, ganho: 0.48, reserva: 'galeria' },
  luta_torre: { arquivo: 'luta_torre.mp3', volta: 38.4, ganho: 0.46, reserva: 'batalha' }
};

// Música de luta de cada lugar. Onde não tem, toca a de rua ("Batalha contra doidos").
const LUTAS = { avenida: 'luta_oz', oz_interior: 'luta_oz', fundos_oz: 'luta_oz', casarao_fachada: 'luta_casarao', casarao_salao: 'luta_casarao', casarao_andar: 'luta_casarao', centro: 'luta_hotline', galeria: 'luta_hotline', hotline: 'luta_hotline', laje: 'luta_hotline', masmorra: 'luta_torre', biblioteca: 'luta_torre', torre_topo: 'luta_torre' };
// Luta que pede música própria (chefe: 'boss' de videogame, 'rei' gravada) usa a dela; as outras tocam a do lugar.
export const musicaDaLuta = (cfg, cenaId) => cfg?.musica || LUTAS[cenaId] || 'luta_rua';
