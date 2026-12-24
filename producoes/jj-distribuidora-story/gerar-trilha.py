"""Trilha ORIGINAL do story da JJ: groove de pagodão baiano a 150 BPM (pulso medido na música de referência).

Tudo é sintetizado aqui. Nenhuma melodia, letra, voz ou amostra da referência foi usada.
Uso: python3 producoes/jj-distribuidora-story/gerar-trilha.py   (requer numpy, scipy, ffmpeg)
"""
import os, subprocess, tempfile, wave
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public/producoes/jj-distribuidora-story/audio/trilha.mp3")
SR = 48000
DUR = 433 / 30
PASSO = 0.1  # semicolcheia a 150 BPM (batida = 0,4 s = 12 quadros)
rng = np.random.default_rng(75)
N = int((DUR + 1) * SR)
bus = {k: np.zeros((N, 2)) for k in ("bat", "grave", "harm", "fx")}


def filtro(x, tipo, f):
    return sosfilt(butter(2, f, tipo, fs=SR, output="sos"), x, axis=0)


def tempo(d):
    return np.arange(int(d * SR)) / SR


def por(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    x = x[: max(0, N - i)]
    bus[b][i : i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414
    bus[b][i : i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414


def surdo(f=62, d=0.42):
    t = tempo(d)
    return np.tanh(1.8 * np.sin(2 * np.pi * (f * t + 34 * (1 - np.exp(-t * 34)) / 34)) * np.exp(-t * 8.5)) + 0.2 * filtro(rng.standard_normal(len(t)), "low", 900) * np.exp(-t * 90)


def tapa(f=330):  # timbal, tapa seco
    t = tempo(0.13)
    r = filtro(rng.standard_normal(len(t)), "band", [900, 5200])
    return 0.9 * r * np.exp(-t * 48) + 0.5 * np.sin(2 * np.pi * f * t * (1 + 0.25 * np.exp(-t * 60))) * np.exp(-t * 34)


def tom(f):  # timbal aberto / repique
    t = tempo(0.22)
    return np.sin(2 * np.pi * (f * t + f * 0.012 * (1 - np.exp(-t * 40)))) * np.exp(-t * 17) + 0.25 * filtro(rng.standard_normal(len(t)), "high", 2500) * np.exp(-t * 110)


def caixa():
    t = tempo(0.2)
    return 0.8 * filtro(rng.standard_normal(len(t)), "high", 1500) * np.exp(-t * 24) + 0.5 * np.sin(2 * np.pi * 205 * t) * np.exp(-t * 32)


def ganza():
    t = tempo(0.05)
    return filtro(rng.standard_normal(len(t)), "high", 6500) * np.exp(-t * 85) * np.minimum(1, t * 400)


def baixo(f, d):
    t = tempo(d)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return np.tanh(1.5 * x) * np.minimum(1, t * 250) * np.minimum(1, (d - t) * 60) * np.exp(-t * 1.6)


def metal(notas, d):  # ataque de sopros sintético
    t = tempo(d)
    x = sum(sum(np.sin(2 * np.pi * f * k * t * (1 + dt)) / k ** (1.1 + 1.6 * t) for k in range(1, 9)) for f in notas for dt in (-0.002, 0.002))
    return filtro(x, "low", 5200) / len(notas) * np.minimum(1, t * 90) * np.exp(-t * 5.5) * np.minimum(1, (d - t) * 40)


nota = lambda s: 440 * 2 ** ((s - 69) / 12)

# ------------------------------------------------------------ levada (compasso = 16 passos = 1,6 s)
SURDO = {0: 0.55, 4: 1.0, 7: 0.45, 10: 0.7, 12: 1.0}
TAPA = {0: 0.8, 3: 0.95, 6: 0.8, 8: 0.6, 11: 0.95, 14: 0.85}
TOM = {2: 230, 5: 290, 9: 230, 13: 340, 15: 290}
CAIXA = {4: 0.8, 12: 0.9, 15: 0.3}
FUND = [38, 38, 41, 36]  # D D F C (progressão própria)
RIFF = {0: [62, 65, 69], 3: [62, 65, 69], 6: [60, 65, 69], 11: [62, 67, 70]}
for bar in range(10):
    t0 = bar * 1.6
    for s in range(16):
        t = t0 + s * PASSO + (0.012 if s % 2 else 0)  # leve suingue
        if t > 14.05:
            continue
        abertura = t < 2.75
        pausa = 2.75 <= t < 3.19 or 9.15 <= t < 9.58
        macro = 6.35 <= t < 9.15
        if pausa:
            continue
        h = rng.uniform(0.88, 1.08)
        por("bat", ganza(), t, (0.32 if s % 4 == 0 else 0.2) * h, 0.35)
        if abertura:  # tudo igual, sem grave: "todo canto"
            if s % 4 == 0:
                por("bat", tapa(300), t, 0.42)
            if s in (6, 14) and bar:
                por("bat", tapa(380), t, 0.25, -0.3)
            continue
        if s in SURDO:
            por("grave", surdo(), t, SURDO[s] * 0.85)
        if s in TAPA:
            por("bat", tapa(330 if s % 2 else 300), t, TAPA[s] * 0.62 * h, -0.25)
        if s in TOM and not macro:
            por("bat", tom(TOM[s]), t, 0.34 * h, 0.4 if s % 2 else -0.4)
        if s in CAIXA:
            por("bat", caixa(), t, CAIXA[s] * 0.5)
        f = nota(FUND[bar % 4])
        if s in (0, 3, 6, 10, 12):
            por("grave", baixo(f * (1.5 if s == 10 else 1), 0.24), t, 0.42)
        if s in RIFF and (bar % 2 == 0 or not macro):
            desl = {38: 0, 41: 3, 36: -2}[FUND[bar % 4]]
            por("harm", metal([nota(x + desl) for x in RIFF[s]], 0.3), t, 0.2 if macro else 0.3, 0.1)

# ------------------------------------------------------------ acentos (tempos globais do vídeo)
def ruido(d, f0, f1, env):
    t = tempo(d)
    x = rng.standard_normal(len(t)); y = np.zeros_like(x); passo = 1200
    for i in range(0, len(x), passo):
        c = f0 * (f1 / f0) ** (i / len(x)); y[i : i + passo] = filtro(x[max(0, i - 600) : i + passo], "band", [c * 0.7, min(22000, c * 1.4)])[-len(x[i : i + passo]) :]
    return y * env(t / d)

por("fx", ruido(0.8, 900, 9000, lambda p: p**2 * (1 - p) ** 0.3 * 2), 2.35, 0.55)  # geada crescendo
for _ in range(46):  # estalos de gelo
    t = tempo(0.07); f = rng.uniform(2200, 7500); q = rng.beta(4, 3)
    por("fx", np.sin(2 * np.pi * f * t) * np.exp(-t * rng.uniform(70, 190)), 2.4 + 0.75 * q, rng.uniform(0.05, 0.22), rng.uniform(-0.8, 0.8))
por("fx", surdo(48, 0.9), 3.2, 1.0)  # garrafa pousa
for f in (2093, 3136, 4699):  # vidro
    t = tempo(0.9); por("fx", np.sin(2 * np.pi * f * 1.013 * t) * np.exp(-t * 7), 3.2, 0.07, 0.2)
por("fx", ruido(0.35, 700, 6000, lambda p: np.sin(np.pi * p) ** 2), 6.12, 0.5)  # radial
por("fx", ruido(1.5, 5200, 9500, lambda p: np.minimum(1, p * 4) * (1 - p) ** 1.5), 8.8, 0.42)  # chiado da espuma
por("fx", surdo(52, 0.8), 10.0, 1.0)  # tampinha pousa
for f in (1480, 2490, 3730):
    t = tempo(0.6); por("fx", np.sin(2 * np.pi * f * t) * np.exp(-t * 11), 10.0, 0.09)
for k, f in enumerate((880, 1318)):  # botão abre
    t = tempo(0.25); por("fx", np.sin(2 * np.pi * f * t) * np.exp(-t * 15), 10.8 + k * 0.1, 0.18)
por("grave", surdo(50, 1.0), 14.0, 0.9); por("harm", metal([nota(x) for x in (50, 62, 65, 69, 74)], 0.9), 14.0, 0.4)

mix = bus["bat"] + bus["grave"] + 0.9 * bus["harm"] + bus["fx"]
amb = np.zeros_like(mix); src = bus["bat"] * 0.3 + bus["harm"] * 0.6 + bus["fx"] * 0.6  # ambiência curta
for d, g in ((0.017, 0.3), (0.029, 0.24), (0.043, 0.2), (0.071, 0.14), (0.113, 0.09)):
    k = int(d * SR); amb[k:] += src[:-k][:, ::-1] * g
mix = np.tanh((mix + amb) * 0.75)[: int(DUR * SR)]
mix[-int(0.12 * SR) :] *= np.linspace(1, 0, int(0.12 * SR))[:, None]
with tempfile.TemporaryDirectory() as td:
    p = os.path.join(td, "t.wav")
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix / abs(mix).max() * 32000).astype("<i2").tobytes())
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", "loudnorm=I=-14:TP=-1.5:LRA=7,volume=-0.8dB", "-ar", "48000", "-b:a", "256k", OUT], check=True)
print("ok", OUT)
