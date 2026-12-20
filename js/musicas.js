// Músicas gravadas. A chave é o campo `musica` da cena (ou da luta); sem arquivo aqui, toca a versão de videogame de audio.js.
// `volta`: duração do loop em segundos. Cada mp3 tem 0,5 s de sobra antes e depois dele, para a emenda não dar tranco.
// Outras versões prontas da mesma faixa: fivekings_salao (som da lanchonete) e fivekings_8bits. Para trocar, mude só o nome do arquivo.
// `entrada`: introdução que toca uma vez só; a repetição começa nela.
export const MUSICAS = {
  titulo: { arquivo: 'titulo.mp3', entrada: 5.20955, volta: 40.0, ganho: 0.5 },
  five_kings: { arquivo: 'fivekings.mp3', volta: 47.11605, ganho: 0.5 },
  rei: { arquivo: 'fivekings_chefe.mp3', volta: 33.65433, ganho: 0.55, reserva: 'boss' }
};
