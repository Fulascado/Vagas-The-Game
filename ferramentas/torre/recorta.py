"""Recorta as folhas de poses da torre (fundo magenta) em tiras transparentes.

    python3 -I recorta.py <pasta das artes> <pasta assets> <saida.js>

Bichos: <pasta>/inimigos_torre/*.png, duas filas de quatro poses olhando para a ESQUERDA. Viram assets/luta/<id>.webp.
Gente:  <pasta>/npcs_torre/*.png, oito bonecos em cima e quatro retratos embaixo. Viram assets/gente/<folha>.webp.
A tabela com as medidas de cada quadro sai em js/torre_arte.js.
Precisa de pillow, numpy e scipy.
"""
import glob, json, os, sys, unicodedata
import numpy as np
from PIL import Image
from scipy import ndimage as nd

# folha: [(id, porte em relação a uma pessoa), ...] na ordem das filas
BICHOS = {'Anjo Beto': [('anjo', 1), ('tenor', .92)], 'Bau que Morde': [('mimico', .6), ('dono', 1)], 'Cogumelo Coach': [('cogumelo', .95), ('espantalho', 1)],
          'Corvo Contador': [('corvo', .92), ('viuva', .94)], 'Duende do Boleto': [('duende', .92), ('minotauro', 1.08)], 'Esqueleto Fitness': [('esqueleto', 1), ('dragao', .96)],
          'Fantasma do Sindico': [('fantasma', 1), ('slime', .6)], 'Filipo': [('filipo', 1)], 'Grande Boldo': [('boldo', 1.06), ('finada', 1)],
          'Livro Mordedor': [('livro', .74), ('tomate', .84)], 'Muda Brava': [('muda_brava', .9), ('vaso', .96)], 'Mula com Cabeca': [('mula', 1), ('capivara', .94)],
          'Orc Futebolista': [('orc', 1), ('elfo', 1)], 'Sino Resmungao': [('sino', .96), ('pregador', .98)], 'Zumbi de Plantao': [('zumbi', .96), ('lapide', .9)]}
GENTE = {'Povo da biblioteca': ('biblioteca', ['traca', 'cochilo', 'lanca', 'ze_elevador']), 'Fregueses do Boteco': ('boteco', ['freguesa_fundo', 'osmar', 'valdir', 'alho']),
         'Bancas da Feira': ('feira', ['moca_relogio', 'homem_mapa', 'senhor_meia', 'tampinha']), 'Turma do acampamento': ('acampamento', ['mato', 'neblina', 'tomada', 'cuica']),
         'Gente do templo': ('templo', ['maestrina', 'coveiro', 'camomilo', 'perpetua']), 'Moradores da torre': ('moradores', ['orc_croche', 'cogumelinho', 'robo_marmita', 'bruxa'])}
ALTO, RETRATO = 320, 224
# Bicho sem pescoço: o retrato pega o corpo quase todo.
ROSTO = {'mimico': 1.12, 'slime': 1.2, 'livro': 1.02, 'tomate': .82, 'vaso': .86, 'lapide': .84, 'sino': .86, 'muda_brava': .66, 'tenor': .62}

limpo = lambda t: unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()


def tirar_fundo(rgb):
    """Magenta vira transparência. Beira, brilho e véu misturados com o fundo voltam à cor que tinham."""
    a = rgb.astype(np.float32); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    puro = m > 105; perto, _ = nd.label(m > 26); ids = np.unique(perto[puro]); fundo = np.isin(perto, ids[ids > 0])
    alfa = np.where(fundo, np.clip(1 - m / 232, 0, 1), 1); alfa[alfa < .1] = 0
    k = np.maximum(alfa, .1)[..., None]; cor = np.clip((a - (1 - alfa[..., None]) * np.array([247, 2, 247], np.float32)) / k, 0, 255)
    # o que sobrou de rosa nos dois pontos da beira
    beira = nd.binary_dilation(alfa == 0, iterations=4) & (alfa > 0); s = np.clip(np.minimum(cor[..., 0], cor[..., 2]) - cor[..., 1], 0, None) * beira
    cor[..., 0] -= s; cor[..., 2] -= s
    return np.dstack([cor, alfa * 255]).astype(np.uint8)


def figuras(rgba, n):
    """As n maiores manchas são os bonecos; faísca, folha e gota solta vão com o boneco mais perto."""
    cheio = rgba[..., 3] > 90; rot, q = nd.label(cheio, np.ones((3, 3))); area = np.bincount(rot.ravel())[1:]; cx = nd.find_objects(rot)
    # brilho grudado pode virar várias manchas: só conta como boneco quem é grande e alto
    grandes = sorted(range(q), key=lambda i: -area[i])[:n]; dono = {}
    # distância de verdade até o corpo de cada boneco (em 1/4 do tamanho): a caixa de um braço esticado engana
    r4 = rot[::4, ::4]; dist = {}
    for g in grandes:
        d, (iy, ix) = nd.distance_transform_edt(r4 != g + 1, return_indices=True); dist[g] = (d * 4, ix * 4)
    for i in range(q):
        if area[i] < 12: continue
        if i in grandes: dono[i] = i; continue
        y, x = cx[i]
        cy, cxx = np.where(rot[y, x] == i + 1); cy = (cy + y.start) // 4; cxx = (cxx + x.start) // 4
        def longe(g):
            d, ix = dist[g]; v = d[cy, cxx]; k = v.argmin(); return v[k] * (2.4 if cxx[k] * 4 > ix[cy[k], cxx[k]] + 8 else 1)  # efeito de golpe sai pela frente, que é a esquerda
        dono[i] = min(grandes, key=longe)
    saida = []
    for g in grandes:
        meus = np.isin(rot, [i + 1 for i, d in dono.items() if d == g]); outros = np.isin(rot, [i + 1 for i, d in dono.items() if d != g])
        zona = nd.binary_dilation(meus, iterations=5) & ~nd.binary_dilation(outros, iterations=2) | meus
        ys, xs = np.where(zona & (rgba[..., 3] > 0)); t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        im = rgba[t:b, l:r].copy(); im[~zona[t:b, l:r]] = 0
        gy, gx = cx[g]; saida.append(dict(im=im, t=t, b=b, l=l, r=r, corpo=(rot == g + 1)[t:b, l:r], pe=gy.stop, topo=gy.start, cx=(gx.start + gx.stop) / 2))
    return saida


def ancora(f):
    ys, xs = np.where(f['corpo']); h = ys.max() - ys.min(); return .55 * xs[ys > ys.max() - h * .14].mean() + .45 * xs.mean()


def menor(im, e):
    p = Image.fromarray(im, 'RGBA').convert('RGBa'); return p.resize((max(1, round(p.width * e)), max(1, round(p.height * e))), Image.LANCZOS).convert('RGBA')


def tira(quadros, alvo):
    W, H = sum(q.width + 2 for q in quadros), max(q.height for q in quadros); t = Image.new('RGBA', (W, H)); x, xs = 0, []
    for q in quadros: t.paste(q, (x, 0)); xs.append(x); x += q.width + 2
    t.save(alvo, quality=92, method=6, alpha_quality=95); return xs


def main(origem, assets, js):
    os.makedirs(f'{assets}/gente', exist_ok=True); bichos, gente = {}, {}
    for f in sorted(glob.glob(f'{origem}/inimigos_torre/*.png')):
        ids = next(v for k, v in BICHOS.items() if limpo(os.path.basename(f)).startswith(k)); rgba = tirar_fundo(np.asarray(Image.open(f).convert('RGB'))); H = rgba.shape[0]
        fs = figuras(rgba, 8); fs.sort(key=lambda q: q['pe']); filas = [sorted(fs[:4], key=lambda q: q['cx']), sorted(fs[4:], key=lambda q: q['cx'])]
        e = ALTO / (H * .435)
        for (i, porte), fila in zip(ids if len(ids) > 1 else [ids[0]], [filas[0] + filas[1]] if len(ids) == 1 else filas):
            quadros, med = [], []
            for n, q in enumerate(fila):
                base = fila[n - n % 4]['pe']; pe = q['pe'] if abs(q['pe'] - base) < H * .02 else base
                im = menor(q['im'], e); quadros.append(im); med.append([im.width, im.height, round(ancora(q) * e, 1), round((pe - q['t']) * e, 1)])
            xs = tira(quadros, f'{assets}/luta/{i}.webp'); alto = med[0][1]
            c = fila[0]; bw = c['corpo']; hh = bw.shape[0]; topo = np.where(bw.any(1))[0][0]; lin = np.where(bw[topo:topo + int(hh * .4)])[1]; meio = (np.percentile(lin, 2) + np.percentile(lin, 98)) / 2; lado = hh * ROSTO.get(i, .56)
            bichos[i] = dict(altura=round(alto / porte, 1), olha='e', q=[[x, *m] for x, m in zip(xs, med)], r=[round((meio - lado / 2) * e), round((topo - lado * .04) * e), round(lado * e)])
    for f in sorted(glob.glob(f'{origem}/npcs_torre/*.png')):
        folha, ids = next(v for k, v in GENTE.items() if limpo(os.path.basename(f)).startswith(k)); rgb = np.asarray(Image.open(f).convert('RGB')); H = rgb.shape[0]; meio = H // 2
        rgba = tirar_fundo(rgb[:meio - 4]); fs = sorted(figuras(rgba, 8), key=lambda q: q['cx']); alto = max(q['pe'] - q['topo'] for q in fs); e = 300 / alto
        quadros, med = [], []
        for n, q in enumerate(fs):
            im = menor(q['im'], e); quadros.append(im); med.append([im.width, im.height, round(ancora(q) * e, 1), round((q['pe'] - q['t']) * e, 1)])
        # retratos: a moldura clara marca os quatro cartões
        b = rgb[meio + 8:].astype(int); claro = (b.min(2) > 110) & (np.ptp(b, 2) < 60); col = claro.sum(0); rots, k = nd.label(nd.binary_closing(col > 4, iterations=30)); cs = [s[0] for s in nd.find_objects(rots) if s[0].stop - s[0].start > H * .15]
        assert len(cs) == 4, (f, cs); lin = np.where((claro.sum(1)) > rgb.shape[1] * .4)[0]; y0, y1 = lin.min() + meio + 8, lin.max() + meio + 8
        for s in cs:
            d = round(H * .0075); c = Image.fromarray(rgb[y0 + d:y1 - d, s.start + d:s.stop - d]).resize((RETRATO, RETRATO), Image.LANCZOS).convert('RGBA'); quadros.append(c); med.append([RETRATO, RETRATO])
        xs = tira(quadros, f'{assets}/gente/{folha}.webp'); gente[folha] = dict(ids=ids, q=[[x, *m] for x, m in zip(xs, med)])
    with open(js, 'w') as s:
        s.write('// Feito por ferramentas/torre/recorta.py: não edite à mão.\n// BICHOS: poses de luta. 0 parado, 1 preparando, 2 golpe, 3 apanhou (o Filipo tem oito, veja poses.js). q: [x, largura, altura, pé na horizontal, chão]. r: onde fica o rosto no quadro 0.\nexport const BICHOS = {\n')
        s.write(',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in bichos.items())); s.write('\n};\n// GENTE: dois bonecos por pessoa, depois os quatro retratos.\nexport const GENTE_ARTE = {\n')
        s.write(',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in gente.items())); s.write('\n};\n')


if __name__ == '__main__': main(*sys.argv[1:4])
