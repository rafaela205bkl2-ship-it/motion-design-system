"""Separa a arte em camadas e gera as texturas 3D da camisa.

Uso (requer numpy, scipy e opencv-python-headless):
    python3 producoes/andrade-imports-fim-de-ano/preparar_camadas.py
Entrada: fontes/arte.jpg (1125x2000) e fontes/foto-gola-costas.jpg
Saída:   public/producoes/<slug>/imagens/*.png|jpg e src/producoes/<slug>/camadas.json

As camadas são recortadas por diferença contra o fundo reconstruído: empilhadas
em repouso, devolvem exatamente os pixels da arte original.
"""
import json
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d

AQUI = Path(__file__).parent
SLUG = AQUI.name
RAIZ = AQUI.parents[1]
OUT = RAIZ / "public/producoes" / SLUG / "imagens"
arte = cv2.imread(str(AQUI / "fontes/arte.jpg")).astype(np.float32)
H, W = arte.shape[:2]
modelo = json.loads((RAIZ / "src/producoes" / SLUG / "modelo-camisa.json").read_text())


def elipse(n):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def dilata(m, n):
    return cv2.dilate(m.astype(np.uint8), elipse(n)) > 0


def erode(m, n):
    return cv2.erode(m.astype(np.uint8), elipse(n)) > 0


def poligono(pts):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(pts) * 16).astype(np.int32)], 1, shift=4)
    return m > 0


def caixa(x0, y0, x1, y1):
    m = np.zeros((H, W), bool)
    m[y0:y1, x0:x1] = True
    return m


def blur(img, s):
    return cv2.GaussianBlur(img, (0, 0), s)


def preencher(img, mask):
    """Preenchimento por membrana: difunde a cor de fora até ficar sem emendas."""
    h, w = mask.shape
    peq = lambda z, n: cv2.resize(z, (w // n, h // n), interpolation=cv2.INTER_AREA)
    atual = None
    for n in (16, 8, 4, 2, 1):
        livre = peq((~mask).astype(np.float32), n)[..., None]
        fonte = peq(img * (~mask)[..., None], n)
        fora = fonte / np.maximum(livre, 1e-3)
        fixo = livre > 0.99
        if atual is None:
            media = (fonte.sum((0, 1)) / livre.sum()).reshape(1, 1, 3)
            atual = np.where(fixo, fora, media)
        else:
            atual = cv2.resize(atual, (fora.shape[1], fora.shape[0]), interpolation=cv2.INTER_LINEAR)
        for _ in range({16: 400, 8: 120, 4: 40, 2: 15, 1: 6}[n]):
            atual = np.where(fixo, fora, blur(atual.astype(np.float32), 1.2))
    return np.where(mask[..., None], atual, img).astype(np.float32)


def salva(nome, img, alpha=None):
    img = np.clip(img, 0, 255).astype(np.uint8)
    if alpha is not None:
        img = np.dstack([img, np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    cv2.imwrite(str(OUT / nome), img, [cv2.IMWRITE_JPEG_QUALITY, 95] if nome.endswith("jpg") else [])


# ------------------------------------------------------------------ fundo
sil = poligono(modelo["contorno"])
furo = poligono(modelo["furoGola"])
fundo = arte.copy()
sm = dilata(sil, 27)
bordas = np.array([(np.where(l)[0].min(), np.where(l)[0].max()) if l.any() else (565, 565) for l in sm], np.float32)
ys = np.where(sm.any(1))[0]
faixa = slice(ys.min(), ys.max() + 1)
xs = np.arange(W, dtype=np.float32)
mapa_e, mapa_d = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
for y in range(H):
    e, d = bordas[y]
    mapa_e[y] = e - np.abs(xs - e) * min(1, e / max(1, 565 - e))
    mapa_d[y] = d + np.abs(d - xs) * min(1, (W - 1 - d) / max(1, d - 565))
gy = np.repeat(np.arange(H, dtype=np.float32)[:, None], W, 1)
esq = cv2.remap(arte, mapa_e, gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
dir_ = cv2.remap(arte, mapa_d, gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
t = np.clip((xs - 450) / 230, 0, 1)
t = (t * t * (3 - 2 * t))[None, :, None]
reflexo = esq * (1 - t) + dir_ * t
reflexo = gaussian_filter(reflexo, (5, 4, 0)) - gaussian_filter(reflexo, (45, 45, 0))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
suave = preencher(arte, sm)
# baixa frequência difundida + detalhe do estádio refletido, sumindo para o centro
forca = np.clip(np.abs(xx - 565) / 260, 0, 1)[..., None] ** 1.5
interno = suave + reflexo * 0.5 * forca
# a camisa esconde o centro do clarão: devolve o brilho atrás dela
clarao = np.exp(-(((xx - 565) / 210) ** 2 + ((yy - 1030) / 260) ** 2))[..., None]
interno += clarao * np.array([30, 105, 120], np.float32) * 0.45
interno += np.random.default_rng(7).normal(0, 1.6, (H, W, 1))
m = blur(dilata(sil, 13).astype(np.float32), 4)
m = np.where(sil, 1, m)[..., None]
fundo = fundo * (1 - m) + interno * m

# ------------------------------------------------------------------ textos
CAIXAS = {
    "logo": (415, 55, 715, 272),
    "rio": (200, 288, 930, 342),
    "promocao": (176, 336, 950, 458),
    "fimdeano": (176, 436, 950, 538),
    "edicao": (178, 537, 460, 577),
    "oferta": (665, 537, 948, 577),
    "painel": (150, 1440, 975, 1745),
    "produto": (276, 1440, 840, 1518),
    "de": (296, 1522, 834, 1572),
    "preco": (250, 1568, 878, 1678),
    "parcela": (376, 1674, 752, 1720),
    "chip1": (180, 1760, 636, 1814),
    "chip2": (642, 1760, 945, 1814),
    "chip3": (80, 1816, 449, 1870),
    "chip4": (453, 1816, 1045, 1870),
    "cta": (298, 1900, 828, 1962),
}
brilho = arte.max(2)
baixa = cv2.medianBlur(np.clip(brilho, 0, 255).astype(np.uint8), 75).astype(np.float32)


def tinta(nome, limiar, folga):
    return dilata(caixa(*CAIXAS[nome]) & (brilho - baixa > limiar), folga)


mask_txt = np.zeros((H, W), bool)
for n in ("logo", "rio", "promocao", "fimdeano", "edicao", "oferta"):
    mask_txt |= tinta(n, 12, 25)
mask_txt &= ~sil
paralelogramo = dilata(poligono([(262, 1478), (290, 1478), (308, 1449), (832, 1449), (822, 1478), (966, 1478), (868, 1735), (160, 1735)]), 23)
chips = np.zeros((H, W), bool)
for n in ("chip1", "chip2", "chip3", "chip4", "cta"):
    chips |= caixa(*CAIXAS[n])
chips |= caixa(78, 1754, 1048, 1876)
fundo = preencher(fundo, mask_txt | paralelogramo | chips)
salva("fundo.jpg", fundo)

# painel sem textos (os textos entram por cima, um a um)
mask_painel = np.zeros((H, W), bool)
interior = erode(poligono([(262, 1478), (966, 1478), (868, 1735), (160, 1735)]), 27)
for n in ("de", "preco", "parcela"):
    mask_painel |= caixa(*CAIXAS[n])
mask_painel = dilata(mask_painel, 9) & interior
etiqueta = dilata(poligono([(308, 1450), (831, 1450), (808, 1510), (285, 1510)]), 7)
painel_limpo = preencher(arte, mask_painel | etiqueta)
painel_limpo = np.where((paralelogramo & (gy > 1478))[..., None], painel_limpo, fundo)
# refaz a borda superior escondida pela etiqueta
cv2.line(painel_limpo, (288, 1480), (834, 1480), (86, 78, 70), 2, cv2.LINE_AA)

camadas = {}


def camada(nome, frente, tras, regiao, limiar=42.0, suaviza=2.0):
    x0, y0, x1, y1 = CAIXAS[nome]
    reg = caixa(x0, y0, x1, y1) & regiao
    pluma = np.where(reg, np.clip(blur(erode(reg, 5).astype(np.float32), suaviza), 0, 1), 0)
    a = np.clip(np.abs(frente - tras).max(2) / limiar, 0, 1) * pluma
    f = tras + (frente - tras) / np.maximum(a, 1e-3)[..., None]
    f = np.where(a[..., None] > 0.004, f, frente)
    salva(f"{nome}.png", f[y0:y1, x0:x1], a[y0:y1, x0:x1])
    camadas[nome] = {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0}
    return a


tudo = np.ones((H, W), bool)
b, g, r = arte[..., 0], arte[..., 1], arte[..., 2]
amarelo = blur(((r - b) > 45).astype(np.float32), 1.2) > 0.35
zona = (gy > 436) & (gy < 458)
# a cedilha do Ç (prateada) invade a linha de baixo
linha1 = (gy <= 444) | (zona & ~dilata(amarelo, 5) & (np.abs(xs[None] - 712) < 16))
camada("logo", arte, fundo, mask_txt)
camada("rio", arte, fundo, mask_txt)
camada("promocao", arte, fundo, mask_txt & linha1)
camada("fimdeano", arte, fundo, mask_txt & ~linha1)
camada("edicao", arte, fundo, mask_txt)
camada("oferta", arte, fundo, mask_txt)
camada("painel", painel_limpo, fundo, paralelogramo & (gy > 1470), limiar=10)
camada("produto", arte, np.where(etiqueta[..., None], painel_limpo, arte), etiqueta, limiar=8, suaviza=1)
for n in ("de", "preco", "parcela"):
    camada(n, arte, painel_limpo, mask_painel)
for n in ("chip1", "chip2", "chip3", "chip4", "cta"):
    camada(n, arte, fundo, tudo, limiar=8, suaviza=1)

# cortes entre letras: coluna com menos tinta perto da posição esperada
def cortes(nome, n, regiao):
    x0, y0, x1, y1 = CAIXAS[nome]
    e = np.where(regiao, np.clip(brilho - 60, 0, None), 0)[y0:y1, x0:x1].sum(0)
    e = gaussian_filter1d(e, 1.5)
    cheio = np.where(e > e.max() * 0.03)[0]
    ini, fim = cheio.min(), cheio.max()
    passo = (fim - ini) / n
    out = [0]
    for i in range(1, n):
        c = ini + passo * i
        j = np.arange(int(c - passo * 0.32), int(c + passo * 0.32))
        out.append(int(j[np.argmin(e[j] + np.abs(j - c) * 2)]))
    return out + [x1 - x0]


camadas["promocao"]["cortes"] = cortes("promocao", 8, mask_txt & linha1)
camadas["fimdeano"]["cortes"] = cortes("fimdeano", 10, mask_txt & ~linha1)

# ------------------------------------------------------------------ texturas 3D
bx0, by0, bx1, by1 = modelo["recorte"]


def estende(img, dentro):
    """Repete a cor da borda para fora, para a lateral nunca puxar o fundo."""
    from scipy.ndimage import distance_transform_edt

    idx = distance_transform_edt(~dentro, return_indices=True, return_distances=False)
    return img[idx[0], idx[1]]


nucleo = erode(sil, 3)
hsv_s = (arte.max(2) - arte.min(2)) / np.maximum(arte.max(2), 1)
eh_amarelo = (hsv_s > 0.55) & (arte.max(2) > 125)


def regioes(lista):
    m = np.zeros((H, W), bool)
    for q in lista:
        m |= caixa(*q)
    return m


logos = [(398, 786, 504, 838), (644, 758, 726, 860)]
punhos = [(198, 892, 306, 972), (820, 892, 928, 972)]
viv_ombro = [(354, 654, 408, 716), (722, 654, 776, 716)]
viv_lado = [(358, 1040, 382, 1404), (746, 1040, 774, 1404)]
gola = [(440, 598, 522, 724), (606, 598, 692, 724)]
selo = [(684, 1320, 744, 1360)]
detalhe = blur((eh_amarelo & regioes(logos + punhos + viv_ombro + gola)).astype(np.float32), 0.8)
detalhe = np.maximum(detalhe, blur(dilata(furo, 3).astype(np.float32), 1))
detalhe = np.maximum(detalhe, blur(regioes(selo).astype(np.float32), 1))


def tecido_neutro(img, det):
    """Remove a luz pintada na arte: sobra a malha + os detalhes amarelos."""
    luz = img.mean(2)
    trama = np.clip(luz - blur(luz, 3), -7, 7)
    vol = np.clip(blur(luz, 14), 8, 60)
    l = 21 + trama * 1.1 + (vol - 25) * 0.18
    neutro = l[..., None] * np.array([1.12, 1.03, 0.95], np.float32)
    return neutro * (1 - det[..., None]) + img * det[..., None]


frente = estende(arte, nucleo)


def borda_malha(lado):
    p = np.array(modelo["malha"]["torso"][lado], np.float32)
    return np.interp(np.arange(H), p[:, 1], p[:, 0])


ESQ, DIR = borda_malha("left"), borda_malha("right")


SUPER = 4  # texturas neutras mais largas: o vivo lateral tem menos de 1 px na arte


def amplia(img):
    return cv2.resize(img[by0:by1, bx0:bx1].astype(np.float32), None, fx=SUPER, fy=1, interpolation=cv2.INTER_CUBIC)


def vivo_lateral(img, linhas, x_linha, larg=5.0):
    """Vivo com largura compensada: perto da lateral a projeção estica a textura."""
    e, w = SUPER, (bx1 - bx0) * SUPER
    x_linha = gaussian_filter1d(x_linha, 7, mode="nearest")
    meio = (DIR[linhas] + ESQ[linhas]) / 2
    raio = (DIR[linhas] - ESQ[linhas]) / 2
    cos = np.clip(np.abs(x_linha - meio) / raio, 0, 0.985)
    meia = larg / 2 * np.sqrt(1 - cos**2)
    x_linha = meio + np.sign(x_linha - meio) * cos * raio
    a = np.zeros((by1 - by0, w), np.float32)
    dist = np.abs(np.arange(w)[None] - ((x_linha - bx0 + 0.5) * e - 0.5)[:, None])
    a[linhas - by0] = np.clip(meia[:, None] * e + 0.5 - dist, 0, 1)
    a = blur(a, 0.7)[..., None]
    return img * (1 - a) + np.array([44, 226, 238], np.float32) * a


def alisa_lateral(img):
    """Tecido liso junto às costuras: ali a textura estica e qualquer grão vira mancha."""
    dist = np.minimum(xs[None] - ESQ[:, None], DIR[:, None] - xs[None])
    k = np.clip((62 - dist) / 34, 0, 1) * np.clip((gy - 850) / 30, 0, 1) * ~regioes(punhos)
    k = np.where(gy < 978, k * (dist > -4), k)[..., None]
    return img * (1 - k) + np.array([22, 20.5, 19], np.float32) * k


sem_vivo = preencher(arte, dilata(((hsv_s > 0.4) & (arte.max(2) > 80)) & regioes(viv_lado), 9) | ~nucleo)
frente_neutra = amplia(alisa_lateral(estende(tecido_neutro(sem_vivo, detalhe), nucleo)))
linhas = np.arange(1044, 1408)
for x0, x1 in ((358, 382), (746, 774)):
    peso = np.clip((arte[..., 2] - arte[..., 0])[1044:1396, x0:x1] - 60, 0, None) ** 3 + 1e-3
    centro = (peso * np.arange(x0, x1)).sum(1) / peso.sum(1)
    centro = np.concatenate([centro, np.full(12, centro[-8:].mean())])
    frente_neutra = vivo_lateral(frente_neutra, linhas, centro)
alfa_frente = 1 - blur(furo.astype(np.float32), 0.7)

# costas: mesma malha sem escudo/logo/gola, com gola e vivos das fotos reais
apaga = dilata(regioes(logos), 13) | dilata(((hsv_s > 0.4) & (arte.max(2) > 80)) & regioes(viv_ombro + viv_lado), 11) | regioes(selo)
apaga |= dilata(poligono(modelo["furoGola"] + [(655, 596), (471, 596)]), 9) | poligono([(440, 598), (690, 598), (700, 640), (640, 735), (565, 752), (490, 735), (430, 640)])
apaga &= dilata(sil, 9)
base = estende(arte, nucleo)
luz_hp = (base - blur(base, 3)) * ~dilata(regioes(selo), 9)[..., None]
costas = preencher(base, apaga | ~nucleo)
costas = np.where(apaga[..., None], costas + np.where((gy < 900)[..., None], np.roll(luz_hp, -480, 0), 0), costas)


def vivo(img, pts, esp=4.2):
    k = 8
    p = np.array(pts, np.float32)
    tt = np.linspace(0, len(p) - 1, 200)
    c = np.stack([gaussian_filter1d(np.interp(tt, range(len(p)), p[:, i]), 9, mode="nearest") for i in (0, 1)], 1)
    m = np.zeros((H, W), np.uint8)
    cv2.polylines(m, [np.round(c * 2**k).astype(np.int32)], False, 255, int(round(esp)), cv2.LINE_AA, k)
    a = blur(m.astype(np.float32) / 255, 0.5)[..., None]
    sombra = blur(m.astype(np.float32) / 255, 3)[..., None]
    return img * (1 - 0.35 * sombra) * (1 - a) + np.array([44, 226, 238], np.float32) * a, a[..., 0]


det_costas = blur((eh_amarelo & regioes(punhos)).astype(np.float32), 0.8)
for pts in modelo["vivosCostas"]:
    costas, a = vivo(costas, pts)
    det_costas = np.maximum(det_costas, a)

# gola das costas: retifica a faixa da foto e encaixa na curva do modelo (espelhada)
foto = cv2.imread(str(AQUI / "fontes/foto-gola-costas.jpg")).astype(np.float32)
topo_f = np.array([(82, 146), (190, 66), (330, 88), (490, 82), (735, 72), (900, 66), (1090, 44), (1160, 60), (1262, 112)], np.float32) / 2
base_f = np.array([(70, 152), (150, 182), (330, 226), (490, 238), (735, 238), (900, 216), (1060, 190), (1160, 160), (1270, 118)], np.float32) / 2
topo_m = np.array(modelo["golaCostas"]["topo"], np.float32)
base_m = np.array(modelo["golaCostas"]["base"], np.float32)
u = (xs - topo_m[0, 0]) / (topo_m[-1, 0] - topo_m[0, 0])
yt = np.interp(xs, topo_m[:, 0], topo_m[:, 1])
yb = np.interp(xs, base_m[:, 0], base_m[:, 1])
v = (gy - yt[None]) / (yb - yt)[None]
sx = (82 + (1 - u) * (1262 - 82)) / 2  # espelhado: visto de trás, lê-se certo
syt = np.interp(sx, topo_f[:, 0], topo_f[:, 1]) + 2
syb = np.interp(sx, base_f[:, 0], base_f[:, 1]) - 2
faixa_g = cv2.remap(foto, np.repeat(sx[None].astype(np.float32), H, 0), (syt[None] + np.clip(v, 0, 1) * (syb - syt)[None]).astype(np.float32), cv2.INTER_LINEAR)
mg = blur(((v >= 0) & (v <= 1) & (u >= 0) & (u <= 1)).astype(np.float32), 0.7)
costura = blur((np.abs(v - 1.12) < 0.05).astype(np.float32) * ((u > 0) & (u < 1)), 1.0)[..., None]
costas = costas * (1 - 0.5 * costura)
costas = costas * (1 - mg[..., None]) + faixa_g * 0.95 * mg[..., None]
det_costas = np.maximum(det_costas, mg)
nucleo_c = nucleo | (mg > 0.5)
det_sem = det_costas * ~((gy > 860) & (np.minimum(np.abs(xs[None] - ESQ[:, None]), np.abs(xs[None] - DIR[:, None])) < 34) & ~regioes(punhos))
costas_neutra = tecido_neutro(np.where(((det_costas - det_sem) > 0.02)[..., None], 14, costas).astype(np.float32), det_sem)
costas_neutra = amplia(alisa_lateral(estende(costas_neutra, nucleo_c)))
for pts in modelo["vivosCostas"]:
    pp = np.array(pts, np.float32)
    linhas = np.arange(max(860, int(pp[0, 1])), int(pp[-1, 1]) + 1)
    costas_neutra = vivo_lateral(costas_neutra, linhas, np.interp(linhas, pp[:, 1], pp[:, 0]))
costas = estende(costas, nucleo_c)

rec = lambda z: z[by0:by1, bx0:bx1]
salva("camisa-interior.jpg", rec(estende(arte, erode(furo & sil, 5))))
salva("camisa-frente.png", rec(frente), rec(alfa_frente))
salva("camisa-frente-neutra.jpg", frente_neutra)
salva("camisa-costas.jpg", rec(costas))
salva("camisa-costas-neutra.jpg", costas_neutra)

(RAIZ / "src/producoes" / SLUG / "camadas.json").write_text(json.dumps({"largura": W, "altura": H, "camadas": camadas}, indent=2) + "\n")
print({k: v.get("cortes") for k, v in camadas.items() if "cortes" in v})
