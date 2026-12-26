"""Gera as versões leves das artes (assets/leve) que o celular usa.

Rode sempre que trocar ou criar uma arte:   python3 ferramentas/gerar_leve.py
Precisa do Pillow e do numpy:               pip install pillow numpy
Se esquecer, o jogo percebe que o original mudou e usa o original.
"""
import json, os, sys
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
ORIGEM, DESTINO = os.path.join(AQUI, '..', 'assets'), os.path.join(AQUI, '..', 'assets', 'leve')
FOLHAS = {'ambulantes.png', 'npc_rua.png', 'danilo.png', 'npc_oz_bar.png', 'clientes_mesas.png', 'gangue_mobilete.png', 'octaviano.png',
          'lusga.png', 'npc_calcadao.png', 'npc_eventos.png', 'npc_augusta.png', 'damas.png', 'bichos.png',
          'muriludo.png', 'reino.png', 'npc_arena.png', 'evandrildo.png',
          'pradola.png', 'zelington.png', 'casarao_turma.png', 'casarao_casa.png', 'hotline_turma.png', 'hotline_povo.png', 'hotline_rua.png', 'torre_turma.png', 'torre_refugio1.png', 'torre_refugio2.png', 'torre_masmorra1.png', 'torre_masmorra2.png', 'torre_bichos1.png', 'torre_bichos2.png'}
INTEIRAS = {'personagens.png', 'torre_mimico.png'}                      # bonecos já são pequenos na folha: mantém o tamanho
PULAR = {'capa.png', 'remendo_gato.png', 'remendo_tvs.png', 'remendo_pao.png', 'touro_boi.png', 'touro_ringue.png', 'estatueta.png', 'torre_mapa.png', 'colosso_vaso.png', 'colosso_estante.png'}


def reduzir_folha(im, escala, inteira=False):
    """Reduz sem misturar o magenta do fundo com a borda do boneco."""
    a = np.asarray(im.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fundo = ((r > 160) & (g < 105) & (b > 160)) | ((r - g > 75) & (b - g > 75))
    if not inteira:
        fundo[a.shape[0] // 2:] = False
    rgba = np.dstack([a, np.where(fundo, 0, 255)]).astype(np.uint8)
    # A caixa do reducing_gap/LANCZOS com alfa pré-multiplicado evita a franja rosa.
    m = Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((im.width // escala, im.height // escala), Image.BOX).convert('RGBA')
    n = np.asarray(m); saida = np.where(n[..., 3:] >= 128, n[..., :3], np.array([255, 0, 255], np.uint8))
    return Image.fromarray(saida.astype(np.uint8), 'RGB')


def main():
    os.makedirs(DESTINO, exist_ok=True)
    manifesto, antes, depois = {}, 0, 0
    for nome in sorted(os.listdir(ORIGEM)):
        caminho = os.path.join(ORIGEM, nome)
        if not nome.lower().endswith(('.png', '.jpg', '.jpeg')) or nome in PULAR or not os.path.isfile(caminho):
            continue
        im, saida = Image.open(caminho), nome.split('.')[0] + '.webp'
        alvo = os.path.join(DESTINO, saida)
        if nome in FOLHAS:
            reduzir_folha(im, 2).save(alvo, lossless=True, quality=70, method=4)
        elif nome in INTEIRAS:
            reduzir_folha(im, 1, True).save(alvo, lossless=True, quality=70, method=4)
        elif nome == 'fumaca.png':
            im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(alvo, quality=85, method=4)
        else:
            largura = 1360 if nome == 'expressoes.png' else 900 if nome == 'escapamento_cromado.png' else 1024 if nome == 'itens.png' else min(1920, im.width)
            im.convert('RGB').resize((largura, round(largura * im.height / im.width)), Image.LANCZOS).save(alvo, quality=88, method=4)
        manifesto[nome] = {'arquivo': saida, 'bytes': os.path.getsize(caminho)}
        antes += os.path.getsize(caminho); depois += os.path.getsize(alvo)
    with open(os.path.join(DESTINO, 'manifesto.json'), 'w') as f:
        json.dump(manifesto, f, indent=1)
    print(f'{len(manifesto)} artes: {antes / 1e6:.1f} MB viraram {depois / 1e6:.1f} MB para o celular.')


if __name__ == '__main__':
    sys.exit(main())
