# Braulios — Capítulos 1 a 7

RPG de comédia 2D em Canvas, CSS e JavaScript puro, sem build nem frameworks. Capítulo 1: casa e clínica. Capítulo 2: mapa da cidade, Avenida da Oz, bar e pátio dos fundos. Capítulo 3: a Rua Augusta e o calçadão dentro do galpão. Capítulo 4: Avenida da Arena, com Five Kings, estádio, bar country e shopping. Capítulo 5: o Casarão. Capítulo 6: Centro de São Paulo, Galeria do Barulho, Hotline e Laje da Bia. Capítulo 7: o churrasco na Braulios, a revelação e a premiação.

**A história:** é tudo um filme do Octaviano. Todo mundo sabe, menos o Gordão. Em cada capítulo ele tem uma chance de descobrir (a “ficha”), e a ficha nunca cai.

## Como rodar

Na pasta do projeto, inicie um servidor estático:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. Como o capítulo é carregado com `fetch`, use um servidor HTTP em vez de abrir `index.html` via `file://`.

## Controles

- **PC:** WASD ou setas andam; E ou Espaço interage; I abre o menu do grupo; Esc ou P pausa (e pula cutscene); M muda o áudio. Na luta: números escolhem o golpe, setas trocam o alvo, Q troca quem age.
- **Celular:** direcional analógico à esquerda e botão dourado à direita, que muda de nome conforme o que está perto. O botão de duas barras pausa, e o Voltar do aparelho também. Na luta, a tela inteira serve de botão para desviar.

## Onde mexer

| Quero mudar... | Arquivo |
|---|---|
| Golpes, itens, preços, habilidades, adversários, lojas, missões | `js/dados.js` |
| Fechaduras: dificuldade, falas e desenho | `js/fechadura.js` (`FECHADURAS`, `MAOS`, `FALAS`) |
| O que está trancado na torre e o que tem nas salas | `js/trancas.js` |
| Prêmio com escolha da torre: o que aparece, chances e textos | `js/premios.js` (`OUTROS`, `GOSTO`, `ABRE`) |
| Desenho dos itens da torre | `ferramentas/arte/itens.js` (abra `itens.html` num servidor local); a ordem fica em `js/itens_torre.js` |
| Chão, paredes e objetos do templo e do cemitério | `ferramentas/arte/quadros.py` e `ferramentas/arte/objetos3.js` |
| Quais lugares a torre sorteia | `temaDo` e `sortearLugares` em `js/masmorra_mapa.js`, `LUGARES` em `js/masmorra_arte.js` |
| Compor ou refazer as músicas próprias | `ferramentas/musicas/faixas.py` |
| Desenho dos ingredientes | `js/ingredientes.js` |
| Desenho dos pratos | `js/comida_arte.js` (21 primeiros) e `js/pratos_arte.js` (os outros 57) |
| Árvore de habilidades: ramos, custos e golpes novos | `js/habilidades.js` |
| Papéis (builds) da torre, golpes deles e prateleiras | `js/builds.js` |
| Como se conquista um papel: páginas, ensaio e segunda parte | `js/papeis.js` |
| Minijogo de cada golpe e quem tem o nome gritado (`GRITA`) | `js/jogos.js` |
| Frases dos minijogos de conversa, corte e silêncio | `js/jogos_falas.js` |
| Golpes especiais dos chefes, estados e dificuldade | `js/especiais.js` |
| Falas, escolhas e cenas de um capítulo | `data/cap1.json` a `data/cap7.json` |
| Eventos aleatórios, vendedor, fonte, pesca, caramelo | `data/mundo.json` |
| De quanto em quanto tempo vem um evento | `FREQUENCIAS` em `js/eventos.js` (`passos` andados e `pausa` em segundos) |
| Aba Guia, símbolos da rua e nomes curtos do mapa | `js/guia.js` |
| Regras da luta (crítico, esquiva, zoom, combo) | `REGRAS` em `js/battle.js` |
| Cutscenes: falas, câmera, atores, cartazes dos chefes | `data/cinema.json` (formato na seção Cutscenes) |
| Capa, menu, resumo do capítulo, claquete e pausa | `js/inicio.js` |
| Resumos “Anteriormente em Braulios” e sinopses | `RESUMOS` e `SINOPSES` em `js/main.js` |
| Minigames | `js/minigames.js` (caps. 1 a 4) e `js/minigames_noite.js` (caps. 5 e 6) |
| Telas de luta, menu, loja e casa | `js/telas.js` |
| Folhas de personagem (que quadro é de quem) | `FOLHAS` em `js/sprites.js` |
| Prompts de arte | `PROMPTS_GEMINI.md` (caps. 1 a 3) e `PROMPTS_CAPITULOS_4_A_6.md`. Músicas: `PROMPTS_MUSICAS.md` |

**Trocou ou criou arte?** Rode `python3 ferramentas/gerar_leve.py`. Ele refaz `assets/leve`, as versões que o celular baixa (26 MB em vez de 166 MB).

**Vai publicar?** Suba o número de `?v=54` em `index.html` e `js/*.js` e a `VERSAO` em `js/imagens.js`, todos iguais. Sem isso, quem já jogou pode continuar com a versão antiga guardada no navegador.

Roteiro, mapas, personagens, falas, cutscenes e paletas ficam nos arquivos de `data/`. Os sprites do mapa são recortados automaticamente de `assets/personagens.png`; os retratos vêm de `assets/expressoes.png`. O áudio chiptune e os efeitos são sintetizados pela Web Audio API. Para conferir o recorte transparente dos sprites, abra `http://localhost:8000/?debug=sprites`; `?debug=1` mostra colisões (vermelho, com o nome do objeto), piso (azul), porta (amarelo), pés dos personagens (rosa) e áreas de interação (verde). Com `?direto=1` o jogo pula a capa, a claquete e a espera do resumo; `?cenas=todas` libera a galeria de cutscenes inteira.

## Música

As músicas gravadas ficam em `assets/musicas` e são ligadas em `js/musicas.js`: cena ou luta, arquivo, duração da volta e volume. Cada luta escolhe a faixa pelo lugar (`LUTAS` em `js/musicas.js`): rua, Oz, Casarão ou Centro. Luta com `musica` própria (chefes: `boss`, de videogame, ou `rei`, gravada) toca a dela. Cena sem gravação toca a versão de videogame, de `js/audio.js`. A música abaixa sozinha durante as falas.

`abafada: 900` numa entrada de `MUSICAS` corta o agudo, como som do outro lado da parede. O passeio no Bar da Oz, no Casarão, na Galeria, no Hotline e no estádio usa a música de luta do lugar abafada; quando a briga começa, a mesma faixa abre sem recomeçar.

As sete da masmorra (`biblioteca`, `horta`, `ciclofaixa`, `jardim`, `refugio`, `luta_torre`, `luta_chefe`) são compostas em código: `python3 ferramentas/musicas/faixas.py horta` grava o MP3 em `/tmp/mus`. Precisa de numpy, scipy e ffmpeg.

## Mapa de colisão

Cada cena em `data/cap1.json` tem `walkableRegions` (piso) e `colliders` (objetos), em frações de 0 a 1 do cenário. A colisão usa só os pés do personagem (`PES` em `js/game.js`), então desenhe o retângulo do objeto do topo visível até a base que toca o chão.

As posições são frações do tamanho da imagem: se trocar um fundo por outro com **proporção diferente**, todas as colisões e posições daquela cena precisam ser refeitas.

Para paredes na diagonal, troque `x/y/w/h` por `pontos`, uma lista de `[x, y]` em volta do objeto (veja `overworld` em `data/cap2.json`). Vale em `colliders` e em `frente`.

`frente` lista os objetos altos (postes, orelhão, narguilé) que cobrem quem passa por trás. Cada um tem o retângulo da arte e `base`, a altura em que ele toca o chão.

## Portas

Ninguém troca de cena só por encostar: toda porta de `doors` mostra "[E] ..." e espera o botão. Campos:

- `x`, `y`, `w`, `h`: área em que o aviso aparece; `label`: texto do aviso
- `proximaCena` (com `spawn` opcional), `destino` (outro ponto da mesma cena), `previewTitle` ou `"concluir": true`; sem nenhum deles ela não faz nada
- `requerFlags` e `avisoTrancada`: trancada até o jogador ter as flags

## Depois de resolvido

`feito: [flag, rótulo]` em um NPC ou objeto troca o aviso quando a flag já foi conquistada. Ex.: a parede da laje passa a dizer “Admirar as duas TVs”.

## Conversas que acabam

Em `npcs` e `props`, `conversas` é uma lista de etapas. Vale a última cujas flags em `requer` já foram conquistadas. Cada etapa tem `falas` (uma cena por vez que o jogador aperta E) e `encerrar`, a despedida. Depois dela o personagem não fala mais, até uma nova etapa ser liberada.

## Quem aparece e quando

`requerFlag` faz um NPC ou objeto existir só depois de uma flag; `ateFlag` faz sumir depois dela. `escuro` marca um cômodo sem luz: preto visto de fora (`luzFlag` liga a luzinha em volta do Rodrigo, `acesoFlag` acende tudo).

Flags principais do capítulo 2: `ozQuestApresentada` (falou com o dono), `gangueDerrotada` e `chaveBanheiro` (venceu o boss), `banheiroAberto`, `daniloResgatado`.

## Progresso salvo

Cada capítulo guarda o próprio progresso em `caps[n]` (`flags`, `conversas`, `cena`, `rpg`). Recomeçar um capítulo devolve o grupo como ele terminou o anterior. Saves da versão com pontos são convertidos sozinhos: pontos viram XP e contos.

Ao sair pela pausa, o jogo guarda a cena e a posição exata (`ultimo`), e o botão Continuar volta para lá. Luta, minigame e conversa no meio não ficam salvos: volta para antes deles. `cenas` guarda as cutscenes já vistas.

## Grupo, XP e casa

Até 4 ativos (`MAX_GRUPO`). Só o Gordão é fixo (`fixo: true` em `MEMBROS`). O Cinegrafista filma de fora: entra na luta como `apoio`, age uma vez por rodada sem gastar a vez de ninguém e não pode ser atingido. No capítulo 8 ele entra para a turma (`rpg.d.camera`) e passa a poder ocupar uma vaga; fora dela, continua filmando. `PELO_GRUPO`, em `battle.js`, ajusta vida e força dos inimigos da cidade pelo tamanho do grupo. Quem entra com o grupo cheio vai para o sofá, e a troca é na casa do Gordão, ação `hub`. A paciência não volta sozinha depois da luta: coma, compre lanche ou descanse em casa.

## O que se vê nas lutas da torre
`js/clima.js` desenha o evento do andar (chuva, névoa, teatro...), os estados no corpo de cada um e os golpes especiais. Ele não muda nenhuma conta.
- Evento novo: uma linha em `REGRAS_ANDAR` ou `REGRAS_NOITE` (`js/gerador.js`), uma função com o mesmo nome em `FUNDO` ou `FRENTE` e o texto curto em `CURTO`.
- Golpe especial novo: uma linha em `js/especiais.js` e uma função com o mesmo nome em `GOLPE`. `abreSi: 1` deixa quem bateu de guarda aberta na rodada seguinte (Tosse Real).

## Ruas grandes (Vila da Saideira, Rua Augusta e Avenida da Arena)

- `js/ruas.js` desenha as ruas montadas por peças (`assets/v33/*.webp`). `js/vila.js`, `js/augusta.js` e `js/arena.js` dizem onde fica cada coisa.
- A Rua Augusta tem duas versões. A grande (2880x1620) é a padrão; a clássica volta em **Opções > Rua Augusta**. Falas e lojas são as mesmas nas duas e continuam em `data/cap3.json`. A missão "A vez do 107", os segredos e os três moradores só existem na grande.
- A Avenida da Arena também tem duas versões. A grande (3360x1620) é a padrão; a clássica volta em **Opções > Avenida da Arena**. As falas da história continuam em `data/cap4.json`. A missão "O banco de reservas" (depois de vencer o Rei), os dois segredos, a Leda e o Bira só existem na grande.
- Para trocar uma peça de arte, salve outro arquivo com o mesmo nome em `assets/v33/` (fundo transparente ou magenta).
- Moradores (`elza`, `neco`, `iara`, `leda`, `bira`...): três quadros de 190x190 lado a lado (parado, segundo gesto, retrato). `leda.webp` e `bira.webp` são provisórios, recoloridos de bonecos do jogo.

## Torre do Filipo (capítulo 8, versões 30 a 32)

Fim de jogo em formato de roguelike. Cada subida é sorteada por código, sem IA.

- **`js/gerador.js`**: tudo que é sorteado. Não mexe em tela nem em save, então roda no Node. Parte de uma semente: a mesma semente gera a mesma torre. Para ter mais variedade, acrescente linhas às tabelas:
  - `BASES_ITEM`, `AFIXOS` e `PODERES`: itens (base + efeitos, com raridade de Comum a Lendário)
  - `BASES_INIMIGO`, `PAPEIS` e `MODIFICADORES`: inimigos (base + papel + modificadores como “com Capacete” ou “que Brota de Novo”)
  - `SUBSTANTIVO` e `EFEITO_GOLPE`: golpes novos • `LIVROS`: bênçãos da subida • `REGRAS_ANDAR`: regra de cada andar
  - `POVO`, `JEITOS` e `OFERTAS`: NPCs • `CHEFES` e `gerarFilipo`: chefes (andares 5, 10, 15...)
- **Dificuldade**: constante `K` no começo de `js/gerador.js` (`hp` e `dano` do andar 1, `ghp` e `gdano` quanto cresce por andar)
- **`js/torre.js`**: a subida, o baú, a carteira de folhas e a loja do Cleitovisque. **`js/torre_telas.js`**: as telas
- **Andar** = 2 salas com três portas à escolha + guardião. Depois de cada andar o grupo volta à biblioteca, que é segura
- **Queda**: perde os itens da torre que estão com o grupo e metade das folhas da subida. O que está no baú fica. Equipamento da cidade nunca se perde
- **Melhorias permanentes** (folhas 🍃): espaço no baú (de 2 a 12, preço e andar mínimo em `ESPACOS_BAU`), marmita, carteirinha e aula de reforço
- **Colossos** (`COLOSSOS` e `gerarColosso`): corpo + três partes com vida própria. `precisa` diz de qual parte cada especial depende. A arte tem 4 camadas de 640x640 lado a lado: corpo, cabeça, braço-escudo e braço forte
- **Dono da Torre** (`gerarDono`): invade lutas comuns do andar 3 em diante. A vida dele fica em `save.torre.dono`
- **Itens lacrados** (`LACRES`, `gerarLacrado` e `abrirLacrado`): só mostram o que são quando o Cleitovisque abre
- **Estados novos**: erva-daninha, enraizado, mofado e marcado (`js/especiais.js`)
- **Save**: `save.torre`. Recomeçar o capítulo 8 zera a subida em andamento, mas mantém baú, folhas e recorde
- Os textos da história ficam em `data/cap8.json`, na chave `torre`
- A arte é provisória. Prompts em `PROMPTS_TORRE.md`

### Versão 32: provas, noite e visuais

- `js/provas.js`: as oito provas do quadro da biblioteca, as relíquias (itens únicos que crescem com o andar) e os golpes únicos. `regra` liga as condições que a luta conhece: `semItens`, `semRepetir`, `forca`, `contra`, `limite`, `cura`. `peso` ajusta vida e força deles.
- Torre Noturna: abre depois de vencer o Filipo. `NOITE` (em `gerador.js`) diz quantos andares mais forte ela é, `REGRAS_NOITE` tem a segunda regra de cada andar, e `gerarFilipoNoturno` tem a segunda forma (`forma2`).
- `js/skins.js`: visuais feitos por código. Trocam as cores da roupa e desenham capa, asas ou chapéu por cima do boneco. Ficam em `save.visual` e valem em todos os capítulos. Se a arte de um personagem mudar, confira as faixas de cor dele.
- Bichos: `torre_bichos1.png` e `torre_bichos2.png`. Em `BASES_INIMIGO`, o último número é o peso no sorteio.

## Combate

### Versão 29: luta com estratégia

- **Um minijogo por pessoa** (`comando` e `jeito` em `MEMBROS`): Gordão marretada (faixa dourada), Cinegrafista foco (anel), Octaviano decoreba (setas que somem), Danilo colarinho (servir e parar), Lusga ritmo (notas na linha), Murilo mastigada (toque rápido), Pradoca dois cortes, Zelington sintonia (segurar o ponteiro com ◀ ▶) e Gato bote (esperar o “!”). Golpe com `comando: 'nenhum'` não tem minijogo. A habilidade com `facil` deixa o minijogo de quem a tem mais fácil. O treino do capítulo 1 continua com a barra
- **Golpes especiais** (`js/especiais.js`): chefes e mini-chefes têm `especiais: { fase1: [...], fase2: [...] }`. O especial é avisado uma rodada antes, com balão roxo ⚠️ e uma barra roxa embaixo da vida. Tirar `quebra` (parte da vida máxima) nessa rodada corta o golpe; atordoar, Água Benta, Chinelo e Laço ajudam. Na fase 2 (fúria) eles avisam a cada 2 rodadas
- **Estados** (`ESTADOS`): queimado, zonzo, chorando, preso, praga e encanto. Itens e golpes com `limpa` tiram; equipamentos com `imune` protegem
- **Efeitos de equipamento** em `ef`: `contra` (ex.: `{ vampiro: 0.35 }` com `familia: 'vampiro'` no adversário), `imune`, `antiSuga`, `resisteSom`, `roubaVida`, `queima`, `zoomCrit`, `reduzArea`, `sorte`, `encantaCrit`, `espinhos`, `interrompe`, `quebraEscudo`, `coragemInicial`
- **Mochila**: o primeiro item de cada rodada não gasta a vez. Itens com `arremesso` vão no adversário (Água Benta)
- **Nota da luta** (C, B, A, S) pelo dano levado, quem caiu, esquivas perfeitas, especiais cortados e rodadas (`REGRAS.par`). A nota S dá +30% de XP e contos e a A, +15%; S e A em luta forte rendem um item. Primeira vitória contra um chefe dá +1 ponto de malandragem; equipamento de chefe aparece como troféu
- **Dificuldade** em Opções: Tranquila, Normal ou Pesada (`DIFICULDADE` em `js/especiais.js`)
- `js/especiais.js` fica fora de `dados.js` porque as ferramentas de equilíbrio refazem partes de `dados.js`

Cada ativo age uma vez por rodada; depois vêm os ataques e a esquiva. Em `INIMIGOS`:

- `hp`, `dano`, `ataques` (golpes por rodada), `janela` (ms para desviar), `aviso` (espera mínima e máxima), `ritmo` (velocidade da barra)
- `fraco` e `resiste`: tipos de golpe que doem mais (x1,4) ou menos (x0,6)
- `finta` (chance de falso sinal), `area` (chance de acertar todos), `tropeco` (chance de perder a vez)
- `furia`, `carimba` (chance de amaldiçoar: faz perder a vez), `burocracia` (escudo que só lábia, música ou crítico derrubam)
- Na ação `batalha`, `boss` é o id do chefe ou `'todos'`, para duplas em que é preciso derrubar as duas
- `xp`, `contos`, `drop: [item, chance]`
- `forca` (1 comum, 2 forte, 3 mini-chefe, 4 chefe) e `nivel`: o que aparece na etiqueta da abordagem e no topo da luta
- `rua: true`: adversário de rua, fica mais forte conforme o capítulo (`FORCA_CAPITULO`), e não conforme o nível do grupo. Subir de nível sempre deixa o jogo mais fácil

Com 3 ou 4 no grupo, quem apareceria sozinho chama os ajudantes de `TURMAS`, e a vida é dividida entre eles. Chefe continua sozinho.

Desde a versão 21, em `INIMIGOS`:

- `encanto`: `{chance, imunes, ...}`, usado pela Madame Sú. Quem leva o golpe perde a próxima vez, menos os `imunes`. O golpe Conselho de Amigo limpa
- `suga`: parte do dano que vira vida para o adversário (vampiros)
- `loop`: o Conde repete os mesmos alvos toda rodada. Um crítico de Música ou Chiado risca o disco e atordoa

Desde a versão 20:

- **Intenção:** `planejar()` decide os ataques no começo da rodada e o balão mostra em quem. Atordoar ou derrubar cancela; `guarda` puxa todos os golpes de alvo único
- **Deu Moral!:** crítico na fraqueza dá uma ação extra, uma vez por rodada. O Zoom Dramático não conta
- **Pagou Mico:** golpe `fraco` em quem resiste dá um ataque a mais ao adversário, uma vez por rodada
- **Enjoo:** quem tem `forca` 2 ou mais passa a resistir à fraqueza depois de `REGRAS.enjoaCom` acertos, por `REGRAS.enjoaPor` rodadas (a atual conta)
- `focar()` faz o zoom da câmera e a pausa curta. Desliga sozinho para quem pede menos movimento no aparelho

Perdeu: acorda em casa sem 25% dos contos, ou paga para tentar de novo na hora. Cada derrota deixa o chefe 10% mais cansado, até 3 vezes. A vitória é salva no instante em que o adversário cai, antes de qualquer tela.

No NPC, `raioVisao` é a distância em que ele aborda, e `encontro` tem `fala`, `opcoes` e `desvio` (chance de escapar, de 0 a 1).

## Ações de cena

Além de `fala`, `mover_npc`, `set_flag`, `trocar_cena` e companhia:

- `escolha`: `{personagem, texto, opcoes: [{texto, nota, se, acoes}]}`
- `se`: `{flag, entao, senao}`. Condições: `flag`, `!flag`, `item:coxinha`, `contos:20`, `ativo:danilo`
- `sortear`: `{opcoes: [{peso, acoes}]}`
- `batalha`: `{inimigos, titulo, boss, vitoria, flagsVitoria, aleatorio, fugir, treino}`
- `minigame`: `{id, venceu, perfeito, perdeu, depois}` com `trono`, `sinuca`, `danca`, `pesca`, `hamburguer`, `touro`, `cantada`, `cofre`, `duelo` (`arg`: `tubo` ou `conde`) ou `antena` (`arg`: 1 ou 2). Perder deixa a próxima tentativa mais fácil
- `premio` e `premio_unico` (`xp`, `contos`, `item`, `qtd`), `tirar_item`, `curar`, `cansar`, `loja`, `hub`, `entrar_grupo`, `aviso`

- `cinema`: `{id}` toca uma cutscene de `data/cinema.json`
- `ficha`: `{chave, titulo, provas, opcoes: [{texto, fala}], maximo}`. O Gordão quase descobre o filme: cada prova sobe o medidor, e a conclusão dele zera tudo. Marca a flag `ficha_<chave>`
- `panorama`: passeia a câmera pelo cenário na primeira visita

## Cutscenes

Cada cena de `data/cinema.json` tem `titulo`, `capitulo`, `icone`, `musica`, `filtro` (`vhs` ou `noite`) e uma lista de `planos`. Com `escondida: true` ela não entra na galeria. Em cada plano:

- `fundo`: nome do arquivo em `assets/`; `de` e `ate`: `[x, y, zoom]` do começo e do fim da câmera; `camera`: duração em ms
- `atores`: `{id, x, y, alt, dir, silhueta}`, com `x` e `y` em fração do cenário
- `falas`: `{q, t, e}` = quem fala, texto e expressão. Sem `q`, é o narrador
- `letreiro`, `luzes`, `sombra`, `som`, `hora` (relógio da fita)
- `objetos`: imagens soltas em cima do cenário, como a estatueta; `flashes: true`: fotógrafos
- `tipo: "retrato"` é o close no rosto (`quem`, `expressao`, `zoom`)
- `tipo: "chat"` mostra o grupo de mensagens (`msgs`); `tipo: "mesa"` risca os `nomes` na mesa

`cartazes` é a apresentação de cada chefe, mostrada só na primeira luta contra ele.

## Arte nova no cenário

- `escala` na cena: tamanho dos personagens naquele cenário
- `remendos`: pedaço de imagem que aparece quando uma flag muda (as TVs ligadas da laje, a redoma sem o pão)
- `seFora` em um NPC: ele só aparece parado na cena se não estiver andando com o grupo
- `todosPresentes` na cena: tira o “(áudio no grupo)” de quem não está no grupo
- `marca` em um objeto: onde fica o símbolo, quando não é em cima dele

## Novo capítulo

Crie `data/cap8.json` e acrescente o 8 em `CAPITULOS`, em `js/main.js`, e em `FOLHAS_CAPITULO`, em `js/sprites.js`. Do 2 em diante, o capítulo herda a cidade: `cap2.json` é a base, `mundo.json` é o comum e cada capítulo seguinte só acrescenta ou troca (NPC ou objeto com o mesmo `id` é atualizado). Veja `cap3.json`: `abertura`, `fimFlag`, `conclusao` e `cenas`.

## Versão 54: na torre, a luta segue sem o Gordão

- Se o Gordão cair numa luta da torre ou das provas dela, o resto do grupo continua lutando. A derrota só vem quando ninguém fica de pé, ou quando acaba o tempo de uma prova.
- Na história a regra continua: sem o Gordão, a luta acaba.

## Versão 53: roupas novas com mais detalhe

- **Pradoca, Deus Grego** foi redesenhado: sem capuz, cabelo à mostra, braços de fora, toga de cetim presa num ombro só, faixa dourada larga, barrado grego, sandália e coroa de louros dourados.
- **As outras seis roupas da versão 52 ganharam detalhe**: Danilo Sem Braço (faixa de pano, medalha gravada, taça nas costas), Octaviano Peruano (poncho de tear completo, zampoña legível, lhamas no gorro), Bochecha da Vila (âncora, pirulito no bolso, laço de bolinha), Lusga Palhaço (cachos em caracol, babado duplo, flor, remendo e sapato vermelho), Capitão Murilo (dragonas, talabarte, garfo na bainha, botas) e Vampiro Zelington (jabô de renda, morcego bordado na capa, faixa com nó, sola vermelha).
- Só desenho: golpes, árvores e gravações continuam iguais.

## Versão 52: a torre com arte nova, sete papéis da turma e fome que pesa

- **Inimigos da torre animados** (`assets/luta`, `js/torre_arte.js`, recortados por `ferramentas/torre/recorta.py`): 29, com pose de preparar, bater e apanhar. Filipo tem oito poses e senta no chão quando perde.
- **Oito inimigos e dois chefes novos**: anjo, tenor, sino, pregador, zumbi, lápide, corvo e viúva moram no templo e no cemitério. O Grande Boldo e a Dona Finada mandam em cada um.
- **Gente nova** (`assets/gente`): moradores nos refúgios, na biblioteca e de visita nos andares, com conversa própria.
- **Sete papéis novos**: Bochecha da Vila, Octaviano Peruano, Danilo Sem Braço, Lusga Palhaço, Capitão Murilo, Pradoca Deus Grego e Vampiro Zelington. Cada um tem roupa em todos os quadros, um ramo próprio de habilidades e três golpes com minijogo.
- **Fome que faz diferença** (`FAIXAS` e `depoisDeLutar` em `js/comida.js`): cada luta gasta 6 da barriga (9 na forte e no guardião, 13 no chefe) e subir gasta 8. Barriga cheia dá +8% de força; com fome cai 12%, roncando 22% e vendo pastel 30%. No zero, cada luta ainda cansa a turma. Os números aparecem no canto da tela e no alto da luta. Tocar no medidor deixa comer um ingrediente cru.

## Versão 51: roupas dos papéis com arte detalhada e animada

- **28 roupas novas** (`assets/papeis`, `js/papeis_arte.js`). Cada papel da torre tem roupa desenhada em todos os quadros de andar, de lutar e em todas as expressões do retrato. Foram feitas por código, no mesmo tamanho de pixel dos bonecos (`ferramentas/papeis`).
- **Um detalhe animado por roupa** (`js/papeis_fx.js`): fumaça do Fumante, fogo no boné do Churrasco, notas e raios do Roqueiro, faixa ao vento do Lâminas, lanterna do Técnico, flash do Paparazzi, coruja que pisca no Documentarista e mais.
- **Cabeça de TV viva.** É a TV do modo história. O rosto na tela pisca, fica bravo ao atacar, feliz na vitória e com X nos olhos ao apanhar. Na luta, a tela mostra o canal da rodada; fora dela, troca de canal sozinha de vez em quando.
- Os cartões de papel no menu e a tela de papel conquistado também se mexem. Papel ainda não conquistado continua em silhueta.
- Se a imagem não baixar, a roupa simples da versão anterior entra no lugar. Quem pede menos movimento no aparelho vê as roupas paradas.

## Versão 50: habilidades de volta, papéis na torre e um minijogo para cada golpe

- **Árvore antiga de volta, e maior** (`js/habilidades.js`). Cada pessoa tem três ramos (o Gordão, quatro) com três habilidades que custam 1, 2 e 3 pontos. As antigas voltaram, e há 20 golpes novos. Os ramos se misturam à vontade.
- **Builds viraram papéis, só na torre** (`js/papeis.js`). Duas habilidades do ramo liberam a busca, cinco páginas completam o roteiro e um ensaio dá o papel. Página solta se perde na queda. Vencer um chefe vestindo o papel abre a segunda parte dele. Fora da torre não há papel nem roupa de papel.
- **Minijogo por golpe** (`js/jogos.js`). O minijogo era da pessoa e agora é do golpe (`DO_GOLPE`). São 19 tipos novos: conversa, segurar, olhar, silêncio, corta a fala, carimbo, alvos, roleta, pêndulo, batida, cadência, pedido, empilhar, bumerangue, brinde, dividir, frutas, cadarço e fios. Cura também tem minijogo.
- **Nome gritado só no golpe especial** (`GRITA`). O barulho escrito na tela aparece no crítico e no especial.
- **Balanceamento.** A história ficou na mesma força de antes das builds. A torre ganhou 6% de vida e de dano, e cresce mais um pouco por papel vestido (`peso`, em `js/papeis.js`).
- **Save antigo.** Os pontos voltam inteiros. Quem já tinha build começa com duas das cinco páginas dela.

## Versão 49

- **Andar de templo:** vitral que joga luz colorida no chão, órgão, altar do Grande Boldo, candelabros e um coral de fantasmas ensaiando. A música é um coral próprio.
- **Andar de cemitério:** cripta, lápides com recado, árvore seca, névoa e caixão com calculadora. A música é uma valsa macabra.
- Cada um tem bichos com nome e grito próprios, 2 missões, 2 acontecimentos, 2 salas secretas e gente nova: a Maestrina Odete e o Seu Fundo, o coveiro.
- Na torre, os andares 3 a 5 e 6 e 7 sorteiam entre horta, ciclofaixa, templo e cemitério. Quem ainda não viu um lugar novo tem preferência. Subida que já estava em andamento continua com os andares antigos.
- **Os 37 itens da torre têm desenho e movimento próprios** no lugar do emoji: o ovo pula da frigideira, o sino balança, a ficha gira. Raro brilha, épico solta faíscas, lendário e relíquia ganham raios. Os itens de saves antigos também mudam.
- Com “reduzir movimento” ligado no aparelho, os itens ficam parados.

## Versão 48

- **Prêmio com escolha na torre** (`js/premios.js`). Depois de luta forte, guardião, baú que morde e chefe, aparecem três prêmios e a turma leva um. Luta comum continua com prêmio direto.
- **Um dos três sempre combina com alguém do grupo:** com o caminho (build) da pessoa ou, sem caminho, com o tipo de golpe dela. A carta diz com quem e o que a pessoa usa hoje naquele espaço.
- O terceiro costuma ser uma ajuda: cura, lanches, ingredientes, garrafa, golpe novo, pacote lacrado ou +2 no dado. A cura aparece mais quando o grupo está mal. Chefe solta três itens, do raro para cima.
- Dá para pagar folhas e ver outros três, uma vez por prêmio, ou recusar tudo e levar folhas. A escolha fica no save.
- **Sete músicas novas:** casa, clínica, bar country, Centro, topo da torre, Feira do Rolo e Acampamento. Antes esses lugares repetiam a música de outro.
- **A música do lugar continua de onde parou** depois de uma luta. Na torre, ela segue tocando quando o andar seguinte tem o mesmo tema.

## Versão 47

- **Fechaduras.** Minigame novo, no estilo Skyrim: um grampo procura o ponto certo e o canivete gira o tambor. Perto do ponto ele gira mais; forçar no lugar errado gasta e quebra o grampo. São três desenhos: cadeado, porta e tetra (`js/fechadura.js`).
- **Pradoca é o especialista.** Com ele no grupo são 5 grampos em vez de 3, a área certa é maior e ele sente um clique ao passar devagar pelo ponto. Cada fechadura aberta treina a mão dele, em 5 níveis (`MAOS`).
- **Baús e salas trancadas nos andares da torre** (`js/trancas.js`). Cinco salas novas atrás da porta: Achados e Perdidos, Camarim, Despensa, Adega e Sala das Chaves. Errar nunca fecha o caminho: dá para abrir na força, com prêmio pior.
- **Treino** nas gavetas da estante da biblioteca, sem risco.

## Versão 46 — mais ingredientes, com desenho mais detalhado

- **Ingredientes redesenhados** (`js/ingredientes.js`): os 12 antigos e 10 novos, cada um inteiro e já cortado, com volume, textura, rosto e humor próprios. Eles são pintados em pixel mais fino que o cenário (`Cozinha.fino`), e a folha de cada um fica guardada no tamanho da tela.
- **Seis ingredientes comuns novos:** Batata Desconfiada, Cebola Dramática, Linguiça de Corda, Tilápia Encadernada, Queijo Rancoroso e Ovo de Gárgula. Cada família de bicho agora deixa cair um de dois ingredientes (`TAMBEM_CAI`, em `js/masmorra_falas.js`).
- **Quatro raros novos:** Massa Folheada (Livro Mordedor), Milho do Espantalho, Asinha de Morcego e Ossobuco Fitness (esqueleto).
- **57 receitas novas**, 78 no total, cada uma com desenho próprio (`js/pratos_arte.js`), efeito, lado ruim, jeito de fazer e cerveja.
- **Mais faca:** 6 dos 12 ingredientes comuns são cortados na tábua. Cortar cebola faz a turma chorar.
- **Bancada:** a grade se ajusta à quantidade de ingredientes e à tela. Depois do primeiro ingrediente, cada caixa mostra se a combinação é nova ou quantas estrelas ela já tem.
- **Gostos:** cada pessoa ama dois ingredientes e tem falas próprias para eles. O segundo ingrediente da família também alimenta os caminhos.
- **Confraria:** novo degrau com 40 receitas, que rende um ingrediente a mais por luta.

## Versão 45

A comida e a cerveja viraram o coração da torre. Regras em `js/comida.js`, desenhos em `js/comida_arte.js`, cozinha em `js/cozinha.js`, mesa, taverna e caderno em `js/banquete.js`.

- **Fome e sede**: dois medidores no canto da tela, só na torre explorada a pé (a subida rápida não tem). Lutar e subir esvazia a barriga; lutas longas dão sede. Com fome ou sede a turma bate e desvia pior. Comer resolve a barriga. A sede só passa na taverna.
- **Quatro jeitos de cozinhar**: panela, grelha (virar cada pedaço no ponto, dos dois lados), frigideira (aparar a comida no ar, com direito a flambar) e gelado. Também dá para cozinhar na cozinha de um andar.
- **Ingredientes raros** (`RAROS`): seis, soltos por tomates, cogumelos, slimes, mímicos, minotauro e dragão. Entram como tempero.
- **Cartão da receita**: nível do prato, o que ajuda, o que atrapalha, quem gosta, qual build ele alimenta e qual cerveja combina. Cada estrela conta para o nível (`DEGRAUS`, até o 5). A cerveja certa rende 25% a mais.
- **A janta**: a turma come junta, comenta, dá nota e tira uma foto, que fica no caderno.
- **Taverna**: rodada de chope com cinco cervejas no Boteco da Raiz e na Feira do Rolo. Tirar o chope e brindar são na hora certa. Garrafas para viagem acompanham a janta.
- **Caderno da Confraria**: receitas, fotos e gostos de cada um. Com 7, 14 e 21 receitas a turma ganha uma vantagem fixa.
- O prato feito logo antes de um refúgio agora atravessa o refúgio. Saves antigos continuam valendo.

## Versão 44

Cozinhar no acampamento virou um minigame (`js/cozinha.js`), aberto pela fogueira de qualquer refúgio da torre.

- **Bancada**: escolha dois ingredientes e, se quiser, um terceiro como tempero.
- **Preparo**: folha e carne são cortadas na faca, alho e gelo são amassados no martelo, carimbo é ralado e óleo é despejado até a linha.
- **Panela**: os pedaços são jogados numa panela que balança sobre o fogo. O que cai fora fica para o gato.
- **Mexer**: girar a colher segura o fogo na faixa verde. Devagar demais queima, rápido demais esfria.
- **Estrelas**: 1 estrela vale o prato de antes, 2 rendem 25% a mais e 3 rendem 50% a mais. Quem já fez 3 estrelas numa receita pode repetir "de olhos fechados" e levar 2.
- **Carne**: o Bife sem Crachá aparece depois das lutas da torre e abre seis pratos novos (`PRATOS` em `js/masmorra_falas.js`, 21 no total). As receitas feitas ficam guardadas no save (`torre.receitas`).
- Tudo funciona no teclado, no mouse e no toque. Saves antigos continuam valendo.

## Versão 43: cada um escolhe o seu caminho

- **Caminhos (`js/builds.js`).** São 28: quatro do Gordão (Fumante, Bombado, Cavaleiro, Galã) e três de cada um dos outros. Cada caminho tem 4 degraus de 1 ponto. Os dois primeiros podem ser misturados; o terceiro escolhe o caminho, fecha o fim dos outros e cobra um preço; o quarto é o golpe final.
- **Golpe novo entra no lugar de um antigo** (`troca`). São 45 golpes novos, mais 9 que já existiam. Regra ao criar outro: toda mistura precisa deixar a pessoa com um golpe de ataque sem espera.
- **Minijogo e visual próprios.** `jogo`, `arte` e `dica` no golpe trocam o minijogo. A roupa de cada caminho é a entrada `b_<membro>_<caminho>` em `js/skins.js`, desenhada por código. Dá para desligar na aba Visual.
- **Cabeça de TV (Zelington).** A cada rodada a tela liga num canal (`CANAIS`), com um efeito diferente. O golpe Troca de Canal sorteia entre seis programas.
- **Refazer.** Os pontos de uma pessoa voltam por 15 contos cada (`CUSTO_REFAZER`).
- **Save antigo.** Os pontos gastos na árvore anterior voltam inteiros, com aviso na aba Habilidades.
- **Torre.** Cada livro é de uma prateleira. O caminho de quem sobe puxa livro da prateleira dele, e três da mesma soltam um poder até o fim da subida (`PRATELEIRAS`).

## Versão 42

- **Vila da Saideira fora do caminho.** A entrada e as missões saíram do jogo. O cenário, os moradores e as animações continuam em `js/vila.js`, `data/vila.json` e na arte, de referência para as próximas ruas. `VILA_ATIVA = true` em `js/vila.js` liga tudo de novo. Quem salvou lá dentro volta para o mapa da cidade.
- **Nome só depois de conhecer (`js/nomes.js`).** Longe, ninguém tem placa. Perto, quem é desconhecido mostra só um “?”, e o aviso diz “Falar”. O nome aparece depois que a pessoa fala ou briga com vocês, e fica em `save.conhecidos`. Na torre vale a espécie. A placa nova tem cor e símbolo por tipo (conversa, missão, loja, encrenca) e some com a distância.
- **Manha de cada inimigo comum (`js/manhas.js`).** Os 19 inimigos comuns da história ganharam um golpe especial próprio, avisado uma rodada antes. Para mudar um, edite a linha dele.
- **Filipo na torre (`js/filipo.js`).** Aparece até duas vezes por andar: zoa conforme o que aconteceu, propõe aposta para a próxima luta e conta a história do narguilé em cinco partes, uma por andar. Só no modo de subir explorando.
- **Bolsa térmica.** Começar do andar 6 em diante leva no máximo 2 lanches. A melhoria no balcão sobe para 4, 6 e 9 (`TERMICA` em `js/torre.js`).

## Versão 41: biblioteca nova e mentira com memória

- **Biblioteca nova.** `assets/biblioteca.png` (2688x1512) com placas ANDARES, PROVAS, ACHADOS e RUA pintadas na própria imagem. Paredes, móveis e recortes de profundidade ficam em `cenas.biblioteca.mapa` do `data/cap8.json`.
- **Elevador na sala.** Leva de volta quem está no meio de uma subida, igual à escada. Sem subida, o Cleitovisque explica (`ELEVADOR` em `js/torre.js`).
- **Enrolação do Octaviano.** Cada seta conta um pedaço de uma mentira (`js/mentira.js`). Depois da última, o adversário pergunta sobre um dos pedaços e dá três respostas. Acertar é crítico; errar ou travar ainda é um golpe bom; errar uma seta continua sendo golpe fraco. Para uma mentira nova, basta somar uma linha em `TEMAS`.

## Versão 40: subir é explorar

- **Sem pergunta antes de subir.** Toda subida nova abre os andares grandes. Quem prefere a torre de portas liga "Torre do Filipo: subida rápida" em Opções, no menu do jogo ou no menu inicial. A opção é `save.opcoes.torreRapida` e só vale para a próxima subida; uma subida em andamento termina do jeito que começou.
- **Contorno limpo.** `prepararFolhaSprites` tira o roxo que sobrava na beira do Gordão, do cinegrafista e do resto da folha `personagens.png`. A imagem original não mudou.

## Versão 39: objetos que faltavam

- Estantes, colunas, estátuas, arbustos, cone, lampião e elevador com a arte final, em `assets/masmorra/objetos2.webp`. O elevador do refúgio abre a porta quando alguém chega perto.

## Versão 38: arte definitiva da masmorra e músicas

- Personagens da torre, Filipo, bichos e moradores dos refúgios com a arte final. Seis inimigos novos: Livro Mordedor, Tomate Brigão, Cogumelo Coach, Espantalho Fiscal, Fantasma do Síndico e Slime de Chorume. Cada um aparece mais no andar que tem a cara dele (`CASA` em `js/gerador.js`). O Baú que Morde agora tem dentes de verdade.
- Turma com oito poses de luta por pessoa (`assets/luta`, ligadas em `js/poses.js`). As roupas da torre funcionam em cima delas. O cinegrafista continua com o boneco antigo.
- Chão, parede e objetos da masmorra em `assets/masmorra`, ligados em `js/masmorra_arte.js`. As peças que faltavam chegaram na versão 39.
- Todas as cenas da história com música gravada. Só as fitas de lembrança seguem com o som de videogame.

## Versão 37: torre explorável, combate animado e a ladeira da Augusta

- **Dois jeitos de subir a torre.** O padrão abre andares grandes para explorar; a "subida rápida", a torre de portas de antes, fica em Opções (desde a versão 40). O jeito da subida fica em `run.modo` (`mapa` ou `rapida`). Subida salva sem esse campo continua nas portas.
- **Arquivos da masmorra:** `js/masmorra.js` (regras, missões, refúgio, fogueira, dado), `js/masmorra_mapa.js` (sorteio do mapa), `js/masmorra_falas.js` (todas as falas, missões, acontecimentos, segredos e receitas) e `js/masmorra_arte.js` (arte provisória, desenhada pelo código). Para mudar uma piada, mexa só em `masmorra_falas.js`.
- **Conversa nova da turma:** um item a mais em `PAPOS`. `quem` lista quem precisa estar no grupo.
- **Refúgios** depois dos andares 2, 5, 7 e 10 (e assim por diante). Acender a fogueira marca o ponto de volta.
- **Dado:** d20 contra 10, mais 3 a cada volta. Bônus de até +5: missões e segredos, prato quente e o gato no grupo. 20 passa sem perder nada; 1 sempre falha.
- **Combate:** movimento, impacto, clarão e respiração de cada personagem em `js/movimento.js` (tabela `JEITO`). A faca do Pradoca e a marreta do Gordão estão em `js/golpes_tela.js`.
- **Rua Augusta:** uma rua só, com `ladeira` no mapa. A inclinação é só desenho; colisão e saves usam a conta plana.
