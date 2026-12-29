#!/usr/bin/env python3
"""Desenho de som provisório de "Start Maceió" (13,5 s), sintetizado; só a locução é um arquivo.

    python3 producoes/start-maceio/gerar-audio.py     (requer numpy e ffmpeg)

Os tempos da cena 1 são os do vídeo. Da cena 2 em diante, soma-se EXTRA (o quanto a
cena 1 foi alongada para caber a locução). Para trocar a voz,
substitua public/producoes/start-maceio/audio/locucao.wav e rode de novo.
"""
import subprocess
from pathlib import Path

import numpy as np

SR = 48000
EXTRA = 1.5
DUR = 12.0 + EXTRA
desloca = 0.0
AUDIO = Path(__file__).resolve().parents[2] / "public/producoes/start-maceio/audio"
rng = np.random.default_rng(22)
N = int(SR * DUR)
seco = np.zeros((N, 2))
eco = np.zeros((N, 2))  # envio para a reverberação do saguão


def tempo(d):
    return np.arange(int(SR * d)) / SR


def filtro(x, baixo=None, alto=None):
    """Passa-faixa suave por FFT (frequências em Hz)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if baixo:
        g *= 1 / (1 + (baixo / np.maximum(f, 1)) ** 4)
    if alto:
        g *= 1 / (1 + (f / alto) ** 4)
    return np.fft.irfft(X * g, len(x))


def ruido(d, baixo=None, alto=None):
    x = filtro(rng.normal(0, 1, int(SR * d)), baixo, alto)
    return x / (np.std(x) + 1e-9)


def poe(x, t, ganho=1.0, pan=0.0, envio=0.0):
    i = int((t + desloca) * SR)
    x = x[: max(0, N - i)] * ganho
    st = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    seco[i : i + len(x)] += st
    eco[i : i + len(x)] += st * envio


def clique(forte=False):
    t = tempo(0.05)
    x = ruido(0.05, 900, 6500) * np.exp(-t * 190) * 0.5
    x += np.sin(2 * np.pi * (240 if forte else 420) * t) * np.exp(-t * 90) * (1.0 if forte else 0.35)
    return x


def baque(f0, d, queda=9):
    t = tempo(d)
    f = f0 * (1 + 1.4 * np.exp(-t * 35))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * queda) + ruido(d, 60, 900) * np.exp(-t * 45) * 0.35


def whoosh(d, pico=0.6, baixo=150, alto=3000):
    t = tempo(d) / d
    env = np.where(t < pico, (t / pico) ** 2, ((1 - t) / (1 - pico)) ** 2)
    return ruido(d, baixo, alto) * env


def folha(d=0.09, brilho=1.0):
    t = tempo(d)
    return ruido(d, 1400, 9000 * brilho) * np.exp(-t * rng.uniform(35, 70)) * np.abs(np.sin(2 * np.pi * rng.uniform(18, 45) * t))


# ---------------------------------------------------------------- ambiente
amb = ruido(DUR, 80, 700)
t = np.arange(N) / SR
env = np.interp(t, [0, 0.4, 3.4] + [x + EXTRA for x in (6.45, 6.5, 6.58, 7.0, 11.0, 12.0)], [0.4, 1, 1, 1, 0, 0, 1, 1, 0])
poe(amb * env, 0, 0.012)

# ---------------------------------------------------------------- cena 1
for f, t0 in ((784.0, 0.0), (587.3, 0.38)):
    x = tempo(1.8)
    tom = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * q) for k, a, q in ((1, 1, 2.6), (2.01, 0.35, 4), (3.98, 0.16, 7)))
    poe(tom * np.minimum(1, x * 300), t0, 0.12, 0, 0.9)
# giro das placas (0,1 s por virada, em cascata) e travamentos
for fim, n, pan, passo in ((2.7, 12, -0.15, 0.09), (3.4, 14, 0.15, 0.07)):
    for i in range(n):
        trava = fim - (n - 1 - i) * passo
        for k in np.arange(trava % 0.1, trava, 0.1):
            if rng.random() < 0.34:
                poe(clique(), k, 0.055, pan + (i / n - 0.5) * 0.7, 0.15)
        poe(clique(True), trava, 0.12, pan + (i / n - 0.5) * 0.7, 0.2)
    poe(clique(True), fim, 0.5, pan, 0.4)
    poe(baque(95, 0.2, 25), fim, 0.22, pan, 0.2)
voz = np.frombuffer(
    subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(AUDIO / "locucao.wav"), "-af", "highpass=f=90", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout, dtype=np.float32,
).astype(float)
voz = np.tanh(voz * 1.6 / (np.abs(voz).max() + 1e-9))
print(f"locução: {len(voz) / SR:.2f} s")
# os cliques e o chime recuam enquanto a voz fala
recuo = np.interp(np.arange(N) / SR, [0.55, 0.7, 4.25, 4.45], [1, 0.4, 0.4, 1])[:, None]
seco *= recuo
eco *= recuo
poe(voz, 0.7, 0.5, 0, 0.14)
desloca = EXTRA

# ---------------------------------------------------------------- cena 2
poe(whoosh(0.5, 0.55, 250, 5000), 3.25, 0.16, 0, 0.2)
d = 2.65
x = tempo(d)
env = np.minimum(1, x / 0.25)
esteira = ruido(d, 45, 260) * 0.7 + ruido(d, 900, 2600) * 0.10 * (1 + np.sin(2 * np.pi * 11 * x))
esteira += 0.25 * np.sin(2 * np.pi * 98 * x + 2 * np.sin(2 * np.pi * 5 * x))
poe(esteira * env, 3.35, 0.085, 0, 0.12)
for k in np.arange(3.6, 6.0, 0.625):  # emenda das lâminas (1,6 por segundo)
    poe(clique(True), k, 0.06, 0.3, 0.2)
poe(whoosh(0.22, 0.5, 200, 1800), 4.58, 0.05)
poe(baque(72, 0.4, 11), 4.9, 0.55, 0, 0.25)
poe(clique(True), 4.93, 0.12, 0.2, 0.2)
poe(whoosh(0.45, 0.75, 200, 2400), 5.57, 0.10)

# ---------------------------------------------------------------- cena 3
poe(baque(58, 0.6, 7), 6.1, 0.75, 0, 0.3)
d = 0.36
x = tempo(d)
poe((np.sin(2 * np.pi * np.cumsum(70 + 260 * (x / d) ** 2) / SR) * 0.6 + ruido(d, 300, 2500) * 0.5) * (x / d) ** 2, 6.14, 0.22)
corte = int((6.5 + EXTRA) * SR), int((6.6 + EXTRA) * SR)  # silêncio antes da abertura
seco[corte[0] : corte[1]] = 0
poe(ruido(0.05, 1500, 9000) * np.exp(-tempo(0.05) * 120), 6.6, 0.5, 0, 0.5)
poe(baque(46, 0.9, 5), 6.6, 0.8, 0, 0.35)
poe(whoosh(0.8, 0.12, 70, 1500), 6.6, 0.30, 0, 0.3)
for _ in range(230):  # chuva de papel, densa no início
    poe(folha(), 6.62 + rng.exponential(0.42), rng.uniform(0.03, 0.12), rng.uniform(-0.9, 0.9), 0.15)
poe(whoosh(0.35, 0.8, 200, 3000), 7.48, 0.10)
poe(baque(110, 0.25, 18), 7.8, 0.35, 0, 0.4)
poe(folha(0.14), 7.8, 0.25, 0, 0.3)
poe(whoosh(0.5, 0.9, 120, 2600), 8.5, 0.22)

# ---------------------------------------------------------------- cena 4
i9 = int((9.0 + EXTRA) * SR)
seco[i9:] = 0  # corte seco para o ambiente quase vazio
eco[int((8.97 + EXTRA) * SR) :] = 0
poe(amb[i9:] * np.interp(t[i9:] - EXTRA, [9, 11, 12], [1, 1, 0]), 9.0, 0.009)
poe(whoosh(0.45, 0.5, 300, 1600), 9.28, 0.035)
poe(folha(0.07), 10.0, 0.22, 0.1, 0.1)
poe(clique(), 10.02, 0.10, 0.1, 0.1)
d = 0.42
x = tempo(d) / d
raspa = ruido(d, 1100, 7500) * np.sin(np.pi * x) ** 0.8 * (0.55 + 0.45 * np.sin(2 * np.pi * 38 * x + 5 * x**2))
poe(raspa, 10.32, 0.17, 0.25, 0.35)
poe(folha(0.16), 10.72, 0.34, 0.5, 0.7)
for k in (10.78, 10.86, 10.97):
    poe(folha(0.08), k, 0.09, -0.2, 0.4)

# ---------------------------------------------------------------- eco de saguão e saída
L = int(SR * 1.7)
ir = np.stack([filtro(rng.normal(0, 1, L), 200, 4200) * np.exp(-np.arange(L) / SR * 3.6) for _ in range(2)], 1)
ir /= np.sqrt((ir**2).sum(0))
n = N + L
molhado = np.fft.irfft(np.fft.rfft(eco, n, axis=0) * np.fft.rfft(ir, n, axis=0), n, axis=0)[:N]
molhado[corte[0] : corte[1]] *= 0.0
mix = seco + molhado * 0.55
mix[-int(0.25 * SR) :] *= np.linspace(1, 0, int(0.25 * SR))[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 3.4) * 0.74
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "192k", str(AUDIO / "trilha.mp3")],
    input=mix.astype("<f8").tobytes(), check=True,
)
print("ok:", AUDIO / "trilha.mp3")
