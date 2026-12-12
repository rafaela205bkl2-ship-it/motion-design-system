"""Gera a biblioteca de efeitos sonoros sintetizados (sem amostras de terceiros).

Uso: python scripts/gerar-sfx.py public/producoes/_sfx
Todos os sons são criados aqui, por síntese: não há direitos de terceiros.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)


def t(d):
    return np.arange(int(SR * d)) / SR


def bp_sweep(x, f0, f1, q=1.2, blocos=64):
    """Passa-faixa com centro variando de f0 a f1 (em blocos)."""
    y = np.zeros_like(x)
    n = len(x)
    seg = n // blocos + 1
    fs = np.geomspace(f0, f1, blocos) if f0 > 0 and f1 > 0 else np.linspace(f0, f1, blocos)
    for i in range(blocos):
        a, b = i * seg, min(n, (i + 1) * seg + 256)
        if a >= n:
            break
        fc = fs[i]
        lo, hi = max(20, fc / (1 + 1 / q)), min(SR / 2 - 100, fc * (1 + 1 / q))
        sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        yy = sosfilt(sos, x[max(0, a - 2048):b])[-(b - a):]
        w = np.ones(b - a)
        y[a:b] = y[a:b] * (1 - w) + yy * w if i == 0 else yy
    return y


def env(n, a, r, curva=2.0):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na) ** curva
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** curva
    return e


def stereo(x, pan0=0.0, pan1=0.0):
    p = np.linspace(pan0, pan1, len(x))
    l = x * np.cos((p + 1) * np.pi / 4)
    r = x * np.sin((p + 1) * np.pi / 4)
    return np.stack([l, r], 1)


def reverb(x, dur=1.2, mix=0.25):
    n = int(SR * dur)
    ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
    ir = sosfilt(butter(2, 5000, "low", fs=SR, output="sos"), ir)
    ir /= np.abs(ir).sum() / 6
    dry = np.concatenate([x, np.zeros(n)])
    wet = np.convolve(x, ir)[: len(dry)]
    wet = np.pad(wet, (0, len(dry) - len(wet)))
    return dry * (1 - mix) + wet * mix


def salvar(nome, x, pico=0.89):
    if x.ndim == 1:
        x = stereo(x)
    x = x / (np.abs(x).max() + 1e-9) * pico
    wavfile.write(out / f"{nome}.wav", SR, (x * 32767).astype(np.int16))


# whoosh: ruído com faixa subindo e descendo, atravessando o estéreo
def whoosh(d, f0, fm, f1, pan=(-0.8, 0.8)):
    n = rng.standard_normal(int(SR * d))
    meio = len(n) // 2
    y = np.concatenate([bp_sweep(n[:meio], f0, fm), bp_sweep(n[meio:], fm, f1)])
    e = np.sin(np.linspace(0, np.pi, len(y))) ** 2.2
    return stereo(y * e, *pan)


salvar("whoosh", whoosh(0.75, 250, 3200, 700))
salvar("whoosh-curto", whoosh(0.35, 500, 4500, 1500, (-0.4, 0.5)))
salvar("whoosh-grave", whoosh(1.1, 120, 1400, 200, (0.6, -0.6)))

# riser: ruído e senoide subindo até o corte
d = 2.0
tt = t(d)
f = 180 * (7 ** (tt / d))
sen = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
ruido = bp_sweep(rng.standard_normal(len(tt)), 400, 7000, q=2)
riser = (sen + ruido) * (tt / d) ** 2.5
salvar("riser", reverb(riser, 0.6, 0.2))

# impacto: transiente + grave com queda de altura + cauda
d = 1.8
tt = t(d)
f = 45 + 110 * np.exp(-tt * 14)
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
clique = rng.standard_normal(len(tt)) * np.exp(-tt * 60)
clique = sosfilt(butter(2, [200, 4000], "band", fs=SR, output="sos"), clique)
cauda = sosfilt(butter(2, 900, "low", fs=SR, output="sos"), rng.standard_normal(len(tt))) * np.exp(-tt * 3) * 0.5
salvar("impacto", reverb(sub * 1.0 + clique * 0.6 + cauda, 1.4, 0.3))

# clique de interface
d = 0.14
tt = t(d)
blip = np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt * 70) + np.sin(2 * np.pi * 950 * tt) * np.exp(-tt * 50) * 0.5
tic = rng.standard_normal(len(tt)) * np.exp(-tt * 400) * 0.4
salvar("clique", reverb(blip + tic, 0.3, 0.15), 0.7)

# pop (botão, bolha)
d = 0.22
tt = t(d)
f = 380 + 700 * (1 - np.exp(-tt * 40))
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)
salvar("pop", reverb(pop, 0.3, 0.15), 0.75)

# digitação: toques suaves a ~14 por segundo, com variação
d = 4.0
y = np.zeros(int(SR * d))
pos = 0.03
while pos < d - 0.05:
    n0 = int(pos * SR)
    k = int(0.03 * SR)
    tk = np.arange(k) / SR
    f0 = rng.uniform(2200, 3400)
    toque = (rng.standard_normal(k) * 0.6 + np.sin(2 * np.pi * f0 * tk)) * np.exp(-tk * rng.uniform(180, 260))
    y[n0:n0 + k] += toque * rng.uniform(0.5, 1)
    pos += rng.uniform(0.055, 0.09)
y = sosfilt(butter(2, [900, 9000], "band", fs=SR, output="sos"), y)
salvar("digitacao", reverb(y, 0.25, 0.12), 0.5)

# brilho: partículas agudas, tipo poeira dourada
d = 2.2
y = np.zeros(int(SR * d))
for _ in range(70):
    a = rng.uniform(0, d * 0.7)
    f0 = rng.uniform(2500, 9000)
    k = int(rng.uniform(0.15, 0.6) * SR)
    n0 = int(a * SR)
    tk = np.arange(min(k, len(y) - n0)) / SR
    y[n0:n0 + len(tk)] += np.sin(2 * np.pi * f0 * tk) * np.exp(-tk * rng.uniform(6, 14)) * np.exp(-a * 0.8)
salvar("brilho", reverb(y, 1.5, 0.4), 0.6)

# sino: parciais inarmônicas, longa cauda
d = 4.0
tt = t(d)
base = 523.25
sino = sum(
    amp * np.sin(2 * np.pi * base * r * tt) * np.exp(-tt * dec)
    for r, amp, dec in [(1, 1, 0.9), (2.0, 0.5, 1.3), (2.76, 0.4, 1.8), (5.4, 0.25, 3), (8.93, 0.12, 5)]
)
sino *= env(len(tt), 0.004, 0.3, 1)
salvar("sino", reverb(sino, 2.2, 0.35), 0.7)

# risco: caneta riscando a palavra
d = 0.45
tt = t(d)
r = rng.standard_normal(len(tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * tt))
r = bp_sweep(r, 1500, 3500, q=3, blocos=16) * env(len(tt), 0.02, 0.12, 1.5)
salvar("risco", stereo(r, -0.5, 0.5), 0.6)

# reverso: prato invertido que cresce até o golpe
d = 1.6
tt = t(d)
rev = sosfilt(butter(2, 3000, "high", fs=SR, output="sos"), rng.standard_normal(len(tt)))
rev *= (tt / d) ** 3.5
salvar("reverso", reverb(rev, 0.4, 0.2)[: len(tt) + 2000], 0.7)

# cartas: sequência de toques curtos de papel/vidro (lista passando)
d = 0.9
y = np.zeros(int(SR * d))
for i in range(6):
    n0 = int((0.05 + i * 0.12) * SR)
    k = int(0.09 * SR)
    tk = np.arange(k) / SR
    y[n0:n0 + k] += bp_sweep(rng.standard_normal(k), 1200, 5000, q=2, blocos=4) * np.exp(-tk * 45)
salvar("cartas", reverb(y, 0.4, 0.2), 0.6)

# drone: cama grave e quente (respiro entre telas)
d = 6.0
tt = t(d)
drone = sum(np.sin(2 * np.pi * f0 * tt + np.sin(tt * 0.7 * k) * 0.5) * a for k, (f0, a) in enumerate([(65.4, 1), (98, 0.6), (130.8, 0.4), (196, 0.2)]))
drone *= env(len(tt), 1.2, 2.0, 1.5)
salvar("drone", reverb(drone, 2.0, 0.3), 0.5)

print("ok", sorted(p.name for p in out.glob("*.wav")))
