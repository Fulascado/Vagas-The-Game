# v33 • Só a Vila da Saideira

Já integrada à versão completa. No mapa da cidade, procure a câmera entre a Casa e a Oz. Ajustes na junção: placas com nome, clarão atrás dos bonecos, prédio menos transparente, aviso de missão certo e foto final sem etiqueta por cima.

## Arquivos

- `data/vila.json` guarda objetos, moradores, requisitos, escolhas e falas. O bordão aparece em duas das 16 falas roteirizadas do Rodrigo na missão.
- `js/main.js` carrega a Vila do capítulo 3 em diante sem exigir um fundo pintado.
- `js/vila.js` instala o bairro, as pistas, a missão e o ringue. Nair inicia Fora do quadro com Pradoca, Lusga e Zelington recrutados. Reservas participam por áudio até o encontro.
- `js/ruas.js` desenha só a Vila, com câmera, chão em blocos, descarte fora da tela e reservas para imagens ausentes. As alturas das fachadas em `medidas` foram ajustadas pela proporção estimada das portas, com alvo de 76 a 84 unidades para personagens de 58.
- `js/game.js` integra transições, movimento, colisões, grupo, objetivo e interação. Os demais mapas continuam com a geometria original.
- `js/sprites.js` mostra retratos dos moradores e compartilha o recorte tolerante com as peças de fundo magenta. Preserva WebPs já transparentes. A turma usa o catálogo e as roupas da v32.
- `assets/v33/` contém 27 WebPs. Fachadas em foto, terminal, cartorio, oficina e comum1 a comum4. Pisos em calcada, asfalto e praca. Moradores em nair, dito, fiscal, valdir e dora. Objetos em arvore, banco, carro, chuva, lixeira, marquise, mesa, orelhao, placa, ponto e poste.
- `PROMPTS_ARTE_V33.md` descreve os três arquivos opcionais.
- `js/imagens.js` atualiza VERSAO. Apenas referências de cache mudaram em `README.md`, `index.html` e nos módulos JS audio, battle, cinema, cutscenes, dados, guia, inicio, minigames, minigames_noite, rpg, storage, telas, torre, torre_telas e ui.

## Save e verificação

A mesma chave braulios-save-v1 guarda a cena vila, flags vilaFoto0 em diante, vilaRevelada, pistas e prêmios nos campos do capítulo. Para reverter, saia da Vila e salve em um mapa antigo antes de restaurar a v32.

No Chromium automatizado, os saves 4, 7 e 8 abriram. A missão terminou no 7. Nos capítulos 3 e 4, Nair não iniciou a missão sem o trio. Testei os dois segredos, a vitória no ringue e uma luta contra o Panfleteiro, reativado numa cópia do save 7. O teste de 390 × 844 usou direcional e botão por toque. A automação acelerou deslocamentos e confirmou diálogos.

A fonte externa da v32 falhou e o navegador usou a reserva. Os três WebPs opcionais ausentes retornaram 404 e o jogo desenhou os objetos. Não testei um telefone físico, a campanha inteira, todas as roupas ou a substituição pelos três arquivos definitivos.
