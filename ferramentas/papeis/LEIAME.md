# Roupas dos papéis da torre

Desenha as 35 roupas por cima dos quadros da turma e grava uma tira por papel em `assets/papeis/`.

Rode dentro desta pasta (Python com numpy, scipy e Pillow; Node com playwright para a extração):

1. `mkdir base json`
2. `node extrai_quadros.mjs` e `node extrai_retratos.mjs`: tiram do jogo os quadros limpos para `base/`. Só é preciso de novo se a folha de alguém mudar.
3. `python3 sembraco.py`: tira um braço do Danilo nos quadros dele (papel Danilo Sem Braço).
4. `python3 assa.py rodrigo,gato ../../assets/papeis`: veste os quadros das pessoas da lista.
5. `python3 junta.py`: refaz `js/papeis_arte.js`.

`motor.py` tem o pincel e as marcações de cabeça e corpo de cada quadro, `pecas.py` as peças comuns e `r_<pessoa>.py` as roupas.
As animações não ficam na imagem: cada roupa marca pontos (`F.fx`) e `js/papeis_fx.js` desenha em cima.
