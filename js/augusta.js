// Rua Augusta grande. A cena antiga continua nos dados: aqui ela é só reprojetada
// no piso novo, então a opção "Clássica" do menu volta para ela sem perder nada.
import { bairro, retratoRua, brilho } from './ruas.js?v=44';
import { MISSOES } from './dados.js?v=44';

const L = 2540, A = 1060, CALCADA = 512, RUA = 685;
// A versão antiga tinha uma avenida no meio e outra rua embaixo. As medidas abaixo ainda são as dela:
// N() tira a avenida (300 para a esquerda) e estreita o asfalto (45 para cima).
const N = (x, y) => [x > 1130 ? x - 300 : x, y > 700 ? y - 45 : y];
const FIM = 'aug107', passo = i => `aug107_${i}`;
const fala = (personagem, texto, expressao) => ({ acao: 'fala', personagem, texto, expressao });
const conta = texto => ({ acao: 'fala', personagem: 'narrador', texto, nome: 'Rua Augusta' });
const som = texto => ({ acao: 'fala', personagem: 'narrador', texto, nome: 'Alto-falante' });
const marcar = chave => ({ acao: 'set_flag', chave, valor: true });
const premio = (chave, p) => ({ acao: 'premio_unico', chave, ...p });
const escolha = (personagem, texto, opcoes) => ({ acao: 'escolha', personagem, texto, opcoes: opcoes.map(([texto, ...acoes]) => ({ texto, acoes })) });

// [x, y, alcance]. Os ids são os mesmos da cena clássica.
const ONDE = {
  shirley: [1300, 552], filosofo_augusta: [1346, 928], baleiro: [2130, 556], profeta: [1850, 934],
  inferninho: [800, CALCADA, 74], tattoo: [385, CALCADA, 52], karaoke: [1480, CALCADA, 62], tabuleiro: [2236, 552, 60],
  dogao: [1560, 958, 66], cafe_shirley: [1300, 552, 74], orelhao_aug: [900, 936, 58]
};
const POVO = { elza: 'Dona Elza', neco: 'Neco', iara: 'Iara' };
const FALAS = {
  elza: ['Eu canto baixo. O microfone é que puxa ao pai dele.', 'Meu filho prometeu que vinha no último ônibus. Eu pus a mesa em noventa e oito.', 'Reconheci a batida do meu menino. Ele ainda pede licença pra entrar em casa.', 'augCampainha'],
  neco: ['Eu regulo o retorno. A volta pra casa é por conta do artista.', 'O agudo do moço da mesa seis tá dando interferência no troco.', 'Achou o banco? Então pode riscar “auditório” da lista de compras.', 'augPerua'],
  iara: ['Quer purê por cima ou por baixo? Se demorar pra decidir, cria uma pele e vai do lado.', 'Das três às quatro eu sirvo café da manhã dentro do pão.', 'Dona Elza devolveu meu cesto com uma meia do filho. Faz três entregas que eu tô procurando o par.', 'augCampainha']
};
// Do capítulo 4 em diante, uma dedicatória nova e dois cafés por capítulo.
const DEDICATORIA = {
  4: ['da Shirley', 'Essa vai pro rapaz que ficou no ponto até meu ônibus chegar. Ele nem ia pegar ônibus.'],
  5: ['da Iara', 'Essa vai pra quem pede dois cafés e bebe um. O outro esfria, mas chega.'],
  6: ['do Filósofo', 'Essa vai pra ladeira. Todo mundo só fala dela quando tá subindo.'],
  7: ['da Dona Elza', 'Essa vai pro 107. Se ele viesse no horário, meu filho não tinha aprendido a segunda voz.'],
  8: ['do Profeta', 'Essa vai pro 108. Chegou na hora, abriu a porta, e eu mandei seguir.']
};
const COPO = { 4: 'Profeta', 5: 'Dona Elza', 6: 'Neco', 7: 'Shirley', 8: 'Baleiro' };
const ETAPAS = [
  'Escute o alto-falante do karaokê até o fim.',
  'Mostre a comanda do 107 para a Shirley, perto do carro azul.',
  'Leve a senha ao Profeta, no ponto de ônibus em frente ao sobrado.',
  'Peça ao Baleiro para guardar o lugar do Profeta no ponto.',
  'Pergunte ao Filósofo como levar o Profeta até o microfone.',
  'Pegue o microfone no pedestal, na porta do karaokê.',
  'Leve o microfone até o Profeta. O cabo tem que chegar.'
];
const etapa = f => { let i = 0; while (i < 7 && f[passo(i + 1)]) i++; return i; };
const soltoBaleiro = j => !j.npcs.some(n => n.id === 'baleiro' && n.adversario);
function alvo(j) {
  const f = j.flags, acha = id => j.props.find(p => p.id === id) || j.npcs.find(p => p.id === id) || j.portas.find(p => p.id === id) || null;
  if (f[passo(1)] && !f[FIM]) return acha([0, 'shirley', 'profeta', soltoBaleiro(j) ? 'baleiro' : 'verso_tabuleiro', 'filosofo_augusta', 'microfone', 'profeta'][etapa(f)]);
  if (j.capitulo === 3) return f.lusgaLivre ? acha('mapa_baixo') : acha(f.pistaAugusta ? 'porta_calcadao' : 'shirley');
  return null;
}
export function objetivoAugusta(j) {
  const f = j.flags; return j.mapa.grande && f[passo(1)] && !f[FIM] ? `Senha 107: ${ETAPAS[etapa(f)]}` : null;
}

export function augusta(d, save) {
  const c = d.cenas.augusta, antiga = c.mapa, grande = save.opcoes.augustaGrande !== false, salvo = save.caps[d.capitulo];
  // A posição exata só vale na rua em que foi gravada.
  if (salvo?.cena === 'augusta' && (salvo.augustaGrande || false) !== (grande ? 'ladeira' : false)) salvo.entrada = null;
  if (!grande) return;
  const base = bairro(L, A, [RUA], []), { m, bloco } = base, pos = (x, y) => base.pos(...N(x, y)), por = (id, x, y, ...r) => base.por(id, ...N(x, y), ...r), saida = (id, label, x, y, ...r) => base.saida(id, label, ...N(x, y), ...r);
  Object.assign(m, { meia: 78, ladeira: 0.17, faixas: [1010, 1720], fundo, frente });
  Object.assign(c, { mapa: m, fitMap: false }); delete c.zoomMinimo;
  m.cutscene = antiga.cutscene; m.playerStart = pos(210, 640); m.passeio = [[560, 520], [2060, 520]]; m.pracas.push([930, 772, 1010, 200]);
  for (const n of antiga.npcs) { const [x, y] = ONDE[n.id]; m.npcs.push({ ...n, ...pos(x, y), raioVisao: n.raioVisao && n.raioVisao + 16 }); }
  for (const p of antiga.props) { const [x, y, alcance] = ONDE[p.id]; m.props.push({ ...p, ...pos(x, y), alcance, altura: p.id === 'dogao' ? 104 : p.id === 'orelhao_aug' ? 88 : 66 }); }
  const prop = (id, x, y, label, alcance = 60, mais = {}) => m.props.push({ id, ...pos(x, y), label, interactable: true, alcance, altura: 62, ...mais });

  // calçada de cima: a descida até o letreiro verde
  por('tattoo', 330, 500, 'TATUAGEM', 326); por('inferninho', 800, 500, 'INFERNINHO', 352); por('karaoke', 1480, 500, 'KARAOKÊ 24H', 372);
  por('sobrado', 1850, 500, '', 282); por('comum3', 2190, 500, 'DISCO RISCADO', 300); por('calcadao', 2590, 500, 'CALÇADÃO', 368);
  // atrás dos prédios agora é muro; embaixo, o parapeito
  bloco(L / 2, 486, L, 470); bloco(L / 2, 1070, L, 90);
  // rua
  por('carroAzul', 1410, 640); por('carro', 930, 800); por('perua', 2420, 802); por('carroAzul', 420, 800);
  // calçadão de baixo
  por('orelhao', 900, 922); por('carrinho', 1560, 940); por('ponto', 1850, 914, 'PONTO DO 107'); por('balas', 2236, 534);
  por('mesa', 1450, 980); por('mesa', 1672, 994); por('banco', 1130 + 900, 940); por('banco', 640, 916); por('lixeira', 760, 920); por('lixeira', 2330, 924); por('banco', 2560, 930); por('marquise', 2190, 534);
  for (const x of [180, 560, 1270, 1720, 2110, 2480, 2760]) por('poste', x, 868);
  for (const x of [540, 1282, 2020, 2394]) por('poste', x, 576);
  for (const x of [300, 460, 2260, 2660, 2790]) por('arvore', x, 960);
  por('chuva', 1212, 960);
  por('mesa', 2196, 1000); por('mesa', 2270, 994); por('caixa', 2450, 950); por('placa', 505, 980, 'VENDO');

  // saídas
  por('placa', 62, 566, 'MAPA'); por('placa', 2812, 560, 'MAPA');
  const mapa = antiga.doors.find(p => p.id === 'sobe_mapa'), porta = antiga.doors.find(p => p.id === 'porta_calcadao');
  m.doors.push({ ...mapa, ...pos(0, 500), w: 74 / L, h: 460 / A }, { ...porta, ...pos(2590 - 52, 470), w: 104 / L, h: 78 / A });
  saida('mapa_baixo', 'Voltar para o mapa', 2790, 588, 'overworld', mapa.spawn);
  const volta = d.cenas.calcadao.mapa.doors.find(p => p.id === 'volta_augusta'); if (volta) volta.spawn = pos(2590, 572);

  // a vez do 107
  m.painel = por('placa', 1686, 556, 'SENHA 107');
  prop('alto_falante', 1686, 562, 'Escutar a chamada', 56, { altura: 74, curioso: '🔊' });
  prop('microfone', 1432, 548, 'Pegar o microfone', 58, { requerFlag: passo(5), ateFlag: passo(6), altura: 58 });
  prop('verso_tabuleiro', 2290, 560, 'Ler o verso do tabuleiro', 48, { requerFlag: passo(3), ateFlag: passo(4), escondido: true });
  // segredos
  prop('perua_fundos', 2322, 818, 'Olhar a traseira da perua', 58, { escondido: true });
  prop('decalque', 452, CALCADA, 'Ver o decalque no vidro', 40, { escondido: true });
  prop('aviso_balcao', 2500, CALCADA, 'Ler o aviso no rodapé', 40, { escondido: true });
  prop('campainha', 1937, CALCADA, 'Tocar a campainha', 46, { escondido: true });
  // só para quem passeia
  prop('vende_ponto', 505, 986, 'Ler a placa', 54); prop('achados', 2450, 962, 'Abrir o armário', 54); prop('mesa_presa', 2232, 1008, 'Olhar as mesas', 60);
  // moradores
  for (const [id, name] of Object.entries(POVO)) { d.personagens[id] = { id, name, spriteId: id, faceId: id, morador: true, palette: id }; d.dialogoPaleta[id] = d.dialogoPaleta.shirley || d.dialogoPaleta.rodrigo; }
  const gente = (id, x, y) => m.npcs.push({ ...d.personagens[id], ...pos(x, y), interactable: true, label: `Falar com ${POVO[id]}`, alcance: 66 });
  gente('neco', 1572, 544); gente('iara', 1640, 940);
  prop('elza', 1850, CALCADA, 'Falar com Dona Elza', 66, { requerFlag: FIM, altura: 186 });

  m.guia = alvo; m.noChao = noChao; m.porCima = porCima; m.povo = Object.keys(POVO);
  const missao = { nome: 'A vez do 107', tipo: 'Amizade', inicio: passo(1), feita: FIM, premio: '60 XP e um PF Completo', etapas: ETAPAS.slice(1).map((t, i) => [passo(i + 1), t]) };
  MISSOES.aug107 = missao;
  MISSOES.augJanela = { nome: 'A única janela que aplaude', tipo: 'Mistério', inicio: 'augPista', feita: 'augCampainha', premio: 'Uma coxinha de cestinho', etapas: [[null, 'Uma janela, uma mão batendo palma e um jeito certo de bater. Junte as duas pistas da rua.'], ['augDuas', 'Toque a campainha central do sobrado: curta, curta, longa.']] };
}

const rodar = (j, a, fn) => j.cutscene.executar(a, () => { fn?.(); j.atualizarHUD(); j.salvarProgresso(); });
// A missão entra como opção separada: a conversa de sempre continua disponível.
function comOpcao(j, p, rotulo, acoes) {
  rodar(j, [escolha(p.id === 'cafe_shirley' ? 'shirley' : p.id, 'O que vai ser?', [[`🎤 ${rotulo}`, ...acoes], ['Conversar normalmente', marcar('_conversa')]])], () => {
    if (!j.flags._conversa) return; delete j.flags._conversa; j.interagirCom(p, true);
  });
  return true;
}
// Mãe em cima, filho embaixo: a segunda voz entra dois tempos depois.
function cantar(j) {
  [523, 587, 659, 587, 523, 659, 784, 659].forEach((n, i) => { setTimeout(() => j.audio?.beep?.(n, 0.3, 'triangle', 0.05), i * 260); if (i > 1) setTimeout(() => j.audio?.beep?.(n / 2, 0.32, 'sine', 0.06), i * 260 + 130); });
}
function acordo(j) { return [marcar(passo(4)), fala('rodrigo', 'Fechou. Agora só falta convencer o Profeta a andar.'), conta('Lá no ponto, o Profeta dá dois passos na direção do karaokê. E volta os dois.')]; }

export function interagirAugusta(j, p) {
  if (!j.mapa.grande) return false;
  const f = j.flags, id = p.id, e = etapa(f), aberta = e > 0 && !f[FIM], px = (x, y) => { [x, y] = N(x, y); return { x: x / L, y: y / A }; };
  const roda = (a, fn) => { rodar(j, a, fn); return true; };

  if (id === 'alto_falante') {
    if (e === 0) return roda([
      conta('O painel acende. Do outro lado do cruzamento, a porta do Inferninho abre junto.'),
      som('Cento e sete, favor comparecer ao (TUM TUM TUM TUM)'),
      som('Cento e sete, favor compa(TUM TUM)cer ao palco. Sua mãe já (GUITARRA)'),
      conta('Na terceira vez, o porteiro do Inferninho segura a porta com o pé. Sem acordar.'),
      som('Cento e sete, favor comparecer ao palco. Sua mãe já cantou as duas partes.'),
      fala('rodrigo', 'O ônibus tá atrasado e tão querendo que o motorista cante?', 'confuso'),
      fala('octaviano', 'É senha, Rodrigo. De alguém que não apareceu. Tem uma comanda no capô daquele carro azul.', 'octaviano_nervoso'), marcar(passo(1))]);
    if (!f[FIM]) return roda([som('Cento e sete. Última chamada. A última foi anteontem, mas essa é séria.')]);
    return roda([som('Cento e oito. Cento e oito?'), conta('Ninguém levanta. Na mesa do fundo, alguém pede para o 107 cantar de novo.')]);
  }
  if ((id === 'shirley' || id === 'cafe_shirley') && e === 1) return comOpcao(j, p, 'Mostrar a comanda do 107', [
    conta('O papel estava preso no limpador do carro azul: “107. Voz e coragem. Mesa dois.”'),
    fala('shirley', 'Às três e doze ele tirou a senha. Às três e treze foi esperar lá no ponto.'), fala('rodrigo', 'Você viu pra que lado ele foi?'),
    fala('shirley', 'Meu bem, eu vi pra que lado ele penteou o cabelo.'), marcar(passo(2))]);
  if (id === 'profeta' && !p.adversario && e === 2) return comOpcao(j, p, 'Entregar a senha 107', [
    fala('profeta', 'HÁ NOVE ANOS O 107 NÃO VEM! Hoje eu saio daqui e ele vem.'), fala('rodrigo', 'Eu guardo seu lugar.', 'convencido'),
    fala('profeta', 'VOCÊ TEM EXPERIÊNCIA? O ÚLTIMO SUBSTITUTO PEGOU O 108!'), fala('octaviano', 'Ele quer alguém que saiba ficar parado na rua a noite inteira.', 'octaviano_manipulador'),
    fala('cinegrafista', 'A gente conhece um. Ele abre o casaco.', 'camera_focado'), marcar(passo(3))]);
  if (id === 'baleiro' && !p.adversario && e === 3) return comOpcao(j, p, 'Pedir para guardar o ponto', [
    fala('rodrigo', 'Tem um homem ali que não pode perder a vez. Você segura o lugar dele?'),
    fala('baleiro', 'Eu cubro ele até as quatro. É TURNO, rapaz, para de olhar pra sacola.'),
    escolha('baleiro', 'Vai uma bala pra selar o acordo?', [[j.rpg.d.contos < 2 ? 'Comprar uma (fiado)' : 'Comprar uma (2 contos)', ...(j.rpg.d.contos < 2 ? [] : [{ acao: 'premio', contos: -2 }]), fala('baleiro', 'Hortelã. Pro moço que vai cantar.')], ['Só o turno mesmo', fala('baleiro', 'Tá. Mas anota que eu ofereci.')]]), ...acordo(j)]);
  if (id === 'verso_tabuleiro') return roda([
    conta('No verso do tabuleiro, à caneta: “Guardo lugar em fila, vaga e ponto. Até as quatro. Não aceito olhar feio.”'),
    fala('rodrigo', 'Ele não quer papo, mas aceita por escrito.', 'convencido'), conta('O Gordão assina embaixo. O Baleiro lê de longe e faz que sim com o casaco.'), ...acordo(j)]);
  if (id === 'filosofo_augusta' && e === 4) return comOpcao(j, p, 'Pedir ajuda com o Profeta', [
    fala('rodrigo', 'O homem não sai do ponto e o microfone fica no karaokê.'), fala('filosofo_augusta', 'Qual dos dois tem pé, parceiro?'), fala('rodrigo', 'O homem.', 'convencido'),
    fala('filosofo_augusta', 'Errou. Desenrosca o do microfone.'), marcar(passo(5))]);
  if (id === 'microfone') return roda([
    fala('neco', 'Leva. O cabo tem trinta metros. Vinte e nove, que um pedaço virou varal.'),
    ...(f._cabo ? [] : [fala('cinegrafista', 'O microfone tinha pé e a gente deixou ele em casa.', 'camera_rindo')]), marcar(passo(6)), { acao: 'aviso', texto: '🎤 Leve o microfone até o Profeta. Não estique demais o cabo.' }]);
  if (id === 'profeta' && !p.adversario && e === 6) return roda([
    conta('O cabo chega por um palmo. Do outro lado da rua, acende a janela do meio do sobrado. A mãe dele já estava de pé.'),
    marcar('augJanelaAcesa'), { acao: 'direcao', personagem: 'profeta', valor: 'cima' }, fala('profeta', 'Mãe, a senhora começa. Eu entro na segunda.')
  ], () => {
    const t = performance.now(), b = j.npcs.find(n => n.id === 'baleiro'), prof = j.npcs.find(n => n.id === 'profeta'); cantar(j); if (prof) j.definirEmote(prof, '🎵', t, 9000);
    rodar(j, [
      ...(b && !b.adversario ? [{ acao: 'mover_npc', personagem: 'baleiro', ...px(1960, 938) }] : []),
      fala('cinegrafista', 'Plano aberto. Pela primeira vez ele virou de costas pra rua.', 'camera_focado'),
      fala('rodrigo', 'Deixa gravando até ele voltar. Vai que perde a vez.'),
      conta('O Baleiro abre espaço entre duas caixas de hortelã. No asfalto, a sombra da mão do Profeta encosta na da mãe.'),
      conta('O Cinegrafista abaixa a câmera até as duas ficarem de mãos dadas.'),
      conta('No painel do karaokê acende o 108.'), marcar(passo(7)), marcar(FIM),
      premio('aug107', { xp: 60, item: 'pf' }), { acao: 'aviso', texto: 'No recibo do PF: “dueto para viagem”.' }
    ], () => { j.aplausoAte = performance.now() + 6000; });
  });

  if (id === 'perua_fundos') return roda(f.augPerua ? [conta('O banco de praça continua lá, parafusado no assoalho. Falta só o pombo.')] : [
    conta('Pelo vidro de trás dá para ver um banco de praça inteiro, parafusado no assoalho. Embaixo, uma garrafa de café e uma multa.'),
    conta('“Infração: transportar praça sem autorização.”'), fala('rodrigo', 'Mas ele pagou meia. Tá escrito: sem o coreto.', 'convencido'), marcar('augPerua'), premio('augPerua', { xp: 20, item: 'cafe' })]);
  if (id === 'decalque' || id === 'aviso_balcao') {
    const a = id === 'decalque' ? [conta('Um decalque mostra o sobrado da frente do ponto. Na janela do meio, uma mão batendo palma.'), fala('cinegrafista', 'Quem tatua uma janela?', 'camera_focado'), fala('rodrigo', 'Quem só teve uma plateia.')]
      : [conta('No rodapé do balcão de salgados: “Entrega depois das três. Duas batidas curtas e uma comprida.”'), fala('rodrigo', 'Entrega de salgado com senha. Esse povo é sério.', 'convencido')];
    a.push(marcar('augPista'), marcar(`aug_${id}`)); if (f[id === 'decalque' ? 'aug_aviso_balcao' : 'aug_decalque']) a.push(marcar('augDuas'));
    return roda(a);
  }
  if (id === 'campainha') {
    if (f.augCampainha) return roda([conta('Curta, curta, longa. Lá em cima, a janela responde com duas palmas.')], () => { j.aplausoAte = performance.now() + 2600; });
    if (!f.augDuas) return roda([conta('Três campainhas e nenhum nome. Embaixo, um papel: “Se não for pra bater direito, não bate.”')]);
    const nada = conta('A janela nem se mexe. Dá para tentar de novo.');
    return roda([escolha('rodrigo', 'Qual campainha?', [['A da esquerda', nada], ['A central', escolha('rodrigo', 'Como toca?', [
      ['Longa, curta, curta', nada], ['Curta, curta, longa',
        conta('Desce um cestinho amarrado num barbante. Dentro, uma coxinha quente e um bilhete.'), conta('“Bateu certinho. Quem ensinou foi meu filho.”'),
        ...(f[FIM] ? [fala('rodrigo', 'A mãe do 107. Ele aprendeu a bater antes de aprender a esperar.')] : [fala('rodrigo', 'Que filho? Aqui só mora uma janela.', 'confuso')]), marcar('augCampainha'), premio('augCampainha', { xp: 30, item: 'coxinha' })],
      ['Curta, longa, curta', nada]])], ['A da direita', nada]])], () => { if (j.flags.augCampainha) j.aplausoAte = performance.now() + 5000; });
  }
  if (id === 'vende_ponto') return roda([conta('“VENDO PONTO DE ÔNIBUS. Nove anos de uso, um só dono. Motivo: o dono.”'), premio('augPonto', { xp: 12 })]);
  if (id === 'mesa_presa') return roda([conta('As mesas estão presas uma na outra com corrente. O cadeado é novo. As mesas, não.'), fala('octaviano', 'Elas não estão presas. Estão casadas.', 'octaviano_manipulador'), premio('augMesa', { xp: 12 })]);
  if (id === 'achados') return roda([conta('ACHADOS E PERDIDOS DA AUGUSTA. Um tênis esquerdo, uma dentadura e uma chave com chaveiro de coxinha.'),
    ...(f.augAchados ? [fala('rodrigo', 'O fim de semana ainda não devolveram.')] : [fala('rodrigo', 'Minha chave! Meu tênis! Só falta o fim de semana.', 'convencido'), fala('cinegrafista', 'Esse eu tenho gravado. Você não quer.', 'camera_rindo'), marcar('augAchados'), premio('augAchados', { xp: 18, contos: 10 })])]);

  if (POVO[id]) {
    const [a, b, c, segredo] = FALAS[id], cap = j.capitulo, oi = `augOi_${id}`, l = [];
    if (id === 'neco' && f[FIM] && DEDICATORIA[cap] && !f[`augDed${cap}`]) l.push(fala('neco', `Escuta essa. A dedicatória é ${DEDICATORIA[cap][0]}.`), som(`“${DEDICATORIA[cap][1]}”`), marcar(`augDed${cap}`));
    else if (id === 'iara' && f[FIM] && COPO[cap] && !f[`augCafe${cap}`]) l.push(fala('iara', `Dois cafés. Num deles tá escrito “${COPO[cap]}”. É de quem ficou esperando.`), marcar(`augCafe${cap}`), premio(`augCafe${cap}`, { item: 'cafe', qtd: 2 }));
    else if (id === 'neco' && e === 5) l.push(fala('neco', 'O pedestal tá aí do lado. Desenrosca com carinho, que ele é de família.'));
    else l.push(fala(id, !f[oi] ? a : f[segredo] ? c : b), marcar(oi));
    return roda(l);
  }
  return false;
}

// O cabo sai da porta do karaokê e acompanha o Gordão até o ponto.
function noChao(c, j, t) {
  // Na ladeira, o que cai do carrinho desce sozinho: de tempos em tempos passa uma laranja rolando.
  const rola = (t % 19000) / 5200; if (rola < 1) { const x = 120 + rola * rola * (L - 160), y = RUA + 66; c.save(); c.translate(x, y - Math.abs(Math.sin(rola * 40)) * 9 * (1 - rola)); c.rotate(rola * 46); c.fillStyle = '#b4520e'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = '#f59a2a'; c.beginPath(); c.arc(-1, -1, 6.4, 0, 7); c.fill(); c.fillStyle = '#5d9a35'; c.fillRect(3, -7, 5, 3); c.restore(); }
  const f = j.flags;
  if (f[passo(5)] && !f[passo(6)]) { c.save(); c.translate(-300, 0); c.fillStyle = '#10131d'; c.fillRect(1424, 556, 18, 4); c.fillStyle = '#9aa4b5'; c.fillRect(1431, 516, 3, 42); c.fillStyle = '#23283a'; c.fillRect(1428, 506, 10, 12); c.fillStyle = '#ffcf5c'; c.fillRect(1430, 508, 3, 4); c.restore(); }
  if (!f[passo(6)]) return;
  const alvoCabo = f[FIM] || f.augJanelaAcesa ? { x: 1538, y: 893 } : { x: j.jogador.x * L, y: j.jogador.y * A + 6 }, d = Math.hypot(alvoCabo.x - 1170, alvoCabo.y - 506), folga = Math.max(0, 560 - d) * 0.35 + 8;
  // Passou do tamanho do cabo: o microfone volta sozinho para o pedestal.
  if (d > 640 && !f[FIM] && j.livre) { delete f[passo(6)]; f._cabo = true; j.sincronizarCena(); j.atualizarHUD(); j.salvarProgresso(); j.mostrarAviso('🎤 O cabo esticou e o microfone voltou sozinho para o pedestal.', 3600); return; }
  c.save(); c.lineCap = 'round'; for (const [cor, w] of [['#05070fcc', 6], ['#3a4258', 3]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(1170, 506); c.bezierCurveTo(1170 + folga, 640, alvoCabo.x - 160, alvoCabo.y + folga * 0.4 - 60, alvoCabo.x, alvoCabo.y); c.stroke(); } c.restore();
}
function porCima(c, j, t, desce) { desce(1550, () => janela(c, j, t)); }
function janela(c, j, t) {
  const f = j.flags, x = 1550, y = 500 - 256; j.mapa.painel.nome = f[FIM] ? 'SENHA 108' : 'SENHA 107'; // canto de cima do sobrado
  if (f[FIM] || f.augJanelaAcesa) {
    brilho(c, x, y + 86, 120, 110, 0.45); c.save(); c.beginPath(); c.rect(x - 15, y + 68, 29, 31); c.clip(); retratoRua(c, 'elza', x - 1, y + 101, 36); c.restore();
  }
  const palma = j.aplausoAte > t || (f[FIM] && f.augCampainha && t % 14000 < 1500);
  if (palma) { c.save(); c.textAlign = 'center'; c.font = '20px sans-serif'; const s = Math.sin(t / 70) * 3; c.fillText('👏', x - 26 + s, y + 60); c.fillText('👏', x + 27 - s, y + 56); c.restore(); }
}

// Céu e prédios lá longe, e o muro entre um sobrado e outro. A linha do horizonte fica reta: é a rua que desce.
const azar = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5; return v - Math.floor(v); };
function fundo(c, j, t, x, y, w, h, desce) {
  const S = j.mapa.ladeira, chao = u => 500 + S * (u - j.camera.x); c.save(); c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + w + 4, y - 4); c.lineTo(x + w + 4, chao(x + w + 4)); c.lineTo(x - 4, chao(x - 4)); c.closePath(); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h * 0.75); g.addColorStop(0, '#0a0f24'); g.addColorStop(0.55, '#1d2146'); g.addColorStop(1, '#5a3560'); c.fillStyle = g; c.fillRect(x - 4, y - 4, w + 8, h + 8);
  // Três fileiras: quanto mais longe, mais devagar passa. Do lado de baixo da ladeira a cidade aparece mais.
  for (const [k, cor, luz, larg, alto] of [[0.25, '#1a2042', '#7f78a055', 86, 250], [0.45, '#141a36', '#ffcf7a66', 112, 205], [0.7, '#0e1429', '#ffd88a99', 138, 150]]) {
    const d = x * (1 - k), i0 = Math.floor((x - d) / larg) - 1; for (let i = i0; i < i0 + w / larg + 3; i++) {
      const bx = i * larg + d, a = alto * (0.55 + azar(i + larg) * 0.75), topo = chao(bx + larg / 2) - 96 - a; c.fillStyle = cor; c.fillRect(bx, topo, larg - 8, a + 400); if (azar(i * 3) > 0.6) { c.fillRect(bx + larg * 0.4, topo - 34, 3, 34); if (Math.floor(t / 900 + i) % 2) { c.fillStyle = '#ff5a5a'; c.fillRect(bx + larg * 0.4 - 1, topo - 37, 5, 4); } }
      c.fillStyle = luz; for (let v = 0; v < 9; v++) for (let u = 0; u < 4; u++) if (azar(i * 41 + v * 7 + u * 3 + larg) > 0.6) c.fillRect(bx + 10 + u * (larg - 24) / 4, topo + 12 + v * 20, 8, 10);
    }
  }
  c.restore();
  // Muro em patamares, com grafite sem letra.
  for (let i = Math.floor(x / 120) - 1; i * 120 < x + w + 120; i++) desce(i * 120 + 60, () => { const bx = i * 120, cai = S * 60; c.fillStyle = '#2a3046'; c.beginPath(); c.moveTo(bx, 392); c.lineTo(bx + 121, 392); c.lineTo(bx + 121, 502 + cai); c.lineTo(bx, 502 - cai); c.fill(); c.fillStyle = '#46506c'; c.fillRect(bx - 2, 386, 125, 8); c.fillStyle = '#1f2436'; for (let v = 0; v < 6; v++) c.fillRect(bx, 408 + v * 17, 121, 1.5); const q = azar(i + 5); c.globalAlpha = 0.55; c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = ['#ff6fa3', '#59d6c4', '#ffc83a', '#8f7bff'][Math.floor(q * 4)]; c.beginPath(); c.moveTo(bx + 18, 470); c.bezierCurveTo(bx + 34, 400 + q * 30, bx + 60, 500 - q * 30, bx + 98, 428); c.stroke(); c.globalAlpha = 1; });
}
// Do outro lado do parapeito, os telhados descem junto: laje, caixa-d'água e antena.
function frente(c, j, t, x, y, w, h, desce) {
  const S = j.mapa.ladeira; c.save(); c.transform(1, S, 0, 1, 0, -S * j.camera.x); c.fillStyle = '#0b0f1e'; c.fillRect(x - 4, 1012, w + 8, 700); c.fillStyle = '#39435a'; c.fillRect(x - 4, 990, w + 8, 24); c.fillStyle = '#5d6981'; c.fillRect(x - 4, 986, w + 8, 6); c.fillStyle = '#232a3e'; for (let u = Math.floor(x / 40) * 40; u < x + w; u += 40) c.fillRect(u, 994, 2, 20); c.restore();
  for (let i = Math.floor(x / 210) - 1; i * 210 < x + w + 210; i++) desce(i * 210 + 105, () => { const bx = i * 210, topo = 1040 + azar(i) * 16; c.fillStyle = ['#1c2338', '#231f36', '#1a2a38'][((i % 3) + 3) % 3]; c.fillRect(bx, topo, 204, 600); c.fillStyle = '#3a445e'; c.fillRect(bx - 3, topo - 6, 210, 8); if (azar(i * 7) > 0.45) { c.fillStyle = '#1b4f86'; c.fillRect(bx + 36, topo - 30, 44, 26); c.fillStyle = '#2f78bf'; c.fillRect(bx + 38, topo - 30, 40, 22); c.fillStyle = '#5aa2e0'; c.fillRect(bx + 34, topo - 34, 48, 6); } if (azar(i * 5) > 0.4) { c.strokeStyle = '#66718a'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + 150, topo); c.lineTo(bx + 150, topo - 34); for (let k = 0; k < 3; k++) { c.moveTo(bx + 136 + k * 3, topo - 32 + k * 8); c.lineTo(bx + 164 - k * 3, topo - 32 + k * 8); } c.stroke(); } c.fillStyle = '#ffd88a77'; for (let k = 0; k < 4; k++) if (azar(i * 13 + k) > 0.5) c.fillRect(bx + 20 + k * 44, topo + 22, 18, 22); });
}
