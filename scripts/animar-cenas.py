#!/usr/bin/env python3
"""Dá vida a ilustrações paradas: câmera 2,5D + animação do personagem.

    python3 scripts/animar-cenas.py producoes/<slug>/cenas.json --imagens DIR --profundidade DIR --mascaras DIR --saida DIR [--so id,id]

O personagem (máscara) é separado do cenário: o fundo é reconstruído atrás dele,
então a cerca e as flores ficam firmes enquanto só ele se mexe.

Para cada cena do JSON gera um MP4 1920x1080 a 30 fps (ou outro, com --formato). Coordenadas são frações
(0-1) da imagem; tempos em segundos; a batida (`bpm`, `inicioBatida`) rege os
movimentos ritmados. Movimentos disponíveis em cada cena:

  cam    [cx, cy, zoom, cx, cy, zoom]  início e fim do enquadramento
  par    paralaxe: deslocamento (fração) entre o plano próximo e o distante
  corpo  {c, r, base, resp, balanco, pulo}  respiração, balanço e pulinhos
  asas   [{ombro, c, r, graus, fase, vel}]  rotação em torno do ombro
  cabeca {c, r, graus}                inclinação suave
  olhos  [[cx, cy, rx, ry, ang], ...]  piscadas (instantes em `pisca`)
  rosto  [cx, cy, rx, ry]  elipse que nunca acompanha as asas
  dorme  instante em que a imagem funde com `<img>b.jpg` (mesma cena, olhos fechados)
  voa    [[cx, cy, r], ...]           borboletas: bate asas e flutua
  flutua amplitude da flutuação do personagem (cenas de sonho)
  folhas intensidade do vento | agua [cx, cy, rx, ry] ondulação
  luz    [[cx, cy, r], ...]           lampião tremulando
"""
import argparse, json, math, os, subprocess
from multiprocessing import Pool

import cv2
import numpy as np

W, H, FPS = 1920, 1080, 30
LW, LH = 640, 360
AR = 16 / 9  # proporção das imagens de origem
LARG = 1.0  # fração da largura da imagem que cabe no quadro com zoom 1 (menor no vertical)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def elipse(X, Y, c, r, borda=0.7):
    """Peso 1 dentro da elipse, caindo suavemente até 0 fora dela."""
    d = np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2)
    return smooth((1 + borda - d) / borda)


def gira(X, Y, o, ang):
    """Deslocamento de uma rotação de `ang` rad em torno de `o` (corrige proporção)."""
    dx, dy = (X - o[0]) * AR, Y - o[1]
    c, s = math.cos(ang), math.sin(ang)
    return (c * dx - s * dy - dx) / AR, s * dx + c * dy - dy


def fecha_palpebra(img, olho, k, alfa=None):
    """Desce a pálpebra (k 0-1) com a cor da penugem ao redor do olho."""
    h, w = img.shape[:2]
    cx, cy, rx, ry, *resto = olho
    a = math.radians(resto[0] if resto else 0)
    cx, cy, rx, ry = cx * w, cy * h, rx * w * 1.1, ry * h * 1.12
    R = int(max(rx, ry) * 1.5)
    x0, y0, x1, y1 = max(0, int(cx) - R), max(0, int(cy) - R), min(w, int(cx) + R), min(h, int(cy) + R)
    roi = img[y0:y1, x0:x1].astype(np.float32)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    u = (dx * math.cos(a) + dy * math.sin(a)) / rx
    v = (-dx * math.sin(a) + dy * math.cos(a)) / ry
    d = np.sqrt(u * u + v * v)
    # penugem que cobre o olho: interpolada a partir do entorno
    f = 4
    peq = cv2.resize(roi.astype(np.uint8), None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA)
    furo = (cv2.resize(d, (peq.shape[1], peq.shape[0]), interpolation=cv2.INTER_AREA) < 1.22).astype(np.uint8)
    if alfa is not None:  # não puxa cor do cenário quando o olho está na borda do rosto
        fora = cv2.resize(alfa[y0:y1, x0:x1], (peq.shape[1], peq.shape[0]), interpolation=cv2.INTER_AREA) < 0.95
        furo = np.maximum(furo, cv2.dilate(fora.astype(np.uint8), np.ones((3, 3))))
    pele = cv2.GaussianBlur(cv2.inpaint(peq, furo, 4, cv2.INPAINT_NS), (0, 0), 2)
    pele = cv2.resize(pele, (roi.shape[1], roi.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    borda = -1.05 + 1.65 * k + (0.32 * k - 1.5 * k * (1 - k)) * (1 - u * u)  # arqueada no caminho (sem ar de bravo), para baixo ao fechar
    dentro = smooth((1.1 - d) / 0.16)
    m = dentro * np.clip((borda - v) * ry * 0.35, 0, 1)
    sombra = 0.93 + 0.07 * np.clip((borda - v) / 1.0, 0, 1)
    grao = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 9, v.shape).astype(np.float32), (0, 0), 1.2)
    lid = pele * sombra[..., None] + grao[..., None]
    esp = 0.08 + 0.05 * k
    cilio = dentro * np.exp(-(((v - borda) / esp) ** 2)) * np.clip(1.15 - np.abs(u) ** 4, 0, 1)
    # com o olho fechado, tudo abaixo da pálpebra também vira penugem
    fim = smooth(np.float32((k - 0.75) / 0.25)) * dentro
    m = np.maximum(m, fim)
    out = roi * (1 - m[..., None]) + lid * m[..., None]
    out = out * (1 - 0.9 * cilio[..., None]) + np.array([28, 44, 70], np.float32) * 0.9 * cilio[..., None]
    img[y0:y1, x0:x1] = np.clip(out, 0, 255).astype(np.uint8)


def piscada(t, instantes):
    k = 0.0
    for p in instantes:
        d = t - p
        if 0 <= d < 0.1:
            k = max(k, d / 0.1)
        elif 0.1 <= d < 0.17:
            k = 1.0
        elif 0.17 <= d < 0.33:
            k = max(k, 1 - (d - 0.17) / 0.16)
    return float(smooth(np.float32(k)))


def separa(img, prof, masc, voa, pronto=None):
    """Devolve (fundo limpo, profundidade do fundo, alfa do personagem, alfa das borboletas, profundidade do personagem)."""
    h, w = img.shape[:2]
    a = np.zeros((h, w), np.float32) if masc is None else masc.astype(np.float32) / 255
    mh, mw = h // 3, w // 3
    peq = cv2.resize(img, (mw, mh), interpolation=cv2.INTER_AREA)
    buraco = (cv2.resize(a, (mw, mh)) > 0.04).astype(np.uint8)
    buraco = cv2.dilate(buraco, np.ones((7, 7)))
    for bx, by, br in voa:
        cv2.ellipse(buraco, (int(bx * mw), int(by * mh)), (int(br * mw * 1.15), int(br * mw * 1.15)), 0, 0, 360, 1, -1)
    if not buraco.any():
        return img, prof, None, None, 0.6
    if pronto is not None:  # fundo já reconstruído por um modelo de inpainting
        limpo = pronto
    else:
        fundo = cv2.inpaint(peq, buraco, 5, cv2.INPAINT_TELEA)
        fundo = cv2.resize(fundo, (w, h), interpolation=cv2.INTER_CUBIC)
        b = cv2.GaussianBlur(cv2.resize(buraco.astype(np.float32), (w, h)), (0, 0), 3)[..., None]
        limpo = np.clip(img * (1 - b) + fundo * b, 0, 255).astype(np.uint8)
    # borboletas: alfa pela diferença entre a imagem e o fundo reconstruído
    av = np.zeros_like(a)
    for bx, by, br in voa:
        R = int(br * w * 1.1)
        x0, x1, y0, y1 = max(0, int(bx * w) - R), min(w, int(bx * w) + R), max(0, int(by * h) - R), min(h, int(by * h) + R)
        dif = np.abs(img[y0:y1, x0:x1].astype(np.float32) - limpo[y0:y1, x0:x1]).max(2)
        dif = cv2.GaussianBlur(cv2.morphologyEx(smooth((dif - 22) / 45), cv2.MORPH_CLOSE, np.ones((9, 9))), (0, 0), 1)
        av[y0:y1, x0:x1] = np.maximum(av[y0:y1, x0:x1], dif * (a[y0:y1, x0:x1] < 0.1))
    ph, pw = prof.shape
    ap = cv2.resize(a, (pw, ph))
    dp = float(np.median(prof[ap > 0.8])) if (ap > 0.8).any() else 0.6
    pf = cv2.inpaint((cv2.resize(prof, (mw, mh)) * 255).astype(np.uint8), buraco, 5, cv2.INPAINT_TELEA)
    pf = cv2.GaussianBlur(cv2.resize(pf, (pw, ph)).astype(np.float32) / 255, (0, 0), 7)
    return limpo, pf, a, av if len(voa) else None, dp


def renderiza(args):
    cena, cfg, dimg, dprof, dmasc, dfundo, saida, passo = args
    cv2.setNumThreads(1)
    img = cv2.imread(os.path.join(dimg, cena["img"] + ".jpg"))
    ih, iw = img.shape[:2]
    img_b = None
    if "dorme" in cena:
        img_b = cv2.imread(os.path.join(dimg, cena["img"] + "b.jpg"))
    prof = cv2.imread(os.path.join(dprof, cena["img"] + ".png"), 0).astype(np.float32) / 255
    prof = cv2.GaussianBlur(cv2.dilate(prof, np.ones((9, 9))), (0, 0), 9)
    masc = None
    if "corpo" in cena:
        masc = cv2.imread(os.path.join(dmasc, cena["img"] + ".png"), 0)
        lim = cena["corpo"].get("limite")  # [x0, y0, x1, y1]: descarta o que não é o personagem
        if lim:
            m2 = np.zeros_like(masc)
            fx = slice(int(lim[1] * ih), int(lim[3] * ih)), slice(int(lim[0] * iw), int(lim[2] * iw))
            m2[fx] = masc[fx]
            masc = m2
    fundo, prof, alfa, alfa_voa, dpers = separa(
        img, prof, masc, cena.get("voa", []), cv2.imread(os.path.join(dfundo, cena["img"] + ".jpg")) if dfundo else None)
    corpo = dict(cena["corpo"]) if "corpo" in cena else None
    if corpo and "c" not in corpo:  # caixa do personagem a partir da máscara
        ys, xs = np.where(cv2.resize(masc, (320, 180)) > 128)
        x0, x1, y0, y1 = np.percentile(xs, 1) / 320, np.percentile(xs, 99) / 320, ys.min() / 180, ys.max() / 180
        corpo.update(c=[(x0 + x1) / 2, (y0 + y1) / 2], r=[(x1 - x0) / 2, (y1 - y0) / 2], base=y1)
    ph, pw = prof.shape
    n = round(cena["dur"] * FPS)
    beat = 60 / cfg["bpm"]
    ox, oy = np.meshgrid((np.arange(LW) + 0.5) / LW, (np.arange(LH) + 0.5) / LH)
    ox, oy = ox.astype(np.float32), oy.astype(np.float32)
    destino = os.path.join(saida, cena["id"] + ".mp4")
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-g", "15", "-pix_fmt", "yuv420p", "-color_range", "tv",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-movflags", "+faststart", destino], stdin=subprocess.PIPE)
    c = cena["cam"]
    par = cena.get("par", 0.02)
    for f in range(0, n, passo):
        t = f / FPS
        tb = cena["ini"] + t - cfg["inicioBatida"]  # tempo relativo à batida
        fase = tb / beat * math.pi  # meio ciclo por batida
        p = t / cena["dur"]
        e = 0.6 * p + 0.4 * (0.5 - 0.5 * math.cos(math.pi * p))
        cx, cy, z = [c[i] + (c[i + 3] - c[i]) * e for i in range(3)]
        cx = min(max(cx, 0.5 * LARG / z), 1 - 0.5 * LARG / z)
        cy = min(max(cy, 0.5 / z), 1 - 0.5 / z)
        X0, Y0 = cx + (ox - 0.5) * LARG / z, cy + (oy - 0.5) / z
        q, sent = (e - 0.5) * 2, cena.get("dir", 1)

        def camera(D):
            """Paralaxe: próximo e distante deslizam em sentidos opostos."""
            X, Y = X0 - (D - 0.45) * par * q * sent, Y0 - (D - 0.45) * par * 0.25 * q
            k = 1 - (D - 0.45) * par * 1.2 * e
            return cx + (X - cx) * k, cy + (Y - cy) * k

        def amostra(im, SX, SY, borda=cv2.BORDER_REFLECT_101):
            mx = cv2.resize((SX * iw - 0.5).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
            my = cv2.resize((SY * ih - 0.5).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
            return cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=borda)

        # --- cenário
        D = cv2.remap(prof, (X0 * pw).astype(np.float32), (Y0 * ph).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        X, Y = camera(D)
        dX, dY = np.zeros_like(X), np.zeros_like(Y)
        vento = cena.get("folhas", 0.6)
        if vento:
            a = vento * 0.0014 * (0.3 + D)
            dX += a * (np.sin(X * 19 + Y * 11 + t * 1.9) + 0.6 * np.sin(X * 37 - Y * 23 + t * 3.1))
            dY += a * 0.7 * np.sin(X * 27 + Y * 15 + t * 2.3)
        if "agua" in cena:
            g = cena["agua"]
            wa = elipse(X, Y, g[:2], g[2:], 0.35)
            dX += wa * 0.0022 * np.sin(Y * 95 + t * 3.2 + 3 * np.sin(X * 9))
            dY += wa * 0.0016 * np.sin(Y * 70 - t * 2.6 + X * 14)
        out = amostra(fundo, X - dX, Y - dY)
        # --- personagem
        if alfa is not None:
            X, Y = camera(np.float32(dpers))
            dX, dY = np.zeros_like(X), np.zeros_like(Y)
            if corpo:
                base = corpo["base"]
                alt = np.clip((base - Y) / (2 * corpo["r"][1]), 0, 1.2)
                r = corpo.get("resp", 0.012) * math.sin(2 * math.pi * t / corpo.get("ciclo", 3.0))
                wc = elipse(X, Y, corpo["c"], (corpo["r"][0] * 1.7, corpo["r"][1] * 1.7), 0.3)
                dY -= wc * r * (base - Y)
                dX += wc * r * 0.7 * (X - corpo["c"][0])
                dX += wc * corpo.get("balanco", 0) * math.sin(fase / 2) * alt ** 1.4
                if corpo.get("pulo"):
                    h = abs(math.sin(fase))
                    dY -= wc * corpo["pulo"] * h
                    ach = 0.035 * max(0, 0.35 - h) / 0.35
                    dY += wc * ach * (base - Y)
                    dX += wc * ach * 0.8 * (X - corpo["c"][0])
            if cena.get("flutua"):  # personagem e apoio (nuvem, lua, barco) flutuam juntos
                dY += cena["flutua"] * math.sin(2 * math.pi * t / 4.2)
                dX += cena["flutua"] * 0.35 * math.sin(2 * math.pi * t / 5.6 + 1)
            cab = cena.get("cabeca")
            if cab:
                wr = elipse(X, Y, cab["c"], cab["r"], 0.6)
                a, b = gira(X, Y, (cab["c"][0], cab["c"][1] + cab["r"][1]), math.radians(cab.get("graus", 2)) * math.sin(fase / 2 + 0.6))
                dX += wr * a
                dY += wr * b
            fonte = img
            kp = piscada(t, cena.get("pisca", []))
            if img_b is not None:  # adormece: funde com a versão de olhos fechados
                kb = float(smooth(np.float32((t - cena["dorme"]) / 0.7)))
                if kb > 0:
                    fonte = img_b if kb >= 1 else cv2.addWeighted(img, 1 - kb, img_b, kb, 0)
            if kp > 0.02 and cena.get("olhos"):
                fonte = img.copy()
                for o in cena["olhos"]:
                    fecha_palpebra(fonte, o, kp, alfa)
            SX, SY = X - dX, Y - dY
            if alfa_voa is not None:  # borboletas: camada própria, atrás do personagem
                vX, vY = np.zeros_like(X), np.zeros_like(Y)
                for i, (bx, by, br) in enumerate(cena.get("voa", [])):
                    wr = elipse(X, Y, (bx, by), (br * 1.2, br * 1.2 * AR), 0.5)
                    bate = 0.5 - 0.5 * math.cos(t * (17 + 2.3 * (i % 3)) + i * 1.7)
                    vX -= wr * 0.42 * bate * (X - bx) / (1 - 0.42 * bate)
                    vX += wr * 0.006 * math.sin(t * 1.9 + i * 2.1)
                    vY += wr * 0.010 * math.sin(t * 2.7 + i * 1.3)
                al = np.clip(amostra(alfa_voa, X - vX, Y - vY, cv2.BORDER_REPLICATE), 0, 1)[..., None]
                out = out * (1 - al) + amostra(img, X - vX, Y - vY) * al

            def peca(asa, U, V):
                """Peso da asa em coordenadas da imagem: do ombro para fora, numa faixa."""
                o, c1 = asa["ombro"], asa["c"]
                vx, vy = (c1[0] - o[0]) * AR, c1[1] - o[1]
                n2 = math.hypot(vx, vy)
                px, py = (U - o[0]) * AR, V - o[1]
                u, lado = (px * vx + py * vy) / n2 / n2, np.abs(px * vy - py * vx) / n2
                w = smooth(u / 0.45) * smooth((asa.get("alcance", 2.4) - u) / 0.3) * smooth((1.3 - lado / asa.get("larg", asa["r"][1] * 1.1)) / 0.3)
                if "rosto" in cena:  # o rosto nunca acompanha a asa
                    cx, cy, rx, ry = cena["rosto"]
                    w = w * smooth((np.hypot((U - cx) / rx, (V - cy) / ry) - 1.0) / 0.06)
                return w

            def compoe(base, U, V, peso):
                al = np.clip(amostra(alfa, U, V, cv2.BORDER_REPLICATE), 0, 1)
                if peso is not None:
                    al = al * np.clip(cv2.resize(peso.astype(np.float32), (W, H)), 0, 1)
                al = al[..., None]
                return base * (1 - al) + amostra(fonte, U, V) * al

            asas = cena.get("asas", [])
            corpo_sem_asas = None
            for asa in asas:  # cada asa gira rígida, atrás do corpo
                ang = math.radians(asa["graus"]) * math.sin(fase * asa.get("vel", 2) + asa.get("fase", 0))
                a, b = gira(SX, SY, asa["ombro"], -ang)
                out = compoe(out, SX + a, SY + b, 2.5 * peca(asa, SX + a, SY + b))
                resto = np.clip(2.5 * (1 - peca(asa, SX, SY)), 0, 1)  # sobreposição evita frestas
                corpo_sem_asas = resto if corpo_sem_asas is None else corpo_sem_asas * resto
            out = (compoe(out, SX, SY, corpo_sem_asas) + 0.5).astype(np.uint8)
            X, Y = X0, Y0
        if cena.get("luz"):
            tre = 0.6 * math.sin(t * 7.3) + 0.4 * math.sin(t * 12.7 + 1) + 0.5 * math.sin(t * 2.9)
            g = np.zeros_like(X)
            for lx, ly, lr in cena["luz"]:
                g += np.exp(-(((X - lx) * AR) ** 2 + (Y - ly) ** 2) / (2 * lr * lr))
            g = cv2.resize((g * 0.075 * tre).astype(np.float32), (W, H))[..., None]
            out = np.clip(out * (1 + g * np.array([0.5, 0.85, 1.0], np.float32)), 0, 255).astype(np.uint8)
        ff.stdin.write(out.tobytes())
    ff.stdin.close()
    ff.wait()
    return cena["id"], ff.returncode


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("json")
    ap.add_argument("--imagens", required=True)
    ap.add_argument("--profundidade", required=True)
    ap.add_argument("--mascaras", required=True)
    ap.add_argument("--fundos", help="cenários já sem o personagem (opcional)")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--so")
    ap.add_argument("--processos", type=int, default=4)
    ap.add_argument("--passo", type=int, default=1, help="renderiza 1 a cada N quadros (prévia)")
    ap.add_argument("--formato", default="1920x1080", help="tamanho do vídeo, ex.: 1080x1920")
    a = ap.parse_args()
    W, H = map(int, a.formato.split("x"))
    LARG = min(1.0, W / H / AR)
    LW, LH = (640, 360) if W >= H else (360, 640)
    cfg = json.load(open(a.json))
    os.makedirs(a.saida, exist_ok=True)
    cenas = [c for c in cfg["cenas"] if not a.so or c["id"] in a.so.split(",")]
    with Pool(a.processos) as pool:
        for cid, rc in pool.imap_unordered(renderiza, [(c, cfg, a.imagens, a.profundidade, a.mascaras, a.fundos, a.saida, a.passo) for c in cenas]):
            print(cid, "ok" if rc == 0 else f"ERRO {rc}", flush=True)
