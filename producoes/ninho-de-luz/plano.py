#!/usr/bin/env python3
"""Plano de montagem de "Ninho de Luz": fonte única dos cortes, legendas e movimentos.

    python3 producoes/ninho-de-luz/plano.py

Gera, a partir das tabelas abaixo:
  producoes/ninho-de-luz/roteiro.md            (lido por `npm run nova-producao -- --sincronizar`)
  src/producoes/ninho-de-luz/cenas.json        (movimentos de cada cena, lido por scripts/animar-cenas.py)
  src/producoes/ninho-de-luz/legendas.json     (legendas em segundos)
  producoes/ninho-de-luz/legendas.srt          (para enviar ao YouTube)

Os tempos vêm da medição da voz na gravação, e não da minutagem estimada da letra.
"""
import json
import os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FPS, TOTAL = 30, 180.0
QUADROS = {"dissolve": 9, "fade-branco": 9, "radial-suave": 7, "radial-rapido": 5}

from pontos import PONTOS  # olhos, asas e borboletas marcados em cada imagem

# (corte em s, imagem, câmera [cx cy zoom -> cx cy zoom], transição de ENTRADA, partículas, extras)
D = "dissolve"
CENAS = [
    # abertura (caixinha de música)
    (0.00, "g01", [.5, .52, 1.04, .56, .45, 1.22], D, ["dust", "sparkles"], {}),
    (2.24, "g02", [.55, .5, 1.05, .46, .58, 1.35], D, ["dust"], {}),
    (5.22, "g03", [.5, .5, 1.05, .5, .48, 1.2], D, ["dust"], {}),
    (8.20, "o1", [.5, .5, 1.05, .5, .46, 1.28], "fade-branco", ["dust", "petals"], {}),
    # verso 1
    (11.90, "o2", [.42, .5, 1.1, .56, .5, 1.16], D, ["petals"], {"corpo": {"pulo": .02, "balanco": .014}}),
    (14.10, "g04", [.4, .55, 1.12, .6, .5, 1.2], D, ["dust"], {}),
    (16.20, "g05", [.5, .45, 1.05, .52, .4, 1.2], D, ["petals"], {}),
    (19.40, "g06", [.42, .5, 1.12, .58, .5, 1.12], D, ["dust"], {"corpo": {"pulo": .022, "balanco": .008}}),
    (22.10, "g07", [.5, .5, 1.05, .5, .47, 1.25], D, ["petals"], {"corpo": {"pulo": .02, "balanco": .018}}),
    (24.85, "g08", [.5, .5, 1.2, .48, .5, 1.05], D, ["dust"], {}),
    (27.90, "g09", [.5, .6, 1.25, .5, .45, 1.04], D, ["petals"], {}),
    (30.75, "g10", [.45, .55, 1.06, .52, .55, 1.25], D, ["dust"], {}),
    (33.40, "g11", [.5, .55, 1.3, .5, .5, 1.04], D, ["petals"], {}),
    # refrão 1
    (36.70, "o3", [.45, .5, 1.08, .55, .55, 1.2], "radial-suave", ["sparkles"], {"corpo": {"pulo": .02, "balanco": .014}, "agua": [.72, .84, .24, .16]}),
    (39.75, "g12", [.5, .5, 1.25, .5, .5, 1.06], D, ["sparkles"], {"agua": [.5, .75, .7, .45]}),
    (41.95, "g13", [.5, .5, 1.05, .5, .56, 1.2], D, ["dust"], {}),
    (45.60, "g14", [.42, .52, 1.12, .57, .52, 1.14], D, ["sparkles"], {}),
    (48.90, "g15", [.5, .55, 1.2, .5, .47, 1.05], D, ["petals"], {}),
    (51.65, "g16", [.5, .6, 1.2, .5, .42, 1.12], D, ["petals"], {}),
    (54.05, "g17", [.5, .5, 1.05, .5, .47, 1.22], D, ["petals"], {}),
    (57.30, "g18", [.5, .5, 1.25, .5, .5, 1.05], D, ["dust", "petals"], {}),
    # verso 2
    (61.00, "g19", [.4, .5, 1.12, .58, .48, 1.16], "radial-suave", ["dust"], {}),
    (63.85, "g20", [.5, .52, 1.25, .5, .48, 1.05], D, ["dust"], {}),
    (66.85, "g21", [.5, .5, 1.05, .5, .46, 1.22], D, ["fireflies"], {}),
    (70.10, "g22", [.45, .48, 1.05, .55, .52, 1.25], D, ["fireflies"], {}),
    (72.65, "g23", [.42, .5, 1.12, .58, .46, 1.16], D, ["dust"], {"folhas": 1.6}),
    (75.90, "g24", [.5, .55, 1.06, .52, .47, 1.28], D, ["fireflies"], {"corpo": {"pulo": .012, "balanco": .012}}),
    (78.60, "g25", [.5, .5, 1.05, .5, .47, 1.18], D, ["fireflies"], {}),
    (81.35, "o4", [.45, .5, 1.04, .62, .48, 1.22], D, ["fireflies"], {}),
    # refrão 2
    (84.25, "g26", [.70, .34, 1.45, .73, .24, 1.7], "radial-suave", ["stars"], {}),
    (86.60, "o5", [.5, .5, 1.05, .56, .44, 1.2], D, ["fireflies"], {}),
    (90.15, "g27", [.5, .5, 1.04, .5, .5, 1.25], D, ["fireflies"], {}),
    (92.90, "g28", [.5, .5, 1.05, .5, .46, 1.2], D, [], {}),
    (96.65, "g29", [.42, .45, 1.08, .56, .48, 1.14], D, ["stars"], {}),
    (99.65, "g30", [.5, .48, 1.05, .5, .5, 1.22], D, ["sparkles"], {}),
    (102.20, "g31", [.5, .5, 1.05, .5, .48, 1.2], D, ["sparkles"], {}),
    # ponte instrumental: sonho e memórias
    (107.00, "g32", [.45, .52, 1.06, .53, .46, 1.18], "fade-branco", ["sparkles", "stars"], {"flutua": .012}),
    (110.00, "g33", [.42, .52, 1.12, .57, .48, 1.12], D, ["sparkles", "stars"], {"flutua": .016}),
    (113.00, "g35", [.42, .5, 1.12, .56, .5, 1.18], D, ["sparkles", "fireflies"], {}),
    (116.00, "g34", [.55, .5, 1.05, .47, .5, 1.2], D, ["sparkles", "stars"], {"flutua": .006, "agua": [.5, .85, .8, .3]}),
    (119.00, "g36", [.5, .5, 1.2, .5, .5, 1.04], D, ["sparkles", "stars"], {"flutua": .008}),
    (122.00, "g37", [.5, .55, 1.2, .5, .47, 1.05], D, ["fireflies"], {}),
    (125.00, "g05", [.55, .42, 1.3, .46, .42, 1.12], "fade-branco", ["sparkles"], {"memoria": True}),
    (127.25, "g14", [.58, .52, 1.25, .45, .52, 1.16], D, ["sparkles"], {"memoria": True}),
    (129.50, "g07", [.5, .46, 1.35, .5, .5, 1.08], D, ["sparkles"], {"memoria": True}),
    # refrão final
    (131.85, "g38", [.5, .5, 1.05, .5, .47, 1.18], "fade-branco", ["dust"], {}),
    (136.25, "g39", [.5, .52, 1.05, .5, .5, 1.2], D, ["dust"], {}),
    (138.55, "g40", [.5, .5, 1.05, .5, .5, 1.18], D, ["dust"], {}),
    (141.85, "g41", [.5, .5, 1.06, .47, .52, 1.25], D, ["dust"], {}),
    (144.90, "g42", [.5, .5, 1.05, .5, .46, 1.2], D, ["dust"], {}),
    (148.05, "g43", [.5, .5, 1.3, .5, .5, 1.05], D, ["dust"], {}),
    (150.75, "o6", [.5, .5, 1.04, .45, .58, 1.28], D, ["fireflies"], {}),
    (153.40, "g44", [.5, .56, 1.22, .5, .48, 1.04], D, ["stars"], {}),
    # encerramento
    (156.20, "g42", [.38, .46, 1.75, .44, .5, 1.3], D, ["dust"], {}),
    (159.65, "o6", [.42, .6, 2.1, .4, .62, 1.75], D, ["dust"], {}),
    (162.35, "g45", [.5, .5, 1.05, .5, .52, 1.25], D, ["fireflies"], {}),
    (166.40, "g41", [.46, .52, 1.35, .5, .5, 1.1], D, ["dust"], {"dorme": -1}),
    (171.30, "g44", [.5, .5, 1.15, .5, .42, 1.05], D, ["stars"], {}),
]

# (início, fim, texto): texto exato da letra enviada
LEGENDAS = [
    (12.10, 16.10, "No jardim colorido,"),
    (16.20, 19.30, "borboletas a dançar,"),
    (19.40, 22.05, "O dia começa leve,"),
    (22.10, 24.80, "pronto para encantar."),
    (24.85, 27.85, "Cada pétala sorri"),
    (27.90, 30.70, "no caminho de manhã,"),
    (30.75, 32.70, "E Andrei descobre"),
    (32.75, 36.20, "o mundo ao seu redor."),
    (36.65, 39.70, "Respingos no lago,"),
    (39.75, 41.90, "brilho na flor,"),
    (41.95, 45.55, "A água canta um sonho"),
    (45.60, 48.85, "cheio de calor."),
    (48.90, 51.60, "Asas na brisa,"),
    (51.65, 54.00, "céu a iluminar,"),
    (54.05, 56.60, "É tão bom viver,"),
    (56.65, 60.60, "é tão bom sonhar."),
    (61.00, 63.80, "O céu vai pintando"),
    (63.85, 66.80, "o fim da tarde em dourado,"),
    (66.85, 70.05, "Vaga-lumes acendem"),
    (70.10, 72.60, "o ninho sossegado."),
    (72.65, 75.90, "O vento sussurra"),
    (75.95, 78.55, "que é hora de voltar,"),
    (78.60, 81.30, "Com o coração calmo"),
    (81.35, 83.90, "depois de brincar."),
    (84.25, 86.55, "Lua crescente,"),
    (86.60, 89.90, "estrelas a piscar,"),
    (90.15, 91.95, "Na porta do ninho,"),
    (92.00, 96.45, "o tempo vai parar."),
    (96.65, 99.60, "Um brilho suave"),
    (99.65, 102.10, "desce pelo ar,"),
    (102.20, 104.25, "Guardando o dia"),
    (104.30, 107.10, "inteiro no olhar."),
    (131.85, 136.20, "Um bocejo manso,"),
    (136.25, 138.50, "o ninho a acolher,"),
    (138.60, 141.80, "Fecha os olhinhos,"),
    (141.85, 144.60, "não precisa temer."),
    (144.90, 148.00, "Tudo o que foi luz"),
    (148.05, 150.60, "agora é abrigo,"),
    (150.75, 152.25, "Durma em paz,"),
    (152.30, 155.60, "que o céu fica contigo."),
    (156.20, 159.60, "Lampião aceso..."),
    (159.65, 162.10, "respirar devagar..."),
    (162.35, 166.10, "Boa noite, Andrei..."),
    (166.40, 169.60, "hora de descansar."),
]


def mescla(a, b):
    r = dict(a)
    for k, v in b.items():
        r[k] = {**r[k], **v} if isinstance(v, dict) and isinstance(r.get(k), dict) else v
    return r


def srt(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def principal():
    cortes = [round(c[0] * FPS) for c in CENAS] + [round(TOTAL * FPS)]
    # a transição de entrada fica centrada no corte: cada cena começa um pouco antes
    entra = [0] + [QUADROS[c[3]] for c in CENAS[1:]] + [0]
    cenas, md = [], []
    for i, (ini, img, cam, trans, part, extra) in enumerate(CENAS):
        a = cortes[i] - entra[i] // 2
        b = cortes[i + 1] - entra[i + 1] // 2 + entra[i + 1]
        cid = f"cena-{i + 1}"
        item = mescla({"id": cid, "img": img, "ini": a / FPS, "dur": (b - a) / FPS, "cam": cam, "particulas": part}, PONTOS.get(img, {}))
        item = mescla(item, {k: v for k, v in extra.items()})
        item["dir"] = 1 if i % 2 == 0 else -1
        if item.get("olhos") and "pisca" not in item:
            item["pisca"] = [0.9 + 0.35 * (i % 3)] + ([2.6 + 0.3 * (i % 2)] if (b - a) / FPS > 3.6 else [])
        cenas.append(item)
        prox = CENAS[i + 1][3] if i + 1 < len(CENAS) else None
        fala = " / ".join(t for s, _, t in LEGENDAS if cortes[i] / FPS - .1 <= s < cortes[i + 1] / FPS - .1)
        md += [f"## Cena {i + 1} — {fala or 'instrumental'}", f"duração: {(b - a) / FPS:.4f}", f"vídeo: videos/{cid}.mp4"]
        if prox:
            md.append(f"transição: {prox}")
        md += [f"visual: imagem {img}, entra em {cortes[i] / FPS:.2f} s", ""]
    cab = ["---", "titulo: Ninho de Luz", "estilo: calmo", "formatos: 16x9", "trilha: audio/ninho-de-luz.mp3", "---", "",
           "<!-- Gerado por producoes/ninho-de-luz/plano.py. Edite o plano, não este arquivo. -->", ""]

    def grava(rel, txt):
        p = os.path.join(RAIZ, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(txt)

    grava("producoes/ninho-de-luz/roteiro.md", "\n".join(cab + md))
    grava("src/producoes/ninho-de-luz/cenas.json",
          json.dumps({"bpm": 80.4, "inicioBatida": 0.74, "cenas": cenas}, ensure_ascii=False, indent=1) + "\n")
    grava("src/producoes/ninho-de-luz/legendas.json",
          json.dumps([{"text": t, "start": a, "end": b} for a, b, t in LEGENDAS], ensure_ascii=False, indent=1) + "\n")
    grava("producoes/ninho-de-luz/legendas.srt",
          "\n".join(f"{n}\n{srt(a)} --> {srt(b)}\n{t}\n" for n, (a, b, t) in enumerate(LEGENDAS, 1)))
    d = [(cortes[i + 1] - cortes[i]) / FPS for i in range(len(CENAS))]
    print(f"{len(CENAS)} cenas, média {sum(d) / len(d):.1f} s, maior {max(d):.1f} s")


principal()
