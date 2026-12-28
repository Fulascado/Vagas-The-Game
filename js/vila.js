import { bairro, efeitos } from './ruas.js?v=54';
import { MISSOES } from './dados.js?v=54';

// A Vila saiu do caminho do jogador na v42. O cenário e a arte ficam de referência para as outras ruas: com `true`, a entrada e as missões voltam.
export const VILA_ATIVA = false;
const flag = (i) => 'vilaFoto' + i;
const final = 'vilaRevelada';
const disponivel = (j) => j.dados.vila.requisitos.every((id) => j.rpg.d.equipe.includes(id));
const etapa = (j) => j.dados.vila.passos.findIndex((s, i) => !j.flags[flag(i)]);
const fala = (personagem, texto, nome) => ({ acao: 'fala', personagem, texto, nome });
const placa = (t) => fala('narrador', t, 'Vila da Saideira');
const marcar = (chave) => ({ acao: 'set_flag', chave, valor: true });
const premio = (chave, xp, contos, item) => ({ acao: 'premio_unico', chave, xp, contos, item });
function falas(lista, reunidos = false) {
  return lista.map((l) => {
    const [id, t] = l.split('|');
    // Fora da foto o executor sinaliza automaticamente o áudio dos reservas.
    const nome = reunidos ? { pradola: 'Pradoca', lusga: 'Lusga', zelington: 'Zelington' }[id] : undefined;
    return fala(id, t, nome);
  });
}
function escolha(titulo, nomes, certa, erro, acoes) {
  return {
    acao: 'escolha',
    personagem: 'rodrigo',
    texto: titulo,
    opcoes: nomes.map((texto, i) => ({ texto, acoes: i === certa ? acoes : [placa(erro)] }))
  };
}
export function instalarVila(d, v) {
  d.vila = v;
  const { m, pos, por, saida } = bairro(3840, 2176, [1024, 1760], [736, 3104]);
  m.playerStart = pos(1200, 834);
  m.pracas.push([888, 641, 1060, 284], [1792, 1216, 526, 440]);
  const casas = ['PÃO DE ONTEM', 'LAVA & VOLTA', 'DISCO RISCADO', 'FLOR DA FIRMA'];
  const casa = (i, x, y) => por('comum' + ((i % 4) + 1), x, y, casas[i % 4], 286);
  for (let i = 0; i < 6; i++) {
    casa(i, 990 + i * 376, 280);
    casa(i + 2, 985 + i * 374, 2056);
  }
  for (let i = 0; i < 3; i++) {
    casa(i * 3, 362, 356 + i * 560);
    casa(i + 1, 3460, 378 + i * 556);
  }
  por('foto', 1200, 670, 'FOTO FIRME', 300);
  por('terminal', 2624, 668, 'TERMINAL DA GAROA', 354);
  por('cartorio', 2624, 1408, 'CARTÓRIO DO ECO', 338);
  por('oficina', 1232, 1408, 'OFICINA DO AMANHÃ', 354);
  casa(2, 1664, 670);
  casa(0, 2070, 665);
  casa(3, 1710, 1406);
  casa(1, 2160, 1406);
  por('marquise', 2070, 680);
  por('marquise', 1710, 1428);
  por('ponto', 2928, 891, v.placas.bus);
  for (const x of [165, 585, 884, 1432, 1930, 2330, 2944, 3248, 3666]) {
    for (const y of [442, 1192, 1640, 2134]) por((x + y) % 3 === 0 ? 'poste' : 'arvore', x, y);
  }
  for (const x of [144, 606, 890, 1470, 1912, 2322, 2832, 3250, 3664]) por('poste', x, 893);
  for (const x of [265, 1055, 1600, 2136, 2600, 3420]) {
    const k = x % 3;
    por(['carro', 'carroAzul', 'perua'][k], x, 1188);
    por(['perua', 'carro', 'carroAzul'][k], x + 80, 1624);
  }
  for (const x of [440, 916, 1856, 2204, 2772, 3450]) {
    por('banco', x, 476);
    por('mesa', x, 1586);
    por('lixeira', x + 70, 474);
  }
  for (const x of [2220, 2360, 3350]) por('arvore', x, 865);
  for (const x of [1970, 2154, 2260]) {
    por('mesa', x, 872);
    por('mesa', x - 22, 1524);
  }
  for (const [id, [name, x, y]] of Object.entries(v.moradores)) {
    const p = { id, name, spriteId: id, faceId: id, morador: true, palette: id };
    d.personagens[id] = p;
    d.dialogoPaleta[id] = d.dialogoPaleta.rodrigo;
    m.npcs.push({ ...p, ...pos(x, y), interactable: true, label: name, alcance: 89 });
  }
  for (const [id, arte, x, y, label, dialogue] of v.objetos) {
    const o = por(arte, x, y, v.placas[id] || '');
    m.props.push({
      id,
      ...pos(x, y),
      label,
      dialogue,
      interactable: true,
      alcance: 85,
      altura: o.a,
      escondido: id === 'fotoVelha',
      loja: id === 'mercado' ? 'dogao' : undefined
    });
  }
  por('placa', 990, 729, v.placas.cidade);
  saida('sairVila', 'Mapa da cidade', 985, 762, 'overworld', { x: 0.244, y: 0.844 });
  m.guia = (j) => {
    if (!disponivel(j) || j.flags[final]) return null;
    const s = v.passos[etapa(j)];
    return (s && j.encontrarPersonagem(s.id)) || j.props.find((p) => p.id === s?.id);
  };
  d.cenas.vila = {
    titulo: 'Vila da Saideira',
    musica: 'cidade',
    palcoBatalha: './assets/palco_batalha_vila.png',
    mapa: m
  };
  d.cenas.overworld.mapa.props.push({
    id: 'vila',
    name: 'Vila da Saideira',
    x: 0.245,
    y: 0.818,
    node: true,
    alcance: 67,
    radius: 28,
    status: 'liberado',
    statusLabel: 'passeio opcional',
    interactable: true,
    label: 'Visitar a Vila',
    icone: '📷',
    acaoCutscene: [{ acao: 'trocar_cena', cena: 'vila' }]
  });
  MISSOES.vila = {
    nome: 'Fora do quadro',
    tipo: 'Amizade',
    inicio: flag(0),
    feita: final,
    premio: 'Foto da turma e um lanche',
    etapas: v.passos.slice(1).map((s, i) => [flag(i), s.meta])
  };
  MISSOES.negativos = {
    nome: 'A chave do armário',
    tipo: 'Mistério',
    inicio: 'vilaPista',
    feita: 'vilaArmario',
    etapas: [
      [null, 'Leia o bilhete no Terminal e a certidão no Cartório.'],
      ['vilaDuas', 'Abra o armário entre a loja de discos e a padaria.']
    ]
  };
}
export function objetivoVila(j) {
  if (j.flags[final]) return 'Foto no banco • Saída na placa MAPA, perto da Foto Firme.';
  if (!disponivel(j)) return 'Treine com Dito ou procure as pistas no Terminal e no Cartório.';
  const i = etapa(j),
    s = j.dados.vila.passos[i];
  return s
    ? s.meta + (s.id === 'saco' ? ' • ' + (j.flags.vilaGolpe2 ? 2 : j.flags.vilaGolpe1 ? 1 : 0) + '/3' : '')
    : 'Foto Firme';
}
function conversar(j, p) {
  const v = j.dados.vila,
    f = j.flags,
    id = p.id,
    [name, x, y, a, b, c] = v.moradores[id];
  const falaAtual = f.vilaEnvelope || f.vilaArmario ? c : f['vilaOi' + id] ? b : a;
  const linhas = [fala(id, falaAtual), marcar('vilaOi' + id)];
  if (id === 'nair' && !disponivel(j)) {
    const faltam = v.requisitos
      .filter((k) => !j.rpg.d.equipe.includes(k))
      .map((k) => ({ pradola: 'Pradoca', lusga: 'Lusga', zelington: 'Zelington' })[k]);
    linhas.push(fala(id, 'Tenho um serviço pra turma toda. Ainda falta encontrar ' + faltam.join(', ') + '.'));
  }
  if (id === 'dora')
    linhas.push(
      fala(id, 'Devolvi meia hora de sono. Confere o troco.'),
      { acao: 'curar', valor: 0.35 },
      { acao: 'aviso', texto: 'Paciência recuperada • 35%' }
    );
  if (id === 'dito')
    linhas.push(fala(id, 'Pra treinar, acerte o X. Pra valer, procure a placa RINGUE na feira.'));
  if (id === 'fiscal')
    linhas.push({
      acao: 'escolha',
      personagem: id,
      texto: 'Último circular. Vai descer onde?',
      opcoes: [['Na praça', 1210, 834], ['No cartório', 2600, 1552], ['Vou a pé']].map(([texto, u, v]) => ({
        texto,
        acoes: u ? [{ acao: 'trocar_cena', cena: 'vila', spawn: { x: u / j.worldW, y: v / j.worldH } }] : []
      }))
    });
  return linhas;
}
export function interagirVila(j, p) {
  const v = j.dados.vila,
    f = j.flags,
    id = p.id,
    i = etapa(j),
    s = v.passos[i];
  const rodar = (a, fn) =>
    j.cutscene.executar(a, () => {
      fn?.();
      j.atualizarHUD();
      j.salvarProgresso();
    });
  if (id === 'saco') {
    if (efeitos(j)) j.tremerAte = performance.now() + 100;
    j.audio?.beep?.(110, 0.09, 'square', 0.08);
    j.definirEmote(j.jogador, '💥', performance.now(), 400);
  }
  if (s?.id === id && disponivel(j) && !f[final]) {
    const fim = i === v.passos.length - 1;
    if (id === 'saco' && !f.vilaGolpe2) {
      const um = !f.vilaGolpe1;
      return rodar([
        fala('dito', um ? 'Um. Pediu intervalo.' : 'Dois. Pediu férias.'),
        marcar(um ? 'vilaGolpe1' : 'vilaGolpe2')
      ]);
    }
    const a = falas(s.falas, fim);
    if (i === 0)
      a.unshift(
        fala(
          'cinegrafista',
          f.filmeFim || j.capitulo === 8
            ? 'Hoje eu vim sem o diretor. A foto é minha.'
            : 'Gravação particular. Essa cópia não vai pro Octaviano.'
        )
      );
    if (id === 'sombrinha') a.unshift({ acao: 'rec_piscando', valor: true });
    const fimPasso = [...falas(s.fim || []), marcar(flag(i))];
    if (fim) fimPasso.push(premio('retratoVila', 130, 64, 'pf'), marcar(final));
    if (s.opcoes) a.push(escolha(s.pergunta, s.opcoes, s.certa, s.erro, fimPasso));
    else a.push(...fimPasso);
    return rodar(a, () => {
      if (fim) {
        j.fotoAte = performance.now() + 4400;
      }
    });
  }
  if (v.moradores[id]) return rodar(conversar(j, p));
  if (id === 'bancoV' && f[final]) {
    j.fotoAte = performance.now() + 4600;
    return;
  }
  if (id === 'saco')
    return rodar([
      fala('dito', 'Pega leve. Ele bate o ponto com a cara.'),
      premio('treinoVila', 25, 8, 'coxinha')
    ]);
  if (id === 'ringue')
    return rodar([
      {
        acao: 'escolha',
        personagem: 'dito',
        texto: 'O Pombo Fiscal exige alvará pra treinar. Contesta?',
        opcoes: [
          {
            texto: 'Contestar na luta',
            acoes: [
              {
                acao: 'batalha',
                inimigos: ['pombo'],
                titulo: 'Fiscalização de rotina',
                fugir: true,
                flagsVitoria: ['vilaRingue'],
                vitoria: [fala('dito', 'Recurso aceito. Ele carimbou meu carro.')]
              }
            ]
          },
          { texto: 'Deixar pra depois', acoes: [] }
        ]
      }
    ]);
  if (id === 'fotoVelha')
    return rodar([
      placa('Foto antiga da turma na calçada. No verso, uma letra conhecida.'),
      placa('Mudei de casa três vezes. A chave continua no mesmo vaso.'),
      fala('rodrigo', 'Eu ainda rego aquele vaso.'),
      ...(j.rpg.d.equipe.includes('pradola')
        ? [fala('pradola', '(clic) Eu sei. Troquei a terra quinta. (clic)')]
        : []),
      marcar('vilaEnvelope'),
      premio('negativo1', 35, 15, 'sardinha')
    ]);
  if (id === 'bilhete' || id === 'vias') {
    const a = [placa(p.dialogue), marcar('vilaPista'), marcar('vila_' + id)];
    if (f[id === 'bilhete' ? 'vila_vias' : 'vila_bilhete']) a.push(marcar('vilaDuas'));
    return rodar(a);
  }
  if (id === 'armario' && f.vilaDuas) {
    if (f.vilaArmario) return rodar([placa('O negativo está com a turma. A dívida ficou aqui.')]);
    return rodar([
      escolha(
        'Qual é o número do armário?',
        ['72', '27', '26'],
        1,
        'Número devolvido com uma cópia em carbono.',
        [
          placa('Um negativo preso numa conta da padaria. Cinco cafés e um violão.'),
          ...(j.rpg.d.equipe.includes('lusga')
            ? [
                fala('lusga', 'Foi o dia que eu vendi o violão.'),
                fala('rodrigo', 'Mas você saiu de lá com ele.'),
                fala('lusga', 'É que vocês compraram.')
              ]
            : [fala('rodrigo', 'Foi quando o Lusga vendeu o violão. A gente comprou e deixou na casa dele.')]),
          premio('negativo2', 60, 27, 'cafe'),
          marcar('vilaArmario')
        ]
      )
    ]);
  }
  return rodar([placa(p.dialogue)]);
}