// Textos dos minijogos de conversa. Para ter mais variedade, acrescente linhas.
//
// Cada cena é [situação, melhor resposta, resposta mais ou menos, resposta ruim]. Na tela as três saem embaralhadas.
// `reage` tem o que a outra pessoa responde: [melhor, mais ou menos, ruim, deixou no vácuo].
export const CONVERSAS = {
  piada: { quem: 'inimigo', dica: 'Escolha o final mais infame. Quanto pior, melhor.', icone: '🎤', cenas: [
    ['“É pavê...”', '“...ou é pra comê?”', '“...de chocolate.”', '“...com morango. Fim.”'],
    ['“O que o tomate foi fazer no banco?”', '“Tirar extrato.”', '“Abrir uma conta.”', '“Tomate não vai ao banco.”'],
    ['“Por que o livro de matemática vive triste?”', '“Porque tem muitos problemas.”', '“Porque ninguém lê.”', '“Livro não tem sentimento.”'],
    ['“O que o zero disse para o oito?”', '“Bonito cinto.”', '“Oi, oito.”', '“Nada. É um número.”'],
    ['“Qual é o doce preferido do átomo?”', '“Pé de molécula.”', '“Brigadeiro.”', '“Átomo não come.”'],
    ['“O que o pato disse para a pata?”', '“Vem quá.”', '“Bom dia, pata.”', '“Quack. Em inglês.”'],
    ['“Qual é o cúmulo da rapidez?”', '“Trancar a gaveta com a chave dentro.”', '“Correr bastante.”', '“Não sei. Alguém sabe?”'],
    ['“Por que a planta não vai ao médico?”', '“Porque lá só tem médico de plantão.”', '“Porque ela não anda.”', '“Porque é cara a consulta.”'],
    ['“O que é um pontinho amarelo no céu?”', '“Um yellowcóptero.”', '“O sol.”', '“Um defeito na sua vista.”'],
    ['“Qual é o rei dos queijos?”', '“O reiqueijão.”', '“O parmesão.”', '“Queijo não tem monarquia.”']
  ], reage: [['Não... NÃO... HAHAHA!', 'Eu odeio que eu ri.', 'Vou contar no trabalho. Droga.'], ['Heh. Médio.', 'Essa eu esperava.'], ['...', 'Isso nem é piada.', 'Alguém tossiu lá no fundo.'], ['E o final? Cadê o FINAL?']] },
  cantada: { quem: 'inimigo', dica: 'Repare no jeito dele e mande a cantada certa.', icone: '👀', cenas: [
    ['Ele ajeita o cabelo no reflexo do vidro.', 'Esse cabelo tem agenda?', 'Você vem sempre aqui?', 'Tem um negócio no seu dente.'],
    ['Está agarrado numa prancheta, todo sério.', 'Me inclui nessa lista?', 'Bonita prancheta.', 'Isso aí é golpe, né?'],
    ['Suspirou duas vezes. Dia longo.', 'Descansa. Bate em mim amanhã.', 'Dia puxado, né?', 'Nossa, que olheira.'],
    ['Está olhando para o céu.', 'Procurando de onde você caiu?', 'Vai chover, hein.', 'Cuidado com o pombo.'],
    ['Está tremendo de frio.', 'Cabem dois neste moletom.', 'Esfriou, né?', 'Eu tô ótimo.'],
    ['Acabou de tropeçar.', 'Já caiu por mim? Tão rápido?', 'Machucou?', 'Filmou isso, câmera?'],
    ['Passou perfume demais.', 'Esse cheiro é perfume ou destino?', 'Cheiroso.', 'Isso é desinfetante?'],
    ['Está comendo uma coxinha.', 'Queria ser essa coxinha.', 'Bom apetite.', 'Me dá um pedaço?'],
    ['Cantarola baixinho, de olho fechado.', 'Pronto, essa música virou nossa.', 'Boa voz.', 'Desafinou no refrão.'],
    ['Está bravo, de braço cruzado.', 'Bravo assim, eu fico mais um pouco.', 'Calma, campeão.', 'Relaxa essa cara aí.'],
    ['Não para de olhar o celular.', 'Se for mensagem minha, a resposta é sim.', 'Está sem sinal?', 'Que tela rachada, hein.'],
    ['Está de sapato novo.', 'Sapato desses é para dançar comigo.', 'Sapato bonito.', 'Um está desamarrado. Os dois, aliás.']
  ], reage: [['É... é comigo?', 'Ninguém nunca me disse isso.', 'Para. Continua.', 'Eu trouxe até flor agora.'], ['Ah. Obrigado, eu acho.', 'Hum. Sei.', 'É... tá bom.'], ['Oi?!', 'Que falta de educação.', 'Não. Só não.'], ['Ele ia falar alguma coisa?']] },
  conselho: { quem: 'aliado', dica: 'Escute o amigo e escolha o conselho que ajuda de verdade.', icone: '💭', cenas: [
    ['Mandei “oi sumida” às três da manhã.', 'Guarda o celular e bebe uma água.', 'Acontece, irmão.', 'Manda outro. Com figurinha.'],
    ['Ela visualizou e não respondeu.', 'Vai viver. Ela sabe o seu número.', 'Deve estar ocupada.', 'Manda dezessete áudios.'],
    ['Eu apanhei de um panfleteiro.', 'Todo mundo já apanhou de um. Levanta.', 'Doeu muito?', 'Está tudo filmado, inclusive.'],
    ['Gastei o aluguel em figurinha.', 'Vende as repetidas. São todas.', 'Mês que vem melhora.', 'Qual faltou? Eu tenho.'],
    ['Acho que ninguém me escuta.', 'Eu escuto. Fala do começo.', 'Hã?', 'Desculpa, eu estava no celular.'],
    ['Faz uma semana que eu não durmo.', 'Café só até as quatro. Combinado?', 'Conta carneiro.', 'Dorme quem perdeu.'],
    ['Quero largar tudo e abrir um food truck.', 'Testa num domingo antes.', 'Sonhar é bom.', 'Vende o carro e vai.'],
    ['Voltei a falar com a ex.', 'Você ficou bem? Então responde isso.', 'Boa sorte.', 'Chama ela para a briga.'],
    ['Meu joelho está fazendo barulho.', 'Senta cinco minutos. Eu seguro aqui.', 'O meu também.', 'Grava, isso dá uma música.'],
    ['Esqueci o aniversário da minha mãe.', 'Liga agora. A briga espera.', 'Ela perdoa.', 'Fala que era surpresa.'],
    ['Eu só atrapalho essa turma.', 'A gente só veio até aqui com você.', 'Atrapalha pouco.', 'Quer que eu faça uma enquete?'],
    ['Comprei um curso de ficar rico.', 'Pede o reembolso. São sete dias.', 'E aprendeu?', 'Me passa o link.']
  ], reage: [['Poxa. Precisava ouvir isso.', 'Você devia cobrar por isso.', 'Já estou melhor. Sério.'], ['Valeu, eu acho.', 'É. Pode ser.'], ['Piorou. Como é que piorou?', 'Eu falei sério, tá?', 'Vou perguntar para outro.'], ['Você dormiu?']] },
  harmonizar: { quem: 'aliado', dica: 'Qual cerveja combina com esse prato?', icone: '🍽️', cenas: [
    ['Torresmo salgado, estalando.', 'Pilsen bem gelada', 'IPA', 'Cerveja quente do carro'],
    ['Hambúrguer com muito cheddar.', 'IPA amarga, que corta a gordura', 'Pilsen', 'Suco de caixinha'],
    ['Brownie com calda.', 'Stout, que lembra café', 'Weiss', 'Litrão de ontem'],
    ['Saladinha leve, de dieta.', 'Weiss, leve e de trigo', 'Pilsen', 'Stout de 12%'],
    ['Feijoada completa.', 'Dunkel escura e encorpada', 'Pilsen', 'Chope de morango'],
    ['Peixe frito na beira da praia.', 'Witbier com casca de laranja', 'IPA', 'Café frio'],
    ['Pastel de feira às oito da manhã.', 'Pilsen no copo americano', 'Weiss', 'Vinho de garrafão'],
    ['Queijo forte, daqueles que fedem.', 'Barley wine, forte igual', 'Stout', 'Água com gás'],
    ['Linguiça apimentada demais.', 'Weiss, que apaga o fogo', 'Pilsen', 'Pinga com pimenta'],
    ['Pudim de leite da sogra.', 'Stout doce', 'Dunkel', 'IPA de limão']
  ], reage: [['Meu Deus. Combinou.', 'Senti até a música subir.', 'Agora eu entendi o malte.'], ['Desce bem.', 'Está boa, ué.'], ['Isso é uma ofensa ao prato.', 'Meu dente travou.'], ['Esquentou. Obrigado por nada.']] },
  consulta: { quem: 'aliado', dica: 'Diga o que o paciente precisa ouvir. Com cara de médico.', icone: '🤒', cenas: [
    ['Doutor, dói quando eu faço assim.', 'Então não faz assim. Próximo!', 'Respira fundo.', 'Faz de novo, eu não vi.'],
    ['Estou vendo dois de você.', 'O da esquerda é o médico. Confia.', 'Pisca bastante.', 'São três. Olha direito.'],
    ['Doutor, eu vou morrer?', 'Hoje não. Hoje tem luta.', 'Todo mundo vai, um dia.', 'Pagou a consulta?'],
    ['Meu braço dormiu.', 'Deixa ele descansar, usa o outro.', 'Balança um pouco.', 'Canta para o outro dormir também.'],
    ['É grave?', 'Grave é a fila lá fora. Você está ótimo.', 'Mais ou menos.', 'Nunca vi nada igual.'],
    ['O senhor é médico mesmo?', 'Olha o jaleco. Jaleco não mente.', 'Quase.', 'Quem te contou?'],
    ['Estou com calor e com frio.', 'É o corpo negociando. Já fecha acordo.', 'Tira um casaco.', 'Escolhe um dos dois.'],
    ['Tomei o remédio errado.', 'Era farinha. Os dois eram.', 'Bebe água.', 'Qual? O azul?! Ih...'],
    ['Ouço um apito no ouvido.', 'É o juiz. Pode levantar, acabou a falta.', 'Eu também.', 'Eu não ouço nada. Faz tempo.']
  ], reage: [['Já me sinto melhor, doutor!', 'Que alívio. Quanto eu devo?', 'O senhor é um gênio.'], ['Tá... obrigado.', 'Só isso?'], ['Quero uma segunda opinião.', 'Posso ver o seu diploma?'], ['Doutor? Doutor?!']] },
  repente: { quem: 'inimigo', dica: 'Feche a rima. Tem que rimar e tem que doer.', icone: '🎻', cenas: [
    ['Você chegou fazendo cena, valentão...', '...e tropeçou no próprio cordão!', '...igual pão com requeijão!', '...e agora está triste.'],
    ['Esse seu golpe foi tão fraco, meu amigo...', '...que eu cochilei no meio do perigo!', '...que parece um umbigo!', '...que eu nem percebi.'],
    ['Sua cara feia não me assusta nem um dia...', '...assusta mais a conta da padaria!', '...bom dia, boa tarde, tia!', '...porque eu sou corajoso.'],
    ['Você fala, fala, fala sem parar...', '...e até o seu eco pediu para descansar!', '...peixe mora no mar!', '...fica quieto, por favor.'],
    ['Quem te viu chegar pensou que era alguém...', '...olhou de perto e não viu ninguém!', '...trem, trem, trem!', '...importante.'],
    ['Trouxe a turma toda para me bater...', '...e só trouxe gente para correr!', '...lê, lê, lê, lê, lê!', '...que covardia.'],
    ['Seu penteado custou bem baratinho...', '...foi um pombo que fez, com carinho!', '...passarinho no ninho!', '...né? Dá para ver.'],
    ['Eu canto na calçada, canto no portão...', '...e até o portão tem mais emoção que você, irmão!', '...macarrão, feijão, mamão!', '...e na garagem também.']
  ], reage: [['Essa doeu, e rimou!', 'Vou contar para a minha mãe.', 'Bis. Não! Quer dizer... bis.'], ['Rimou, mas eu não entendi.', 'E o que tem a ver?'], ['Cadê a rima?', 'Nem rimou!'], ['Esqueceu a letra?']] },
  legenda: { quem: 'inimigo', dica: 'Escolha a legenda mais ERRADA possível.', icone: '🎞️', cenas: [
    ['EU VOU ACABAR COM VOCÊS!', '[Ele convida todos para a festa]', '[Ele grita]', '[Eu vou acabar com vocês]'],
    ['NINGUÉM SAI DAQUI!', '[Ele pergunta onde é o banheiro]', '[Música tensa]', '[Ninguém sai daqui]'],
    ['VOCÊS NÃO SABEM COM QUEM MEXERAM!', '[Ele esqueceu o próprio nome]', '[Barulho de vento]', '[Ele está bravo]'],
    ['PREPAREM-SE PARA APANHAR!', '[Ele elogia o cabelo de todos]', '[Passos ao longe]', '[Ele ameaça o grupo]'],
    ['ISSO É UMA AMEAÇA!', '[Isto é um pedido de casamento]', '[Cachorro late]', '[Isso é uma ameaça]'],
    ['EU TREINEI ANOS PARA ISSO!', '[Ele nunca treinou. Nem hoje]', '[Aplausos]', '[Ele treinou muito]']
  ], reage: [['EU NÃO DISSE ISSO!', 'Quem escreveu isso?!', 'Tira! Tira a legenda!'], ['Tá, mas e a minha fala?', 'Podia ser pior.'], ['Pronto, traduziu certinho.', 'Obrigado pela acessibilidade.'], ['Está sem legenda?']] },
  manchete: { quem: 'inimigo', dica: 'Qual manchete vende mais revista?', icone: '🗞️', cenas: [
    ['Ele escorregou numa casca de banana.', 'BANANA PEDE DESCULPAS: “FOI ELE”', 'HOMEM CAI NA RUA', 'Piso molhado exige atenção'],
    ['Ele está de camisa ao contrário.', 'NOVA MODA? ESTILISTAS CHORAM', 'CAMISA DO AVESSO', 'Dicas para lavar roupa'],
    ['Ele perdeu para um gato.', 'GATO DÁ ENTREVISTA: “FOI FÁCIL”', 'GATO GANHA LUTA', 'Conheça as raças de gato'],
    ['Ele comeu sozinho o bolo da firma.', 'EXCLUSIVO: O BOLO ERA DO CHEFE', 'BOLO SOME NO TRABALHO', 'Receita: bolo de fubá'],
    ['Ele chora vendo comercial.', 'DURÃO DESABA COM PROPAGANDA DE BANCO', 'HOMEM SE EMOCIONA', 'Banco lança campanha']
  ], reage: [['Minha MÃE assina essa revista!', 'Quanto para não sair isso?', 'Página DUPLA?!'], ['Podia ser pior.', 'Saiu pequeno, pelo menos.'], ['Ninguém vai ler isso.', 'Essa eu até recorto.'], ['Perderam o fechamento.']] },
  final: { quem: 'inimigo', dica: 'Escolha o final mais dramático.', icone: '📺', cenas: [
    ['A mocinha abre a carta e descobre que...', '...ela é o próprio gêmeo dela!', '...ele viajou.', '...a conta de luz subiu.'],
    ['No altar, alguém grita da porta:', '“ESSE CASAMENTO É DO MEU PAI!”', '“Parem o casamento!”', '“De quem é o carro prata?”'],
    ['O vilão tira a máscara e é...', '...o cachorro da família!', '...o mordomo.', '...o vilão, sem máscara.'],
    ['Ela acorda do coma e diz:', '“Quem trocou a minha sogra?”', '“Onde estou?”', '“Que horas são?”'],
    ['A cena final mostra o casal...', '...descobrindo que é tudo novela!', '...na praia.', '...no cartório, na fila, com senha.'],
    ['O testamento é lido em voz alta:', '“Deixo tudo para quem me matou.”', '“Deixo tudo para a Lurdes.”', '“Deixo as dívidas em ordem.”']
  ], reage: [['NÃO ACREDITO! NÃO ACREDITO!', 'Eu sabia! Eu disse para a minha tia!', 'Vou precisar de um lenço.'], ['Previsível, mas chorei.', 'É... bonito.'], ['Era para isso que eu esperei meses?', 'Muda de canal.'], ['Caiu o sinal bem no final!']] }
};

// Frases que o jogador interrompe. A palavra com * é a hora certa de apertar.
export const CORTES = {
  papagaio: ['Currupaco! Ele falou que não tem medo de nada, mas ele *DORME de luz acesa e...', 'Louro quer biscoito! Louro sabe onde ele *ESCONDEU o dinheiro do lanche e...', 'Currupaco! Ontem ele disse para a mãe que *CHOROU no filme do cachorro e...', 'Louro ouviu tudo! No banho ele canta *AXÉ e faz a coreografia...'],
  venda: ['Patrão, um minutinho só, é uma pesquisa e o senhor ganha um *CURSO grátis de...', 'Olha, eu não vendo nada, eu só ofereço uma *PROMOÇÃO única que...', 'Amigão, conhece a palavra do *CONSÓRCIO contemplado em...', 'Fica tranquilo que é rápido, assina aqui a *TAXA simbólica de...', 'Chefia, é só hoje, três pelo preço de *CINCO e ainda leva...', 'Moço, com todo respeito, o senhor já pensou em *INVESTIR no meu...', 'Meu querido, você foi sorteado para *PAGAR apenas o frete...', 'Oi, tudo bem? Posso falar um pouco da *RIFA que eu mesmo...'],
  pausa: ['Agora vocês vão ver o que acontece com quem mexe *COMIGO e com a minha...', 'Eu treinei a vida inteira para dizer uma *FRASE de efeito que...', 'O meu plano é muito simples, primeiro eu *VOU até ali e...', 'Prestem atenção que eu só vou explicar *UMA vez, então...'],
  acao: ['Silêncio no estúdio... luz... câmera... *AÇÃO! Corta! Não, pera...', 'Todo mundo no lugar? Som? Gravando? *AÇÃO! Quem riu?', 'Cena doze, take quarenta. Atenção... *AÇÃO! De novo!'],
  cachorro: ['Gente... atrás de você... é um... *CACHORRO! Ali! Correndo!', 'Eu não queria te assustar... mas tem um *CACHORRO! Enorme! Atrás!', 'Calma. Não se mexe. Ele tá olhando. *CORRE! É um pinscher!'],
  discurso: ['Pessoal, eu sei que está difícil, mas a gente é *TIME, e time que é time...', 'Lá fora ninguém acredita na gente, aqui dentro a gente *GANHA, e quem não...']
};

// O que aparece tentando enganar enquanto o certo é ficar quieto. O último é o sinal de verdade.
export const SILENCIOS = {
  licenca: { sinal: 'PODE!', icone: '🧛', falsos: ['OI?', 'QUEM É VOCÊ?', 'QUE CAPA LINDA', 'ESPERA AÍ', 'DEIXA EU PENSAR', 'DÓI?'], dica: 'Vampiro educado espera o convite. Só morda no “PODE!”.', falhou: 'Sem licença, não. Que vergonha.' },
  documentario: { sinal: 'CORTA!', icone: '🎬', falsos: ['PODE FALAR!', 'APERTA!', 'AGORA?', 'ATENDE O CELULAR', 'ESPIRRA!', 'PERGUNTA A HORA'], dica: 'Documentário sobre silêncio: não aperte NADA até o “CORTA!”.', falhou: 'SHHH! Estragou a cena.' },
  paisagem: { sinal: 'DESISTO!', icone: '🗿', falsos: ['EI, GORDÃO!', 'OLHA PRA MIM!', 'TÁ ME OUVINDO?', 'SEU CADARÇO!', 'TEM COXINHA AQUI!', 'CÊ É SURDO?'], dica: 'Não reaja a nada. Só aperte quando ele falar “DESISTO!”.', falhou: 'Você olhou. Era tudo que ele queria.' },
  escondida: { sinal: 'FLAGRA!', icone: '🪴', falsos: ['QUEM ESTÁ AÍ?', 'QUE VASO FEIO', 'ELE OLHOU...', 'QUASE...', 'AINDA NÃO'], dica: 'Fique parado dentro do vaso. Só dispare no “FLAGRA!”.', falhou: 'O vaso espirrou.' },
  narracao: { sinal: 'GRAVANDO', icone: '🎙️', falsos: ['TESTANDO...', 'SOM? SOM?', 'PASSOU MOTO', 'QUASE LÁ', 'ALGUÉM TOSSIU'], dica: 'Espere o silêncio. Comece a narrar só no “GRAVANDO”.', falhou: 'Entrou no meio da moto.' },
  relogio: { sinal: '05:00', icone: '⏰', falsos: ['04:12', '04:37', '04:55', '04:58', '04:59'], dica: 'Miar às 04:59 não tem graça. Aperte às 05:00 em ponto.', falhou: 'Cedo demais. Ele virou para o lado e dormiu.' },
  telhado: { sinal: 'PULA!', icone: '🌙', falsos: ['...', 'ELE OLHOU PRA CIMA', '...', 'UM PASSO', 'MAIS PERTO...'], dica: 'Espere ele passar bem embaixo. Só pule no “PULA!”.', falhou: 'Pulou na lixeira.' }
};
