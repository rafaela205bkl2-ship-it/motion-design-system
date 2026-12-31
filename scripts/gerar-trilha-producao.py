"""
Gera uma trilha acolhedora (piano macio, cordas, baixo e percussão leve) para uma
produção, a partir de src/producoes/<slug>/timeline.json.

Tudo é sintetizado aqui, sem amostras nem músicas de terceiros. A música cresce
junto com o vídeo: começa só com piano e ganha camadas até o encerramento.

Uso:
    python3 scripts/gerar-trilha-producao.py <slug> [--bpm 80]
Saída: public/producoes/<slug>/audio/trilha.mp3 (-14 LUFS).
"""
import argparse, json, os, subprocess, tempfile, wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("slug")
ap.add_argument("--bpm", type=float, default=80)
args = ap.parse_args()

SR = 48000
Q = {"radial-rapido": 5, "radial-suave": 7, "dissolve": 9, "fade-branco": 9, "corte": 0}
tl = json.load(open(f"{ROOT}/src/producoes/{args.slug}/timeline.json"))
fps, starts, cur = tl["fps"], [], 0
for i, c in enumerate(tl["cenas"]):
    starts.append(cur / fps)
    cur += round(c["duracao"] * fps)
    if i < len(tl["cenas"]) - 1:
        cur -= Q[c.get("transicao", "dissolve")]
TOTAL = cur / fps
FINAL = starts[-1]  # começo da última cena
N = int((TOTAL + 0.1) * SR)
rng = np.random.default_rng(11)
bus = {k: np.zeros((N, 2)) for k in ("piano", "cordas", "baixo", "perc", "fx")}
BEAT = 60 / args.bpm
BAR = 4 * BEAT
# a grade é deslocada para que a última cena comece no tempo 1 de um compasso
OFFSET = FINAL % BAR - BAR


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(name, t, sig, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: max(0, N - i)]
    a = (pan + 1) * np.pi / 4
    bus[name][i : i + len(sig), 0] += sig * gain * np.cos(a) * 1.41
    bus[name][i : i + len(sig), 1] += sig * gain * np.sin(a) * 1.41


def piano(m, dur, vel):
    t = np.arange(int((dur + 1.6) * SR)) / SR
    f, out = hz(m), 0
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 9000:
            break
        amp = vel ** (1 + 0.25 * k) / k**1.35
        out = out + amp * np.sin(2 * np.pi * fk * t) * np.exp(-t * (0.9 + 0.55 * k) * (f / 330) ** 0.4)
    out *= np.minimum(1, t / 0.006)
    out *= np.where(t > dur, np.exp(-(t - dur) * 5), 1)
    return out


def cordas(m, dur):
    t = np.arange(int((dur + 1.4) * SR)) / SR
    out = 0
    for det in (-0.07, 0.0, 0.06):
        f = hz(m + det)
        vib = 0.0035 * np.sin(2 * np.pi * 5.1 * t + det * 30) * np.minimum(1, t / 1.2)
        ph = 2 * np.pi * f * (t + np.cumsum(vib) / SR)
        for k in range(1, 8):
            if f * k < 6500:
                out = out + np.sin(ph * k + det * k * 9) / k**1.55
    env = np.minimum(1, t / 0.9) * np.where(t > dur, np.exp(-(t - dur) * 3.2), 1)
    return out * env / 3


# I – V – vi – IV em ré maior
ACORDES = [(50, [62, 66, 69, 74]), (45, [61, 64, 69, 73]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74])]
MELODIA = [[78, None, 76, 74], [76, None, 73, None], [74, None, 78, 76], [74, None, 71, None]]
ARP = [0, 1, 2, 3, 2, 1, 2, 1]

n_bars = int(np.ceil((TOTAL - OFFSET) / BAR))
final_bar = round((FINAL - OFFSET) / BAR)
for b in range(n_bars):
    t0 = OFFSET + b * BAR
    k = (b - final_bar) % 4
    bass, ch = ACORDES[k]
    e = min(1, max(0, t0 / FINAL))  # energia 0 → 1 até a última cena
    if t0 > TOTAL - 3.4:
        # acorde final, solto
        for j, m in enumerate([38, 50, 57, 62, 66, 69, 74]):
            add("piano", t0 + j * 0.035, piano(m, 4, 0.75), 0.5, (j - 3) * 0.12)
        for m in (50, 57, 62, 66):
            add("cordas", t0, cordas(m, 3), 0.32)
        break
    add("piano", t0, piano(bass, BAR * 0.95, 0.6 + 0.2 * e), 0.6, -0.15)
    for i, a in enumerate(ARP):
        v = 0.42 + 0.22 * e + (0.1 if i % 4 == 0 else 0) + rng.uniform(-0.04, 0.04)
        add("piano", t0 + i * BEAT / 2 + rng.uniform(0, 0.008), piano(ch[a], BEAT * 0.9, v), 0.42, 0.1 + 0.08 * a)
    if e > 0.16:
        for i, m in enumerate(MELODIA[k]):
            if m:
                add("piano", t0 + i * BEAT, piano(m + (12 if e >= 1 else 0), BEAT * 1.6, 0.62 + 0.2 * e), 0.5, 0.2)
    if e > 0.08:
        for j, m in enumerate(ch[:3]):
            add("cordas", t0 - 0.25, cordas(m, BAR), 0.13 + 0.2 * e, (j - 1) * 0.5)
        if e > 0.55:
            add("cordas", t0 - 0.2, cordas(ch[3] + 12, BAR), 0.13 * e, 0.3)
    if e > 0.3:
        t = np.arange(int(BAR * SR)) / SR
        f = hz(bass - 12)
        s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.03) * np.exp(-t * 0.7)
        s *= np.minimum(1, (BAR - t) / 0.08)
        add("baixo", t0, s, 0.22 + 0.16 * e)
    if e > 0.42:
        for i in range(4):
            tt = np.arange(int(0.3 * SR)) / SR
            if i % 2 == 0:
                add("perc", t0 + i * BEAT, np.sin(2 * np.pi * (48 * tt + 5 * (1 - np.exp(-tt * 28)))) * np.exp(-tt * 13), 0.42 * e)
            elif e > 0.6:
                nz = np.diff(rng.normal(size=len(tt) + 1)) * np.exp(-tt * 26)
                add("perc", t0 + i * BEAT, nz, 0.045 * e, 0.1)
        for i in range(8):
            tt = np.arange(int(0.07 * SR)) / SR
            nz = np.diff(rng.normal(size=len(tt) + 1), n=1) * np.exp(-tt * 70) * np.minimum(1, tt / 0.008)
            add("perc", t0 + i * BEAT / 2, nz, (0.03 if i % 2 else 0.018) * e, -0.3)

# transições: sopro suave centrado no meio de cada passagem
for s in starts[1:]:
    t = np.arange(int(0.9 * SR)) / SR
    nz = np.cumsum(rng.normal(size=len(t)))
    nz = nz - np.convolve(nz, np.ones(400) / 400, "same")
    nz /= np.abs(nz).max()
    add("fx", s + 0.15 - 0.45, nz * np.sin(np.pi * t / 0.9) ** 3, 0.1)
# brilho na entrada da assinatura
for j, m in enumerate([86, 90, 93, 98]):
    add("fx", FINAL + 2.9 + j * 0.09, piano(m, 1.2, 0.5), 0.25, -0.4 + 0.27 * j)

# reverberação de sala (ruído com decaimento, por convolução)
L = int(2.4 * SR)
tr = np.arange(L) / SR
mix = 0
for name, wet, g in (("piano", 0.3, 1), ("cordas", 0.4, 1), ("baixo", 0, 1), ("perc", 0.1, 1), ("fx", 0.45, 1)):
    x = bus[name]
    if wet:
        n = 1 << int(np.ceil(np.log2(N + L)))
        w = np.zeros_like(x)
        for c in (0, 1):
            ir = rng.normal(size=L) * np.exp(-tr * 2.9)
            ir = np.convolve(ir, np.ones(6) / 6, "same")
            ir /= np.sqrt((ir**2).sum())
            w[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(ir, n), n)[:N]
        x = x + wet * w
    mix = mix + g * x
t = np.arange(N) / SR
mix *= (np.minimum(1, t / 0.15) * np.clip((TOTAL - t) / 1.5, 0, 1))[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.1) * 0.8

dst = f"{ROOT}/public/producoes/{args.slug}/audio/trilha.mp3"
os.makedirs(os.path.dirname(dst), exist_ok=True)
with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
    with wave.open(tmp.name, "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())
    # ganho único (medido) + limitador: mantém o crescendo, que um loudnorm dinâmico achataria
    med = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp.name, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(med.rsplit("I:", 1)[1].split("LUFS")[0])
    af = f"volume={-14 - lufs:.2f}dB,alimiter=limit=0.82:level=false"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af", af, "-ar", str(SR), "-b:a", "224k", dst], check=True)
print(f"{dst} · {TOTAL:.1f} s · {args.bpm:g} bpm · final em {FINAL:.1f} s")
