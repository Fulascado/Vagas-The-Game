# Braulios — Capítulo 1

Protótipo 2D top-down em Canvas, CSS e JavaScript puro, sem build nem frameworks. O capítulo tem duas cenas conectadas: Casa do Rodrigo (manhã) e Clínica (o exame). Não há combate nesta fase.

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

Roteiro, mapas, personagens, falas, cutscenes e paletas ficam em `data/cap1.json`. O áudio chiptune e os efeitos são sintetizados pela Web Audio API. Para usar uma capa própria, coloque a imagem em `assets/capa.png`; enquanto ela não existir, aparece uma arte provisória.
