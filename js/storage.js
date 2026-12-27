// Save global. Cada capítulo guarda o próprio progresso em `caps[n]`:
// { flags, conversas, cena, entrada, concluido, rpg }. Recomeçar um capítulo não mexe nos outros.
import { rpgInicial } from './rpg.js?v=51';
const SAVE_KEY = 'braulios-save-v1';
const vazio = () => ({ capitulosConcluidos: [], caps: {}, opcoes: {}, ultimo: null, cenas: [], tomadas: 0, torre: null, visual: null, conhecidos: {} });

export function carregarSave() {
  try {
    const dados = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const save = {
      capitulosConcluidos: Array.isArray(dados.capitulosConcluidos) ? dados.capitulosConcluidos : [],
      caps: dados.caps && typeof dados.caps === 'object' ? dados.caps : {},
      opcoes: dados.opcoes || {},
      ultimo: dados.ultimo && dados.caps?.[dados.ultimo.capitulo] ? dados.ultimo : null, // onde parou, para o cartão de Continuar
      cenas: Array.isArray(dados.cenas) ? dados.cenas : [], // cenas de cinema já vistas
      tomadas: Number(dados.tomadas) || 0,
      torre: dados.torre && typeof dados.torre === 'object' ? dados.torre : null, // baú, folhas e subida (torre.js)
      visual: dados.visual && typeof dados.visual === 'object' ? dados.visual : null, // roupas ganhas e quem usa qual (skins.js)
      conhecidos: dados.conhecidos && typeof dados.conhecidos === 'object' ? dados.conhecidos : {} // quem já se apresentou (nomes.js)
    };
    // O capítulo 3 foi reescrito: quem parou na versão antiga (a da estátua) recomeça ele com o grupo do capítulo 2.
    if (save.caps[3] && save.caps[3].versao !== 2) { delete save.caps[3]; save.capitulosConcluidos = save.capitulosConcluidos.filter(n => n !== 3); }
    if (!dados.caps && dados.cap2?.flags) save.caps[2] = migrarCap2(dados);
    return save;
  } catch { return vazio(); }
}

// Save da versão com pontos: os pontos viram XP e contos, e a chave e o escapamento continuam com o grupo.
function migrarCap2(dados) {
  const { pontos = 0, ...cap } = dados.cap2, rpg = rpgInicial(), f = cap.flags || {};
  if (f.rotaDefinida) { rpg.equipe.push('octaviano'); rpg.ativos.push('octaviano'); }
  if (f.daniloResgatado) { rpg.equipe.push('danilo'); rpg.ativos.push('danilo'); }
  if (f.gangueDerrotada) rpg.equip.rodrigo = { mao: 'escapamento_cromado' };
  let xp = Math.min(700, Number(pontos) || 0) + (f.gangueDerrotada ? 150 : 0);
  while (xp >= 60 + 55 * (rpg.nivel - 1)) { xp -= 60 + 55 * (rpg.nivel - 1); rpg.nivel++; rpg.pontos++; }
  rpg.xp = xp; rpg.contos = Math.round(Math.min(700, Number(pontos) || 0) / 5);
  if (f.zelingtonLiberado) { f.lusgaLiberado = true; delete f.zelingtonLiberado; }
  return { ...cap, flags: f, rpg };
}

export function salvarSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* navegação privada ou sem espaço: joga sem salvar */ }
}

// Apaga tudo e começa do zero, mantendo só as opções de som e eventos.
// Levar o progresso para outro aparelho: o save vira um texto que começa com MARCA, compactado quando o navegador sabe.
const MARCA = 'BRAULIOS-SAVE-1:';
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const passar = async (bytes, fluxo) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(fluxo)).arrayBuffer());
export async function exportarSave(save) {
  const bytes = new TextEncoder().encode(JSON.stringify(save));
  if (typeof CompressionStream === 'function') return `${MARCA}gz:${b64(await passar(bytes, new CompressionStream('gzip')))}`;
  return `${MARCA}js:${b64(bytes)}`;
}
// Devolve o save lido, ou lança um erro com uma frase para mostrar.
export async function lerSaveExportado(texto) {
  const t = String(texto || '').replace(/\s+/g, ''), i = t.indexOf(MARCA); if (i < 0) throw new Error('Esse arquivo não é um progresso do Braulios.');
  const [tipo, dado] = [t.slice(i + MARCA.length, i + MARCA.length + 2), t.slice(i + MARCA.length + 3)];
  let bytes; try { bytes = Uint8Array.from(atob(dado), c => c.charCodeAt(0)); } catch { throw new Error('O arquivo veio cortado ou estragado.'); }
  if (tipo === 'gz') { if (typeof DecompressionStream !== 'function') throw new Error('Este navegador é antigo demais para abrir o arquivo. Atualize o navegador.'); bytes = await passar(bytes, new DecompressionStream('gzip')).catch(() => { throw new Error('O arquivo veio cortado ou estragado.'); }); }
  const dados = JSON.parse(new TextDecoder().decode(bytes)); if (!dados || typeof dados.caps !== 'object') throw new Error('Esse arquivo não tem progresso dentro.'); return dados;
}
// Troca o progresso deste aparelho pelo do arquivo. As opções de som e eventos continuam as deste aparelho.
export function importarSave(save, dados) {
  const op = save.opcoes; localStorage.setItem(SAVE_KEY, JSON.stringify({ ...dados, opcoes: op })); Object.assign(save, carregarSave()); salvarSave(save);
}

export function apagarSave(save) { const op = save.opcoes; Object.assign(save, vazio(), { opcoes: op }); salvarSave(save); }

const copiar = v => JSON.parse(JSON.stringify(v));

// Começar um capítulo do zero: o grupo chega como terminou o capítulo anterior.
export function reiniciarCapitulo(save, numero) {
  const anterior = save.caps[numero - 1];
  const rpg = anterior?.rpg ? copiar(anterior.rpgFinal || anterior.rpg) : rpgInicial();
  const novo = { flags: {}, conversas: {}, rpg };
  // O capítulo 3 continua na mesma cidade do 2: o que aconteceu lá continua valendo.
  if (numero >= 3 && anterior) { novo.flags = copiar(anterior.flags || {}); novo.conversas = copiar(anterior.conversas || {}); }
  if (numero === 2) { rpg.equipe = ['rodrigo']; rpg.ativos = ['rodrigo']; }
  if (numero === 3) novo.versao = 2;
  if (numero === 8 && save.torre) save.torre.run = null; // o baú e as folhas ficam; a subida em andamento, não
  save.caps[numero] = novo;
  salvarSave(save);
}
