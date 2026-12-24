// Avenida da Arena grande. Igual à Augusta: a cena antiga continua nos dados e aqui ela é só
// reprojetada no piso novo, então a opção "Clássica" do menu volta para ela sem perder nada.
import { bairro, efeitos } from './ruas.js?v=35';
import { MISSOES } from './dados.js?v=35';

const L = 3360, A = 1620, PORTA = 512;
const FIM = 'ar10', passo = i => `ar10_${i}`;
const fala = (personagem, texto, expressao, nome) => ({ acao: 'fala', personagem, texto, expressao, nome });
const conta = texto => ({ acao: 'fala', personagem: 'narrador', texto, nome: 'Avenida da Arena' });
const marcar = (chave, valor = true) => ({ acao: 'set_flag', chave, valor });
const premio = (chave, p) => ({ acao: 'premio_unico', chave, ...p });
const escolha = (personagem, texto, opcoes) => ({ acao: 'escolha', personagem, texto, opcoes: opcoes.map(([texto, ...acoes]) => ({ texto, acoes })) });
const px = (x, y) => ({ x: x / L, y: y / A });

// [x, y, alcance]. Os ids são os mesmos da cena clássica.
const ONDE = {
  porteiro: [240, 556], wallacke: [476, 556], mitsunga: [540, 564], evandrildo: [1012, 556], mimosa: [1720, 930], sudito: [1400, 690],
  portaria: [392, PORTA, 48], dogao_arena: [1480, 958, 66], banca_arena: [1960, 940, 60], orelhao_arena: [880, 936, 56], lixeira_arena: [1012, 936, 48]
};
const PORTAS = { porta_bar: [790, 104], porta_five: [1550, 104], porta_shopping: [2010, 96], porta_arena: [2740, 150] };
const DENTRO = { bar_country: 790, five_kings: 1550, shopping: 2010, arena: 2740 };
const POVO = { leda: 'Leda', bira: 'Bira' };
const FALAS = {
  leda: ['Jornal de ontem tá mais caro. Já conferi os resultados.', 'Deixei dois espaços no álbum. Figurinha de quem falta é difícil de trocar.', 'Não plastifiquei a batata. Ele ainda pode vir buscar.'],
  bira: ['Tô aquecendo desde o primeiro tempo. Do campeonato passado.', 'Se eu sentar, o técnico acha que eu aceitei.', 'Toquei uma vez na bola. Pode pôr no jornal que a jogada começou comigo.']
};
const ETAPAS = [
  'Fale com o porteiro do Faria Fina.',
  'Mostre a camisa para a Leda, na banca de jornal.',
  'Leve o pacote ao Bira, o rapaz aquecendo na barraca de camisas.',
  'Siga a linha verde pelo chão até o Boi na Linha.',
  'Pegue dois cabides na porta do Five Kings.',
  'Monte o dez no espelho da vitrine do Shopping Bombom.',
  'Entregue os cabides ao Tonhão, na porta da Arena.'
];
const etapa = f => { let i = 0; while (i < 7 && f[passo(i + 1)]) i++; return i; };
const acha = (j, id) => j.props.find(p => p.id === id) || j.npcs.find(p => p.id === id) || j.portas.find(p => p.id === id) || null;
function alvo(j) {
  const f = j.flags;
  if (f[passo(1)] && !f[FIM]) return acha(j, [0, 'leda', 'bira', 'evandrildo', 'cabides', 'espelho', 'tonhao'][etapa(f)]);
  if (j.capitulo !== 4) return null;
  if (f.reiDerrotado) return acha(j, 'mapa_baixo');
  if (!f.feiticoVisto || f.cincoIngredientes) return acha(j, 'porta_five');
  return !f.temPao ? acha(j, 'porta_arena') : !f.temCarne ? acha(j, 'porta_bar') : !f.temQueijo ? acha(j, 'evandrildo') : acha(j, 'mapa_baixo');
}
export function objetivoArena(j) {
  const f = j.flags; return j.mapa.grande && f[passo(1)] && !f[FIM] ? `O banco de reservas: ${ETAPAS[etapa(f)]}` : null;
}

export function avenidaArena(d, save) {
  const c = d.cenas.avenida_arena; if (!c) return;
  const antiga = c.mapa, grande = save.opcoes.arenaGrande !== false, salvo = save.caps[d.capitulo];
  // A posição exata só vale na rua em que foi gravada.
  if (salvo?.cena === 'avenida_arena' && !!salvo.arenaGrande !== grande) salvo.entrada = null;
  if (!grande) return;
  const { m, pos, por, saida } = bairro(L, A, [720, 1420], [1190]);
  Object.assign(c, { mapa: m, fitMap: false }); delete c.zoomMinimo;
  m.cutscene = antiga.cutscene; m.playerStart = pos(190, 650); m.passeio = [[640, 480], [2760, 480]]; m.pracas.push([2300, 830, 820, 180]);
  for (const n of antiga.npcs) { const [x, y] = ONDE[n.id]; m.npcs.push({ ...n, ...pos(x, y), raioVisao: n.raioVisao && n.raioVisao + 16 }); }
  for (const p of antiga.props) { const [x, y, alcance] = ONDE[p.id]; m.props.push({ ...p, ...pos(x, y), alcance, altura: { dogao_arena: 104, orelhao_arena: 88, banca_arena: 150 }[p.id] || 62 }); }
  const prop = (id, x, y, label, alcance = 56, mais = {}) => m.props.push({ id, ...pos(x, y), label, interactable: true, alcance, altura: 62, ...mais });

  // calçada de cima: os cinco lugares da avenida, na ordem de sempre
  por('fariaFina', 330, 500, 'FARIA FINA', 400); por('boiNaLinha', 790, 500, 'BOI NA LINHA', 370); por('fiveKings', 1550, 500, 'FIVE KINGS', 370);
  por('shoppingBombom', 2010, 500, 'SHOPPING BOMBOM', 400); por('arenaParmeira', 2740, 500, 'ARENA DO PARMEIRA', 580); por('comum3', 3210, 500, 'VINIL DO GOL', 270);
  // quarteirão de trás
  [['comum1', 300, 'PÃO DE REUNIÃO'], ['comum2', 740, 'LAVA O CRACHÁ'], ['comum4', 1540, 'FLOR DO RH'], ['comum3', 1990, 'SÓ LADO B'], ['comum1', 2480, 'SALGADO DO VAR'], ['comum2', 2900, 'SECA UNIFORME']].forEach(([a, x, t]) => por(a, x, 176, t, 290));
  // rua
  por('carroAzul', 420, 800); por('carro', 840, 662); por('perua', 1660, 664); por('carro', 2160, 826); por('carroAzul', 2880, 826); por('perua', 3150, 664);
  // calçada de baixo
  por('orelhao', 880, 922); por('lixeira', 1012, 920); por('carrinho', 1480, 940); por('banca', 1960, 926, 'BANCA DA LEDA', 200); por('barraca', 2500, 926); por('ponto', 3000, 914, 'PONTO DA ARENA');
  por('banco', 620, 916); por('mesa', 1400, 990); por('mesa', 1580, 984); por('banco', 2740, 930); por('lixeira', 2250, 922);
  por('caixa', 3052, 548);
  for (const x of [200, 700, 1360, 1860, 2360, 2860, 3260]) por('poste', x, 872);
  for (const x of [570, 1340, 1772, 2400]) por('poste', x, 582);
  for (const x of [330, 480, 3150]) por('arvore', x, 976);
  por('chuva', 760, 976);
  // quarteirão e rua de baixo
  [['comum4', 210, 'FLOR DE PLANTÃO'], ['comum1', 560, 'PADOCA DO SONO'], ['comum2', 900, 'LAVA E NÃO SECA'], ['comum3', 1490, 'DISCO DE VINTE E OITO'], ['comum4', 1840, 'COROA DE FLORES'], ['comum1', 2220, 'CAFÉ DO INTERVALO'], ['comum3', 2640, 'RAPA DO DISCO'], ['comum2', 3080, 'SABÃO DE COCO']].forEach(([a, x, t]) => por(a, x, 1250, t, 296));
  for (const x of [140, 720, 1350, 1960, 2520, 3100]) { por('poste', x, 1576); por('arvore', x + 130, 1604); }
  por('carro', 420, 1512); por('perua', 1700, 1514); por('carroAzul', 2360, 1512); por('carro', 2900, 1330); por('banco', 980, 1576); por('mesa', 1560, 1580); por('lixeira', 1070, 1576);
  por('placa', 1080, 1270, 'VAGA'); por('placa', 62, 566, 'MAPA'); por('placa', 3290, 930, 'MAPA');

  // portas e saídas
  for (const p of antiga.doors) {
    if (p.id === 'mapa_esq') { m.doors.push({ ...p, ...pos(0, 500), w: 74 / L, h: 480 / A }); saida('mapa_baixo', 'Voltar para o mapa', 3290, 958, 'overworld', p.spawn); continue; }
    const [x, w] = PORTAS[p.id]; m.doors.push({ ...p, ...pos(x - w / 2, 470), w: w / L, h: 78 / A });
  }
  for (const [id, x] of Object.entries(DENTRO)) for (const p of d.cenas[id]?.mapa.doors || []) if (p.proximaCena === 'avenida_arena') p.spawn = pos(x, 574);

  // o banco de reservas
  prop('pacote', 240, 556, 'Receber o pacote do porteiro', 84, { requerFlag: 'reiDerrotado', ateFlag: passo(1), prioridade: 2, missao: true, altura: 58, marca: [240 / L, 492 / A] });
  prop('cabides', 1660, 524, 'Pegar dois cabides', 54, { requerFlag: passo(4), ateFlag: passo(5) });
  prop('espelho', 1888, 520, 'Olhar o reflexo na vitrine', 54, { requerFlag: passo(5), ateFlag: passo(6) });
  prop('album', 2030, 946, 'Abrir o álbum da avenida', 44, { requerFlag: FIM, prioridade: 1 });
  // segredos
  prop('cadeira', 944, 556, 'Examinar a cadeira seca', 58, { escondido: true });
  prop('jornal', 1876, 946, 'Ler o jornal de amanhã', 46);
  prop('palpites', 3052, 560, 'Usar a máquina de palpites', 54);
  // só para quem passeia
  prop('vaga', 1080, 1278, 'Ler a placa', 54);
  // moradores
  for (const [id, name] of Object.entries(POVO)) { d.personagens[id] = { id, name, spriteId: id, faceId: id, morador: true, palette: id }; d.dialogoPaleta[id] = d.dialogoPaleta.shirley || d.dialogoPaleta.rodrigo; }
  const gente = (id, x, y) => m.npcs.push({ ...d.personagens[id], ...pos(x, y), interactable: true, label: `Falar com ${POVO[id]}`, alcance: 62 });
  gente('leda', 2096, 940); gente('bira', 2624, 944);
  const sosia = (id, de, name, x, y, mais) => m.npcs.push({ ...d.personagens[de], id, name, spriteId: de, faceId: de, palette: de, ...pos(x, y), interactable: false, ...mais });
  sosia('tonhao', 'fanatico', 'Tonhão', 2610, 556, { interactable: true, label: 'Falar com o Tonhão', alcance: 62, requerFlag: passo(1) });
  sosia('dupla1', 'wallacke', 'Wallacke', 2400, 640, { requerFlag: 'ar10Dupla', ateFlag: 'ar10Entrou' });
  sosia('dupla2', 'mitsunga', 'Mitsunga', 2340, 650, { requerFlag: 'ar10Dupla', ateFlag: 'ar10Entrou' });
  sosia('gato_cadeira', 'gato', 'Gato do Barril', 944, 538, { altura: 34, semRotulo: true });

  m.guia = alvo; m.noChao = noChao; m.porCima = porCima; m.povo = Object.keys(POVO);
  MISSOES.ar10 = { nome: 'O banco de reservas', tipo: 'Amizade', inicio: passo(1), feita: FIM, premio: '60 XP e um Rei Burger', etapas: ETAPAS.slice(1).map((t, i) => [passo(i + 1), t]) };
  MISSOES.arPlacar = { nome: 'O placar da firma', tipo: 'Mistério', inicio: 'arJornal', feita: 'arPalpite', premio: 'Um bilhete premiado, com desconto', etapas: [[null, 'O jornal de amanhã não traz o placar, mas traz uma foto da fachada numa poça. Olhe o terceiro andar do Faria Fina e use a máquina de palpites da Arena.']] };
}

const rodar = (j, a, fn) => j.cutscene.executar(a, () => { fn?.(); j.atualizarHUD(); j.salvarProgresso(); });
// A missão entra como opção separada: a conversa de sempre continua disponível.
function comOpcao(j, p, rotulo, acoes) {
  rodar(j, [escolha(p.id, 'O que vai ser?', [[`👕 ${rotulo}`, ...acoes], ['Conversar normalmente', marcar('_conversa')]])], () => {
    if (!j.flags._conversa) return; delete j.flags._conversa; j.interagirCom(p, true);
  });
  return true;
}
const gatoNaFila = j => j.rpg.d.ativos.includes('gato');
const espreguica = t => t % 7600 > 4600;

export function interagirArena(j, p) {
  if (!j.mapa.grande) return false;
  const f = j.flags, id = p.id, e = etapa(f), roda = (a, fn) => { rodar(j, a, fn); return true; };

  if (id === 'pacote') return roda([
    conta('São 23h40. O porteiro tira de baixo do balcão uma camisa de futebol verde e branca. Na gola, duas iniciais bordadas à mão.'),
    fala('porteiro', 'Todo ano os dois lá de cima me pedem pra guardar isso pro jogo da firma.'), fala('rodrigo', 'E hoje eles descem?', 'confuso'),
    fala('porteiro', 'Hoje eu mandei subir o livro de ponto. Pra ver se eles vêm atrás.'),
    conta('Na janela do terceiro andar, Wallacke e Mitsunga alongam uma perna de cada vez, sem sair das cadeiras.'), marcar(passo(1))]);
  if (id === 'leda' && e === 1) return roda([
    conta('A Leda abre o álbum do campeonato da avenida. Toda foto tem dois espaços vazios.'), fala('cinegrafista', 'Dez anos de arquivo. Mesma escalação.', 'camera_focado'),
    conta('Ela embrulha a camisa na página de esportes e aponta com o queixo o rapaz aquecendo na barraca de camisas.'), marcar('arOi_leda'), marcar(passo(2))]);
  if (id === 'bira' && e === 2) return roda([
    conta('O Bira veste a camisa por cima da dele. O braço direito sai pela gola.'), fala('rodrigo', 'Descobri. É pra canhoto.', 'convencido'),
    conta('Ele devolve o pacote e mostra uma costura que vai da barra até o ombro. Uma ponta de linha verde escapou e atravessou a avenida.'), marcar('arOi_bira'), marcar(passo(3))]);
  if (id === 'evandrildo' && e === 3) return comOpcao(j, p, 'Mostrar a camisa', [
    conta('O Evandrildo segura a camisa contra a luz do lampião. A Mimosa puxa a linha com os dentes.'), { acao: 'som', nome: 'mugido' },
    conta('A peça se abre em DUAS camisas, uma dentro da outra. Cada uma tem uma inicial e metade de um número dez.'),
    fala('evandrildo', 'Costurei pra eles não perderem uma da outra. Era pra tirar o alinhavo antes de vestir.'),
    fala('muriludo', 'Me dá as duas. Eu sei onde tem cabide.', 'murilo_normal'), marcar(passo(4))]);
  if (id === 'cabides') return roda([
    conta('O Murilo entra no Five Kings pela porta de funcionário e volta com dois cabides de calça. Ainda tem batata nos prendedores.'),
    fala('muriludo', 'A batata fica. É ela que segura.', 'murilo_rindo'), marcar(passo(5)), { acao: 'aviso', texto: '👕 Monte o dez no reflexo da vitrine do shopping.' }]);
  if (id === 'espelho') return roda([
    conta('O Gordão segura um cabide em cada mão. Na vitrine, o reflexo mostra 01.'),
    escolha('rodrigo', 'Tem alguma coisa errada com esse time.', [
      ['Trocar as camisas de lado', conta('Um passo, uma volta, quase um tombo. No reflexo aparece um DEZ inteiro.'),
        conta('Atrás dele, bem pequeno no vidro, o terceiro andar do Faria Fina. As duas cadeiras do escritório estão vazias.'),
        fala('rodrigo', 'Poh, mermão... roubaram os dois.', 'arrepio'), marcar(passo(6))],
      ['Virar as duas do avesso', conta('Agora dá dez, mas do lado de dentro. Ninguém joga do lado de dentro.')],
      ['Trocar de vitrine', conta('Continua 01, agora com bombom no fundo.'), fala('octaviano', 'Zero à esquerda. Eu conheço vários.', 'octaviano_rindo')]])]);
  if (id === 'tonhao') {
    if (e === 6 && !f[FIM]) return roda([
      marcar('ar10Entrou', false), marcar('ar10Dupla'), { acao: 'sincronizar' },
      conta('O Tonhão levanta as camisas como uma placa de substituição.'),
      { acao: 'mover_npc', personagem: 'dupla1', ...px(2672, 566) }, { acao: 'mover_npc', personagem: 'dupla2', ...px(2722, 572) },
      conta('Wallacke e Mitsunga chegam correndo, de crachá, e vestem uma cada um.'), marcar('ar10Vestida'),
      fala('tonhao', 'VÃO ENTRAR NO LUGAR DE QUEM?'), fala('dupla1', 'Um do outro.'), fala('dupla2', 'É o único jeito de aprovarem a folga.'),
      conta('Os dois tentam passar juntos pela catraca. Trava.'), { acao: 'tremer_tela', duracao: 400 }, marcar('ar10Livro'),
      conta('No alto da arquibancada, o porteiro ergue o livro de ponto aberto. Na folha de hoje, duas assinaturas e a marca de um casco.'),
      conta('A dupla pula a mureta. O Bira enfim para de aquecer. É ele que dá a saída.'), marcar('ar10Entrou'), { acao: 'sincronizar' }, { acao: 'som', nome: 'vitoria' },
      conta('O Murilo põe uma batata na mão do Gordão sem olhar pra ele.'), fala('cinegrafista', 'Volta um pouco. Eu nunca filmei isso.', 'camera_focado'),
      marcar(passo(7)), marcar(FIM), premio('ar10', { xp: 60, item: 'rei_burger' }), { acao: 'aviso', texto: 'A foto da dupla entrou no álbum da banca.' }
    ], () => { j.festaAte = performance.now() + 9000; });
    return roda([f[FIM] ? fala('tonhao', 'DOIS CAMISA DEZ! O PARMEIRA NUNCA TEVE NEM UM!') : fala('tonhao', 'HOJE TEM JOGO DA FIRMA! FALTAM DOIS! TODO ANO FALTAM OS MESMOS DOIS!')]);
  }
  if (id === 'album') return roda([conta('Na página deste ano não sobra espaço vazio. Wallacke e Mitsunga dividem um dez e uma catraca.'), conta('Na margem, presa com fita, a batata.'), fala('muriludo', 'Essa era a melhor do saquinho.', 'murilo_normal')]);

  if (id === 'cadeira') {
    if (f.arCadeira) return roda([conta('A cadeira continua seca. O guarda-chuva também não saiu do lugar.'), fala('evandrildo', 'Só até ele acordar. (o braço treme um pouco)')]);
    const lata = [conta('Debaixo da almofada, morna, tem uma lata de sardinha. Fechada. Com marca de dente.'), marcar('arCadeira'), premio('arCadeira', { xp: 30, item: 'sardinha' })];
    const cima = [conta('O Evandrildo segura um guarda-chuva sobre o Gato do Barril. Pelo cansaço do braço, faz tempo.'), fala('evandrildo', 'Shhh. Ele gosta dessa cadeira. Eu gosto dele.')];
    const olhar = gatoNaFila(j) ? [...cima.slice(1), conta('O Gato sai da fila, sobe na cadeira, espreguiça e desce. Como quem confere um cofre.'), ...lata]
      : espreguica(performance.now()) ? [...cima, conta('O gato espreguiça até ficar do tamanho de um banco. Por um segundo, a almofada fica livre.'), ...lata]
        : [...cima, conta('O gato dorme bem em cima da almofada. Melhor esperar ele espreguiçar.')];
    return roda([conta('Garoa na varanda inteira. Uma cadeira só está seca, e ela nem fica embaixo do toldo.'), escolha('rodrigo', 'Isso é estranho.', [['Olhar para cima', ...olhar], ['Sentar nela', fala('evandrildo', 'Opa... essa tem dono.')]])]);
  }
  if (id === 'jornal') return roda([
    conta('O jornal é de amanhã. O placar do jogo da firma está em branco.'), conta('Do lado, uma foto da fachada do Faria Fina refletida numa poça, com as luzes acesas no terceiro andar. A legenda diz: “Leia ao contrário.”'),
    fala('octaviano', 'Notícia de amanhã é investimento. Procura uma máquina de palpites.', 'octaviano_manipulador'), marcar('arJornal'), premio('arJornal', { xp: 10 })]);
  if (id === 'palpites') {
    if (f.arPalpite) return roda([conta('A máquina mostra: “OBRIGADO POR APOSTAR ONTEM”.')]);
    if (!f.arJornal) return roda([conta('PALPITES DA ARENA. “Só aceitamos jogos de amanhã. Consulte o jornal.”')]);
    const nao = conta('A máquina pensa, pensa e devolve um papel em branco. Dá para tentar de novo.');
    const fora = certo => escolha('narrador', 'Gols do visitante?', ['0', '1', '2', '3'].map(n => [n, ...(certo && n === '2' ? [
      conta('Sai um bilhete premiado: 40 contos. Embaixo, em letra miúda: “Multa por apostar amanhã: 15 contos.”'), fala('rodrigo', 'Ganhei e fui multado. É a primeira vez nessa ordem.', 'convencido'),
      marcar('arPalpite'), premio('arPalpite', { xp: 30, contos: 25 })] : [nao])]));
    return roda([escolha('narrador', 'PALPITES DA ARENA. Gols da casa?', ['0', '1', '2', '3'].map(n => [n, fora(n === '1')]))]);
  }
  if (id === 'vaga') return roda([conta('“VAGA DE EMPREGO: reserva. Exige dez anos de experiência em ficar sentado. Não chama de volta.”'), fala('rodrigo', 'Eu tenho a experiência. Não tenho a pressa.', 'convencido'), premio('arVaga', { xp: 12 })]);

  if (POVO[id]) { const [a, b, c] = FALAS[id], oi = `arOi_${id}`; return roda([fala(id, f[FIM] ? c : f[oi] ? b : a), marcar(oi)]); }
  return false;
}

// ------------------------------------------------------------------ desenho
const DOIS = ['111', '001', '111', '100', '111'], UM = ['010', '110', '010', '010', '111'];
function numero(c, linhas, x, y, tam, cor) { c.fillStyle = cor; linhas.forEach((l, i) => { for (let k = 0; k < 3; k++) if (l[k] === '1') c.fillRect(x + k * tam, y + i * tam, tam - 1, tam - 1); }); }
function camisa(c, x, y, s, digito, espelhada) {
  c.save(); c.translate(x, y); if (espelhada) c.scale(-1, 1); c.scale(s, s);
  c.fillStyle = '#13251c'; c.fillRect(-11, -1, 22, 8); c.fillRect(-8, -1, 16, 19); c.fillStyle = '#f0f3e4'; c.fillRect(-10, 0, 20, 6); c.fillRect(-7, 0, 14, 17);
  c.fillStyle = '#2f9a55'; for (const k of [-10, -5, 1, 7]) c.fillRect(k, 0, 3, Math.abs(k) > 6 ? 6 : 17);
  c.fillStyle = '#13251c'; if (digito === '1') c.fillRect(-1, 5, 3, 9); else { c.fillRect(-3, 5, 7, 9); c.fillStyle = '#f0f3e4'; c.fillRect(-1, 7, 3, 5); }
  c.restore();
}
function noChao(c, j, t) {
  const f = j.flags, luz = t % 9000 < 6400;
  // poça em frente ao Faria Fina: o reflexo troca os números de lado
  c.fillStyle = '#0d1a30cc'; c.beginPath(); c.ellipse(400, 598, 66, 17, 0, 0, 7); c.fill(); c.strokeStyle = '#7fa6d055'; c.lineWidth = 2; c.stroke();
  if (luz) { c.globalAlpha = 0.75; numero(c, UM, 374, 588, 4, '#ffd98a'); numero(c, DOIS, 410, 588, 4, '#ffd98a'); c.globalAlpha = 1; }
  // a cadeira seca, com a rodela de calçada sem chuva
  c.fillStyle = '#c9b79430'; c.beginPath(); c.ellipse(944, 566, 34, 11, 0, 0, 7); c.fill();
  c.fillStyle = '#2a1710'; c.fillRect(928, 520, 32, 30); c.fillRect(926, 548, 36, 9); c.fillRect(928, 556, 5, 14); c.fillRect(955, 556, 5, 14);
  c.fillStyle = '#8a512b'; c.fillRect(930, 522, 28, 5); c.fillRect(930, 531, 28, 4); c.fillStyle = '#b5423c'; c.fillRect(928, 547, 32, 6);
  const gato = j.npcs.find(n => n.id === 'gato_cadeira'); if (gato) { gato.visible = !gatoNaFila(j); gato.animacao = espreguica(t) ? 'animado' : 'parado'; }
  // o Bira não para de aquecer até a partida
  const bira = j.npcs.find(n => n.id === 'bira'); if (bira && !j.dialogoAtivo) bira.expressaoAtual = !f[FIM] && efeitos(j) && t % 900 < 450 ? 'aquecendo' : '';
  // a linha verde: da barraca até o Boi na Linha
  if (f[passo(3)] && !f[passo(4)]) {
    c.save(); c.lineCap = 'round';
    for (const [cor, w] of [['#04120acc', 7], ['#53e08a', 3]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(2540, 940); c.bezierCurveTo(2380, 800, 2260, 900, 2060, 780); c.bezierCurveTo(1860, 660, 1760, 860, 1560, 760); c.bezierCurveTo(1380, 670, 1240, 720, 1030, 580); c.stroke(); }
    c.restore();
  }
}
function porCima(c, j, t) {
  const f = j.flags, fx = efeitos(j), pes = (id, x, y, quadro, alt) => j.sprites.desenhar(c, { id, spriteId: id }, x, y, 'andar', 'baixo', quadro, alt);
  // terceiro andar do Faria Fina: o placar e a dupla que não desce
  if (t % 9000 < 6400) { numero(c, DOIS, 318, 283, 8, '#ffd98add'); numero(c, UM, 390, 283, 8, '#ffd98add'); }
  if (f.reiDerrotado && !f[passo(6)]) {
    const q = fx ? Math.floor(t / 700) % 4 : 0; c.save(); c.beginPath(); c.rect(238, 279, 37, 42); c.clip(); pes('wallacke', 248, 326, q, 42); pes('mitsunga', 266, 326, (q + 2) % 4, 38); c.fillStyle = '#4a3527'; c.fillRect(238, 312, 37, 9); c.restore();
  }
  // garoa no Boi na Linha e o guarda-chuva do Evandrildo
  if (fx) { c.fillStyle = '#a9cdf066'; for (let i = 0; i < 44; i++) { const x = 612 + (i * 97) % 440, y = 300 + ((t * 0.42 + i * 71) % 290); if (Math.abs(x - 944) < 40 && y > 480) continue; c.fillRect(x, y, 1.5, 9); } }
  const evan = j.npcs.find(n => n.id === 'evandrildo');
  if (evan && !evan.andandoAgora) {
    c.save(); c.strokeStyle = '#1a1626'; c.lineWidth = 3; c.beginPath(); c.moveTo(992, 528); c.lineTo(956, 474); c.stroke();
    c.beginPath(); c.moveTo(906, 494); c.quadraticCurveTo(944, 436, 998, 480); c.quadraticCurveTo(984, 482, 978, 489); c.quadraticCurveTo(964, 482, 952, 490); c.quadraticCurveTo(938, 484, 928, 494); c.quadraticCurveTo(916, 488, 906, 494); c.fillStyle = '#c23f4b'; c.fill(); c.lineWidth = 2; c.stroke(); c.restore();
  }
  const gato = j.npcs.find(n => n.id === 'gato_cadeira');
  if (gato?.visible && !j.cutsceneAtiva) { c.save(); c.textAlign = 'center'; c.font = '13px sans-serif'; c.fillText(espreguica(t) ? '✨' : '💤', 962, 512 - Math.sin(t / 400) * 2); c.restore(); }
  // as duas camisas no vidro da vitrine
  if (f[passo(5)] && !f[passo(6)]) { c.globalAlpha = 0.85; camisa(c, 1872, 446, 1.3, '0'); camisa(c, 1904, 446, 1.3, '1', true); c.globalAlpha = 1; }
  if (f.ar10Vestida) for (const [id, d] of [['dupla1', '1'], ['dupla2', '0']]) { const n = j.npcs.find(n => n.id === id); if (n) camisa(c, n.x * L, n.y * A - 12, 0.8, d); }
  // o porteiro na arquibancada
  if (f.ar10Livro && !f[FIM]) { pes('porteiro', 2740, 334, 0, 46); c.fillStyle = '#2a1c14'; c.fillRect(2720, 268, 40, 21); c.fillStyle = '#fff4d4'; c.fillRect(2722, 270, 17, 17); c.fillRect(2741, 270, 17, 17); c.fillStyle = '#5a6a8a'; for (const y of [274, 280]) { c.fillRect(2727, y, 9, 1.5); c.fillRect(2744, y, 9, 1.5); } }
  if (j.festaAte > t && fx) for (let i = 0; i < 60; i++) { c.fillStyle = ['#53e08a', '#fff', '#ffdc70'][i % 3]; c.fillRect(2470 + (i * 83) % 540 + Math.sin(t / 300 + i) * 8, 190 + ((t * 0.09 + i * 47) % 380), 4, 6); }
}
