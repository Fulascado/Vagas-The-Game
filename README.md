# Braulios — Capítulos 1 e 2

Protótipo 2D top-down em Canvas, CSS e JavaScript puro, sem build nem frameworks. O capítulo 1 tem a Casa do Rodrigo e a Clínica; o capítulo 2 tem a casa, o mapa da cidade e a Avenida da Oz, com combates opcionais.

## Como rodar

Na pasta do projeto, inicie um servidor estático:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. Como o capítulo é carregado com `fetch`, use um servidor HTTP em vez de abrir `index.html` via `file://`.

## Controles

- Andar: WASD ou setas
- Interagir / avançar falas: E ou Espaço
- Mutar áudio: botão no canto superior direito ou tecla M
- Em telas touch: use o direcional e o botão E na tela

Roteiro, mapas, personagens, falas, cutscenes e paletas ficam em `data/cap1.json` e `data/cap2.json`. Os sprites do mapa são recortados automaticamente de `assets/personagens.png`; os retratos vêm de `assets/expressoes.png`. O áudio chiptune e os efeitos são sintetizados pela Web Audio API. Para conferir o recorte transparente dos sprites, abra `http://localhost:8000/?debug=sprites`; `?debug=1` mostra colisões (vermelho, com o nome do objeto), piso (azul), porta (amarelo), pés dos personagens (rosa) e áreas de interação (verde). Para usar uma capa própria, coloque a imagem em `assets/capa.png`; enquanto ela não existir, aparece uma arte provisória.

## Mapa de colisão

Cada cena em `data/cap1.json` tem `walkableRegions` (piso) e `colliders` (objetos), em frações de 0 a 1 do cenário. A colisão usa só os pés do personagem (`PES` em `js/game.js`), então desenhe o retângulo do objeto do topo visível até a base que toca o chão.

As posições são frações do tamanho da imagem: se trocar um fundo por outro com **proporção diferente**, todas as colisões e posições daquela cena precisam ser refeitas.

Para paredes na diagonal, troque `x/y/w/h` por `pontos`, uma lista de `[x, y]` em volta do objeto (veja `overworld` em `data/cap2.json`). Vale em `colliders` e em `frente`.

`frente` lista os objetos altos (postes, orelhão, narguilé) que cobrem quem passa por trás. Cada um tem o retângulo da arte e `base`, a altura em que ele toca o chão.

Uma porta precisa de `proximaCena`, `previewTitle` ou `"concluir": true`; sem nenhum deles ela não faz nada.

## Combate

As regras gerais (dano, cura, faixas do golpe, Zoom) ficam em `REGRAS`, no topo de `js/battle.js`. Cada adversário tem os próprios números em `encontro`, no JSON do capítulo:

- `insistencia`: vida do adversário
- `dano` e `ataques`: dano de cada ataque e quantos ele emenda por turno
- `janela`: tempo, em milissegundos, para esquivar depois do sinal verde
- `ritmo`: duração da barra de golpe, em milissegundos (menor = mais difícil)
- `aviso`: espera mínima e máxima antes do sinal
- `desvio`: chance de escapar sem lutar, de 0 a 1
- `raioVisao` (no NPC): distância em que ele aborda

## Novo capítulo

Crie `data/cap3.json` e acrescente o capítulo em `CAPITULOS`, em `js/main.js`. O botão "Ir para o Capítulo 3" passa a aparecer sozinho no fim do capítulo 2, quando ele tiver uma porta com `"concluir": true`.
