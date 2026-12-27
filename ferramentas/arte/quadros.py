# Chão, caminho, parede e topo do templo e do cemitério da torre. python3 quadros.py -> assets/masmorra/templo.webp e cemiterio.webp
# Cada quadro tem 1024: quatro partes de 512 que se repetem sem emenda (ver QUADRO em js/masmorra_arte.js). Tudo sai em 256 e dobra, para ficar no pixel dos outros.
import os
import numpy as np
from PIL import Image, ImageDraw

S = 256
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/masmorra/')
R = np.random.default_rng(49)
Y, X = np.mgrid[0:S, 0:S]


def cor(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def ruido(n, a=S, l=S):
    """Ruído suave que se repete na borda. n = quantas manchas por lado."""
    g = R.random((n, n)); y, x = np.mgrid[0:a, 0:l]; u = x / l * n; v = y / a * n
    i, j = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = u - i, v - j; fu, fv = fu * fu * (3 - 2 * fu), fv * fv * (3 - 2 * fv)
    p = lambda b, c: g[b % n, c % n]
    return (p(j, i) * (1 - fu) + p(j, i + 1) * fu) * (1 - fv) + (p(j + 1, i) * (1 - fu) + p(j + 1, i + 1) * fu) * fv


def nuvem(a=S, l=S):
    return (ruido(6, a, l) + .6 * ruido(16, a, l) + .4 * ruido(40, a, l)) / 2


def tom(paleta, v):
    """Valor 0..1 vira uma cor da paleta, em degraus."""
    p = np.array([cor(c) for c in paleta]); return p[np.clip((v * len(p)).astype(int), 0, len(p) - 1)]


def pedras(n, m, jeito=.36, achata=1.0):
    """Pedras irregulares que se repetem: devolve o número da pedra, a distância até a junta e a posição dentro dela."""
    c = np.array([((i + .5 + (j % 2) * .5 + R.uniform(-jeito, jeito)) * S / n, (j + .5 + R.uniform(-jeito, jeito)) * S / m) for j in range(m) for i in range(n)])
    d1 = np.full((S, S), 1e9); d2 = d1.copy(); q = np.zeros((S, S), int); dx1 = np.zeros((S, S)); dy1 = dx1.copy()
    for k, (cx, cy) in enumerate(c):
        dx = (X - cx + S / 2) % S - S / 2; dy = (Y - cy + S / 2) % S - S / 2; d = np.hypot(dx, dy * achata); perto = d < d1
        d2 = np.where(perto, d1, np.minimum(d2, d)); q = np.where(perto, k, q); dx1 = np.where(perto, dx, dx1); dy1 = np.where(perto, dy, dy1); d1 = np.where(perto, d, d1)
    return q, d2 - d1, dx1, dy1


def blocos(alturas, larguras, desvio, a=S, l=S):
    """Alvenaria: número do bloco e distância até as bordas de cima/esquerda e de baixo/direita."""
    y, x = np.mgrid[0:a, 0:l]; num = np.zeros((a, l), int); cima = np.zeros((a, l)); baixo = cima.copy(); esq = cima.copy(); dir_ = cima.copy(); topo = 0; k = 0
    for i, h in enumerate(alturas):
        w = larguras[i % len(larguras)]; f = slice(topo, min(a, topo + h)); u = (x[f] + desvio[i % len(desvio)]) % l; b = u // w
        num[f] = k + b; cima[f] = y[f] - topo; baixo[f] = topo + h - 1 - y[f]; esq[f] = u - b * w; dir_[f] = np.minimum(w, l - b * w) - 1 - (u - b * w); topo += h; k += 50
        if topo >= a: break
    return num, cima, baixo, esq, dir_


def salvar(nome, partes):
    q = Image.new('RGB', (1024, 1024))
    for i, p in enumerate(partes):
        im = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)); q.paste(im.resize((512, 512), Image.NEAREST), ((i % 2) * 512, (i // 2) * 512))
    q.save(SAIDA + nome + '.webp', quality=86, method=6); print(nome, os.path.getsize(SAIDA + nome + '.webp') // 1024, 'KB')


# ================= templo =================
def templo_chao():
    n = nuvem(); L = 64; u, v = X % L, Y % L; bx, by = X // L, Y // L; laje = R.uniform(-.13, .13, (4, 4))[by, bx]
    a = tom(['#6b5b52', '#77665a', '#827163', '#8d7b6b', '#988674', '#a4927e'], np.clip(n * .75 + .16 + laje, 0, .999))
    veio = np.abs(np.sin((X * .06 + ruido(5) * 9 + by * 2))) < .035; a[veio] *= .88
    a[(u < 1) | (v < 1)] = cor('#43363a'); a[((u == 1) | (v == 1)) & (u > 0) & (v > 0)] *= 1.13; a[(u == L - 1) | (v == L - 1)] *= .84
    # Losango azul no encontro das lajes, com fio de ouro.
    d = np.minimum(u, L - u) + np.minimum(v, L - v); m = d <= 14; a[m] = tom(['#26395f', '#2d4672', '#365485'], np.clip(n[m] * .9 + .05, 0, .999)); a[(d == 14) | (d == 13)] = cor('#b98f45'); a[d == 15] = cor('#43363a'); a[(d < 12) & (v < 8) & (v > 0) & (u % 7 == 1)] += 16
    a[d <= 3] = cor('#d8b05c'); a[d == 4] = cor('#7d5a2a'); return a


def templo_caminho():
    n = nuvem(); a = tom(['#5b1626', '#66192b', '#711d30', '#7b2235'], n)
    a[(X + Y) % 2 == 0] *= .95
    # Damasco: a folha de boldo se repete em xadrez.
    L = 64
    for desl in ((0, 0), (32, 32)):
        u = (X + desl[0]) % L - 32; v = (Y + desl[1]) % L - 32; w = 11 * np.sin(np.clip((v + 22) / 44, 0, 1) * np.pi) ** .8 * (1 + .16 * np.cos(v * 1.3)); f = (np.abs(u) < w) & (np.abs(v) < 22)
        a[f] = tom(['#8e2f3d', '#98363f', '#a23f43'], np.clip(n[f], 0, .999)); b = f & (np.abs(u) > w - 1.6); a[b] = cor('#c4964a'); a[f & (np.abs(u) < 1)] = cor('#c4964a'); a[f & (np.abs((v + np.abs(u) * 1.1) % 9) < 1.1) & (np.abs(u) < w - 2)] = cor('#bd7f48')
        a[(np.abs(u) < 1) & (v >= 22) & (v < 26)] = cor('#c4964a'); a[(np.abs(u) + np.abs(v - 29)) < 3.5] = cor('#c4964a'); a[(np.abs(u) + np.abs(v - 29)) < 1.5] = cor('#711d30')
    return a


def templo_parede():
    A = 96; num, ci, ba, es, di = blocos([10, 14, 14, 14, 14, 14, 16], [32], [0, 16], A); n = nuvem(A, S); t = R.uniform(-.12, .12, 400)[num]
    a = tom(['#5f534e', '#6c5f57', '#796b60', '#86776a', '#928375'], np.clip(n * .8 + .1 + t, 0, .999)); a[(ci == 0) | (es == 0)] *= 1.16; a[(ba == 0) | (di == 0)] = cor('#3c3236')
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    # Rodapé de madeira e cornija dourada: seguram a parede toda.
    d.rectangle([0, 78, 255, 95], fill='#4a2f24'); d.rectangle([0, 78, 255, 79], fill='#8a5c3a')
    for x in range(0, 256, 16): d.rectangle([x + 2, 82, x + 13, 92], fill='#5c3b2b', outline='#35211b'); d.line([x + 3, 83, x + 12, 83], fill='#7a5039')
    d.rectangle([0, 0, 255, 6], fill='#7a5a2c'); d.rectangle([0, 1, 255, 2], fill='#d8b05c'); d.rectangle([0, 6, 255, 7], fill='#33272b')
    for x in range(0, 256, 8): d.rectangle([x + 2, 3, x + 5, 5], fill='#b98f45')
    # Colunas no encontro dos ladrilhos 0/1 e 2/3.
    for x in (0, 128):
        for k in range(-7, 8): d.line([(x + k) % 256, 10, (x + k) % 256, 92], fill=['#4d4442', '#6a5e58', '#8d7f72', '#b3a48f', '#c6b79f', '#a99a87', '#8d7f72', '#c0b199', '#94867a', '#7d7067', '#a09180', '#6f635c', '#5f5450', '#514744', '#40383a'][k + 7])
        for y0, y1, m in ((7, 14, 11), (88, 95, 11)):
            for k in range(-m, m + 1): d.line([(x + k) % 256, y0, (x + k) % 256, y1], fill='#b98f45' if abs(k) < m else '#4d3a26')
            for k in range(-m + 1, m): im.putpixel(((x + k) % 256, y0 + 1), (232, 200, 122))
    # Vitrais: o do meio de cada par é aceso. Um tem o boldo, o outro tem a caneca.
    vit = [['#c8434a', '#e0a23c', '#3f7fb8', '#5fa85a', '#8a5cb0', '#e8c65a'], ['#3f7fb8', '#5cc0c8', '#e0a23c', '#c8434a', '#7a4fa0', '#a8d468']]
    for q, cx in enumerate((64, 192)):
        l, y0, y1 = 17, 14, 74; dentro = Image.new('L', (S, A), 0); m = ImageDraw.Draw(dentro)
        d.polygon([(cx - l - 4, y1 + 2), (cx - l - 4, y0 + 18), (cx, y0 - 5), (cx + l + 4, y0 + 18), (cx + l + 4, y1 + 2)], fill='#c0b199', outline='#40383a'); d.rectangle([cx - l - 6, y1 + 1, cx + l + 6, y1 + 5], fill='#d0c1a7', outline='#40383a')
        m.polygon([(cx - l, y1), (cx - l, y0 + 19), (cx, y0), (cx + l, y0 + 19), (cx + l, y1)], fill=255); M = np.array(dentro) > 0; B = np.array(im).astype(float); yy, xx = np.nonzero(M)
        ang = np.arctan2(yy - 40, xx - cx); rr = np.hypot(yy - 40, (xx - cx) * 1.15); setor = np.floor((ang + np.pi) / (np.pi / 4)).astype(int) % 8; anel = np.digitize(rr, [12, 22, 31]); esc = (setor + anel * 2) % 6
        c = np.array([cor(k) for k in vit[q]])[esc] * (1.18 - rr / 90)[:, None]; chumbo = (np.abs(rr - 12) < .9) | (np.abs(rr - 22) < .8) | (np.abs(rr - 31) < .8) | (np.abs(((ang + np.pi) % (np.pi / 4)) * rr) < .8) & (rr > 12); c[chumbo] = cor('#2a1f2c'); luz = (xx - cx + yy) % 17 < 2; c[luz & ~chumbo] += 34
        B[yy, xx] = np.clip(c, 0, 255); im = Image.fromarray(B.astype(np.uint8)); d = ImageDraw.Draw(im); d.ellipse([cx - 11, 29, cx + 11, 51], fill='#f4dc94' if q == 0 else '#bfe6ea', outline='#2a1f2c')
        if q == 0:
            for s in (-1, 1): d.polygon([(cx, 48), (cx + s * 9, 42), (cx + s * 8, 34), (cx + s * 2, 38)], fill='#4d9a4a', outline='#24532c')
            d.polygon([(cx, 47), (cx - 4, 38), (cx, 31), (cx + 4, 38)], fill='#7cc95e', outline='#24532c'); d.line([cx, 34, cx, 49], fill='#24532c')
        else: d.rectangle([cx - 6, 36, cx + 3, 47], fill='#e8a93a', outline='#5a3518'); d.rectangle([cx + 4, 38, cx + 7, 44], outline='#5a3518'); d.rectangle([cx - 7, 33, cx + 4, 36], fill='#fff8e4', outline='#8a7a5a'); d.line([cx - 3, 38, cx - 3, 45], fill='#ffd98a')
        d.line([(cx - l, y1), (cx - l, y0 + 19), (cx, y0), (cx + l, y0 + 19), (cx + l, y1)], fill='#2a1f2c')
    # Nicho com vela entre os vitrais.
    for cx in (22, 106, 150, 234):
        d.pieslice([cx - 7, 34, cx + 7, 48], 180, 360, fill='#2f262b'); d.rectangle([cx - 7, 41, cx + 7, 58], fill='#2f262b'); d.rectangle([cx - 9, 58, cx + 9, 60], fill='#c0b199', outline='#40383a'); d.rectangle([cx - 2, 49, cx + 1, 57], fill='#f0e6cc'); d.rectangle([cx - 1, 44, cx, 48], fill='#ffd76a'); im.putpixel((cx - 1, 43), (255, 246, 207))
    # Meio ladrilho para o lado: coluna e vitral caem no centro de um ladrilho e nunca saem cortados no canto da sala.
    p = np.zeros((S, S, 3)); p[:A] = np.roll(np.array(im), 32, 1); p[A:2 * A] = p[:A]; p[2 * A:] = p[:S - 2 * A]; return p


def templo_topo():
    n = nuvem(); num, ci, ba, es, di = blocos([16] * 16, [32], [0, 16]); a = tom(['#1d1830', '#221c38', '#282140', '#2e2648'], np.clip(n * .8 + R.uniform(0, .2, 900)[num], 0, .999)); arco = np.hypot(es - 16, (ci - 2) * 1.1); a[(ba == 0) | (es == 0)] = cor('#120e20'); a[(ci == 0)] *= 1.3; a[(arco > 15) & (arco < 16.4) & (ci > 6)] = cor('#151026'); return a


# ================= cemitério =================
def terra(paleta, folhas):
    n = nuvem(); a = tom(paleta, n); p = R.random((S, S)); a[p > .985] *= 1.25; a[p < .02] *= .75
    for _ in range(folhas):   # capim seco em tufos
        x, y = R.integers(0, S, 2); c = cor(['#5d6b52', '#6d7a58', '#4e5c4a', '#7b7a56'][R.integers(4)])
        for k in range(-3, 4):
            h = int(R.integers(3, 8)); 
            for j in range(h): a[(y - j) % S, (x + k * 2 + int(k * j * .18)) % S] = c * (.72 + j / h * .42)
    return a


def cemiterio_chao():
    a = terra(['#2f3336', '#353a3a', '#3c413e', '#434842', '#4a4e45'], 150)
    for _ in range(46):   # folha caída
        x, y = R.integers(0, S, 2); c = cor(['#8a5a34', '#a06a35', '#6d4630', '#94793f'][R.integers(4)])
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, -1), (1, -1), (2, -1)): a[(y + dy) % S, (x + dx) % S] = c * (1.15 if dy else .9)
    for _ in range(9):   # ossinho e pedrinha
        x, y = R.integers(0, S, 2)
        for dx in range(7): a[y % S, (x + dx) % S] = cor('#c9c2ab')
        for dx, dy in ((0, -1), (0, 1), (6, -1), (6, 1), (-1, -1), (-1, 1), (7, -1), (7, 1)): a[(y + dy) % S, (x + dx) % S] = cor('#ddd6bf')
    return a


def cemiterio_caminho():
    q, b, dx, dy = pedras(9, 11, .3, 1.15); n = nuvem(); t = R.uniform(-.2, .2, 200)[q]; a = tom(['#474556', '#525063', '#5d5b6e', '#696779', '#757384', '#827f8e'], np.clip(n * .7 + .18 + t - dy / 60, 0, .999)); a[(b < 7) & (dy < 0) & (b >= 3)] *= 1.12; a[(b < 7) & (dy > 0)] *= .84; a[b < 3] = tom(['#26262f', '#2c2d34', '#313534'], n)[b < 3]
    m = (b < 4) & (ruido(12) > .6); a[m] = cor('#4b5d46'); return a


def cemiterio_parede():
    A = 96; num, ci, ba, es, di = blocos([12] * 8, [24, 24], [0, 12], A, 264); num, ci, ba, es, di = [k[:, :S] for k in (num, ci, ba, es, di)]; es = (X[:A] + (Y[:A] // 12 % 2) * 16) % 32; di = 31 - es; num = (Y[:A] // 12) * 50 + (X[:A] + (Y[:A] // 12 % 2) * 16) % S // 32
    n = nuvem(A, S); a = tom(['#3b3a49', '#454454', '#4f4e5f', '#59586a', '#646375'], np.clip(n * .8 + .1 + R.uniform(-.14, .14, 500)[num], 0, .999)); a[(ci == 0) | (es == 0)] *= 1.16; a[(ba == 0) | (di == 0)] = cor('#22222c')
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 255, 9], fill='#77768a'); d.rectangle([0, 0, 255, 2], fill='#9c9aac'); d.rectangle([0, 9, 255, 10], fill='#22222c')
    for x in range(0, 256, 32): d.line([x, 0, x, 9], fill='#4f4e5f')
    # Gavetas: duas fileiras, com placa, flor murcha e uma sem tampa.
    for i in range(8):
        x = 2 + i * 32
        for j, y in enumerate((16, 52)):
            aberta = (i, j) == (4, 1); d.rectangle([x, y, x + 27, y + 29], fill='#8d8b9b', outline='#22222c'); d.line([x + 1, y + 1, x + 26, y + 1], fill='#b9b7c4'); d.rectangle([x + 3, y + 4, x + 24, y + 26], fill='#12121a' if aberta else '#6b6a7c', outline='#3a394a')
            if aberta: d.rectangle([x + 7, y + 13, x + 11, y + 15], fill='#ffe08a'); d.rectangle([x + 16, y + 13, x + 20, y + 15], fill='#ffe08a'); d.point([(x + 9, y + 14), (x + 18, y + 14)], fill='#101018'); continue
            x -= 3; d.rectangle([x + 8, y + 7, x + 25, y + 16], fill='#b98f45', outline='#5f4522'); d.line([x + 10, y + 10, x + 23, y + 10], fill='#5f4522'); d.line([x + 12, y + 13, x + 21, y + 13], fill='#5f4522'); d.rectangle([x + 14, y + 20, x + 19, y + 24], fill='#4a4958')
            if (i + j) % 3 == 0: d.line([x + 16, y + 20, x + 13, y + 14], fill='#5f7a4a'); d.line([x + 17, y + 20, x + 21, y + 13], fill='#5f7a4a'); d.rectangle([x + 11, y + 11, x + 14, y + 14], fill='#b0546a'); d.rectangle([x + 20, y + 10, x + 23, y + 13], fill='#c8a04e')
            if (i, j) in ((2, 0), (7, 1)): d.ellipse([x + 11, y + 5, x + 22, y + 16], fill='#ddd6bf', outline='#3a394a'); d.rectangle([x + 11, y + 9, x + 22, y + 11], fill='#15151f'); d.rectangle([x + 14, y + 16, x + 19, y + 18], fill='#ddd6bf')   # o retrato é uma caveira de óculos escuros
    b = np.array(im).astype(float)
    for _ in range(16):   # cipó seco descendo
        x = float(R.integers(0, S)); 
        for y in range(10, int(R.integers(26, 90))):
            x += R.uniform(-.7, .7); b[y, int(x) % S] = cor('#3d4a38')
            if R.random() < .3: b[y, int(x + 1) % S] = b[y, int(x - 1) % S] = cor('#5f7050')
    b[88:] = b[88:] * .62; m = (ruido(20, A, S) > .52) & (Y[:A] > 86); b[m] = cor('#46543f'); p = np.zeros((S, S, 3)); p[:A] = b; p[A:2 * A] = b; p[2 * A:] = b[:S - 2 * A]; return p


def cemiterio_topo(): return terra(['#13161f', '#171b24', '#1b202a', '#1f2530'], 40) * .8


salvar('templo', [templo_chao(), templo_caminho(), templo_parede(), templo_topo()])
salvar('cemiterio', [cemiterio_chao(), cemiterio_caminho(), cemiterio_parede(), cemiterio_topo()])
