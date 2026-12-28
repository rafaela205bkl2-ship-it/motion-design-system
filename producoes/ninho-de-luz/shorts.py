#!/usr/bin/env python3
"""Shorts verticais (1080x1920) da produção: trechos do plano, com enquadramento próprio.

    python3 producoes/ninho-de-luz/shorts.py

Lê cenas.json e legendas.json (gerados por plano.py) e grava shorts.json, que serve
a scripts/animar-cenas.py (--formato 1080x1920) e a Shorts.tsx.
"""
import json, os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "producoes", "ninho-de-luz")
FPS = 30
# id, início, fim (s da música), primeira e última cena
SHORTS = [
    ("short-1", 11.75, 36.55, 5, 13),
    ("short-2", 36.50, 60.95, 14, 21),
    ("short-3", 131.70, 170.90, 46, 57),
]
# câmera vertical por cena: [cx, cy, zoom, cx, cy, zoom]
CAM = {
    5: [.48, .5, 1.0, .50, .5, 1.08], 6: [.30, .5, 1.05, .62, .5, 1.05], 7: [.46, .4, 1.0, .48, .4, 1.06],
    8: [.49, .5, 1.0, .53, .5, 1.04], 9: [.49, .5, 1.0, .50, .5, 1.1], 10: [.44, .5, 1.0, .46, .5, 1.05],
    11: [.48, .5, 1.0, .48, .66, 1.45], 12: [.47, .5, 1.0, .515, .55, 1.0], 13: [.47, .5, 1.2, .47, .5, 1.0],
    14: [.49, .5, 1.0, .53, .5, 1.05], 15: [.49, .55, 1.15, .49, .5, 1.0], 16: [.36, .5, 1.0, .37, .62, 1.18],
    17: [.44, .5, 1.0, .555, .5, 1.0], 18: [.50, .5, 1.1, .50, .5, 1.0], 19: [.42, .5, 1.05, .56, .45, 1.05],
    20: [.48, .5, 1.0, .48, .5, 1.12], 21: [.47, .5, 1.12, .47, .5, 1.0],
    46: [.50, .5, 1.0, .50, .5, 1.1], 47: [.47, .5, 1.0, .47, .62, 1.18], 48: [.45, .5, 1.0, .46, .5, 1.06],
    49: [.45, .5, 1.0, .455, .62, 1.16], 50: [.36, .5, 1.0, .36, .45, 1.18], 51: [.47, .5, 1.2, .47, .5, 1.0],
    52: [.45, .5, 1.0, .44, .62, 1.22], 53: [.52, .5, 1.0, .68, .5, 1.04], 54: [.36, .46, 1.4, .36, .48, 1.12],
    55: [.44, .66, 1.5, .45, .62, 1.28], 56: [.43, .5, 1.0, .43, .56, 1.18], 57: [.45, .64, 1.35, .45, .55, 1.06],
}


def principal():
    base = json.load(open(os.path.join(RAIZ, "cenas.json"), encoding="utf-8"))
    linha = {c["id"]: c for c in json.load(open(os.path.join(RAIZ, "timeline.json"), encoding="utf-8"))["cenas"]}
    legendas = json.load(open(os.path.join(RAIZ, "legendas.json"), encoding="utf-8"))
    cenas, shorts = {c["id"]: c for c in base["cenas"]}, []
    todas = []
    for sid, ini, fim, a, b in SHORTS:
        ini, fim = round(ini * FPS), round(fim * FPS)
        lista = []
        for n in range(a, b + 1):
            c = dict(cenas[f"cena-{n}"], cam=CAM[n])
            q0, q1 = round(c["ini"] * FPS), round((c["ini"] + c["dur"]) * FPS)
            q0, q1 = ini if n == a else q0, fim if n == b else q1
            c.update(ini=q0 / FPS, dur=(q1 - q0) / FPS)
            todas.append(c)
            lista.append({"id": c["id"], "nome": linha[c["id"]]["nome"], "duracao": c["dur"], "video": f"videos/v-{c['id']}.mp4",
                          **({"transicao": linha[c["id"]]["transicao"]} if n < b else {})})
        shorts.append({"id": sid, "inicio": ini / FPS, "duracao": (fim - ini) / FPS, "cenas": lista,
                       "legendas": [{"text": l["text"], "start": round(l["start"] - ini / FPS, 3), "end": round(l["end"] - ini / FPS, 3)}
                                    for l in legendas if l["start"] >= ini / FPS and l["end"] <= fim / FPS + .1]})
        print(sid, (fim - ini) / FPS, "s", len(lista), "cenas", len(shorts[-1]["legendas"]), "legendas")
    with open(os.path.join(RAIZ, "shorts.json"), "w", encoding="utf-8") as f:
        json.dump({"bpm": base["bpm"], "inicioBatida": base["inicioBatida"], "cenas": todas, "shorts": shorts}, f, ensure_ascii=False, indent=1)
        f.write("\n")


principal()
