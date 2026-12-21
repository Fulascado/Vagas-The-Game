// Músicas gravadas. A chave é o campo `musica` da cena (ou da luta); sem arquivo aqui, toca a versão de videogame de audio.js.
// `entrada`: onde a repetição começa (o que vem antes toca uma vez só). `volta`: duração do loop em segundos.
// Chaves diferentes podem usar o mesmo arquivo: ao trocar entre elas, a música continua sem recomeçar.
// Outras versões prontas da faixa do Five Kings: fivekings_salao (som da lanchonete) e fivekings_8bits.
const rua = { arquivo: 'luta_rua.mp3', entrada: 2.76236, volta: 41.14286, ganho: 0.5 };
const calcadao = { arquivo: 'calcadao.mp3', entrada: 2.90145, volta: 32.84211, ganho: 0.5 };
export const MUSICAS = {
  titulo: { arquivo: 'titulo.mp3', entrada: 5.20955, volta: 40.0, ganho: 0.5, reserva: 'batalha' },
  cidade: { arquivo: 'cidade.mp3', entrada: 4.37063, volta: 55.94819, ganho: 0.5, reserva: 'batalha' },
  calcadao, augusta: calcadao,
  avenida_arena: rua, luta_rua: rua,
  five_kings: { arquivo: 'fivekings.mp3', volta: 47.11605, ganho: 0.5, reserva: 'batalha' },
  rei: { arquivo: 'fivekings_chefe.mp3', volta: 33.65433, ganho: 0.55, reserva: 'boss' },
  luta_oz: { arquivo: 'luta_oz.mp3', entrada: 7.86857, volta: 32.72728, ganho: 0.5, reserva: 'batalha' },
  luta_casarao: { arquivo: 'luta_casarao.mp3', entrada: 6.39925, volta: 20.21054, ganho: 0.5, reserva: 'batalha' },
  luta_hotline: { arquivo: 'luta_hotline.mp3', entrada: 15.57556, volta: 24.54544, ganho: 0.5, reserva: 'batalha' },
};

// Música de luta de cada lugar. Onde não tem, toca a de rua ("Batalha contra doidos").
const LUTAS = { avenida: 'luta_oz', oz_interior: 'luta_oz', fundos_oz: 'luta_oz', casarao_fachada: 'luta_casarao', casarao_salao: 'luta_casarao', casarao_andar: 'luta_casarao', centro: 'luta_hotline', galeria: 'luta_hotline', hotline: 'luta_hotline', laje: 'luta_hotline' };
// Luta que pede música própria (chefe: 'boss' de videogame, 'rei' gravada) usa a dela; as outras tocam a do lugar.
export const musicaDaLuta = (cfg, cenaId) => cfg?.musica || LUTAS[cenaId] || 'luta_rua';
