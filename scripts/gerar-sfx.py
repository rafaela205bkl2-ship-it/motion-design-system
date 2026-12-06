"""
Gera a biblioteca de efeitos sonoros curtos (SFX) usada pelas produções.

Tudo é sintetizado aqui (sem amostras de terceiros). Cada efeito é curto,
com ataque limpo e cauda curta, para pontuar a animação sem competir com a voz.

Uso:
    python3 scripts/gerar-sfx.py
Saída: public/audio/sfx/<nome>.wav (48 kHz, mono, pico em -3 dBFS).

Efeitos: pop, ding, bolha, whoosh, impacto, carimbo, tique, toque (telefone),
digitando, subida, brilho, glitch, contador, vibrar.
"""
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio", "sfx")
SR = 48000
rng = np.random.default_rng(11)


def t(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.002, r=0.1, d=None):
    """Envelope ataque/decaimento exponencial."""
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4))
    return e * np.exp(-x / r) if d is None else e * np.clip(1 - x / d, 0, 1)


def lowpass(x, k):
    """Passa-baixa simples por média móvel (k amostras)."""
    if k <= 1:
        return x
    return np.convolve(x, np.ones(k) / k, mode="same")


def norm(x, peak_db=-3):
    x = x - np.mean(x)
    return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)


def save(name, x, peak_db=-3):
    os.makedirs(OUT, exist_ok=True)
    y = (norm(x, peak_db) * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


def pop():
    x = t(0.12)
    f = 900 * np.exp(-x * 30) + 280
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.001, 0.03)


def ding():
    x = t(0.6)
    s = sum(np.sin(2 * np.pi * f * x) * g for f, g in [(1318.5, 1), (1975.5, 0.5), (2637, 0.25)])
    s2 = sum(np.sin(2 * np.pi * f * x) * g for f, g in [(1760, 1), (2637, 0.4)])
    a = s * env(len(x), 0.002, 0.12)
    b = np.concatenate([np.zeros(int(0.09 * SR)), (s2 * env(len(x), 0.002, 0.18))[: len(x) - int(0.09 * SR)]])
    return a + b


def bolha():
    x = t(0.16)
    f = 500 + 1400 * (x / x[-1]) ** 0.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.002, 0.05)


def whoosh(d=0.45):
    n = int(d * SR)
    w = rng.normal(size=n)
    x = np.linspace(0, 1, n)
    out = np.zeros(n)
    # varredura de filtro: média móvel encurtando = abrindo o brilho
    for i, k in enumerate(np.linspace(60, 6, 8).astype(int)):
        seg = slice(int(i * n / 8), int((i + 1) * n / 8))
        out[seg] = lowpass(w, k)[seg]
    return out * np.sin(np.pi * x) ** 2


def impacto():
    x = t(0.9)
    sub = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-x * 6) + 38) / SR) * env(len(x), 0.001, 0.28)
    click = lowpass(rng.normal(size=len(x)), 3) * env(len(x), 0.0005, 0.012)
    body = lowpass(rng.normal(size=len(x)), 24) * env(len(x), 0.001, 0.09)
    return sub * 1.0 + click * 0.5 + body * 0.6


def carimbo():
    x = t(0.5)
    thud = np.sin(2 * np.pi * np.cumsum(160 * np.exp(-x * 25) + 60) / SR) * env(len(x), 0.0005, 0.07)
    slap = lowpass(rng.normal(size=len(x)), 2) * env(len(x), 0.0003, 0.02)
    return thud + slap * 0.7


def tique():
    x = t(0.05)
    return lowpass(rng.normal(size=len(x)), 2) * env(len(x), 0.0002, 0.006) + np.sin(2 * np.pi * 3200 * x) * env(len(x), 0.0002, 0.01)


def toque():
    """Toque de telefone: dois pulsos de 440+480 Hz moduladas."""
    x = t(1.4)
    s = np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)
    trem = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * x))
    gate = ((x % 0.7) < 0.45).astype(float)
    return lowpass(s * trem * gate, 3) * env(len(x), 0.005, 10, d=1.4)


def digitando():
    x = t(0.7)
    out = np.zeros(len(x))
    for k in np.arange(0, 0.65, 0.075) + rng.uniform(0, 0.02, 9):
        i = int(k * SR)
        c = tique()[: len(x) - i]
        out[i : i + len(c)] += c * rng.uniform(0.5, 1)
    return out


def subida():
    x = t(0.7)
    f = 200 * 2 ** (x / x[-1] * 3)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    noise = lowpass(rng.normal(size=len(x)), 8) * 0.6
    return (tone + noise) * (x / x[-1]) ** 2 * env(len(x), 0.001, 10, d=0.72)


def brilho():
    x = t(0.9)
    out = np.zeros(len(x))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        d = int(i * 0.05 * SR)
        s = np.sin(2 * np.pi * f * x) * env(len(x), 0.002, 0.2)
        out[d:] += s[: len(x) - d] * 0.6
    return out


def glitch():
    x = t(0.3)
    sq = np.sign(np.sin(2 * np.pi * 180 * x)) * (rng.uniform(size=len(x)) > 0.3)
    hold = np.repeat(rng.normal(size=len(x) // 400 + 1), 400)[: len(x)]
    return (sq * 0.4 + hold * 0.6) * env(len(x), 0.001, 10, d=0.3)


def contador():
    x = t(1.2)
    out = np.zeros(len(x))
    k = 0.0
    step = 0.09
    while k < 1.15:
        i = int(k * SR)
        c = tique()[: len(x) - i]
        out[i : i + len(c)] += c
        k += step
        step = max(0.025, step * 0.88)
    return out


def vibrar():
    x = t(0.6)
    s = np.sin(2 * np.pi * 150 * x) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * x))
    gate = ((x % 0.3) < 0.22).astype(float)
    return lowpass(s * gate, 6) * env(len(x), 0.004, 10, d=0.6)


if __name__ == "__main__":
    efeitos = {
        "pop": pop, "ding": ding, "bolha": bolha, "whoosh": whoosh, "impacto": impacto,
        "carimbo": carimbo, "tique": tique, "toque": toque, "digitando": digitando,
        "subida": subida, "brilho": brilho, "glitch": glitch, "contador": contador, "vibrar": vibrar,
    }
    for nome, fn in efeitos.items():
        save(nome, fn())
        print(f"public/audio/sfx/{nome}.wav")
