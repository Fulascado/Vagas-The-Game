# Prompts de arte para o Gemini

> **Versão 17:** as 14 imagens já foram geradas no Gemini e estão no jogo. Guarde este arquivo para refazer alguma. Na Augusta e no galpão, mudou objeto de lugar, a colisão precisa ser refeita.

Para trocar uma arte, gere a imagem, salve com **o mesmo nome** em `assets/` e rode:

```
python3 ferramentas/gerar_leve.py
```

Esse comando cria a versão leve para o celular. Se esquecer, o jogo percebe e usa a original.

**Como usar cada prompt**
1. Anexe as imagens de referência indicadas (estão em `assets/`).
2. Cole o **bloco de estilo** e, logo abaixo, o prompt do item.
3. Confira a lista do fim antes de salvar.

Ordem sugerida: **1 Lusga → 2 Berê e Sosô → 3 Povo da Augusta → 4 Rua Augusta → 5 Galpão → 6 Pessoal do calçadão**. O resto pode vir depois.

> **Mudou nesta versão:** a história do Lusga é outra. Descarte os prompts antigos dele, da prefeitura/estátua viva e do calçadão a céu aberto. O arquivo `fiscal.png` não existe mais. Se você já gerou algo com o prompt antigo, não use.

---

## Bloco de estilo (cole antes de todo prompt de personagem)

```
Siga exatamente o estilo das imagens de referência anexadas: pixel art detalhada de RPG 16-bit, personagens "chibi" com cabeça um pouco maior que o normal, contorno escuro grosso, sombreado em 3 ou 4 tons, cores quentes e levemente desbotadas, ambientação de periferia de Osasco.

FORMATO DA FOLHA (obrigatório): imagem 16:9, 2720x1530.
- METADE DE CIMA: fundo magenta puro e liso #FF00FF, sem sombra no chão, sem degradê, sem texto. Os bonecos ficam de corpo inteiro, em UMA única fila, todos com a mesma altura (cerca de 520 px), pés na mesma linha, com bastante espaço vazio entre eles. Nenhum boneco encosta em outro nem na borda.
- METADE DE BAIXO: fundo azul-escuro liso #1F2136. Os retratos ficam em UMA única fila, quadrados, do mesmo tamanho (cerca de 430x430 px), com moldura fina cinza-clara, bem espaçados, mostrando rosto e ombros.
- Nunca use magenta, rosa-choque ou roxo forte na roupa ou no cabelo: essa cor vira transparente no jogo.
- Sem letras, números, legendas ou marca d'água.
```

---

## Contexto do capítulo 3 (cole junto nos prompts 1 a 8)

```
CONTEXTO: jogo de humor sobre um grupo de amigos de Osasco. Capítulo 3, uma noite na Rua Augusta, em São Paulo. LUSGA é um violeiro romântico e azarado no amor, que sempre se apaixona por góticas e malucas. Ele leva toda moça ao mesmo lugar e segue o mesmo roteiro: churros com duas colheres, foto na cabine e violão na fonte. Desta vez marcou com DUAS góticas na mesma hora, sem querer. Elas se conheceram, se uniram e o trancaram na loja CRIPTA. O lugar é o "Calçaralho Urbanoide": um galpão cheio de lojinhas, construído por cima de um calçadão antigo e enorme que subia até a rua de cima. Tom de comédia carinhosa: todos são adultos, vestidos, simpáticos e caricatos, sem nada sensual nem ofensivo.
```

---

## 1. Lusga — `assets/lusga.png`
Referências: `octaviano.png`, `danilo.png`. Vale anexar uma foto do Lusga, com a autorização dele.

```
Crie a folha do personagem LUSGA, violeiro sofredor de uns 30 anos, cara de cachorro molhado e olhar sonhador. [DESCREVA AQUI: cabelo, barba, tom de pele, corpo.] Cabelo castanho cacheado curto, óculos redondo de metal, bigode e barba rala. Precisa ser bem diferente do Danilo da referência: nada de cabelo comprido cacheado nem camiseta vinho. Roupa: camiseta preta desbotada de banda inventada (sem texto), jaqueta vermelha aberta por cima, jeans escuro, tênis branco gasto, pulseirinhas de couro. Carrega um VIOLÃO de madeira clara nas costas, preso por correia, com o braço aparecendo por trás do ombro.

FILA DE CIMA, 8 poses, nesta ordem:
1 de frente parado; 2 de frente, passo com o pé esquerdo; 3 de frente, passo com o pé direito; 4 de costas parado, violão inteiro visível; 5 de costas andando; 6 de perfil para a DIREITA, parado; 7 de perfil para a DIREITA, passo aberto; 8 de perfil para a DIREITA, passo com a outra perna.

FILA DE BAIXO, 4 retratos, nesta ordem:
1 melancólico, sorriso de canto; 2 rindo de si mesmo com a mão na boca; 3 olhar apaixonado de quem viu uma moça de coturno; 4 pânico, sorriso amarelo e suor.
```

## 2. Berê e Sosô — `assets/damas.png`
Referências: `gangue_mobilete.png`, `octaviano.png`. São as chefes do capítulo: precisam ter presença.

```
Crie uma folha com DUAS personagens góticas adultas, de uns 30 anos, estilosas, engraçadas e poderosas, 2 poses cada. Elas contrastam no tamanho: a primeira ocupa bastante espaço, a segunda é comprida e fina. As duas têm a mesma importância e a mesma atitude.

FILA DE CIMA, 4 poses, nesta ordem, com muito espaço entre elas:
1 e 2 BERÊ, A GRANDONA: gorda, forte e imponente, cabelo ROXO-ESCURO com franja, batom preto, vestido preto longo com rendas, gargantilha, coturno de plataforma, um corvo no ombro: (1) parada, mãos na cintura; (2) atacando, de braços abertos para um abraço esmagador.
3 e 4 SOSÔ, A MAGRELA: muito alta e magra, cabelo VERDE-ÁGUA comprido e liso tampando um olho, sobretudo preto até o chão, meia arrastão, celular com capinha de morcego: (3) parada, entediada, olhando o celular; (4) atacando, apontando o dedo comprido como quem lança uma praga.

FILA DE BAIXO, 2 retratos, nesta ordem: Berê com sorriso perigoso e o corvo ao lado; Sosô com olhar de tédio mortal por trás da franja.
O roxo do cabelo deve ser escuro e frio, longe do magenta do fundo.
```

## 3. Povo da Augusta — `assets/npc_augusta.png`
Referências: `npc_rua.png`, `ambulantes.png`.

```
Crie uma folha com 4 figuras da noite da Rua Augusta, adultas, 2 poses cada.

FILA DE CIMA, 8 poses, nesta ordem:
1 e 2 FILÓSOFO DA AUGUSTA: barba comprida, gorro vermelho, casaco verde-militar cheio de bottons, livro sem capa: (1) parado, contemplativo; (2) apontando para o céu com o livro na outra mão.
3 e 4 BALEIRO SUSPEITO: óculos escuros na testa de madrugada, camisa estampada azul e amarela, tabuleiro de balas coloridas pendurado no pescoço, postura de quem está escondendo algo: (3) parado, olhando de lado; (4) abrindo a camisa para mostrar fileiras de balas embrulhadas.
5 e 6 PROFETA DO PONTO DE ÔNIBUS: cabelo grisalho arrepiado, camisa amarela abotoada errado, bermuda, chinelo, cartaz de papelão em branco: (5) parado, olhos arregalados; (6) gritando com os braços para o alto.
7 e 8 SHIRLEY, rainha da esquina: mulher de uns 45 anos que trabalha na noite, elegante, segura, calorosa e respeitada pela rua inteira, cabelo loiro volumoso, casaco longo vermelho fechado, brincos grandes, bolsinha: (7) parada, sorriso de canto; (8) acenando.

FILA DE BAIXO, 4 retratos, nesta ordem: Filósofo sereno; Baleiro cochichando com a mão na boca; Profeta em êxtase; Shirley com olhar esperto e acolhedor.
```

---

## 4. Rua Augusta — `assets/augusta.png`
Referências: **o `augusta.png` provisório** (para copiar as posições) e `avenida_oz.png` (estilo).

```
Redesenhe este cenário com muito mais capricho, MANTENDO CADA OBJETO EXATAMENTE NO MESMO LUGAR E DO MESMO TAMANHO da imagem provisória: fachadas, mesas, barris, postes, orelhão, banca, carrinho, lixeira, faixa de pedestres. Vista de cima inclinada, igual à avenida de referência.

É a RUA AUGUSTA à noite, perto da meia-noite: chão molhado refletindo luz de neon rosa, azul, âmbar e verde, paredes com lambe-lambe e grafite, fios embolados, fumacinha de bueiro. Da esquerda para a direita: estúdio de tatuagem, casa de rock com letreiro INFERNINHO, karaokê com letreiro KARAOKÊ 24H e, na ponta direita, a entrada larga e iluminada de um galpão com o letreiro verde CALÇADÃO. Troque o carrinho de pipoca por um carrinho de cachorro-quente.

O meio da rua fica livre e legível, com brilho suficiente para enxergar os personagens. Sem pessoas. 16:9, 2720x1530.
```

## 5. Calçadão, o galpão — `assets/calcadao.png`
Referências: **o `calcadao.png` provisório** (para copiar as posições) e `oz_cervejaria.png` (estilo de interior).

```
Redesenhe este cenário com muito mais capricho, MANTENDO CADA OBJETO EXATAMENTE NO MESMO LUGAR E DO MESMO TAMANHO da imagem provisória: duas colunas de aço, porta da Cripta, sebo, cabine de fotos, fonte central, banca de frutas, carrinho de churros, dois bancos, mesa de xadrez, lixeira.

É o INTERIOR de um galpão de comércio popular no centro de São Paulo, construído por cima de um calçadão antigo: telhado de zinco com tesouras de aço no alto, luminárias penduradas com poças de luz quente, e o PISO ainda é o de pedra portuguesa em ondas do calçadão original, em tons claros e de BAIXO contraste, para os personagens se destacarem. Lojinhas apertadas no fundo: roupa preta, discos, piercings, bugigangas, capinhas, incenso. À esquerda, a loja gótica CRIPTA, com letreiro roxo, velas e porta de ferro fechada por DOIS CADEADOS, um roxo e um verde. Ao lado, o SEBO DO VINIL. A cabine de fotos é vermelha, retrô, com cortina roxa. A fonte é velha, de pedra, esquecida no meio do galpão. Troque a pipoca do carrinho por churros e a mesa da direita por uma mesa com tabuleiro de xadrez.

Sem pessoas. Deixe livre o chão entre os objetos. 16:9, 2720x1530.
```
> Nos cenários 4 e 5, se algum objeto mudar de lugar, me mande a imagem que eu remapeio a colisão. Se o letreiro sair com erro de escrita, peça sem texto: eu coloco as letras.

## 6. Pessoal do calçadão — `assets/npc_calcadao.png`
Referências: `npc_oz_bar.png`, `ambulantes.png`.

```
Crie uma folha com 4 trabalhadores e frequentadores do galpão, 2 poses cada.

FILA DE CIMA, 8 poses, nesta ordem:
1 e 2 DONA CIDA, vendedora de churros de uns 55 anos, avental vinho, touca branca, jeito de tia que sabe de tudo: (1) parada segurando um churros e duas colheres; (2) oferecendo o churros com o braço esticado.
3 e 4 SEU NONATO, senhor de uns 75 anos, boina bege, camisa azul-clara, suspensório marrom, tabuleiro de xadrez debaixo do braço: (3) parado; (4) andando de perfil para a direita.
5 e 6 SEGURANÇA DE LOJA, homem enorme, terno preto apertado, óculos escuros, ponto no ouvido: (5) parado com os braços cruzados; (6) avançando com a mão aberta em sinal de "pare".
7 e 8 LOCUTOR DE LOJA, magro, colete vermelho com listras brancas, boné amarelo, microfone e caixa de som na cintura: (7) parado sorrindo; (8) gritando no microfone com o outro braço erguido.

FILA DE BAIXO, 4 retratos, nesta ordem: Dona Cida sorrindo; Seu Nonato pensativo; Segurança sério; Locutor empolgado com o microfone.
```

## 7. Palco de batalha da Augusta — `assets/palco_batalha_augusta.png`
Referência: `palco_batalha_oz.png`.

```
Cenário de batalha visto de frente, na altura dos olhos, no mesmo estilo da referência: a Rua Augusta à meia-noite. No terço de cima, fachadas com letreiros de neon rosa, azul e âmbar, grafites, portas de aço, escada para um porão. Nos dois terços de baixo, o asfalto molhado em perspectiva, vazio, refletindo os letreiros, porque os lutadores ficam em cima dele. Sem pessoas. 16:9, 2720x1530.
```

## 8. Palco de batalha do galpão — `assets/palco_batalha_calcadao.png`
Referências: `palco_batalha_fundos_oz.png`, o `calcadao.png` novo.

```
Cenário de batalha visto de frente, na altura dos olhos: o interior do galpão "Calçaralho Urbanoide". No alto, telhado de zinco com tesouras de aço e luminárias. Ao fundo, a fachada da loja CRIPTA com letreiro roxo, velas, cortinas pretas e a porta de ferro com dois cadeados, um roxo e um verde; ao lado, lojinhas fechadas. Nos dois terços de baixo, o piso de pedra portuguesa em ondas, em perspectiva, vazio e de baixo contraste. Luz roxa vindo da loja, luz quente vindo das luminárias. Sem pessoas. 16:9, 2720x1530.
```

---

## 9. Figuras do mapa — `assets/npc_eventos.png`
Referências: `npc_rua.png`, `ambulantes.png`.

```
Crie uma folha com 4 personagens de rua, 2 poses cada.

FILA DE CIMA, 8 poses, nesta ordem:
1 e 2 TIÃO TEM-DE-TUDO, vendedor misterioso, gorro amarelo, casaco vinho comprido forrado de mercadorias penduradas por dentro, mochila enorme com uma antena e um guarda-chuva saindo: (1) parado; (2) abrindo o casaco para mostrar os produtos.
3 e 4 COBRADOR DO CARNÊ, terno azul-marinho surrado, óculos, pasta de couro, um carnê comprido que desenrola até o chão: (3) parado; (4) apontando o carnê.
5 e 6 COACH QUÂNTICO, camisa polo turquesa justa, calça branca, microfone de cabeça, dentes brancos demais: (5) parado com as mãos na cintura; (6) gritando com os dois punhos para o alto.
7 e 8 MOÇO DA RIFA, boné azul, camiseta laranja, bloco de rifas na mão e um frango assado embalado debaixo do braço: (7) parado; (8) oferecendo a rifa.

FILA DE BAIXO, 4 retratos, nesta ordem: Tião desconfiado; Cobrador com sorriso falso; Coach de olhos arregalados; Moço da Rifa rindo.
```

## 10. Gato, caramelo e pombo — `assets/bichos.png`
Referência: `fundos_oz.png`. Peça para manter a cara do gato que está no barril.

```
Crie uma folha de animais. O gato deve ser IGUAL ao gato rajado do barril da referência: marrom-acinzentado com listras, peito branco, expressão de tédio absoluto.

FILA DE CIMA, 8 poses, todos olhando para a DIREITA, pés na mesma linha e proporção real entre as poses (o gato andando é mais baixo que o gato sentado):
1 gato sentado; 2 gato andando, passo A; 3 gato andando, passo B; 4 gato atacando com a pata erguida e garras de fora.
5 cachorro vira-lata caramelo parado, coleira vermelha; 6 o mesmo caramelo andando com a língua para fora.
7 pombo cinza gordinho com bonezinho azul de fiscal, pousado; 8 o mesmo pombo de asas abertas, atacando.

FILA DE BAIXO, 3 retratos, nesta ordem: gato julgando você; caramelo sorrindo; pombo de boné com olhar autoritário.
```

---

## Opcionais
Estes já estão ligados no jogo. Se um dia quiser voltar ao desenho do próprio jogo, abra `js/dados.js`, ache `ARTES_OPCIONAIS` e troque o caminho por `null`.

### 11. Ícones dos itens — `assets/itens.png` (chave `itens`)
Referência: `escapamento_cromado.png`.

```
Folha quadrada 2048x2048 com uma grade exata de 6 colunas por 6 linhas, sem linhas visíveis, fundo azul-escuro liso #1F2B40. Um ícone em pixel art por célula, centralizado, com contorno escuro e folga nas bordas. Da esquerda para a direita, de cima para baixo:
1 escapamento cromado de mobilete; 2 chinelo de borracha; 3 taco de sinuca; 4 microfone boom; 5 espeto de churrasco; 6 coturno preto de plataforma com fivelas;
7 vara de pescar; 8 camisa de futebol de várzea; 9 jaleco branco; 10 colete de couro de motoqueiro; 11 capa de chuva transparente; 12 uma bota velha com um peixe dentro;
13 óculos escuros; 14 cartão de visita; 15 chaveiro de moto; 16 relógio de pulso torto; 17 fitinha de pulso; 18 coleira com osso;
19 selo azul de verificado; 20 gargantilha de couro com pingente de morcego; 21 sobretudo preto; 22 bala embrulhada sem rótulo; 23 garrafa térmica de café; 24 coxinha mordida;
25 prato feito; 26 saquinho de amendoim; 27 lata de refrigerante; 28 garrafinha de cerveja gelada; 29 chave enferrujada; 30 lata de sardinha;
31 caixa de pizza aberta; 32 tira com quatro fotos de cabine; 33 palheta de violão mordida. Deixe as 3 últimas células vazias.
```

### 12. Banheiro — `assets/banheiro_trono.png` (chave `trono`)
```
Parede e chão de um banheiro pequeno de casa, vistos de frente, pixel art no mesmo estilo de casa.png: azulejos verde-água, janelinha com luz quente no alto à esquerda, suporte de papel higiênico, quadrinho torto, cesto com revistas, tapete, chuveiro ao fundo. DEIXE VAZIO o centro, onde o jogo desenha o vaso e o personagem, e o lado direito, onde o jogo desenha a porta. A linha entre a parede e o chão fica a 69% da altura. Proporção 16:10, 1920x1200, sem pessoas.
```

### 13. Mesa de sinuca — `assets/mesa_sinuca.png` (chave `sinuca`)
```
Mesa de sinuca de boteco vista exatamente de cima, sem perspectiva, ocupando a imagem inteira, 1920x990. Moldura de madeira gasta com marcas de copo, pano verde remendado, 6 caçapas pretas redondas: quatro nos cantos, com o centro a 5,3% da largura e 10,3% da altura de cada borda, e duas no meio dos lados compridos. Pixel art detalhada. Sem bolas, sem tacos, sem mãos.
```

### 14. Palco da dancinha — `assets/palco_danca.png` (chave `danca`)
```
Fundo vertical 1260x1560 em pixel art: canto do quintal do bar Oz improvisado como estúdio de vídeo, parede de tijolo com luzinhas, luz de ring light, cortina de fitas coloridas e um tablado redondo a 40% da altura. A metade de baixo deve ser bem escura e vazia, porque as setas do jogo passam por ali. Sem pessoas, sem texto.
```

---

## Confira antes de salvar
- Nome e extensão iguais aos do prompt, imagem 16:9 nas folhas e cenários.
- Fundo de cima magenta liso; nenhum boneco encostando em outro.
- Quantidade certa de bonecos e de retratos, na ordem pedida.
- Perfis olhando para a **direita**.
- Abriu estranho no jogo? Use `index.html?debug=1` para ver colisões, ou me mande a imagem.

---

# Capítulos 4, 5 e 6

Os prompts destes capítulos estão em `PROMPTS_CAPITULOS_4_A_6.md`, cada um completo para copiar e colar.
