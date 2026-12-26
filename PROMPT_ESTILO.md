# Prompt para manter o estilo dos personagens (versão 2)

Esta versão substitui a anterior, que exagerou no pixel grande e na cabeça e deixou o desenho com cara de cartum.

## Como usar

1. Abra uma **conversa nova**.
2. Anexe os três moldes desta versão: `molde_1.png`, `molde_2.png` e `molde_3.png`. São a arte original do jogo. Não use os moldes da primeira versão.
3. Cole o **Prompt 1** com a ficha do personagem no final. É um personagem por imagem.
4. Tente no máximo duas vezes. Se a roupa e o rosto estiverem certos e só o estilo destoar, mande a imagem para o Claude ajustar.

## Prompt 1: regras e ficha

```
Os três anexos são personagens do meu jogo, feitos pelo mesmo artista. Desenhe um personagem NOVO que pareça tirado da mesma folha. Se ficar em dúvida, siga os anexos e não o seu estilo padrão. Não copie as pessoas nem as roupas.

O estilo é pixel art de RPG, delicada e semirrealista. NÃO é cartum, NÃO é caricatura, NÃO é adesivo.

PROPORÇÃO
- Altura total de 3 cabeças, contando cabelo ou chapéu. A cabeça ocupa um terço da altura, nem mais nem menos.
- Ombros estreitos, braços e pernas visíveis, mãos pequenas, pés pequenos.

TRAÇO
- Contorno externo FINO, de 1 pixel, em marrom bem escuro. Nunca preto grosso.
- Linhas de dentro da roupa e do rosto: ainda mais discretas, num tom mais escuro da própria cor da peça. Nunca pretas.

ROSTO
- Olhos pequenos, sobrancelha fina ou média, nariz pequeno, boca pequena. Expressão contida.
- Idade aparece com 2 ou 3 linhas suaves, sem deformar o rosto.

COR E LUZ
- Cores um pouco apagadas e terrosas, como nos anexos.
- 3 ou 4 tons por cor, com sombra suave nas dobras principais. Sem textura de tecido, sem costura, sem sujeira.
- Pixel do mesmo tamanho dos anexos: corpo com cerca de 130 pixels de altura, ampliado sem suavizar.

IMAGEM
- 1536x1024, fundo liso magenta #FF00FF, sem sombra no chão, sem texto, sem moldura. Nada de rosa ou magenta no personagem.
- Três desenhos separados, na posição dos anexos: corpo inteiro parado; corpo inteiro no gesto; retrato da cabeça e dos ombros.
- Os dois corpos com a mesma altura e os pés na mesma linha.
- Os traços obrigatórios da ficha aparecem nos TRÊS desenhos, iguais. Se houver bigode, ele é cheio e escuro e aparece também nos corpos pequenos.

FICHA
Nome: [nome]
Quem é: [uma frase]
Traços obrigatórios nos três desenhos: [no máximo 3, por exemplo: bigode preto grosso, boina verde, orelha pontuda]
Roupa: [no máximo 3 peças, com a cor de cada uma]
Gesto: [um gesto]
Retrato: [uma expressão]
```

## Fichas prontas

Cole no lugar da ficha do Prompt 1.

```
FICHA
Nome: SEU ROLO
Quem é: duende vendedor da feira do rolo, malandro e simpático.
Traços obrigatórios nos três desenhos: bigode preto grosso com as pontas viradas para cima; boina verde grande; orelhas pontudas.
Roupa: casaco marrom comprido; colete amarelo; calça cinza.
Gesto: abrindo o casaco, com três relógios grandes de cada lado.
Retrato: piscando um olho, com um dente de ouro.
```
```
FICHA
Nome: NECO
Quem é: técnico de som cansado que não dorme há dias.
Traços obrigatórios nos três desenhos: cabelo preto bagunçado com as laterais grisalhas; olheiras; fone de ouvido preto no pescoço. Sem bigode.
Roupa: camisa verde-petróleo aberta; camiseta cinza; calça escura.
Gesto: segurando o fone no ouvido com uma mão.
Retrato: meio sorriso de sono.
```
```
FICHA
Nome: TIA RAIZ
Quem é: dona de boteco de uns 60 anos, forte, criatura de árvore.
Traços obrigatórios nos três desenhos: pele cor de casca de árvore; coque feito de folhas verdes; sobrancelhas grossas.
Roupa: vestido bege; avental verde; pano de prato branco no ombro.
Gesto: levantando uma caneca grande.
Retrato: sorriso de quem já viu tudo.
```
```
FICHA
Nome: BRISA
Quem é: líder de acampamento de uns 30 anos, calma até demais.
Traços obrigatórios nos três desenhos: cabelo azul só de um lado e raspado do outro; brinco redondo grande; olhos meio fechados.
Roupa: macacão verde; camiseta branca; sandália.
Gesto: oferecendo uma xícara de chá.
Retrato: olhar de pena.
```
```
FICHA
Nome: CAPACETE
Quem é: aventureiro iniciante, magrelo e sempre perdido.
Traços obrigatórios nos três desenhos: panela virada na cabeça como capacete; nariz grande; sorriso torto.
Roupa: peitoral feito de uma tampa de panela; camiseta vermelha; calça marrom.
Gesto: tropeçando, com os braços abertos.
Retrato: orgulho sem motivo.
```
```
FICHA
Nome: DONA ZICA
Quem é: senhora de 80 anos que mora numa torre mágica.
Traços obrigatórios nos três desenhos: três bobes grandes no cabelo branco; óculos redondos; sobrancelha franzida.
Roupa: roupão azul com poucas flores grandes; chinelo.
Gesto: apontando um balde.
Retrato: desconfiada.
```
```
FICHA
Nome: PEDALA
Quem é: membro de uma gangue de bicicleta.
Traços obrigatórios nos três desenhos: capacete de ciclista verde com duas folhas; óculos de natação; apito na boca.
Roupa: colete laranja; bermuda preta; joelheiras.
Gesto: montado numa bicicleta pequena demais.
Retrato: bochecha cheia, soprando o apito.
```

## Correções

Quando sair com cara de cartum, de traço grosso ou cabeçudo:

```
Ficou com cara de cartum. Refaça: contorno externo de 1 pixel em marrom escuro, linhas internas no tom da própria roupa, cabeça com um terço da altura, olhos e sobrancelhas menores, expressão mais contida. Compare com os anexos antes de entregar.
```

Quando sair alto e realista:

```
Ficou alto demais. Refaça com altura total de 3 cabeças e pernas mais curtas, igual aos anexos. Mantenha a roupa e o rosto.
```

Quando o bigode sumir:

```
O bigode sumiu em um dos desenhos. Edite só isso: ponha o mesmo bigode cheio e escuro nos três desenhos. Não mude mais nada.
```
