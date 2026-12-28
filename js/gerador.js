// Gerador da Torre: inimigos, itens, golpes, estados e NPCs montados por sorteio, sem IA.
// Tudo parte de uma SEMENTE (um número): a mesma semente gera sempre a mesma torre.
// Receita de cada coisa = base + modificadores + força do andar. Para ter mais variedade, acrescente linhas às tabelas.
// Este arquivo não mexe na tela nem no save, então dá para testar no Node.

// ================= sorteio com semente =================
export function semear(...partes) { let h = 2166136261; for (const c of partes.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function sorteador(semente) {
  let s = semente >>> 0;
  const n = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    n, real: (a, b) => a + n() * (b - a), entre: (a, b) => a + Math.floor(n() * (b - a + 1)), chance: p => n() < p, um: l => l[Math.floor(n() * l.length)],
    peso: l => { let k = n() * l.reduce((t, [, p]) => t + p, 0); for (const [x, p] of l) if ((k -= p) < 0) return x; return l.at(-1)[0]; },
    varios: (l, q) => { const c = [...l], v = []; while (c.length && v.length < q) v.push(c.splice(Math.floor(n() * c.length), 1)[0]); return v; }
  };
  return r;
}

// ================= força de cada andar =================
// Referência: um grupo que acabou o capítulo 7. O andar 1 já aperta; quem não junta itens não passa do 4 ou 5.
const K = globalThis.__K || { hp: 1060, ghp: 1.26, dano: 240, gdano: 1.16, item: 0.13 };
export const FORCA = { hp: a => K.hp * Math.pow(K.ghp, a - 1), dano: a => K.dano * Math.pow(K.gdano, a - 1), item: a => 1 + K.item * (a - 1) };
// Subir de nível ajuda, mas a torre acompanha uma parte: nível sozinho não vence andar alto.
export const doNivel = nivel => 1 + 0.014 * Math.max(0, nivel - 22);

export const RARIDADES = {
  comum: { nome: 'Comum', cor: '#c9d1dc', efeitos: 1, mult: 1, folhas: 5 },
  incomum: { nome: 'Incomum', cor: '#7ee29a', efeitos: 2, mult: 1.05, folhas: 10 },
  raro: { nome: 'Raro', cor: '#7fc4ff', efeitos: 3, mult: 1.15, folhas: 22 },
  epico: { nome: 'Épico', cor: '#cf9bff', efeitos: 4, mult: 1.3, folhas: 45 },
  lendario: { nome: 'Lendário', cor: '#ffd84a', efeitos: 4, mult: 1.45, folhas: 90, poder: true },
  unico: { nome: 'Único', cor: '#ff8ad8', efeitos: 0, mult: 1, folhas: 0 } // prêmio de prova: não cai, não se perde e não se recicla
};
const ORDEM = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
export function sortearRaridade(r, andar, sorte = 0) {
  const a = Math.min(20, andar) + sorte * 4;
  return r.peso([['comum', Math.max(4, 58 - 5 * a)], ['incomum', 32], ['raro', 9 + 2.4 * a], ['epico', 1 + 1.1 * a], ['lendario', 0.2 + 0.35 * a]]);
}
export const melhorar = (rar, q = 1) => ORDEM[Math.min(ORDEM.length - 1, ORDEM.indexOf(rar) + q)];

export const TIPOS_GOLPE = ['marra', 'labia', 'flash', 'zoeira', 'musica', 'fofura', 'gula', 'charme', 'chiado'];
const NOME_TIPO = { marra: 'Marra', labia: 'Lábia', flash: 'Flash', zoeira: 'Zoeira', musica: 'Música', fofura: 'Fofura', gula: 'Gula', charme: 'Charme', chiado: 'Chiado' };
export const FAMILIAS = { planta: ['🌿', 'planta'], papelada: ['📋', 'papelada'], assombracao: ['👻', 'assombração'], vampiro: ['🧛', 'vampiro'], maquina: ['⚙️', 'máquina'] };
const ESTADOS_RUINS = ['queimado', 'zonzo', 'chorando', 'preso', 'praga', 'encanto', 'erva', 'raiz', 'mofo', 'marcado'];

// ================= itens =================
const BASES_ITEM = {
  mao: [['Frigideira', '🍳', 'O cabo é novo. A história é antiga.'], ['Guarda-Chuva', '☂️', 'Dentro da torre não chove. Quase nunca.'], ['Espeto', '🍢', 'Ainda tem um pedaço de cebola na ponta.'], ['Martelo', '🔨', 'Emprestado em 2009.'], ['Chave Inglesa', '🔧', 'Nunca esteve na Inglaterra.'], ['Vassoura', '🧹', 'Varre o andar e quem estiver nele.'], ['Raquete', '🏸', 'Também serve para mosquito.'], ['Violão sem Corda', '🎸', 'O Lusga chorou quando viu.'], ['Pá de Jardim', '🪏', 'Roubada do Filipo. Ele sabe.'], ['Extensão de Dez Metros', '🔌', 'Alcança qualquer um.']],
  corpo: [['Avental', '🥼', 'Tem bolso. Dentro do bolso tem outro bolso.'], ['Moletom', '🧥', 'De formatura. De quem, ninguém sabe.'], ['Colete', '🦺', 'Quem usa parece que está trabalhando.'], ['Poncho', '🧣', 'Cabe o grupo inteiro, se todo mundo prender a respiração.'], ['Roupão', '👘', 'Conforto também é armadura.'], ['Camisa de Time', '👕', 'De um time que só existe nesta torre.'], ['Armadura de Panela', '🛡️', 'Faz barulho até parada.'], ['Toalha Heroica', '🧻', 'Amarrada no pescoço vira capa.']],
  trambique: [['Chaveiro', '🗝️', 'Não abre nada. Mas anima.'], ['Amuleto', '🧿', 'Garantia de três meses.'], ['Boné', '🧢', 'Aba reta. Opinião torta.'], ['Cordão', '📿', 'Banhado a alguma coisa.'], ['Ficha de Fliperama', '🪙', 'Vale uma vida. Em 1994.'], ['Óculos', '🕶️', 'Uma lente só. A certa.'], ['Vasinho', '🪴', 'Ele cresce quando você ganha.'], ['Sineta', '🔔', 'Quando toca, alguém se arrepende.'], ['Meia da Sorte', '🧦', 'A outra está com o Filipo.'], ['Crachá', '🪪', 'O nome está riscado.']]
};
// peso por espaço [mão, corpo, trambique]; `v` devolve o valor para a força p do andar e o multiplicador m da raridade.
const pc = (r, a, b, m, teto) => Math.min(teto, Math.round(r.real(a, b) * m * 100) / 100);
const AFIXOS = {
  atk: { peso: [9, 1, 3], nome: 'da Discórdia', v: (r, p, m) => Math.round(r.real(2.6, 4.4) * p * m) },
  hp: { peso: [1, 9, 4], nome: 'da Vó', v: (r, p, m) => Math.round(r.real(26, 42) * p * m) },
  def: { peso: [0, 7, 2], nome: 'de Lata', v: (r, p, m) => pc(r, 0.04, 0.08, m, 0.13) },
  crit: { peso: [5, 1, 5], nome: 'da Pontaria', v: (r, p, m) => pc(r, 0.05, 0.1, m, 0.18) },
  janela: { peso: [1, 3, 5], nome: 'do Susto', v: (r, p, m) => pc(r, 0.05, 0.1, m, 0.16) },
  cura: { peso: [1, 3, 4], nome: 'do Carinho', v: (r, p, m) => pc(r, 0.12, 0.24, m, 0.4) },
  zoom: { peso: [2, 1, 4], nome: 'do Diretor', v: (r, p, m) => pc(r, 0.08, 0.16, m, 0.25) },
  espinhos: { peso: [0, 5, 1], nome: 'de Cacto', v: (r, p, m) => pc(r, 0.12, 0.24, m, 0.4) },
  roubaVida: { peso: [4, 0, 2], nome: 'da Sanguessuga', v: (r, p, m) => pc(r, 0.05, 0.1, m, 0.16) },
  sorte: { peso: [0, 2, 5], nome: 'da Sorte', v: (r, p, m) => pc(r, 0.05, 0.1, m, 0.16) },
  interrompe: { peso: [4, 0, 3], nome: 'do Contra', v: (r, p, m) => pc(r, 0.3, 0.6, m, 0.9) },
  reduzArea: { peso: [0, 4, 1], nome: 'do Abrigo', v: (r, p, m) => pc(r, 0.12, 0.25, m, 0.35) },
  imune: { peso: [0, 4, 4], nome: 'da Vacina', v: (r, p, m) => r.varios(ESTADOS_RUINS, m >= 1.3 ? 3 : m > 1.1 ? 2 : 1) },
  contra: { peso: [4, 1, 3], nome: 'da Vingança', v: (r, p, m) => ({ [r.um(Object.keys(FAMILIAS))]: pc(r, 0.25, 0.45, m, 0.6) }) },
  doTipo: { peso: [5, 1, 4], nome: 'do Especialista', v: (r, p, m) => ({ [r.um(TIPOS_GOLPE)]: pc(r, 0.18, 0.32, m, 0.45) }) },
  queima: { peso: [4, 0, 1], nome: 'do Incêndio', v: (r, p, m) => pc(r, 0.15, 0.3, m, 0.45) },
  erva: { peso: [4, 0, 2], nome: 'da Erva-Daninha', v: (r, p, m) => pc(r, 0.18, 0.34, m, 0.5) },
  execucao: { peso: [4, 0, 2], nome: 'do Fim da Fila', v: (r, p, m) => pc(r, 0.2, 0.38, m, 0.55) },
  primeiro: { peso: [3, 1, 2], nome: 'da Primeira Impressão', v: (r, p, m) => pc(r, 0.25, 0.5, m, 0.7) },
  raiva: { peso: [3, 2, 2], nome: 'do Pavio Curto', v: (r, p, m) => pc(r, 0.25, 0.45, m, 0.65) },
  regen: { peso: [0, 4, 3], nome: 'da Camomila', v: (r, p, m) => pc(r, 0.02, 0.04, m, 0.06) },
  zoomCrit: { peso: [2, 0, 3], nome: 'do Close', v: (r, p, m) => Math.round(r.real(6, 12) * m) },
  coragemInicial: { peso: [1, 2, 2], nome: 'da Coragem Líquida', v: (r, p, m) => m > 1.1 ? 2 : 1 },
  quebraEscudo: { peso: [2, 0, 1], nome: 'do Abridor de Lata', v: () => true },
  antiSuga: { peso: [0, 1, 2], nome: 'do Alho', v: () => true }
};
// Poderes que só item lendário tem.
export const PODERES = {
  eco: { nome: 'Eco', v: 0.3, titulo: 'que Fala Duas Vezes' }, fenix: { nome: 'Fênix', v: true, titulo: 'da Galinha Imortal' },
  corrente: { nome: 'Corrente', v: 0.5, titulo: 'do Dominó' }, brota: { nome: 'Brota', v: true, titulo: 'da Casca Grossa' }, folego: { nome: 'Fôlego', v: 0.25, titulo: 'do Domingo à Tarde' }
};
export function gerarItem(r, andar, { sorte = 0, raro = null, espaco = null, gosto = null, id } = {}) {
  const rar = raro || sortearRaridade(r, andar, sorte), R = RARIDADES[rar], onde = espaco || r.um(Object.keys(BASES_ITEM)), k = Object.keys(BASES_ITEM).indexOf(onde), p = FORCA.item(andar);
  const [base, icone, desc] = r.um(BASES_ITEM[onde]), ef = {}, escolhidos = [];
  // O primeiro efeito é sempre número puro, para nenhum item sair inútil.
  const principal = r.um({ mao: ['atk', 'atk', 'atk', 'crit'], corpo: ['hp', 'hp', 'def'], trambique: ['hp', 'atk', 'crit', 'janela'] }[onde]);
  const livres = Object.entries(AFIXOS).filter(([n, a]) => n !== principal && a.peso[k]).map(([n, a]) => [n, a.peso[k]]);
  escolhidos.push(principal);
  // `gosto` = item sob medida: o segundo efeito combina com alguém do grupo ({ efeitos: [...] } ou { tipo: tipo de golpe }).
  if (gosto && R.efeitos > 1) escolhidos.push(gosto.tipo ? 'doTipo' : r.um(gosto.efeitos.filter(n => n !== principal && AFIXOS[n].peso[k])));
  while (escolhidos.length < R.efeitos) { const n = r.peso(livres.filter(([x]) => !escolhidos.includes(x))); escolhidos.push(n); }
  for (const n of escolhidos) ef[n] = AFIXOS[n].v(r, p, R.mult * (n === principal ? 1.25 : 1));
  if (gosto?.tipo && ef.doTipo) ef.doTipo = { [gosto.tipo]: Object.values(ef.doTipo)[0] };
  let titulo = AFIXOS[escolhidos.length > 1 ? escolhidos[1] : principal].nome;
  if (R.poder) { const q = r.um(Object.keys(PODERES)); ef[q] = PODERES[q].v; titulo = PODERES[q].titulo; }
  return { id, nome: `${base} ${titulo}`, icone, tipo: 'equip', espaco: onde, ef, raro: rar, nivel: andar, torre: true, preco: R.folhas * 3, desc };
}

// Item lacrado: vem com o selo do Filipo. Só mostra o que é quando o Cleitovisque abre, e puxa para quem encostar nele.
export const LACRES = { 1: { nome: 'Pacote Lacrado', icone: '📦', cor: '#7ee29a', preco: 12, folhas: 4, min: 'incomum' }, 2: { nome: 'Pacote Lacrado com Fita Dupla', icone: '🎁', cor: '#7fc4ff', preco: 30, folhas: 9, min: 'raro' }, 3: { nome: 'Cofre Lacrado do Filipo', icone: '🧳', cor: '#ffd84a', preco: 70, folhas: 20, min: 'epico' } };
export const gerarLacrado = (r, andar, nivel) => ({ nome: LACRES[nivel].nome, icone: LACRES[nivel].icone, tipo: 'lacrado', lacre: nivel, nivel: andar, semente: r.entre(1, 2147483647), torre: true, preco: 0, desc: r.um(['Faz barulho de coisa boa.', 'Está quente. Ninguém sabe por quê.', 'O selo diz: “propriedade do caos”.', 'Tem um furinho. De dentro, alguém olha.']) });
export function abrirLacrado(def, tipoGolpe) {
  const r = sorteador(semear(def.semente, tipoGolpe)), sobe = { 1: 0.25, 2: 0.25, 3: 0.3 }[def.lacre], min = LACRES[def.lacre].min, raro = r.chance(sobe) ? melhorar(min) : min, it = gerarItem(r, def.nivel + 1, { raro });
  // Metade das vezes o item sai feito sob medida para o tipo de golpe de quem abriu.
  if (r.chance(0.5)) { it.ef.doTipo = { [tipoGolpe]: Math.min(0.5, Math.round((0.24 + def.lacre * 0.05) * 100) / 100) }; }
  return it;
}

// ================= golpes =================
const SUBSTANTIVO = { marra: ['Trombada', 'Cabeçada', 'Peitada', 'Voadora'], labia: ['Lorota', 'Palestra', 'Desculpa', 'Teoria'], flash: ['Clarão', 'Close', 'Flagra', 'Holofote'], zoeira: ['Zoeira', 'Piada Interna', 'Imitação', 'Gargalhada'], musica: ['Refrão', 'Solo', 'Pagode', 'Batucada'], fofura: ['Olhinho', 'Ronronada', 'Patinha', 'Cafuné'], gula: ['Mordida', 'Colherada', 'Arroto', 'Rodízio'], charme: ['Piscada', 'Cantada', 'Bilhete', 'Suspiro'], chiado: ['Chiado', 'Curto-Circuito', 'Interferência', 'Choque'] };
const ICONE_TIPO = { marra: '👊', labia: '🗣️', flash: '📸', zoeira: '🤪', musica: '🎵', fofura: '🐾', gula: '🍽️', charme: '😘', chiado: '⚡' };
const EFEITO_GOLPE = {
  puro: { nome: 'sem Dó', custo: 0, ef: {}, desc: 'Só dano. Muito dano.' },
  queima: { nome: 'que Pega Fogo', custo: 0.5, ef: { queima: 0.7 }, desc: '70% de chance de queimar.' },
  erva: { nome: 'que Cria Raiz', custo: 0.5, ef: { erva: 1 }, desc: 'Planta erva-daninha: o dano cresce a cada rodada.' },
  abre: { nome: 'na Guarda Aberta', custo: 0.5, ef: { abre: 2 }, desc: 'Ele leva 35% a mais por 2 rodadas.' },
  cega: { nome: 'na Cara', custo: 0.4, ef: { cega: 2 }, desc: 'Fica mais fácil desviar dele por 2 rodadas.' },
  fraqueja: { nome: 'na Autoestima', custo: 0.55, ef: { fraqueja: 2 }, desc: 'Ele bate 35% mais fraco por 2 rodadas.' },
  atordoa: { nome: 'na Moleira', custo: 0.7, ef: { atordoa: 0.5 }, desc: '50% de chance de atordoar. Corta especial.' },
  suga: { nome: 'com Canudo', custo: 0.6, ef: { suga: 0.35 }, desc: 'Recupera 35% do dano.' },
  confunde: { nome: 'sem Sentido', custo: 0.5, ef: { confunde: 0.55 }, desc: '55% de chance de confundir.' },
  executa: { nome: 'de Misericórdia', custo: 0.4, ef: { executa: 1 }, desc: 'Dano em dobro em quem tem menos de 35% da paciência.' },
  zoom: { nome: 'para a Câmera', custo: 0.3, ef: { zoom: 30 }, desc: '+30 de Zoom.' }
};
export function gerarGolpe(r, andar, { id, raro } = {}) {
  const rar = raro || r.peso([['incomum', 50], ['raro', 32 + andar], ['epico', 6 + andar * 1.5]]), forca = { comum: 2.1, incomum: 2.4, raro: 2.9, epico: 3.5, lendario: 4 }[rar];
  if (r.chance(0.18)) { // golpe de apoio
    const [nome, icone, ef, desc] = r.um([['Roda de Chimarrão', '🧉', { cura: forca * 0.075 }, `Cura ${Math.round(forca * 7.5)}% da paciência de todos.`], ['Abraço Coletivo', '🫂', { cura: forca * 0.045, escudo: 0.5 }, `Cura ${Math.round(forca * 4.5)}% e o próximo golpe em cada um dói metade.`], ['Discurso de Vestiário', '📣', { coragem: 2, cura: forca * 0.03 }, `Coragem por 2 rodadas e cura ${Math.round(forca * 3)}%.`], ['Faxina Geral', '🧽', { limpa: true, cura: forca * 0.05 }, `Tira todos os estados ruins e cura ${Math.round(forca * 5)}%.`]]);
    return { id, nome, icone, alvo: 'grupo', ...ef, recarga: 4, comando: 'nenhum', raro: rar, torre: true, desc, texto: `${nome}! O grupo respira.` };
  }
  const tipo = r.um(TIPOS_GOLPE), forma = r.peso([['um', 5], ['todos', 3], ['rajada', 2]]), qual = r.um(Object.keys(EFEITO_GOLPE)), E = EFEITO_GOLPE[qual], recarga = r.entre(2, 3);
  const livre = forca + (recarga - 2) * 0.35 - E.custo, pot = +(forma === 'todos' ? livre * 0.62 : forma === 'rajada' ? livre / 3 : livre).toFixed(2), nome = `${r.um(SUBSTANTIVO[tipo])} ${E.nome}`;
  return { id, nome, icone: ICONE_TIPO[tipo], alvo: forma === 'todos' ? 'todos' : 'um', pot, ...(forma === 'rajada' ? { vezes: 3 } : {}), tipo, comando: 'barra', recarga, ...E.ef, raro: rar, torre: true,
    desc: `${forma === 'todos' ? 'Em todos. ' : forma === 'rajada' ? 'Três seguidas. ' : ''}${E.desc}`, fala: r.um(['“Aprendi agora!”', '“Isso é da torre!”', '“Página 47!”']), texto: `${nome}! Direto do livro.` };
}

// ================= inimigos =================
// [sprite, família natural, papel, nomes, golpes]
const BASES_INIMIGO = [
  ['cobrador', 'papelada', 'rapido', ['Cobrador do Além', 'Cobrador de Folha'], ['Parcela 38 de 12!', 'Juros de musgo!']], ['coach', 'papelada', 'apoio', ['Coach Fotossintético', 'Coach de Vaso'], ['Já pensou em florescer?', 'Regue seus sonhos!']],
  ['rifa', 'papelada', 'truqueiro', ['Rifeiro do Subsolo'], ['Último número!', 'O prêmio é apanhar!']], ['seguranca', 'maquina', 'tanque', ['Segurança do Andar', 'Porteiro de Pedra'], ['Seu nome não está na lista!', 'Pulseirinha, por favor!']],
  ['locutor', 'maquina', 'apoio', ['Locutor de Emergência'], ['ATENÇÃO, CLIENTES!', 'OFERTA DE PANCADA!']], ['baleiro', 'planta', 'rapido', ['Baleiro da Horta'], ['Bala de boldo!', 'Leva três de alface!']],
  ['profeta', 'assombracao', 'truqueiro', ['Profeta do Quinto Andar'], ['Eu vi o seu fim. É feio.', 'Está escrito no mofo!']], ['pombo', 'assombracao', 'rapido', ['Pombo do Apocalipse', 'Pombo Pós-Graduado'], ['PRRRU!', 'Bicada tributária!']],
  ['bebado', 'planta', 'bruto', ['Filósofo do Fermento'], ['A planta... também sofre!', 'Um brinde ao caos!']], ['vendedor_oculos', 'maquina', 'truqueiro', ['Vendedor de Ilusão'], ['Olha pelo lado escuro!', 'Lente sem grau e sem piedade!']],
  ['panfleteiro', 'papelada', 'rapido', ['Panfleteiro Infinito'], ['Pega um! Pega mil!', 'Corte de papel!']], ['tio_amendoim', 'planta', 'apoio', ['Tio do Amendoim Radioativo'], ['Amendoim na testa!', 'Quentinho e pontudo!']],
  ['sudito', 'maquina', 'tanque', ['Súdito Desempregado'], ['Trabalho novo, pancada antiga!', 'Coroinha na canela!']], ['fanatico', 'planta', 'bruto', ['Torcedor do Verde Absoluto'], ['É VERDE! É VERDE!', 'Bandeirada!']],
  ['garcom_comanda', 'papelada', 'truqueiro', ['Garçom sem Restaurante'], ['Dez por cento de dor!', 'A conta, senhores!']], ['marido_fuga', 'assombracao', 'rapido', ['Marido do Outro Andar'], ['Não conta que eu estou aqui!', 'Sapatada de fuga!']],
  ['alternativo', 'assombracao', 'truqueiro', ['Alternativo Verdadeiro'], ['Você não ia entender.', 'Olhar de julgamento!']], ['vampiro', 'vampiro', 'bruto', ['Vampiro de Escritório', 'Vampiro Diurno'], ['Só um gole!', 'Reunião no pescoço!']],
  ['morcego', 'vampiro', 'rapido', ['Morcego de Estante'], ['IIIIK!', 'Rasante!']], ['estatua_viva', 'maquina', 'tanque', ['Estátua Morta-Viva'], ['... (mexeu!)', 'Moeda ou murro!']],
  ['leao_chacara', 'assombracao', 'tanque', ['Porteiro da Penumbra'], ['Aqui só sobe sócio!', 'Crachá na testa!']], ['muda_brava', 'planta', 'rapido', ['Muda Brava', 'Samambaia de Guarda'], ['Chicotada de folha!', 'SCHLAP!']],
  ['vaso', 'planta', 'tanque', ['Golem de Vaso', 'Vaso Ofendido'], ['Terra no olho!', 'Caco de barro!']], ['wallacke', 'maquina', 'bruto', ['Açougueiro Mecânico'], ['Corte especial!', 'Moído na hora!']], ['mitsunga', 'papelada', 'apoio', ['Fiscal da Torre'], ['Formulário em três vias!', 'Carimbo na cara!']],
  // Bichos da torre. O último número é o peso no sorteio: eles aparecem mais do que gente.
  ['orc', 'maquina', 'bruto', ['Orc Futebolista', 'Orc Camisa 10', 'Orc Perna de Pau'], ['FALTA? QUE FALTA?', 'Carrinho por trás!', 'Olha a bola! E a canela!'], 2.6], ['elfo', 'assombracao', 'truqueiro', ['Elfo do Pé Torto', 'Elfo de Gesso', 'Elfo Afastado pelo INSS'], ['Chute de gesso!', 'Eu tinha uma dança tão bonita...', 'Foi pisar em Lego!'], 2.6],
  ['mula', 'assombracao', 'bruto', ['Mula COM Cabeça', 'Mula com Muita Cabeça'], ['Eu TENHO cabeça! Olha o crachá!', 'Coice com opinião!', 'Bafo quente!'], 2.6], ['capivara', 'planta', 'tanque', ['Capivara Maconheira', 'Capivara de Boa', 'Capivara Zen'], ['Cê tá muito tenso, mano...', 'Abraço... devagar...', '(encosta e não levanta mais)'], 2.6],
  ['duende', 'papelada', 'rapido', ['Duende do Boleto', 'Goblin da Segunda Via'], ['Vence HOJE!', 'Código de barras na testa!', 'Tem juros, hein!'], 2.6], ['minotauro', 'maquina', 'tanque', ['Minotauro sem GPS', 'Minotauro Turista'], ['Onde fica a SAÍDA?', 'Era à esquerda! ERA À ESQUERDA!', 'Mapada!'], 2.6],
  ['esqueleto', 'vampiro', 'rapido', ['Esqueleto Fitness', 'Esqueleto em Cutting', 'Personal do Além'], ['Só osso, zero desculpa!', 'Mais uma série!', 'Tá pago!'], 2.6], ['dragao', 'planta', 'apoio', ['Dragão Asmático', 'Dragão de Bombinha'], ['Eu vou cuspir f— cof, cof!', 'Fumacinha!', 'Peraí... (bombinha)'], 2.6],
  // Bichos da masmorra: aparecem mais nos andares que têm a cara deles (ver CASA).
  ['livro', 'papelada', 'rapido', ['Livro Mordedor', 'Volume Único', 'Best-Seller Raivoso'], ['Capítulo um: DOR!', 'Virada de página na testa!', 'Me devolve no prazo!'], 2.2], ['tomate', 'planta', 'rapido', ['Tomate Brigão', 'Tomate Peso-Mosca', 'Tomate Orgânico'], ['Direto de direita!', 'Eu não sou LEGUME!', 'Ketchup é a sua mãe!'], 2.2],
  ['cogumelo', 'planta', 'apoio', ['Cogumelo Coach', 'Cogumelo de Palco'], ['Saia da sua zona de esporo!', 'Pensa grande! Pensa fungo!', 'Bora crescer na sombra!'], 2.2], ['espantalho', 'maquina', 'truqueiro', ['Espantalho Fiscal', 'Espantalho Concursado'], ['Cadê o alvará?', 'Prancheta na moleira!', 'O corvo é testemunha!'], 2.2],
  ['fantasma', 'assombracao', 'truqueiro', ['Fantasma do Síndico', 'Síndico Vitalício'], ['Barulho depois das dez!', 'Isso vai para a ata!', 'Quem deixou o portão aberto?!'], 2.2], ['slime', 'papelada', 'tanque', ['Slime de Chorume', 'Slime da Lixeira Errada'], ['Blub!', 'Recicla ISTO!', '(cheira a segunda-feira)'], 2.2],
  // Moradores do templo e do cemitério. Fora de casa aparecem pouco.
  ['anjo', 'maquina', 'tanque', ['Anjo Beto', 'Querubim de Pochete', 'Anjo de Férias'], ['Asada!', '... (mexeu a auréola!)', 'Milagre é no guichê dois!'], 1.1], ['tenor', 'assombracao', 'apoio', ['Tenor Transparente', 'Contralto do Além', 'Fantasma do Coral'], ['LÁÁÁ! (na orelha)', 'Quem desafinou?!', 'Agudo sem aviso!'], 1.1],
  ['sino', 'maquina', 'tanque', ['Sino Resmungão', 'Sino das Seis', 'Sino Aposentado'], ['BLÉM! E mais respeito!', 'No meu tempo batia-se certo!', 'BLÉM... digo... BLÉM!'], 1.1], ['pregador', 'planta', 'truqueiro', ['Pregador do Boldo', 'Sacerdote da Folha Amarga'], ['Beba o chá e aceite!', 'O amargo purifica!', 'Uma xícara pela sua alma!'], 1.1],
  ['zumbi', 'assombracao', 'bruto', ['Zumbi de Plantão', 'Zumbi do Turno da Noite', 'Zumbi Batendo Ponto'], ['Só saio às seis...', 'Miolo... com café...', 'Quem vai cobrir minha folga?'], 1.1], ['lapide', 'papelada', 'tanque', ['Lápide Fofoqueira', 'Lápide Bem Informada'], ['Sabe quem está ali embaixo? Você!', 'Eu não falo nada, mas olha...', 'Aqui jaz a sua dignidade!'], 1.1],
  ['corvo', 'papelada', 'rapido', ['Corvo Contador', 'Corvo do Imposto', 'Corvo de Gravata'], ['CRÁ! Faltou declarar!', 'Malha fina na testa!', 'Bicada dedutível!'], 1.1], ['viuva', 'vampiro', 'truqueiro', ['Viúva Animada', 'Viúva do Quinto Marido'], ['Você lembra o meu terceiro!', 'Chore no meu ombro. É pontudo!', 'Beijinho de pêsames!'], 1.1]
];
// Que bicho gosta de que lugar. No andar dele, a chance triplica.
const CASA = { biblioteca: ['livro', 'fantasma', 'duende'], horta: ['tomate', 'cogumelo', 'espantalho', 'capivara', 'muda_brava'], ciclofaixa: ['slime', 'orc', 'minotauro', 'esqueleto'], jardim: ['fantasma', 'cogumelo', 'slime', 'elfo', 'mula'], templo: ['anjo', 'tenor', 'sino', 'pregador', 'fantasma', 'pombo', 'livro'], cemiterio: ['zumbi', 'lapide', 'corvo', 'viuva', 'esqueleto', 'fantasma', 'vampiro', 'morcego', 'mula'] };
// No templo e no cemitério, os bichos da casa têm nome e fala próprios: [nomes, golpes].
const NA_CASA = {
  templo: { fantasma: [['Fantasma do Último Banco', 'Alma do Dízimo Atrasado'], ['Shhh! É hora do silêncio!', 'Isso vai para a ata do templo!']], pombo: [['Pombo da Torre do Sino', 'Pombo Sacristão'], ['PRRRU! (em latim)', 'Bicada na hora do silêncio!']], livro: [['Hinário Mordedor', 'Missal de Bolso Raivoso'], ['Página 38! DE NOVO!', 'Todos de pé! Menos você!']] },
  cemiterio: { esqueleto: [['Esqueleto Veterano', 'Esqueleto do Turno da Noite', 'Finado Aparecido'], ['Descansei demais!', 'Osso duro!', 'Levantei por SUA causa!']], fantasma: [['Fantasma Inquilino', 'Alma Penada de Aluguel'], ['Aqui já tem gente!', 'Buu. E bom dia.', 'Pisou no meu canteiro!']], vampiro: [['Vampiro Coveiro', 'Conde da Quadra Sete'], ['Vai uma vaga aí?', 'Medida do pescoço, por favor!']], morcego: [['Morcego da Cripta', 'Morcego Zelador'], ['IIIIK! (eco)', 'Rasante na flor!']], mula: [['Mula do Cortejo', 'Mula de Luto'], ['Respeita o cortejo!', 'Coice de pêsames!']] }
};
const BICHOS = ['orc', 'elfo', 'mula', 'capivara', 'duende', 'minotauro', 'esqueleto', 'dragao', 'livro', 'tomate', 'cogumelo', 'espantalho', 'fantasma', 'slime', 'anjo', 'tenor', 'sino', 'pregador', 'zumbi', 'lapide', 'corvo', 'viuva'];
const PAPEIS = { // hp e dano multiplicam a referência do andar
  bruto: { hp: 1.1, dano: 1.12, ataques: 1, janela: 540, icone: '💪' }, rapido: { hp: 0.8, dano: 0.62, ataques: 2, janela: 490, icone: '💨' }, truqueiro: { hp: 0.9, dano: 0.95, ataques: 1, janela: 520, finta: 0.5, icone: '🎭' },
  tanque: { hp: 1.45, dano: 0.8, ataques: 1, janela: 570, icone: '🧱' }, apoio: { hp: 0.95, dano: 0.75, ataques: 1, janela: 540, area: 0.35, icone: '📣' }
};
// Cada modificador muda números ou liga um comportamento que a luta conhece.
export const MODIFICADORES = {
  vidro: { nome: 'de Vidro', icone: '💎', cor: '#bfe9ff', desc: 'Bate muito e quebra fácil', f: d => { d.hp *= 0.6; d.dano *= 1.4; } },
  capacete: { nome: 'com Capacete', icone: '🪖', cor: '#cfd6e2', desc: 'Começa com escudo', f: (d, r) => { d.escudoInicial = 0.28; d.quebradoPor = r.varios(TIPOS_GOLPE, 2); } },
  cacto: { nome: 'com Espinhos', icone: '🌵', cor: '#6fbf5a', desc: 'Devolve parte do dano', f: d => { d.espinhos = 0.09; } },
  daninha: { nome: 'com Erva-Daninha', icone: '🌿', cor: '#7ee25a', desc: 'O golpe planta erva-daninha', f: d => { d.pega = { k: 'erva', chance: 0.45, rodadas: 3 }; d.dano *= 0.92; } },
  raiz: { nome: 'com Raízes', icone: '🌱', cor: '#a07a4a', desc: 'O golpe enraíza: sem esquiva perfeita', f: d => { d.pega = { k: 'raiz', chance: 0.4, rodadas: 2 }; } },
  mofo: { nome: 'com Mofo', icone: '🍄', cor: '#b58bd0', desc: 'O golpe mofa: cura pela metade', f: d => { d.pega = { k: 'mofo', chance: 0.45, rodadas: 3 }; } },
  mira: { nome: 'com Mira', icone: '🎯', cor: '#ff8a5c', desc: 'O golpe marca: 30% a mais de dano', f: d => { d.pega = { k: 'marcado', chance: 0.45, rodadas: 2 }; } },
  brasa: { nome: 'em Brasa', icone: '🔥', cor: '#ff7a3c', desc: 'O golpe queima', f: d => { d.pega = { k: 'queimado', chance: 0.35, rodadas: 2 }; d.imuneFogo = true; } },
  freio: { nome: 'sem Freio', icone: '⏩', cor: '#ffd84a', desc: 'Um ataque a mais, mais fraco', f: d => { d.ataques = Math.min(3, d.ataques + 1); d.dano *= 0.72; } },
  dentes: { nome: 'com Dentes', icone: '🧛', cor: '#e0405a', desc: 'Suga o dano que causa', f: d => { d.suga = 0.55; d.familia = 'vampiro'; } },
  brota: { nome: 'que Brota de Novo', icone: '🍀', cor: '#8dffb0', desc: 'Recupera 6% por rodada. Fogo impede', f: d => { d.regenera = 0.06; } },
  pavio: { nome: 'com Pavio', icone: '🧨', cor: '#ff5a5a', desc: 'Explode quando cai', f: d => { d.pavio = 0.12; d.hp *= 0.9; } },
  sono: { nome: 'com Sono', icone: '💤', cor: '#9fb0d0', desc: 'Às vezes dorme, mas aguenta muito', f: d => { d.tropeco = 0.28; d.hp *= 1.35; } },
  grande: { nome: 'Tamanho Família', icone: '🐘', cor: '#d0b080', desc: 'Maior em tudo', f: d => { d.hp *= 1.35; d.dano *= 1.12; d.tam = Math.round(d.tam * 1.22); d.folhas *= 1.3; } },
  ouro: { nome: 'de Ouro', icone: '💰', cor: '#ffd84a', desc: 'Deixa o triplo de folhas', f: d => { d.hp *= 1.25; d.dano *= 0.8; d.folhas *= 3; } }
};
const LISTA_MOD = Object.keys(MODIFICADORES);
const ESPECIAIS_POR = { planta: ['t_jardim', 't_raizes', 't_poda'], papelada: ['reuniao', 't_mofo', 'patada'], assombracao: ['visualizou', 'praga_meia_noite', 't_alvo'], vampiro: ['mordidinha', 'grave_alem', 't_poda'], maquina: ['corneta', 'randandan_ensurdecedor', 't_alvo'] };

// Golpe que é só daquele bicho. Quando ele prepara especial, um dos dois é este.
const ESPECIAL_DO_BICHO = { sino: 't_badalada', tenor: 't_agudo', corvo: 't_malha', lapide: 't_fofoca', pregador: 't_cha', viuva: 't_sombrinha', zumbi: 't_plantao', orc: 't_bicuda', mula: 't_cuspe' };
export function gerarInimigo(r, andar, { id, parte = 1, mods = null, elite = false, evitar = [], especial = false, sprite: qual = null, noite = false, lugar = null } = {}) {
  const livres = BASES_INIMIGO.filter(b => qual ? b[0] === qual : !evitar.includes(b[0])), [sprite, familia, papel, nomes, golpes] = r.peso((livres.length ? livres : BASES_INIMIGO).map(b => [b, (b[5] || 1) * (noite && b[5] ? 2 : 1) * (CASA[lugar]?.includes(b[0]) ? (b[5] === 1.1 ? 7 : 3) : 1)])), P = PAPEIS[papel], casa = NA_CASA[lugar]?.[sprite];
  const quantos = mods ?? (r.chance(Math.min(0.95, 0.15 + andar * 0.13)) ? 1 : 0) + (r.chance(Math.max(0, (andar - 4) * 0.12)) ? 1 : 0) + (elite ? 1 : 0), sem = r.varios(TIPOS_GOLPE, 4);
  const d = { id, nome: r.um(casa?.[0] || nomes), sprite, familia, papel, hp: FORCA.hp(andar) * P.hp * parte * r.real(0.94, 1.08), dano: FORCA.dano(andar) * P.dano * Math.pow(parte, 0.62), ataques: P.ataques, janela: P.janela, ritmo: r.entre(960, 1120), golpes: [...(casa?.[1] || golpes)],
    finta: P.finta || 0.12, area: P.area || 0, fraco: sem.slice(0, 2), resiste: sem[2], forca: elite ? 3 : andar >= 6 ? 2 : 1, nivel: 18 + andar * 2, tam: elite ? 104 : 90, xp: Math.round((24 + 5 * andar) * parte * (elite ? 1.6 : 1)), contos: 0, folhas: (3 + andar * 0.8) * parte * (elite ? 2.2 : 1), torre: true };
  if (elite) { d.hp *= 1.5; d.dano *= 1.12; }
  d.mods = []; for (const k of r.varios(LISTA_MOD.filter(k => k !== 'ouro' || r.chance(0.35)), quantos)) { MODIFICADORES[k].f(d, r); d.mods.push(k); }
  if (d.mods.length) { const m = MODIFICADORES[d.mods[0]]; d.nome += ` ${m.nome}`; d.aura = m.cor; }
  if (elite || especial) d.especiais = { fase1: r.varios(ESPECIAIS_POR[d.familia] || ESPECIAIS_POR.planta, 2) };
  if (d.especiais && ESPECIAL_DO_BICHO[sprite]) d.especiais.fase1[0] = ESPECIAL_DO_BICHO[sprite];
  if (noite && r.chance(0.6)) { d.skin = 'sombra'; d.nome += ' Noturn' + (/a$/.test(d.nome.split(' ')[0]) ? 'a' : 'o'); d.aura ||= '#8f6cff'; d.dano *= 1.06; }
  d.hp = Math.round(d.hp); d.dano = Math.round(d.dano); d.folhas = Math.max(1, Math.round(d.folhas));
  d.dica = `${FAMILIAS[d.familia][1]} • ${papel}`;
  return d;
}

const CHEFES = [['madame_su', 'Dona Trepadeira', 'planta'], ['rei_five', 'Seu Compostagem', 'planta'], ['conde_loop', 'Barão do Mofo', 'vampiro'], ['leao_chacara', 'Mestre dos Vasos', 'maquina'], ['dona_neide', 'Dona Poda', 'papelada'], ['wallacke', 'Capitão Adubo', 'maquina'], ['profeta', 'Oráculo do Musgo', 'assombracao']];
// O templo e o cemitério têm dono próprio: [sprite, nome, família, golpes, especiais dele, fúria, aviso].
const CHEFE_DA_CASA = {
  templo: ['boldo', 'Grande Boldo', 'planta', ['Respira. Agora sofre.', 'O amargo é o caminho!', 'Namastê na testa!'], ['t_cha', 't_sermao', 't_jardim'], 'ILUMINAÇÃO FORÇADA!', 'O Grande Boldo tira os óculos escuros. Ele estava dormindo o tempo todo, e acordou mal.'],
  cemiterio: ['finada', 'Dona Finada', 'assombracao', ['Visita sem flor não entra!', 'Olha os modos!', 'Já para a cova, mocinho!'], ['t_sombrinha', 't_visita', 'praga_meia_noite'], 'HORA DE FECHAR O PORTÃO!', 'Dona Finada abre a sombrinha dentro de casa. Dá azar, e ela sabe para quem.']
};
export function gerarChefe(r, andar, { id, lugar = null } = {}) {
  const casa = r.chance(0.8) ? CHEFE_DA_CASA[lugar] : null, [sprite, nome, familia] = casa || r.um(CHEFES), sem = r.varios(TIPOS_GOLPE, 4), nat = casa?.[4] || ESPECIAIS_POR[familia], outros = r.varios(Object.values(ESPECIAIS_POR).flat().filter(x => !nat.includes(x)), 2);
  const d = { id, nome, sprite, familia, papel: 'chefe', hp: FORCA.hp(andar) * 3.7, dano: FORCA.dano(andar) * 0.98, ataques: 2, janela: 520, ritmo: 1000, finta: 0.22, area: 0.2, golpes: casa ? [...casa[3]] : ['Aqui quem poda sou eu!', 'Vira adubo!', 'O Filipo mandou lembranças!'], fraco: sem.slice(0, 2), resiste: sem[2], forca: 4, chefe: true,
    nivel: 20 + andar * 2, tam: 124, xp: 160 + andar * 16, contos: 0, folhas: 26 + andar * 3, torre: true, mods: [], especiais: { fase1: r.varios(nat, 2), fase2: [r.um(nat), ...outros, 't_muda'] },
    furia: { limite: 0.5, dano: 1.15, janela: 0.92, area: 0.4, golpe: casa?.[5] || 'FLORESCER VIOLENTO!', aviso: casa?.[6] || `${nome} floresce. É bonito e é um problema.` } };
  for (const k of r.varios(['capacete', 'cacto', 'daninha', 'raiz', 'mofo', 'mira', 'brasa'], andar > 10 ? 2 : 1)) { MODIFICADORES[k].f(d, r); d.mods.push(k); d.aura = MODIFICADORES[k].cor; }
  d.hp = Math.round(d.hp); d.dano = Math.round(d.dano); d.folhas = Math.round(d.folhas); d.dica = `Guardião do andar ${andar}`; return d;
}
// Filipo: sempre o mesmo dono da torre, mas com dois decretos diferentes a cada subida.
export function gerarFilipo(r, andar, { id } = {}) {
  const sem = r.varios(TIPOS_GOLPE, 3), d = { id, nome: 'Filipo, o Rei da Verde', sprite: 'filipo', familia: 'planta', papel: 'chefe', hp: FORCA.hp(andar) * 4.6, dano: FORCA.dano(andar) * 1.02, ataques: 2, janela: 500, ritmo: 960, finta: 0.3, area: 0.25,
    golpes: ['EU SOU O C— cof! CAOS!', 'Bolsada alternativa!', 'Vocês não iam entender!', 'Pochetada!', 'O que eu ia falar mesmo?'], fraco: sem.slice(0, 2), resiste: sem[2], forca: 4, chefe: true, nivel: 22 + andar * 2, tam: 132, xp: 600, contos: 0, folhas: 90 + andar * 4, torre: true, mods: [],
    especiais: { fase1: ['t_tosse', 't_jardim', 't_bonde', 't_decreto'], fase2: ['t_bonde', 't_caos', 't_muda', 't_tosse', 't_raizes', 't_estufa'] },
    furia: { limite: 0.55, dano: 1.2, janela: 0.9, area: 0.5, golpe: 'A VERDE É ETERNA!', aviso: 'Filipo arranca a coroa, planta no chão, e nasce uma coroa MAIOR.' } };
  for (const k of r.varios(['capacete', 'cacto', 'daninha', 'mofo', 'mira', 'brota'], 2)) { MODIFICADORES[k].f(d, r); d.mods.push(k); }
  if (d.regenera) d.regenera = 0.02;
  d.aura = '#7ee25a'; d.hp = Math.round(d.hp); d.dano = Math.round(d.dano); d.folhas = Math.round(d.folhas); d.dica = 'Senhor da torre'; return d;
}
// Filipo de noite: assinou contrato com o Dono. Quando cai pela primeira vez, lê a cláusula em letra miúda e levanta sócio.
export function gerarFilipoNoturno(r, andar, o) {
  const d = gerarFilipo(r, andar, o), sem = r.varios(TIPOS_GOLPE, 3);
  return { ...d, nome: 'Filipo, o Rei da Insônia', hp: Math.round(d.hp * 0.3), dano: Math.round(d.dano * 0.6), aura: '#8f6cff', golpes: ['EU NÃO DURMO HÁ TRÊS DIAS!', 'Quem está fazendo barulho?!', 'A VERDE NÃO DESCANSA!'], folhas: d.folhas * 2,
    forma2: { nome: 'Filipo S.A., Sócio do Caos', skin: 'socio', familia: 'papelada', vida: 0.8, dano: 1.05, tam: 140, aura: '#ffb93a', fraco: sem.slice(0, 2), resiste: sem[2], regenera: 0, espinhos: 0, golpes: ['Cláusula nona: PANCADA!', 'Isso vai para o jurídico!', 'Eu tenho CNPJ!'], especiais: { fase1: ['t_boleto', 't_caos', 't_decreto'], fase2: ['t_boleto', 't_caos', 't_poda', 't_estufa'] },
      furia: { limite: 0.4, dano: 1.15, janela: 0.92, area: 0.5, golpe: 'FALÊNCIA GERAL!', aviso: 'Filipo S.A. abre o capital. O capital era uma pancada.' }, aviso: 'Filipo cai... e puxa um contrato do bolso. “Cláusula 9: o sócio LEVANTA.” A cartola cai do teto e serve direitinho.' } };
}
// Colossos: um corpo e três partes, cada uma com vida e fraqueza próprias. Quebrar uma parte tira um golpe dele e rende prêmio.
// `lugar` é o ponto da parte no palco (fração da largura e da altura); a arte vem de assets/<arte>.png, com uma camada por parte.
export const COLOSSOS = {
  vaso: { nome: 'Vasão, o Colosso', arte: 'colosso_vaso', familia: 'planta', golpes: ['PLANTA DO PÉ!', 'Cuidado: frágil!', 'TERRA!'], esp: ['t_marretada', 't_bafo', 't_terremoto'], precisa: { t_marretada: 'bracoD', t_bafo: 'cabeca' }, partes: { cabeca: 'Copa', bracoE: 'Braço-escudo', bracoD: 'Braço-marreta' }, aviso: 'O Vasão racha, e a rachadura cresce raiz. Agora ele está com pressa.' },
  estante: { nome: 'Estantossauro', arte: 'colosso_estante', familia: 'papelada', golpes: ['PRATELEIRADA!', 'Multa por atraso!', 'CAPA DURA!'], esp: ['t_livrada', 't_silencio', 't_terremoto'], precisa: { t_livrada: 'bracoD', t_silencio: 'cabeca' }, partes: { cabeca: 'Luminária', bracoE: 'Porta-escudo', bracoD: 'Braço de Livros' }, aviso: 'O Estantossauro derruba a própria prateleira. Os livros estão furiosos.' }
};
const LUGAR_PARTE = { cabeca: [0.75, 0.33], bracoE: [0.57, 0.6], bracoD: [0.93, 0.6] };
export function gerarColosso(r, andar, id) {
  const q = r.um(Object.keys(COLOSSOS)), C = COLOSSOS[q], sem = r.varios(TIPOS_GOLPE, 5), hp = FORCA.hp(andar), base = { sprite: 'vaso', familia: C.familia, chefe: false, forca: 1, nivel: 20 + andar * 2, contos: 0, torre: true, mods: [], ritmo: 1020 };
  const corpo = { ...base, id: id(0), nome: C.nome, colosso: q, arte: C.arte, papel: 'chefe', hp: Math.round(hp * 1.95), dano: Math.round(FORCA.dano(andar) * 1.12), ataques: 2, janela: 530, finta: 0.15, area: 0.15, golpes: C.golpes, fraco: sem.slice(0, 2), resiste: sem[2], forca: 4, chefe: true, tam: 60, lugar: [0.75, 0.74], xp: 180 + andar * 18, folhas: 26 + andar * 3,
    especiais: { fase1: C.esp, fase2: C.esp }, precisa: C.precisa, furia: { limite: 0.45, dano: 1.15, janela: 0.93, area: 0.35, golpe: 'DESABAMENTO!', aviso: C.aviso }, dica: 'Quebre as partes: cada uma tira um golpe dele e rende prêmio' };
  const parte = (k, i, v) => ({ ...base, id: id(i), nome: C.partes[k], parte: k, papel: 'parte', hp: Math.round(hp * v), dano: 0, ataques: 0, golpes: [''], fraco: [sem[2 + i] || sem[0]], resiste: sem[i - 1], tam: 40, lugar: LUGAR_PARTE[k], xp: 0, folhas: 0, dica: '' });
  return [corpo, parte('cabeca', 1, 0.52), parte('bracoE', 2, 0.55), parte('bracoD', 3, 0.58)];
}

// O Dono da Torre: invade a luta dos outros. A vida dele é uma só para o save inteiro: pancada dada hoje continua valendo amanhã.
export function gerarDono(andar, quedas = 0) {
  return { id: 't_dono', nome: 'O Dono da Torre', sprite: 'dono', familia: 'papelada', papel: 'dono', invasor: true, hp: Math.round(FORCA.hp(12) * 2.3 * (1 + 0.4 * quedas)), dano: Math.round(FORCA.dano(andar) * 2.6), ataques: 1, janela: 470, ritmo: 940, finta: 0.35, area: 0, golpes: ['Venceu ontem.', 'Assina aqui.', 'E a multa?'],
    fraco: ['labia', 'charme'], resiste: 'marra', forca: 4, nivel: 99, tam: 136, lugar: [0.54, 0.66], xp: 700, contos: 0, folhas: 0, torre: true, mods: [], aura: '#8a6cff', especiais: { fase1: ['t_boleto'] }, dica: '' };
}
export const gerarMuda = (andar, id = 't_muda_brava') => ({ id, nome: 'Muda Recém-Plantada', sprite: 'muda_brava', familia: 'planta', papel: 'rapido', hp: Math.round(FORCA.hp(andar) * 0.38), dano: Math.round(FORCA.dano(andar) * 0.42), ataques: 1, janela: 540, ritmo: 1000, golpes: ['SCHLAP!', 'Folhada!'], fraco: ['gula', 'flash'], resiste: 'fofura', forca: 1, ajudante: true, nivel: 18 + andar, tam: 74, xp: 10, contos: 0, folhas: 1, torre: true, mods: [] });

// ================= regra do andar =================
export const REGRAS_ANDAR = {
  seca: { nome: 'Seca', icone: '🏜️', desc: 'Toda cura vale metade.', cura: 0.5, bom: false }, nevoa: { nome: 'Névoa', icone: '🌫️', desc: '20% menos tempo para desviar, mas 50% mais folhas.', janela: 0.8, folhas: 1.5, bom: false },
  estreia: { nome: 'Dia de Estreia', icone: '🎬', desc: 'O Zoom enche em dobro.', zoom: 2, bom: true }, espelho: { nome: 'Espelho', icone: '🪞', desc: 'Fraqueza dói muito mais, e resistência segura muito mais.', fraco: 1.35, resiste: 0.6, bom: true },
  chuva: { nome: 'Chuva Ácida', icone: '🌧️', desc: 'Todo mundo na luta perde 4% por rodada, inclusive eles.', chuva: 0.04, bom: false }, preguica: { nome: 'Preguiça', icone: '🦥', desc: 'Golpe com espera demora 1 rodada a mais.', recarga: 1, bom: false },
  correria: { nome: 'Correria', icone: '🏃', desc: 'Eles atacam uma vez a mais por rodada, mas os itens saem melhores.', ataques: 1, sorte: 1, bom: false }, teatro: { nome: 'Teatro', icone: '🎭', desc: 'Até inimigo comum prepara golpe especial. Cortar rende o dobro de Zoom.', especial: true, corte: 10, bom: false },
  jardim: { nome: 'Jardim Aberto', icone: '🌼', desc: 'Andar calmo: sem regra nova.', bom: true }
};

// Torre Noturna: cada andar soma uma destas à regra normal. Os andares da noite têm a força de `NOITE` andares acima.
export const NOITE = 4;
export const REGRAS_NOITE = {
  insonia: { nome: 'Insônia', icone: '🥱', desc: 'O grupo entra na luta com 20% menos de paciência, mas com 50 de Zoom.', entra: 0.8, zoomInicial: 50 },
  apagao: { nome: 'Apagão', icone: '🔦', desc: 'Não dá para ver a vida deles. No escuro, os itens saem melhores.', escuro: true, sorte: 1.2 },
  luaCheia: { nome: 'Lua Cheia', icone: '🌕', desc: 'Inimigo comum levanta uma vez, com 25% da vida.', renasce: 0.25, folhas: 1.25 },
  pijama: { nome: 'Festa do Pijama', icone: '🎉', desc: 'Toda cura vale 60% a mais. Eles batem 12% mais forte.', cura: 1.6, forcaDeles: 1.12 },
  silencio: { nome: 'Lei do Silêncio', icone: '🤫', desc: 'Golpe em todos dói 35% menos. Golpe em um só dói 15% mais.', area: 0.65, unico: 1.15 },
  eclipse: { nome: 'Eclipse', icone: '🌘', desc: 'A fraqueza deles muda a cada duas rodadas.', eclipse: 2, folhas: 1.25 }
};
// Junta duas regras: número que multiplica, multiplica; sorte, espera e ataques somam.
export function juntarRegras(a, b) { const j = { ...a }; for (const [k, v] of Object.entries(b || {})) j[k] = typeof v === 'number' && typeof a[k] === 'number' ? (['sorte', 'recarga', 'ataques', 'corte'].includes(k) ? a[k] + v : a[k] * v) : v; return j; }

// ================= bênçãos: livros do Cleitovisque =================
export const LIVROS = {
  soco: { nome: 'Enciclopédia do Soco, vol. 3', icone: '📕', desc: 'O grupo bate 12% mais forte.', ef: { atkPct: 0.12 } }, sopa: { nome: 'Sopas que Levantam Defunto', icone: '📗', desc: '+14% de paciência máxima.', ef: { hpPct: 0.14 } },
  reflexo: { nome: 'Reflexos para Iniciantes', icone: '📘', desc: '+10% de tempo para desviar.', ef: { janela: 0.1 } }, alvo: { nome: 'A Arte de Acertar em Cheio', icone: '📙', desc: '+8% de crítico.', ef: { crit: 0.08 } },
  couro: { nome: 'Couro Grosso: Uma Autobiografia', icone: '📓', desc: '+6% de defesa.', ef: { def: 0.06 } }, canudo: { nome: 'O Canudo e Eu', icone: '📕', desc: 'Recupera 6% do dano que causa.', ef: { roubaVida: 0.06 } },
  fogo: { nome: 'Churrasco Avançado', icone: '📙', desc: '18% de chance de queimar.', ef: { queima: 0.18 } }, horta: { nome: 'Minha Primeira Horta Maligna', icone: '📗', desc: '20% de chance de plantar erva-daninha.', ef: { erva: 0.2 } },
  cacto: { nome: 'Cactos: Eles Revidam', icone: '📗', desc: 'Devolve 15% do dano levado.', ef: { espinhos: 0.15 } }, reuniao: { nome: 'Como Interromper Reuniões', icone: '📘', desc: 'Corta especial 40% mais rápido.', ef: { interrompe: 0.4 } },
  estreia: { nome: 'Primeiras Impressões', icone: '📒', desc: '+35% de dano na primeira rodada.', ef: { primeiro: 0.35 } }, fim: { nome: 'O Último Capítulo', icone: '📓', desc: '+30% em quem tem menos de 35% da paciência.', ef: { execucao: 0.3 } },
  raiva: { nome: 'Raiva: Guia Prático', icone: '📕', desc: '+35% de dano de quem está com menos de 35%.', ef: { raiva: 0.35 } }, camomila: { nome: 'Chá de Camomila, vol. 2', icone: '📗', desc: 'Recupera 2,5% por rodada.', ef: { regen: 0.025 } },
  eco: { nome: 'Caderno de Eco Eco', icone: '📒', desc: '12% de chance de repetir o golpe.', ef: { eco: 0.12 } }, fenix: { nome: 'A Galinha Imortal', icone: '📙', desc: 'Uma vez por luta, cada um levanta sozinho com 30%.', ef: { fenix: true }, unico: true },
  poupanca: { nome: 'Poupança Verde', icone: '📘', desc: '+35% de folhas nesta subida.', folhas: 0.35 }, altar: { nome: 'Dívida do Travesseiro', icone: '🛏️', desc: '-10% de paciência máxima até o fim da subida.', ef: { hpPct: -0.1 }, oculto: true }, garimpo: { nome: 'Garimpo sem Sujar a Mão', icone: '📒', desc: 'Itens saem com mais raridade.', sorte: 1 },
  contrato: { nome: 'Contrato em Letra Miúda', icone: '📜', desc: '+30% de dano, mas -12% de defesa.', ef: { atkPct: 0.3, def: -0.12 }, risco: true }, dieta: { nome: 'A Dieta da Torre', icone: '📜', desc: '+16% de crítico, mas -12% de paciência.', ef: { crit: 0.16, hpPct: -0.12 }, risco: true },
  pressa: { nome: 'Leitura Dinâmica', icone: '📜', desc: '+18% de dano e +20% de Zoom, mas -10% de tempo para desviar.', ef: { atkPct: 0.18, zoom: 0.05, janela: -0.1 }, risco: true }
};
export function sortearLivros(r, jaTem = [], q = 3) { return r.varios(Object.keys(LIVROS).filter(k => !LIVROS[k].oculto && !(LIVROS[k].unico && jaTem.includes(k))), q); }

// ================= NPCs =================
const NOMES_M = ['Jurandir', 'Valdomiro', 'Osvaldo', 'Edinilson', 'Gilberto', 'Wanderley', 'Clodoaldo', 'Seu Neném', 'Ademir', 'Rogerinho'], NOMES_F = ['Cleusa', 'Marlene', 'Dona Zica', 'Rosângela', 'Ivonete', 'Tia Neuza', 'Lurdinha', 'Creuza'];
const APELIDOS = ['das Chaves', 'do Terceiro Andar', 'da Horta', 'do Elevador Quebrado', 'da Goteira', 'do Balde', 'da Senha Errada', 'do Corredor', 'da Planta Baixa', 'do Subsolo'];
const POVO = [['bebado', 'm'], ['morador_rua', 'm'], ['tio_amendoim', 'm'], ['dona_cida', 'f'], ['seu_nonato', 'm'], ['filosofo_augusta', 'm'], ['peao', 'm'], ['dona_neide', 'f'], ['genival', 'm'], ['dona_rute', 'f'], ['moca_bombom', 'f'], ['marreteiro', 'm'], ['seu_valvula', 'm'], ['shirley', 'f'],
  ['orc_croche', 'm', ['Tonhão do Crochê', 'Orc Abelardo', 'Vovô Orc']], ['cogumelinho', 'm', ['Cogumelinho Perdido', 'Chapeuzinho Fungo']], ['robo_marmita', 'm', ['Robô Marmita', 'Marmitex 3000']], ['bruxa', 'f', ['Bruxa do Condomínio', 'Bruxa do 302']], ['camomilo', 'm', ['Irmão Camomilo']], ['perpetua', 'f', ['Dona Perpétua']], ['alho', 'm', ['Alho, Cozinheiro de Folga']]];
const JEITOS = {
  apressado: ['Rápido, rápido, que o andar muda às oito!', 'Já foi? Já foi. Tchau.'], sincero: ['Eu vou ser honesto: eu moro aqui e não recomendo.', 'Boa sorte. Eu não apostaria em vocês, mas boa sorte.'], perdido: ['Oi! Vocês sabem onde é a saída? Eu entrei para usar o banheiro.', 'Se acharem um banheiro, me avisem.'],
  mistico: ['Eu sonhei com vocês. Vocês estavam mais magros.', 'O sonho acaba aqui. Literalmente, eu acordei nessa parte.'], fofoqueiro: ['Vocês viram o Filipo? Dizem que a coroa dele é de EVA.', 'Não fui eu que contei, hein!'], cansado: ['(suspira) Mais gente subindo. Todo dia mais gente subindo.', 'Se virem uma cadeira aí em cima, tragam.']
};
// Cada oferta vira uma escolha na tela. `torre.js` sabe cumprir cada uma.
const OFERTAS = {
  troca: 'Me dá um item da torre que eu te dou outro, melhor. Confia.', aposta: 'Cara ou coroa? Se ganhar, leva um item bom. Se perder, eu fico com as folhas.', mestre: 'Eu sei um golpe que ninguém ensina. Tem motivo.',
  curandeira: 'Senta aí que eu faço um chá. É de graça para um de vocês. Para todos, tem um precinho.', vendedor: 'Tenho uma peça só. Uma. Olha que beleza.', pacto: 'Eu te dou uma coisa muito boa. Só quero um pouquinho da sua paciência em troca.'
};
export function gerarNpc(r, andar) {
  const [sprite, g, proprios] = r.peso(POVO.map(p => [p, p[2] ? 2.2 : 1])), jeito = r.um(Object.keys(JEITOS)), oferta = r.um(Object.keys(OFERTAS)), suspeito = r.chance(0.16);
  return { nome: proprios ? r.um(proprios) : `${r.um(g === 'f' ? NOMES_F : NOMES_M)} ${r.um(APELIDOS)}`, sprite, jeito, oferta, suspeito, abre: JEITOS[jeito][0] + (suspeito ? ' (tem uma folhinha verde no dente)' : ''), fala: OFERTAS[oferta], fecha: JEITOS[jeito][1] };
}

// ================= andar inteiro =================
export const SALAS = 3; // duas portas à escolha e o guardião
export const PORTAS = {
  luta: { nome: 'Briga', icone: '⚔️', desc: 'Folhas, XP e chance de item.' }, forte: { nome: 'Briga feia', icone: '💀', desc: 'Um inimigo de elite. Item garantido.' }, npc: { nome: 'Tem alguém aí', icone: '❓', desc: 'Uma pessoa. Ou quase.' },
  tesouro: { nome: 'Baú verde', icone: '🎁', desc: 'Item de graça. Alguns baús mordem.' }, cozinha: { nome: 'Cozinha', icone: '🍲', desc: 'Recupera 35% da paciência do grupo.' }, livro: { nome: 'Página solta', icone: '📖', desc: 'Um golpe novo para alguém do grupo.' },
  altar: { nome: 'Altar do Travesseiro', icone: '🛏️', desc: 'Um lendário por 10% da paciência máxima da subida.' }, sonho: { nome: 'Sonho Estranho', icone: '💤', desc: 'Um livro a mais. O grupo acorda com 20% menos de paciência.' },
  guardiao: { nome: 'Guardião do andar', icone: '👹', desc: 'A escada está atrás dele.' }, chefe: { nome: 'Chefe', icone: '👑', desc: 'Encha a paciência antes de entrar.' }
};
export const ehChefe = a => a % 5 === 0;
export function gerarAndar(semente, andar, noite = false) {
  const r = sorteador(semear(semente, noite ? 'noite' : 'andar', andar)), regra = andar === 1 ? 'jardim' : r.um(Object.keys(REGRAS_ANDAR)), portas = [];
  for (let sala = 0; sala < SALAS - 1; sala++) {
    const outras = [['forte', andar >= 2 ? 3 : 1], ['npc', 4], ['tesouro', 2], ['cozinha', sala ? 3 : 1.5], ['livro', 2.5], ...(noite ? [['altar', 1.6], ['sonho', 2]] : [])], tipos = ['luta'];
    while (tipos.length < 3) tipos.push(r.peso(outras.filter(([t]) => !tipos.includes(t))));
    portas.push(tipos.map((tipo, i) => ({ tipo, semente: semear(semente, andar, sala, i) })));
  }
  portas.push([{ tipo: ehChefe(andar) ? 'chefe' : 'guardiao', semente: semear(semente, andar, 'fim') }]);
  // Do andar 3 em diante, às vezes o Dono está fazendo a ronda. O grupo sabe o andar, mas não a sala.
  const dono = andar >= 3 && r.chance(noite ? 0.3 : 0.38) ? r.entre(0, SALAS - 2) : null;
  return { regra, portas, dono, regraNoite: noite ? r.um(Object.keys(REGRAS_NOITE)) : null };
}
// Quem está atrás de uma porta de briga. A mesma porta mostra e entrega os mesmos inimigos.
// `andar` é o que está escrito na porta; `nv`, a força dele (de noite, NOITE a mais).
export function gerarGrupo(porta, andar, regra = 'jardim', noite = false, lugar = null) {
  const piso = andar; if (noite) andar += NOITE; const r = sorteador(porta.semente), id = i => `t_${porta.semente.toString(36)}_${i}`, especial = !!REGRAS_ANDAR[regra]?.especial;
  if (porta.tipo === 'chefe' && piso % 10 && r.chance(CHEFE_DA_CASA[lugar] ? 0.3 : piso === 5 ? 0.75 : 0.5)) return gerarColosso(r, andar, id);
  if (porta.tipo === 'chefe') return [piso % 10 === 0 ? (noite ? gerarFilipoNoturno : gerarFilipo)(r, andar, { id: id(0) }) : { ...gerarChefe(r, andar, { id: id(0), lugar }), ...(noite ? { skin: 'sombra', aura: '#8f6cff' } : {}) }];
  if (porta.tipo === 'guardiao' || porta.tipo === 'forte') { const g = gerarInimigo(r, andar, { id: id(0), elite: true, noite, lugar, parte: porta.tipo === 'guardiao' ? 1.15 : 1 }), ajuda = r.chance(noite ? 0.75 : 0.5) ? [gerarInimigo(r, andar, { id: id(1), parte: noite ? 0.5 : 0.42, mods: 0, noite, lugar, evitar: [g.sprite] })] : []; if (ajuda.length) g.hp = Math.round(g.hp * 0.86); return [g, ...ajuda]; }
  const q = r.peso([[1, 2], [2, 4], [3, 3]]), parte = { 1: 1.45, 2: 0.86, 3: 0.64 }[q], grupo = [];
  for (let i = 0; i < q; i++) grupo.push(gerarInimigo(r, andar, { id: id(i), parte, noite, lugar, evitar: grupo.map(g => g.sprite), especial: especial && i === 0 }));
  return grupo;
}
export { BICHOS };
export const nomeTipo = t => NOME_TIPO[t] || t;
