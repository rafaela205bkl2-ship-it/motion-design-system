"""
Vinho São Jorge — trilha original e sound design.
"O tempo passa. A tradição permanece."

Composição própria, escrita aqui nota a nota (nenhuma melodia, arranjo ou trecho de obra existente).
- 80 BPM (batida = 0,75 s), 4/4, 32 s.
- Ré menor modal; resolve em RÉ MAIOR (terça de picardia) no "PERMANECE" (29,25 s, batida 39).
- Motivo de quatro notas: ré–lá–sol–lá (cello solo → cordas → trompas → cello → resolução).
- Instrumentos amostrados: Sonatina Symphonic Orchestra (Mattias Westlund, CC-BY 3.0), via FluidSynth.
- Tambores, impactos, texturas metálicas e todo o sound design: síntese própria (numpy).

Saídas (48 kHz / 24 bits): trilha.wav (música), sound-design.wav (efeitos), mix-final.wav (master −14 LUFS,
pico < −1 dBTP), mais stems por naipe em stems/.
Uso: python3 compor_trilha.py
"""
import os, subprocess, math
import numpy as np
import mido
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

AQUI = os.path.dirname(os.path.abspath(__file__))
SONS = "/opt/sons"
SR = 48000
BPM = 80
B = 60 / BPM            # duração da batida (s)
DUR = 32.0
N = int(SR * DUR)
TMP = os.path.join(AQUI, "_tmp")
STEMS = os.path.join(AQUI, "stems")
os.makedirs(TMP, exist_ok=True)
os.makedirs(STEMS, exist_ok=True)
rng = np.random.default_rng(1996)  # desde 1996

NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}


def m(nome):
    """'D3' → 50; 'Bb2' → 46; 'F#4' → 66."""
    nome = nome.replace("Bb", "A#").replace("Eb", "D#")
    p, o = nome[:-1], int(nome[-1])
    return 12 * (o + 1) + NOTA[p]


# ---------------------------------------------------------------------------
# Partitura: cada parte = lista de (batida_inicial, duração_em_batidas, notas, velocidade)
# e curvas de expressão CC11 [(batida, valor)].
# ---------------------------------------------------------------------------
MOTIVO = [(0, 1.0, "D"), (1, 1.5, "A"), (2.5, 0.5, "G"), (3, 1.0, "A")]


def motivo(b0, oitava, vel, dur_final=1.0, inverso=False):
    seq = [(0, 1.0, "D"), (1, 1.5, "G"), (2.5, 0.5, "A"), (3, dur_final, "G")] if inverso else \
          [(0, 1.0, "D"), (1, 1.5, "A"), (2.5, 0.5, "G"), (3, dur_final, "A")]
    out = []
    for db, d, n in seq:
        o = oitava + (0 if n == "D" else (0 if n in ("A", "G") else 0))
        out.append((b0 + db, d, [f"{n}{o}"], vel))
    return out


def acorde(b0, d, notas, vel):
    return [(b0, d, notas, vel)]


P = {}   # parte → dict(sf2, notas, cc, pan, bus, ganho)


def parte(nome, sf2, bus, pan=0.0, ganho=1.0):
    P[nome] = dict(sf2=sf2, notas=[], cc=[(0, 100)], pan=pan, bus=bus, ganho=ganho)
    return P[nome]


# --- contrabaixos: pedal grave (o "chão" da história) ---
cb = parte("contrabaixos", "Strings - Basses Sustain.sf2", "cordas", -0.15, 1.0)
cb["notas"] += acorde(0.4, 15.4, ["D1", "D2"], 70) + acorde(24, 4, ["D1", "D2"], 110) + \
    acorde(28, 1.33, ["G1", "G2"], 100) + acorde(29.33, 1.34, ["A1", "A2"], 100) + acorde(30.67, 2.6, ["Bb1"], 80) + \
    acorde(33.3, 4.0, ["D2"], 70) + acorde(38, 1.0, ["A1"], 75) + acorde(39, 3.8, ["D1", "D2"], 105)
cb["cc"] = [(0, 0), (4, 85), (14, 100), (15.8, 0), (24, 110), (30.67, 80), (33.3, 60), (37.2, 30), (38, 70), (39, 115), (40.5, 110), (42.7, 0)]

# --- cello solo: apresenta o motivo (Ato 1) e o devolve antes do slogan (Ato 5) ---
cs = parte("cello_solo", "Strings - Cello Solo.sf2", "solo", 0.1, 1.15)
cs["notas"] += motivo(4, 3, 95, 1.6) + motivo(33.5, 3, 90, 1.4)
cs["cc"] = [(0, 70), (4, 80), (5, 100), (7, 95), (8.6, 40), (33.5, 80), (34.5, 100), (37.2, 30)]

# --- coro feminino e masculino ("ah") ---
cf = parte("coro_fem", "Chorus - Female.sf2", "coro", 0.2, 0.8)
cf["notas"] += acorde(4, 4, ["D4", "A4"], 60) + acorde(14, 2, ["D4", "A4", "E5"], 80) + \
    acorde(19.33, 3.87, ["A4", "D5", "E5"], 80) + acorde(24, 4, ["D4", "F4", "A4", "D5"], 110) + \
    acorde(28, 1.33, ["D4", "G4", "Bb4"], 95) + acorde(29.33, 1.34, ["C#5", "E4", "A4"], 95) + \
    acorde(30.67, 2.6, ["D4", "F4", "Bb4"], 70) + acorde(38, 1, ["C#5", "E4", "A4"], 70) + \
    acorde(39, 3.8, ["D4", "F#4", "A4", "D5"], 112)
cf["cc"] = [(0, 30), (4, 50), (8, 20), (14, 40), (16, 90), (16.4, 0), (19.33, 20), (23.1, 120), (23.2, 0), (24, 110),
            (30.67, 60), (33.2, 40), (38, 50), (39, 120), (40.6, 110), (42.7, 0)]
cm = parte("coro_masc", "Chorus - Male.sf2", "coro", -0.2, 0.8)
cm["notas"] += acorde(24, 4, ["D3", "A3"], 105) + acorde(39, 3.8, ["D3", "F#3", "A3"], 110)
cm["cc"] = [(24, 110), (28, 60), (39, 120), (40.6, 110), (42.7, 0)]

# --- cordas em sustentação ---
v1 = parte("violinos1", "Strings - 1st Violins Sustain.sf2", "cordas", -0.35, 0.95)
v2 = parte("violinos2", "Strings - 2nd Violins Sustain.sf2", "cordas", 0.3, 0.9)
va = parte("violas", "Strings - Violas Sustain.sf2", "cordas", 0.15, 0.9)
vc = parte("celli", "Strings - Celli Sustain.sf2", "cordas", 0.35, 1.0)
# Ato 2: o motivo em uníssono de oitavas (batida 8 = 6,0 s)
v1["notas"] += motivo(8, 5, 100); v2["notas"] += motivo(8, 4, 100); va["notas"] += motivo(8, 4, 95); vc["notas"] += motivo(8, 3, 105)
# Si♭ → Dó (VI → VII, modal), crescendo até o Lá suspenso (batida 16) e corte
for p_, notas_bb, notas_c, notas_sus in ((v1, ["F5", "D5"], ["G5", "E5"], ["E5", "A5"]), (v2, ["D4", "F4"], ["E4", "G4"], ["D5"]),
                                         (va, ["Bb3"], ["C4"], ["A4"]), (vc, ["Bb2"], ["C3"], ["A2", "E3"])):
    p_["notas"] += acorde(12, 1.0, notas_bb, 90) + acorde(13, 1.0, notas_c, 95) + acorde(14, 2.0, ["D4", "A4"] if p_ is v2 else notas_bb[:1], 95) + \
        acorde(16, 0.55, notas_sus, 110)
# Ato 3: o motivo INVERTIDO (ré–sol–lá–sol), cada vez mais agudo, sobre o ostinato
va["notas"] += motivo(16.5, 4, 85, 1.0, inverso=True)
v2["notas"] += motivo(19.5, 5, 90, 0.9, inverso=True)
# riser: violinos sobem por meio-tom a cada meia batida até o silêncio (17,4 s = batida 23,2)
nota = m("A4")
b_ = 19.33
while b_ < 23.2:
    d = min(0.5, 23.2 - b_)
    v1["notas"].append((b_, d, [nota], 100))
    nota += 1
    b_ += 0.5
# Ato 4: tutti em ré menor (batida 24 = 18,0 s), Sol menor → Lá maior, Si♭ suave
for p_, dm, gm, a_, bb in ((v1, ["D5", "A5"], ["D5", "Bb5"], ["C#5", "E5"], ["D5", "F5"]),
                           (v2, ["F4", "A4"], ["G4", "Bb4"], ["A4", "E4"], ["F4", "Bb4"]),
                           (va, ["D4"], ["D4"], ["C#4"], ["D4"]),
                           (vc, ["D3", "A3"], ["G2", "D3"], ["A2", "E3"], ["Bb2", "F3"])):
    p_["notas"] += acorde(24, 4, dm, 115) + acorde(28, 1.33, gm, 105) + acorde(29.33, 1.34, a_, 105) + acorde(30.67, 2.6, bb, 70)
# Ato 5: pad suave, respiração, dominante, RÉ MAIOR
va["notas"] += acorde(33.3, 3.9, ["F3", "A3"], 60) + acorde(38, 1, ["E4", "C#4"], 70) + acorde(39, 3.8, ["F#4", "A4"], 110)
vc["notas"] += acorde(33.3, 3.9, ["D3"], 60) + acorde(38, 1, ["A2"], 70) + acorde(39, 3.8, ["D3", "A3"], 112)
v2["notas"] += acorde(38, 1, ["E4", "A4"], 65) + acorde(39, 3.8, ["D4", "F#4", "A4"], 110)
v1["notas"] += acorde(38, 1, ["C#5", "E5"], 65) + acorde(39, 3.8, ["D5", "F#5", "A5"], 112)
for p_ in (v1, v2, va, vc):
    p_["cc"] = [(0, 90), (8, 95), (11, 85), (12, 80), (15.9, 125), (16.55, 0), (16.6, 80), (19.3, 60), (23.15, 127), (23.2, 0),
                (24, 120), (30.67, 75), (33.2, 55), (37.25, 25), (38, 60), (39, 120), (40.6, 115), (42.7, 0)]

# --- ostinato em staccato (Ato 3): colcheias em ré, acentos na batida ---
ost = parte("ostinato", "Strings - Celli Staccato.sf2", "cordas", 0.0, 1.0)
ostb = parte("ostinato_cb", "Strings - Basses Staccato.sf2", "cordas", 0.0, 0.9)
b_ = 16.5
while b_ < 23.2:
    acento = abs(b_ - round(b_)) < 1e-6
    v = 80 + int(40 * (b_ - 16.5) / 6.7) + (12 if acento else 0)
    ost["notas"].append((b_, 0.4, ["D3"], min(v, 127)))
    ostb["notas"].append((b_, 0.4, ["D2"], min(v, 127)))
    b_ += 0.5

# --- metais ---
tp = parte("trompas", "Brass - Horns Sustain.sf2", "metais", -0.25, 0.95)
tp["notas"] += motivo(12, 4, 90) + acorde(24, 1, ["D4", "A4"], 115) + motivo(25, 4, 118, 1.5) + \
    acorde(29.33, 1.34, ["C#4", "E4"], 100) + acorde(39, 3.8, ["F#4", "A4", "D5"], 112)
tp["cc"] = [(0, 80), (12, 85), (15.5, 100), (16.2, 0), (24, 120), (30.67, 70), (39, 115), (40.6, 110), (42.7, 0)]
tr = parte("trompetes", "Brass - Trumpets Sustain.sf2", "metais", 0.25, 0.75)
tr["notas"] += acorde(24, 1.5, ["D5", "A4"], 112) + acorde(39, 3.8, ["D5", "F#5"], 100)
tr["cc"] = [(24, 120), (26, 60), (39, 105), (40.6, 100), (42.7, 0)]
tb = parte("trombones", "Brass - Trombones Sustain.sf2", "metais", 0.1, 0.9)
tb["notas"] += acorde(24, 4, ["D3", "A3"], 115) + acorde(28, 1.33, ["D3", "G3"], 100) + acorde(29.33, 1.34, ["E3", "A3"], 100) + \
    acorde(39, 3.8, ["D3", "A3", "F#3"], 110)
tb["cc"] = [(24, 120), (30.6, 60), (39, 115), (40.6, 110), (42.7, 0)]
tu = parte("tuba", "Brass - Tuba Sustain.sf2", "metais", 0.0, 0.9)
tu["notas"] += acorde(24, 4, ["D2"], 115) + acorde(39, 3.8, ["D2"], 110)
tu["cc"] = [(24, 120), (39, 115), (40.6, 110), (42.7, 0)]

# --- tímpanos ---
ti = parte("timpanos", "Percussion - Timpani.sf2", "perc", 0.0, 1.0)
for bb, n, v in [(8, "D2", 120), (12, "D2", 105), (13.5, "D2", 110), (16, "A1", 115), (24, "D2", 127), (25, "D2", 110),
                 (26, "D2", 110), (27, "A1", 112), (39, "D2", 120)]:
    ti["notas"].append((bb, 1.5, [n], v))
b_ = 21.0
while b_ < 23.15:   # rufo em crescendo até o silêncio
    ti["notas"].append((b_, 0.2, ["A1"], int(50 + 70 * (b_ - 21) / 2.15)))
    b_ += 0.125
b_ = 37.3
while b_ < 38.95:   # rufo suave que prepara a resolução
    ti["notas"].append((b_, 0.2, ["A1"], int(35 + 40 * (b_ - 37.3) / 1.65)))
    b_ += 0.125


# ---------------------------------------------------------------------------
# Render das partes amostradas (FluidSynth, sem reverb/chorus internos)
# ---------------------------------------------------------------------------
def escrever_midi(p, caminho):
    mf = mido.MidiFile(ticks_per_beat=480)
    tr_ = mido.MidiTrack(); mf.tracks.append(tr_)
    tr_.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    ev = []
    for b0, d, notas, v in p["notas"]:
        for n in notas:
            nn = m(n) if isinstance(n, str) else n
            ev.append((b0, 1, mido.Message("note_on", note=nn, velocity=int(v))))
            ev.append((b0 + d, 0, mido.Message("note_off", note=nn, velocity=0)))
    # curva de expressão interpolada a cada 1/16 de batida
    cc = sorted(p["cc"])
    for (b0, v0), (b1, v1_) in zip(cc, cc[1:]):
        k = max(1, int((b1 - b0) * 16))
        for i in range(k):
            t = i / k
            ev.append((b0 + (b1 - b0) * t, -1, mido.Message("control_change", control=11, value=int(v0 + (v1_ - v0) * t))))
    ev.append((cc[-1][0], -1, mido.Message("control_change", control=11, value=int(cc[-1][1]))))
    ev.append((0, -2, mido.Message("control_change", control=7, value=110)))
    ev.sort(key=lambda e: (e[0], e[1]))
    t_ant = 0
    for b0, _, msg in ev:
        tk = int(round(b0 * 480))
        msg.time = max(0, tk - t_ant)
        t_ant = max(t_ant, tk)
        tr_.append(msg)
    mf.save(caminho)


def render_parte(nome, p):
    mid = os.path.join(TMP, nome + ".mid")
    wav = os.path.join(TMP, nome + ".wav")
    escrever_midi(p, mid)
    subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.5", "-r", str(SR), "-F", wav,
                    os.path.join(SONS, p["sf2"]), mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, sr = sf.read(wav, always_2d=True)
    assert sr == SR
    y = np.zeros((N, 2))
    k = min(N, len(x))
    y[:k] = x[:k]
    # pan (lei de potência constante)
    a = (p["pan"] + 1) * math.pi / 4
    mono = y.mean(1)
    y = np.stack([0.5 * y[:, 0] + 0.5 * mono * math.cos(a) * 1.41, 0.5 * y[:, 1] + 0.5 * mono * math.sin(a) * 1.41], 1)
    return y * p["ganho"]


# ---------------------------------------------------------------------------
# Síntese: tambores, impactos, texturas e sound design
# ---------------------------------------------------------------------------
def t_(s):
    return int(s * SR)


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def ruido(n):
    return rng.standard_normal(n)


def passa(x, f, tipo="low", ordem=2):
    sos = signal.butter(ordem, f, btype=tipo, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def colocar(dst, x, s, ganho=1.0, pan=0.0):
    i = t_(s)
    if i >= len(dst):
        return
    k = min(len(x), len(dst) - i)
    a = (pan + 1) * math.pi / 4
    if x.ndim == 1:
        dst[i:i + k, 0] += x[:k] * ganho * math.cos(a) * 1.41
        dst[i:i + k, 1] += x[:k] * ganho * math.sin(a) * 1.41
    else:
        dst[i:i + k] += x[:k] * ganho


def tambor_guerra(dur=2.2, f0=58, f1=38):
    """Tambor grave de pele (estilo taiko/tambor de guerra): seno com queda de afinação + pele + sala."""
    n = t_(dur)
    tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt / 0.08)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.55)
    pele = passa(ruido(n), 900) * env_exp(n, 0.025) * 0.6
    ataque = passa(ruido(n), 3000, "high") * env_exp(n, 0.004) * 0.25
    return np.tanh(1.6 * (corpo + pele + ataque)) * 0.9


def sub_boom(dur=3.5, f0=55, f1=28):
    n = t_(dur)
    tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt / 0.25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 1.1) * (1 - np.exp(-tt / 0.003))


def gongo(dur=6.0, f0=72):
    """Tam-tam / gongo: parciais inarmônicos com batimento e brilho que cresce depois do golpe."""
    n = t_(dur)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    for k, r in enumerate([1.0, 1.47, 2.09, 2.56, 3.18, 3.97, 4.71, 5.43, 6.81, 8.2]):
        fk = f0 * r * (1 + 0.002 * rng.standard_normal())
        out += np.sin(2 * np.pi * fk * tt + rng.uniform(0, 6)) * np.exp(-tt / (2.8 / (1 + 0.25 * k))) * (1 / (1 + 0.4 * k))
    shimmer = passa(ruido(n), [2500, 9000], "band") * (1 - np.exp(-tt / 0.6)) * np.exp(-tt / 1.6) * 0.15
    return (out * 0.3 + shimmer) * (1 - np.exp(-tt / 0.002))


def prato_invertido(dur=2.6):
    n = t_(dur)
    x = passa(ruido(n), 4000, "high") * np.linspace(0, 1, n) ** 3
    return x * 0.35


def tique_madeira(dur=0.12):
    """'Col legno' sintético: clique de madeira curto e ressonante (o tempo que passa)."""
    n = t_(dur)
    tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 820 * tt) * env_exp(n, 0.012) + 0.5 * np.sin(2 * np.pi * 1650 * tt) * env_exp(n, 0.006)
    x += passa(ruido(n), 2500, "high") * env_exp(n, 0.002) * 0.3
    return x * 0.5


def whoosh(dur=1.2, f_lo=300, f_hi=3000, pico=0.5):
    n = t_(dur)
    tt = np.linspace(0, 1, n)
    env = np.exp(-((tt - pico) / 0.22) ** 2)
    x = ruido(n)
    # filtro passa-banda varrendo
    out = np.zeros(n)
    blocos = 64
    for b_i in range(blocos):
        i0, i1 = b_i * n // blocos, (b_i + 1) * n // blocos
        fc = f_lo + (f_hi - f_lo) * np.exp(-((tt[i0] - pico) / 0.3) ** 2)
        out[i0:i1] = passa(x[i0:i1 + 2000][: i1 - i0 + 2000], [fc * 0.6, min(fc * 1.6, 20000)], "band")[: i1 - i0]
    return out * env * 0.8


def lamina(dur=1.4, f0=2400):
    """'Shing' metálico sutil: parciais agudos inarmônicos com leve varredura (folha-espada que sobe)."""
    n = t_(dur)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    for r in (1.0, 1.52, 2.31, 3.07):
        out += np.sin(2 * np.pi * f0 * r * (1 + 0.04 * tt) * tt) * np.exp(-tt / 0.35) / r
    raspa = passa(ruido(n), [3000, 9000], "band") * np.exp(-tt / 0.08) * 0.4
    return (out * 0.25 + raspa) * (1 - np.exp(-tt / 0.01))


def gota(dur=1.0):
    """Gota tocando a pedra: 'plip' (bolha com afinação subindo) + baque grave."""
    n = t_(dur)
    tt = np.arange(n) / SR
    f = 900 + 1800 * (1 - np.exp(-tt / 0.03))
    plip = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.035)
    baque = np.sin(2 * np.pi * 70 * tt) * env_exp(n, 0.09) * 0.6
    return (plip * 0.6 + baque) * (1 - np.exp(-tt / 0.0008))


def escorrer(dur=3.5):
    """Líquido escorrendo nos sulcos: microbolhas granuladas filtradas."""
    n = t_(dur)
    out = np.zeros(n)
    for _ in range(int(dur * 70)):
        i = rng.integers(0, n - t_(0.05))
        k = t_(rng.uniform(0.01, 0.04))
        tt = np.arange(k) / SR
        f = rng.uniform(600, 2200) * (1 + tt * 30)
        out[i:i + k] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.008) * rng.uniform(0.1, 0.4)
    out += passa(ruido(n), [200, 1200], "band") * 0.05
    env = np.minimum(1, np.linspace(0, 4, n)) * np.minimum(1, np.linspace(3, 0, n))
    return out * env


def textura_granular(dur, f_lo, f_hi, densidade, brilho=0.3):
    n = t_(dur)
    out = np.zeros(n)
    for _ in range(int(dur * densidade)):
        i = rng.integers(0, max(1, n - t_(0.03)))
        k = t_(rng.uniform(0.004, 0.025))
        tt = np.arange(k) / SR
        out[i:i + k] += np.sin(2 * np.pi * rng.uniform(f_lo, f_hi) * tt) * np.exp(-tt / 0.004) * rng.uniform(0.2, 1)
    return out * brilho


def cinzel(dur=1.2):
    """Cinzel em metal/pedra: golpe seco com ressonância metálica curta."""
    n = t_(dur)
    tt = np.arange(n) / SR
    golpe = passa(ruido(n), 1800, "high") * env_exp(n, 0.006)
    res = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in ((1320, 0.25), (2290, 0.15), (3710, 0.09))) * 0.25
    corpo = np.sin(2 * np.pi * 110 * tt) * env_exp(n, 0.05) * 0.5
    return golpe + res + corpo


def reverb_ir(dur=3.4, pre=0.02, escuro=6000, seed=0):
    r = np.random.default_rng(seed)
    n = t_(dur)
    tt = np.arange(n) / SR
    ir = np.zeros((n, 2))
    for c in range(2):
        x = r.standard_normal(n) * np.exp(-tt / (dur / 6.9))
        ir[:, c] = passa(x, escuro)
    ir[: t_(pre)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    return ir


def convolver(x, ir, mix):
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = signal.fftconvolve(x[:, c], ir[:, c])[: len(x)]
    return x * (1 - mix) + out * mix * 3.0


def compressor(x, limiar_db=-18, razao=2.5, ataque=0.01, soltura=0.2):
    nivel = np.abs(x).max(1)
    a_a, a_s = math.exp(-1 / (ataque * SR)), math.exp(-1 / (soltura * SR))
    env = np.zeros(len(x))
    e = 0.0
    # envelope em blocos para velocidade
    blk = 64
    for i in range(0, len(x), blk):
        pk = nivel[i:i + blk].max()
        e = a_a * e + (1 - a_a) * pk if pk > e else a_s * e + (1 - a_s) * pk
        env[i:i + blk] = e
    db = 20 * np.log10(np.maximum(env, 1e-9))
    red = np.minimum(0, (limiar_db - db) * (1 - 1 / razao))
    return x * (10 ** (red / 20))[:, None]


def limitador(x, teto_db=-1.2):
    teto = 10 ** (teto_db / 20)
    up = signal.resample_poly(x, 4, 1, axis=0)          # detecção de pico verdadeiro (4×)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), constant_values=0)
    g = np.minimum(1, teto / np.maximum(pk, 1e-9))
    # suavização (lookahead de 5 ms, soltura de 80 ms)
    la = t_(0.005)
    g = np.lib.stride_tricks.sliding_window_view(np.pad(g, (la, la), constant_values=1), 2 * la + 1).min(1)[: len(x)]
    sos = signal.butter(1, 25, fs=SR, output="sos")
    g = np.minimum(g, signal.sosfiltfilt(sos, g))
    return x * g[:, None]


# ---------------------------------------------------------------------------
def principal():
    bus = {k: np.zeros((N, 2)) for k in ("cordas", "solo", "coro", "metais", "perc", "sintese")}
    for nome, p in P.items():
        y = render_parte(nome, p)
        bus[p["bus"]] += y
        print("parte", nome, f"pico {np.abs(y).max():.3f}")

    s = bus["sintese"]
    # tambores de guerra (camada sintetizada sob os tímpanos)
    for bb, g in [(8, 0.6), (12, 0.5), (13.5, 0.55), (16, 0.6), (24, 1.3), (25, 0.75), (26, 0.75), (27, 0.85)]:
        colocar(s, tambor_guerra(), bb * B, g)
    colocar(s, sub_boom(), 8 * B, 0.45)
    colocar(s, sub_boom(4.5), 24 * B, 1.2)
    colocar(s, gongo(), 24 * B, 0.7)
    colocar(s, gongo(7, 64), 39 * B, 0.35)
    colocar(s, prato_invertido(2.6), 23.2 * B - 2.6, 0.9)
    # "tique" do tempo: Ato 1 e Ato 5
    for k in range(1, 8):
        colocar(s, tique_madeira(), k * B, 0.25 + 0.03 * k, pan=0.3 if k % 2 else -0.3)
    for k in range(34, 37):
        colocar(s, tique_madeira(), k * B, 0.3, pan=0.3 if k % 2 else -0.3)

    # ---------------- sound design ----------------
    fx = np.zeros((N, 2))
    sala = passa(ruido(N), [60, 400], "band") * 0.012
    sala *= np.clip(np.interp(np.arange(N) / SR, [0, 1, 11, 12, 25, 27, 32], [0.3, 1, 1, 0.4, 0.4, 0.8, 0.3]), 0, 1)
    colocar(fx, sala, 0)
    colocar(fx, whoosh(1.9, 1500, 5000, 0.85) * 0.25, 0.6)                 # a gota atravessando o feixe
    colocar(fx, gota(), 2.5, 0.9)                                            # gota na pedra
    colocar(fx, escorrer(3.6), 2.55, 0.55)                                   # vinho nos sulcos
    pedra = passa(ruido(t_(2.6)), [80, 500], "band") * np.hanning(t_(2.6)) * 0.12
    colocar(fx, pedra, 3.4)                                                  # fricção de pedra (time-lapse)
    raspa = passa(ruido(t_(2.4)), [1500, 6000], "band") * np.hanning(t_(2.4)) * 0.08
    colocar(fx, raspa, 6.0, pan=-0.3)                                        # metal raspado
    colocar(fx, textura_granular(2.6, 1500, 5000, 25, 0.15), 6.0, pan=0.2)  # brasas crepitando
    for k, tt in enumerate((8.67, 8.875, 9.08, 9.29)):                       # folhas-espada subindo
        colocar(fx, lamina(1.4, 2300 + 140 * k), tt, 0.35 - 0.04 * k, pan=-0.4 if k % 2 == 0 else 0.4)
    colocar(fx, whoosh(1.5, 120, 900, 0.5), 11.25 - 0.75, 0.9)               # manto (centrado em 11,25 s)
    colocar(fx, gongo(3.0, 210) * 0.4, 13.0, 0.5, pan=0.5)                   # clang distante (selo "Desde 1996")
    colocar(fx, textura_granular(2.9, 3000, 9000, 260, 0.22), 14.5, pan=0.0)  # fragmentação metálica
    colocar(fx, whoosh(2.9, 200, 2500, 0.7) * 0.6, 14.5)                     # vórtice
    spl = passa(ruido(t_(1.6)), [300, 5000], "band") * env_exp(t_(1.6), 0.35) * 0.5
    colocar(fx, spl, 18.02)                                                  # splash da coroa
    for tt, f0 in ((19.1, 3200), (19.75, 2800), (20.4, 3600)):              # brilhos/condensação nos macros
        colocar(fx, lamina(0.8, f0) * 0.5, tt, 0.3, pan=rng.uniform(-0.5, 0.5))
    colocar(fx, whoosh(2.2, 200, 1400, 0.5), 24.0 - 1.1, 0.6)               # órbita (centrado em 24 s)
    areia = passa(ruido(t_(1.5)), [2000, 8000], "band") * np.hanning(t_(1.5)) * 0.12
    colocar(fx, areia, 26.3, pan=0.4)                                        # "O TEMPO PASSA" vira poeira
    for tt in (37 * B, 38 * B):                                              # cinzel: A TRADIÇÃO / PERMANECE
        colocar(fx, cinzel(), tt, 0.55)

    # ---------------- mix ----------------
    hall = reverb_ir(3.6, 0.025, 6500, 1)
    sala_ir = reverb_ir(1.6, 0.01, 8000, 2)
    ganhos = {"cordas": 1.0, "solo": 0.9, "coro": 0.75, "metais": 0.85, "perc": 0.9, "sintese": 0.8}
    rev = {"cordas": 0.32, "solo": 0.28, "coro": 0.45, "metais": 0.3, "perc": 0.25, "sintese": 0.22}
    musica = np.zeros((N, 2))
    for k, x in bus.items():
        y = convolver(x, hall, rev[k]) * ganhos[k]
        sf.write(os.path.join(STEMS, f"musica-{k}.wav"), y.astype(np.float32), SR, subtype="PCM_24")
        musica += y
    fx = convolver(fx, sala_ir, 0.25)
    fx = convolver(fx, hall, 0.12)
    # silêncio absoluto 17,4–18,0 s (exceto respiração); fades
    tt = np.arange(N) / SR
    corte = np.ones(N)
    corte[(tt > 17.42) & (tt < 18.0)] = 0.0
    corte = signal.sosfiltfilt(signal.butter(1, 40, fs=SR, output="sos"), corte)
    musica *= corte[:, None]
    fx *= corte[:, None]
    colocar(fx, passa(ruido(t_(0.5)), [300, 2000], "band") * np.hanning(t_(0.5)) * 0.03, 17.45)  # só uma respiração
    fim = np.clip((32.0 - tt) / 1.5, 0, 1)[:, None]   # fade de 1,5 s
    musica *= fim
    fx *= fim
    medidor = pyln.Meter(SR)

    def normalizar(x, alvo):
        l = medidor.integrated_loudness(x)
        return x * 10 ** ((alvo - l) / 20)

    mix = compressor(musica + fx * 0.9, -16, 2.0)
    mix = normalizar(mix, -14.0)
    mix = limitador(mix, -1.2)
    mix = normalizar(mix, -14.0)
    mix = limitador(mix, -1.1)
    lufs = medidor.integrated_loudness(mix)
    up = signal.resample_poly(mix, 4, 1, axis=0)
    tp = 20 * np.log10(np.abs(up).max())
    # stems separados no mesmo ganho relativo do master
    g = np.abs(mix).max() / max(1e-9, np.abs(musica + fx * 0.9).max())
    sf.write(os.path.join(AQUI, "trilha.wav"), (normalizar(musica, -15)).clip(-0.89, 0.89).astype(np.float32), SR, subtype="PCM_24")
    sf.write(os.path.join(AQUI, "sound-design.wav"), (normalizar(fx, -20)).clip(-0.89, 0.89).astype(np.float32), SR, subtype="PCM_24")
    sf.write(os.path.join(AQUI, "mix-final.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    print(f"MIX: {lufs:.2f} LUFS integrado, pico verdadeiro {tp:.2f} dBTP")


if __name__ == "__main__":
    principal()
