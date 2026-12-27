// O Filipo desce pela fumaça para zoar a turma no meio do andar, apostar e contar, em pedaços, a história do narguilé.
// Tudo o que é fala fica nas tabelas de cima. `masmorra.js` só avisa quando entrou sala nova e quando uma luta acabou.
//
// t.d.filipo = { veio, parte, vistas: [] } fica entre subidas • run.zoa = motivo do dia • run.aposta = { id }
// run.mapa.visitas = quantas vezes ele já apareceu neste andar
const R = 'rodrigo', O = 'octaviano', D = 'danilo', L = 'lusga', M = 'muriludo', P = 'pradola', Z = 'zelington', C = 'cinegrafista', F = 'filipo', N = 'narrador';

const CHEGADA = [
  [N, 'A fumaça do canto da sala se junta, tosse sozinha e vira o Filipo.'],
  [F, 'Aháá! Achou que ia passear no meu prédio sem falar comigo?'],
  [D, 'É FANTASMA! É FANTASMA DE POCHETE!', 'danilo_medroso'], [O, 'É o Filipo. Só que de fumaça.', 'octaviano_nervoso'],
  [R, 'Holograma. Rapaz, esse filme tem dinheiro.', 'convencido'],
  [F, 'Eu mando a fumaça na frente porque o joelho não deixa eu descer escada. (tosse) Vou estar de olho em vocês.']
];

// A história do narguilé: uma parte por andar, na ordem, em quantas subidas forem precisas.
export const NARGUILE = [
  [
    [F, 'Gordão, lembra daquele narguilé azul? O da casa antiga.'], [R, 'Lembro. Que Deus o tenha. Eu tinha dado até nome.', 'confuso'],
    [F, 'E você lembra quem quebrou?'], [R, 'O Carlitos. Todo mundo sabe que foi o Carlitos.', 'convencido'],
    [F, 'O Carlitos... (tosse, mas é risada) É. O Carlitos.'], [O, 'Filipo. Não começa.', 'octaviano_nervoso'], [F, 'Eu? Eu não falei nada! Até o próximo andar.']
  ], [
    [F, 'Voltei. Onde eu parei? No Carlitos.'], [R, 'Três meses jurando que não foi ele. Achei até feio.'],
    [F, 'E se eu te disser que ele jurava porque não foi mesmo?'], [R, 'Aí tem um mistério. Eu gosto de mistério.', 'convencido'],
    [F, 'Tinha mais gente na sala naquela noite, Gordão. Gente que levantou pra buscar carvão e voltou andando de lado.'],
    [L, 'Eu acabei de lembrar que não lembro de nada.', 'lusga_nervoso'], [N, 'O Filipo pisca um olho. A fumaça pisca o outro.']
  ], [
    [F, 'Foi o JERECÚ.'], [R, 'O Jerecú? Aquele menino é um doce.', 'confuso'],
    [F, 'O doce tropeçou no tapete, abraçou o narguilé e os dois foram pro chão. Só um levantou inteiro.'], [N, 'O Gordão pensa um pouco.'],
    [R, 'E o tapete, ficou bem?'], [F, 'O TAPE... Gordão, o Jerecú quebrou e você culpou o CARLITOS!'], [R, 'Então o Carlitos é um ótimo ator. Ficou com uma cara de inocente perfeita.', 'convencido']
  ], [
    [F, 'O Jerecú não dormiu naquela noite. Culpa. Ficou olhando pro teto até as três da manhã.'], [M, 'Eu também não durmo depois de quebrar coisa. Fico com fome.', 'murilo_nervoso'],
    [F, 'Aí ele fez um depósito. Duzentos contos. “É pro Gordão comprar outro. Diz que fui eu e pede desculpa.”'], [R, 'Poh, que rapaz correto! E por que ele não me falou?'],
    [F, 'Ele falou. Pra mim.'], [R, 'E você?'], [N, 'O Filipo tosse por onze segundos, sem tirar os olhos do Gordão.'], [F, 'Olha a hora! Eu tenho uma samambaia no fogo.']
  ], [
    [F, 'Está bem. Vou falar de uma vez. O depósito caiu na MINHA conta.'], [R, 'E você me passou.'], [F, 'Não.'], [R, 'Mas ia passar.'], [F, 'Também não. Virou terra vegetal, dois vasos e esta pochete.'],
    [O, 'A gente te AVISOU, Rodrigo! Todo mundo soube! Todo mundo te falou!', 'octaviano_nervoso'], [D, 'Eu falei com todas as letras que ele era um arr...', 'danilo_meme'], [F, 'COF! COF! COOOF!'],
    [N, 'O celular do Gordão vibra. É o grupo inteiro, ao mesmo tempo: “A GENTE AVISOU”.'],
    [N, 'O Gordão para. O sorriso sai do rosto. Pela primeira vez em oito capítulos, ele não diz nada. Um segundo. Dois. Três.'],
    [R, 'Duzentos contos... O Carlitos... Eu não chamei o Carlitos pro churrasco.', 'confuso'], [N, 'Quatro. Cinco.'],
    [R, 'QUE ROTEIRO, MERMÃO! Eu ACREDITEI! O vilão roubou o narguilé do mocinho! Arrepiou até a canela!', 'convencido'], [F, 'Não é roteiro! Eu estou CONFESSANDO!'],
    [R, 'Isso, não sai do personagem!', 'convencido'], [C, 'Peguei a cara dele. Vai pro trailer.', 'camera_rindo'], [F, 'Eu roubei o cara e ele me ELOGIOU. Eu odeio esse prédio.']
  ]
];

// Zoação conforme o que a turma andou fazendo; `geral` serve sempre. Cada linha só repete depois que todas passaram.
const ZOA = {
  fuga: [
    [[F, 'Eu vi vocês correndo. Eu vi a barriga chegando depois.'], [R, 'Cena de perseguição. Faltou só o carro.', 'convencido']],
    [[F, 'Fugiram! Anota aí, Cleitovisque: FU-GI-RAM.'], [N, 'De muito longe, lá embaixo: “Anotado.”']]
  ],
  caiu: [
    [[F, 'Aquele que deitou na última briga está bem? Eu perguntei só pra rir.'], [R, 'Foi queda de ator. Rolou no final, você viu?', 'convencido']],
    [[F, 'Olha, chão a gente tem de sobra. Podem usar à vontade.'], [D, 'O chão daqui é até confortável.', 'danilo_sommelier']]
  ],
  cansados: [
    [[F, 'Vocês estão com uma cara... Querem uma cadeira? Não tem.'], [R, 'Maquiagem de cansaço. Duas horas na cadeira pra fazer isso.', 'convencido']],
    [[F, 'O grupo todo ofegante no terceiro corredor! E olha que quem tosse aqui sou EU.'], [L, 'Ele tem um ponto.', 'lusga_nervoso']]
  ],
  voltou: [
    [[F, 'De novo? Eu troquei a fechadura por causa de vocês.'], [R, 'A porta estava aberta.'], [F, 'Porque eu perdi a CHAVE!']],
    [[F, 'Da última vez vocês desceram rápido, hein? De elevador. Empilhados.'], [O, 'Foi estratégico.', 'octaviano_manipulador']]
  ],
  geral: [
    [[F, 'Vocês pisaram na minha hortelã. Eu senti daqui.'], [M, 'Pisei não. Comi.', 'murilo_rindo']],
    [[F, 'O condomínio deste andar vence hoje. (tosse) Eu aceito folha.'], [O, 'Eu aceito nota fiscal.', 'octaviano_manipulador'], [N, 'O Filipo some antes de responder.']],
    [[F, 'Sabe quantos degraus faltam?'], [R, 'Quantos?'], [F, 'Eu ia perguntar pra vocês. Perdi a conta quando construí.']],
    [[F, 'Eu tenho uma gangue de bicicleta. Vocês têm o quê?'], [R, 'Um gato e um violão.', 'convencido'], [F, '...Tá, essa foi boa.']],
    [[F, 'Eu saí do grupo e ninguém me ligou!'], [O, 'A gente ligou. Você atendeu com o relógio.', 'octaviano_nervoso'], [N, 'O Filipo olha o pulso, desconfiado.']],
    [[F, 'Ô, Gordão, sua barriga chegou no andar antes de você.'], [R, 'Ela tem contrato separado.', 'convencido']],
    [[F, 'Vocês sabiam que planta escuta? A samambaia do corredor me contou tudo.'], [Z, 'Contou de mim?', 'zel_nervoso'], [F, 'Principalmente de você.']],
    [[F, 'Se cuidem no próximo corredor. Eu encerei. (tosse) De maldade.'], [P, 'Chão brilhando desse jeito, dá até pra me ver.', 'pradoca_galante']]
  ]
};

// Apostas: valem para a próxima luta. `ganhou(u)` recebe o resumo dela.
const APOSTAS = {
  inteiro: { pede: 'Aposto que na próxima briga alguém de vocês deita no chão.', regra: 'Vença a próxima luta sem ninguém cair.', ganhou: u => u.caidos === 0 },
  rapido: { pede: 'Vocês demoram demais pra brigar. Aposto que não ganham a próxima em cinco rodadas.', regra: 'Vença a próxima luta em até 5 rodadas.', ganhou: u => u.rodadas <= 5 },
  nota: { pede: 'Aposto que a próxima briga de vocês não passa de nota C. E eu sou generoso.', regra: 'Vença a próxima luta com nota A ou S.', ganhou: u => ['S', 'A'].includes(u.nota) }
};
const GANHOU = [[[F, 'Foi sorte! (tosse) Foi SORTE! Toma aqui, conta aí, e não olha pra mim.']], [[F, 'Eu apostei contra e torci a favor. Não contem pra ninguém.'], [R, 'Bastidor bom é assim.', 'convencido']]];
const PERDEU = [[[F, 'HA! Ha! (tosse) Ha! Passa pra cá. Vou comprar um vaso com o nome de vocês.']], [[F, 'Eu avisei. Eu moro aqui, eu sei onde o chão é duro.'], [R, 'Fica com o troco, mermão. Atuou muito.', 'convencido']]];

const um = l => l[Math.floor(Math.random() * l.length)];
const memoria = t => (t.d.filipo ||= { veio: false, parte: 0, vistas: [] });
const valor = t => 12 + 3 * t.nivel;

// Aparece no meio da fumaça, a uns passos do Gordão, e some do mesmo jeito.
function aparecer(j) {
  const m = j.mapa, X = j.jogador.x * m.w, Y = j.jogador.y * m.h; let onde = null;
  for (const raio of [96, 74, 120, 56]) for (const g of [0, 180, -35, 215, 35, 145, -90, 90]) {
    if (onde) break; const a = g * Math.PI / 180, x = X + Math.cos(a) * raio, y = Y + Math.sin(a) * raio; let livre = true;
    for (let k = 1; k <= 6 && livre; k++) livre = !m.solido?.(X + (x - X) * k / 6, Y + (y - Y) * k / 6); if (livre) onde = [x, y];
  }
  const [x, y] = onde || [X, Y - 40], n = j.criarNpc({ id: F, x: x / m.w, y: y / m.h, tipo: 'visita', interactable: false, semRotulo: true, altura: 84, direcao: { x: X - x, y: Y - y } });
  fumaca(j, n); j.npcs.push(n); j.jogador.direcao = { x: x - X, y: y - Y }; j.audio?.beep?.(180, 0.22, 'sine', 0.07); return n;
}
const fumaca = (j, n) => j.fumacas.push({ x: n.x, y: n.y, inicio: performance.now(), duracao: 1300, tamanho: 96 });
async function visita(t, fale, falas, depois) {
  const j = t.jogo, n = aparecer(j); await j.cutscene.aguardar(420);
  try { await fale(t, falas); if (depois) await depois(); } finally { fumaca(j, n); j.npcs = j.npcs.filter(p => p !== n); }
}

function zoacao(t) {
  const f = memoria(t), r = t.run, cansados = t.rpg.d.ativos.reduce((s, m) => s + t.rpg.vida(m), 0) / t.rpg.d.ativos.length < 0.45;
  const motivo = r.zoa || (cansados ? 'cansados' : (r.voltas || (r.andar === r.inicio && t.d.subidas > 1)) && !r.zoouVolta ? 'voltou' : 'geral'); r.zoa = null; if (motivo === 'voltou') r.zoouVolta = true;
  let l = ZOA[motivo].map((_, i) => `${motivo}${i}`).filter(k => !f.vistas.includes(k)); if (!l.length) { f.vistas = f.vistas.filter(k => !k.startsWith(motivo)); l = ZOA[motivo].map((_, i) => `${motivo}${i}`); }
  const k = um(l); f.vistas.push(k); return ZOA[motivo][+k.slice(motivo.length)];
}
// Qual visita cabe agora? A primeira do andar conta história; a segunda aposta ou só provoca.
export function querVisitar(t) {
  const q = t.run.mapa, n = q.salas.length, v = q.visitas || 0; if (t.run.andar % 10 === 0) return false;
  return v === 0 ? n >= 3 : v === 1 && n >= 6;
}
export async function visitar(t, fale, escolher) {
  const q = t.run.mapa, f = memoria(t), v = q.visitas || 0; q.visitas = v + 1;
  if (!f.veio) { f.veio = true; t.salvar(); return visita(t, fale, CHEGADA); }
  if (v === 0 && f.parte < NARGUILE.length) {
    const p = NARGUILE[f.parte]; f.parte++; t.salvar();
    return visita(t, fale, p, f.parte === NARGUILE.length ? async () => { t.run.dado = (t.run.dado || 0) + 1; t.jogo.mostrarAviso(`História do narguilé completa: +${t.ganhar(40)} 🍃 e +1 no dado`, 4600); t.salvar(); } : null);
  }
  const resta = t.jogo.npcs.some(n => n.mob);
  if (v === 1 && resta && !t.run.aposta && Math.random() < 0.7) {
    const id = um(Object.keys(APOSTAS)), a = APOSTAS[id], vale = valor(t);
    return visita(t, fale, [[F, a.pede]], async () => {
      const i = await escolher(t, F, `${a.regra} Vale ${vale} 🍃. Se perder, são ${Math.min(t.d.folhas, Math.round(vale / 2))} do bolso de vocês.`, ['Apostado', 'Hoje não'], 'Filipo');
      if (i === 0) { t.run.aposta = { id }; t.salvar(); await fale(t, [[R, 'Fechado. Pode deixar a pochete aberta.', 'convencido']]); t.jogo.mostrarAviso(`🤝 Aposta: ${a.regra}`, 4600); } else await fale(t, [[F, 'Medo. Eu também teria.']]);
    });
  }
  t.salvar(); return visita(t, fale, zoacao(t));
}
// Depois de cada luta: paga ou cobra a aposta e guarda o assunto da próxima zoação.
export async function depoisDaLuta(t, res, fale) {
  const r = t.run; if (!r) return; const u = r.ultima; r.ultima = null; if (res === 'fuga') r.zoa = 'fuga'; else if (u?.caidos) r.zoa = 'caiu';
  if (!r.aposta) return; const ganhou = res !== 'fuga' && !!u && APOSTAS[r.aposta.id].ganhou(u), vale = valor(t); r.aposta = null;
  if (ganhou) { const v = t.ganhar(vale); await visita(t, fale, um(GANHOU)); t.jogo.audio?.moeda?.(); t.jogo.mostrarAviso(`🤝 Aposta ganha: +${v} 🍃`, 3800); }
  else { const v = Math.min(t.d.folhas, Math.round(vale / 2)); t.d.folhas -= v; await visita(t, fale, um(PERDEU)); t.jogo.mostrarAviso(`🤝 Aposta perdida: -${v} 🍃`, 3800); }
  t.salvar();
}

// Quem ouviu a história inteira e venceu o Filipo recebe a dívida de volta. Em parcelas.
export async function pagarParcela(t) {
  const f = memoria(t); if (f.parte < NARGUILE.length) return; f.parcelas = (f.parcelas || 0) + 1; const falta = 200 - f.parcelas * 2; if (falta < 0) return;
  const l = f.parcelas === 1 ? [[F, 'Gordão. Sobre os duzentos contos do narguilé... (abre a pochete) Toma. É a primeira parcela.'], [R, 'Dois contos?'], [F, `Faltam ${falta}. Eu sou um homem de palavra.`], [R, 'Até o cachê do vilão é cenográfico. Adorei.', 'convencido']]
    : [[F, `Parcela ${f.parcelas}. Dois contos. Faltam ${falta}.`], [R, 'Continuidade perfeita, mermão.', 'convencido']];
  for (const [quem, texto, expr] of l) await t.contar(quem, texto, expr); t.jogo.recompensar?.({ contos: 2 }); t.salvar();
}
