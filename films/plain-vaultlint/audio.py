# Music, sound effects and mix. Everything is synthesised here; the voice comes from voice.ps1.
import json, wave, subprocess, pathlib
import numpy as np

here = pathlib.Path(__file__).parent
SR, DUR, FPS = 48000, 83.0, 30
N = int(SR * DUR)
rng = np.random.default_rng(7)

def silence(): return np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def add(bus, at, sig, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i]
    if sig.ndim == 1:
        sig = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * 1.414
    bus[i:i + len(sig)] += sig * gain

def fft_filter(x, lo=0, hi=24000, soft=0.3):
    n = len(x); X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(n, 1 / SR)
    m = np.ones_like(f)
    if lo > 0: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi < 24000: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * (m if x.ndim == 1 else m[:, None]), n, axis=0)

def noise(d, lo=0, hi=24000): return fft_filter(rng.standard_normal(int(d * SR)), lo, hi)
def env(d, a=0.005, r=0.1, curve=None):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, (d - t) / max(r, 1e-4)))
    return e if curve is None else e * np.exp(-t * curve)

def reverb(x, seconds=2.2, wet=0.25, lo=200, hi=6000):
    t = tt(seconds)
    out = x.copy()
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * (6.9 / seconds))
        ir[: int(0.012 * SR)] = 0
        ir = fft_filter(ir, lo, hi); ir /= np.sqrt(np.sum(ir ** 2))
        n = len(x) + len(ir)
        y = np.fft.irfft(np.fft.rfft(x[:, ch], n) * np.fft.rfft(ir, n), n)[: len(x)]
        out[:, ch] += y * wet
    return out

hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def pad(notes, d, bright=1400, a=1.2, r=1.5):
    t = tt(d); out = np.zeros((len(t), 2))
    for m in notes:
        for k, det in enumerate((-0.07, 0.0, 0.08)):
            f = hz(m + det); ph = rng.random() * 6.28
            s = sum(np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.6 for h in range(1, 9) if f * h < bright * 2)
            pan = (k - 1) * 0.6
            out[:, 0] += s * (1 - pan) / 2; out[:, 1] += s * (1 + pan) / 2
    return fft_filter(out, 90, bright) * env(d, a, r)[:, None] / max(1, len(notes))

def pluck(m, d=0.9, bright=5.0):
    t = tt(d); f = hz(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * bright * 0.7)) / h for h in range(1, 7))
    return s * env(d, 0.003, 0.1)

def piano(m, d=3.0):
    t = tt(d); f = hz(m)
    s = sum(np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (1.1 + h * 0.6)) / h ** 1.4 for h in range(1, 9))
    return s * env(d, 0.004, 0.3)

def bass(m, d=0.5):
    t = tt(d); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + 0.12 * np.sin(6 * np.pi * f * t)
    return np.tanh(s * 1.4) * env(d, 0.008, 0.12, 1.6)

def kick(d=0.45):
    t = tt(d); f = 46 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * env(d, 0.001, 0.05) + noise(d, 1000, 4000) * np.exp(-t * 200) * 0.15
def hat(d=0.09): return noise(d, 7000) * np.exp(-tt(d) * 55)
def clap(d=0.35):
    t = tt(d); e = sum(np.exp(-np.maximum(t - o, 0) * 120) * (t >= o) for o in (0, 0.011, 0.023)) * 0.5 + np.exp(-t * 16) * 0.5
    return noise(d, 900, 5200) * e

def boom(d=2.8, f0=70):
    t = tt(d); f = 30 + f0 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.0)
    s += noise(d, 40, 900) * np.exp(-t * 9) * 0.5 + noise(d, 2000, 8000) * np.exp(-t * 40) * 0.25
    return np.tanh(s * 1.5) * env(d, 0.001, 0.4)

def whoosh(d=0.8, lo=300, hi=6000, peak=0.6):
    t = tt(d); k = t / d
    n = noise(d, lo, hi); n2 = noise(d, lo * 3, hi * 1.6)
    e = np.where(k < peak, (k / peak) ** 2.5, np.maximum(0, 1 - (k - peak) / (1 - peak)) ** 2)
    return (n * (1 - k) + n2 * k) * e

def clink(f, d=0.22):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t * dk) for r, a, dk in ((1, 1, 30), (1.51, 0.7, 38), (2.37, 0.5, 45), (3.9, 0.25, 70)) if f * r < 20000)
    return s * env(d, 0.0008, 0.03) / 2

def tick(f=2500, d=0.03): return (noise(d, f, f * 3) + np.sin(2 * np.pi * f * tt(d)) * 0.4) * np.exp(-tt(d) * 160)
def blip(m, d=0.35):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 11) * env(d, 0.002, 0.05)
def stone(d=0.3):
    t = tt(d)
    return noise(d, 120, 1400) * np.exp(-t * 30) * 0.7 + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 18)

# ---------- score ----------
music, fx = silence(), silence()
BEAT = 60 / 96

# 0-7.2 the vault is built: a held D minor, a slow pulse
add(music, 0, pad([38, 45, 50, 57], 8.0, 1100, 2.5, 1.2), 0.55)
add(music, 2.6, pad([62, 65, 69], 5.0, 2200, 1.8, 1.0), 0.22)
for i, m in enumerate([74, 69, 77, 76, 74, 69, 72, 69]):
    add(music, 1.0 + i * BEAT, pluck(m, 1.4, 3), 0.10, (-1) ** i * 0.4)

# 7.2-17.8 the hole: tension, a heartbeat that quickens once the money leaves
add(music, 7.2, pad([38, 44, 50], 10.8, 700, 1.0, 0.6), 0.55)
t = 7.8
while t < 17.7:
    add(music, t, kick(), 0.34 if t < 10 else 0.45)
    add(music, t + 0.19, kick(), 0.18)
    t += BEAT * (2 if t < 10 else 1.5 if t < 14 else 1)
for i in range(int((17.6 - 10.0) / (BEAT / 2))):
    at = 10.0 + i * BEAT / 2
    add(music, at, pluck([62, 65, 68, 65][i % 4] + (12 if at > 14.2 else 0), 0.35, 8), 0.07 + 0.07 * (at - 10) / 7.6, (-1) ** i * 0.5)
add(music, 14.2, pad([62, 63, 68, 74], 3.7, 3500, 3.0, 0.2), 0.25)

# 17.8-28.4 history: drums, a hit on every number
add(music, 17.8, pad([38, 45, 50], 4.6, 900, 0.3, 0.6), 0.4)
add(music, 22.0, pad([34, 41, 50], 2.6, 900, 0.1, 0.4), 0.4)
add(music, 24.0, pad([36, 43, 52], 2.6, 900, 0.1, 0.4), 0.4)
add(music, 26.4, pad([33, 45, 52, 57], 2.4, 1500, 0.2, 0.6), 0.45)
for k in range(int((28.0 - 18.3) / (BEAT / 2))):
    at = 18.3 + k * BEAT / 2
    if k % 2 == 0: add(music, at, kick(), 0.42)
    if k % 4 == 2: add(music, at, clap(), 0.16)
    add(music, at, hat(), 0.09 if k % 2 else 0.045, 0.3)
    root = 38 if at < 22 else 34 if at < 24 else 36 if at < 26.4 else 33
    add(music, at, bass(root, 0.3), 0.26)
for at, m in ((20.0, 50), (22.0, 46), (24.0, 48)):
    add(fx, at, boom(2.0, 80), 0.5)
    add(music, at, pad([m, m + 7, m + 12, m + 15], 1.6, 3000, 0.01, 1.2), 0.45)

# 28.4-43.2 the tool reads: a clean rising figure
for bar, chord in enumerate([[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 57, 60], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 65]]):
    at = 28.6 + bar * BEAT * 4
    d = min(BEAT * 4 + 0.6, 43.2 - at)
    if d <= 0.5: break
    add(music, at, pad(chord, d, 1600, 0.4, 0.6), 0.34)
    for i in range(16):
        u = at + i * BEAT / 4
        if u < 43.0:
            add(music, u, pluck(chord[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + 12, 0.4, 6), 0.075, np.sin(i * 0.8) * 0.6)
    for b in range(4):
        u = at + b * BEAT
        if 31.0 < u < 42.8:
            add(music, u, kick(), 0.3); add(music, u + BEAT / 2, hat(), 0.07, -0.3)
            add(music, u, bass(chord[0] - 12, 0.45), 0.22)

# 43.2-46.3 everything holds its breath; then it resolves to D major
add(music, 43.2, pad([38, 45, 52, 57], 3.0, 800, 0.4, 0.15), 0.4)
for i in range(10):
    at = 43.4 + i * 0.29
    add(music, at, pluck(69 + (i % 2), 0.25, 9), 0.05 + i * 0.008, (-1) ** i * 0.5)
add(music, 46.3, pad([38, 50, 57, 62, 66, 69], 4.2, 2600, 0.02, 1.4), 0.75)
for i, m in enumerate([74, 78, 81, 86]):
    add(music, 46.38 + i * 0.09, piano(m, 2.6), 0.16, (i - 1.5) * 0.3)

# 49.6-62.8 anywhere: a hopeful groove, thinning out for the story
chords = [[50, 57, 62, 66], [43, 50, 59, 62], [47, 54, 59, 62], [45, 52, 57, 61]]
for bar in range(6):
    at = 49.6 + bar * BEAT * 4
    chord = chords[bar % 4]
    add(music, at, pad(chord, min(BEAT * 4 + 0.5, 63.0 - at), 1500, 0.3, 0.6), 0.32)
    for b in range(4):
        u = at + b * BEAT
        if u > 62.4: break
        busy = u < 54.4 or u > 59.1
        add(music, u, kick(), 0.3 if busy else 0.16)
        if busy and b % 2: add(music, u, clap(), 0.1)
        add(music, u + BEAT / 2, hat(), 0.07, 0.3)
        add(music, u, bass(chord[0] - 12, 0.5), 0.22)
        add(music, u + BEAT / 2, pluck(chord[(b + 1) % 4] + 12, 0.5, 5), 0.07, -0.4)
add(fx, 59.1, boom(1.8, 50), 0.35)

# 62.8-74 the honest part: piano, alone
for at, ns in ((63.0, [50, 57, 65]), (65.4, [46, 53, 62]), (67.8, [43, 50, 58]), (69.2, [50, 57, 66]), (71.6, [45, 52, 61])):
    for i, m in enumerate(ns): add(music, at + i * 0.07, piano(m, 3.4), 0.2, (i - 1) * 0.35)
    add(music, at, pad([ns[0] - 12], 2.6, 500, 0.3, 0.6), 0.25)
add(music, 71.8, pad([57, 61, 64, 69], 3.0, 3000, 2.4, 0.3), 0.3)

# 74-83 the name
add(music, 74.0, pad([38, 45, 50, 57, 62, 66], 9.0, 2200, 0.8, 3.0), 0.6)
for at, m in ((75.0, 74), (75.3, 81), (77.0, 78), (78.3, 76), (79.8, 74), (80.1, 62), (80.15, 69)):
    add(music, at, piano(m, 3.2), 0.19, 0.2 if m > 70 else -0.2)
for i in range(8): add(music, 74.4 + i * BEAT, bass(38, 0.5), 0.16 * (1 - i / 9))
add(fx, 75.0, boom(3.0, 60), 0.45)

# ---------- sound, matched to the picture ----------
events = json.loads((here / 'out' / 'events.json').read_text())
for f, e in enumerate(events):
    if not e: continue
    rate, landed, rain = e
    at = f / FPS
    hidden = 17.8 <= at < 43.2
    if hidden: continue
    for _ in range(min(3, rng.poisson(landed * 0.22))):
        add(fx, at + rng.random() / FPS, clink(rng.uniform(2300, 6200)), rng.uniform(0.02, 0.055), rng.uniform(-0.7, 0.7))
    for _ in range(rng.poisson(rain / FPS * 0.11)):
        add(fx, at + 0.3 + rng.random() / FPS, clink(rng.uniform(1800, 4200)), 0.028, rng.uniform(-0.5, 0.5))
    for _ in range(rng.poisson(rate / FPS * 0.09)):
        add(fx, at + rng.random() / FPS, clink(rng.uniform(3000, 7500), 0.12), 0.032, rng.uniform(-0.4, 0.4))
# the roar of the pour
for a, d, g in ((10.0, 8.0, 0.11), (43.2, 3.1, 0.09)):
    s = noise(d, 500, 3800) * (0.75 + 0.25 * noise(d, 4, 14) / 0.02 * 0.02) * env(d, 1.2 if a < 20 else 0.1, 0.05 if a > 20 else 0.3)
    if a < 20: s *= np.linspace(0.35, 1.0, len(s))
    add(fx, a, s, g)
# rows landing
for i in range(14):
    if i == 5: continue
    add(fx, 0.25 + (13 - i) * 0.17 + 0.62, stone(), 0.22, (-1) ** i * 0.3)
    add(fx, 0.25 + (13 - i) * 0.17, whoosh(0.7, 500, 5000, 0.8), 0.025, (-1) ** i * 0.6)
add(fx, 8.3, blip(62, 0.8), 0.14); add(fx, 8.45, blip(56, 0.9), 0.14)
add(fx, 9.0, boom(2.4, 60), 0.4)
for cut in (7.2, 17.8, 28.4, 43.2, 49.6, 54.3, 62.8, 74.2):
    add(fx, cut - 0.55, whoosh(0.95, 250, 7000, 0.6), 0.09)
# the scan, and a note for each of the twelve lines
add(fx, 29.7, whoosh(4.9, 1500, 9000, 0.85), 0.05)
t_ = tt(4.9); add(fx, 29.7, np.sin(2 * np.pi * np.cumsum(220 + 440 * t_ / 4.9) / SR) * env(4.9, 0.3, 0.2), 0.03)
MH, PER = 9.6, 79
scale = [86, 84, 81, 79, 77, 74, 72, 69]
for i, line in enumerate([22, 28, 109, 246, 319, 132, 189, 240, 255, 261, 359, 363]):
    y = 0.7 + MH - ((line - 1) % PER + 0.5) * (MH / PER)
    at = 29.7 + 4.9 * (0.7 + MH + 0.4 - y) / (MH + 0.7)
    add(fx, at, blip(scale[i % 8]), 0.075, -0.7 + 1.4 * ((line - 1) // PER) / 4)
for at, m, g in ((35.4, 50, 0.45), (36.94, 53, 0.36), (38.02, 57, 0.28)):
    add(fx, at, boom(1.4, 90), g); add(fx, at, blip(m + 24, 0.7), 0.1)
add(fx, 39.5, whoosh(0.5, 600, 6000, 0.5), 0.07)
def typing(a, d, per=0.045, g=0.045):
    for k in np.arange(0, d, per):
        add(fx, a + k + rng.random() * 0.012, tick(rng.uniform(1800, 3200)), g * rng.uniform(0.6, 1), rng.uniform(-0.3, 0.3))
typing(28.7, 1.1); typing(40.1, 2.9, 0.06, 0.03); typing(47.3, 0.55); typing(54.7, 1.9); typing(57.6, 0.7); typing(59.1, 2.6, 0.06, 0.03)
# the missing line arrives
add(fx, 44.6, whoosh(1.7, 200, 5000, 0.92), 0.16)
add(fx, 46.3, boom(3.2, 110), 0.95)
add(fx, 46.3, stone(0.5), 0.6)
add(fx, 46.3, clink(880, 1.6) * np.exp(tt(1.6) * 24) * np.exp(-tt(1.6) * 3), 0.07)
add(fx, 48.0, blip(81), 0.09); add(fx, 48.12, blip(86), 0.09)
for i in range(6): add(fx, 50.3 + i * 0.22, stone(0.2), 0.14, (i % 3 - 1) * 0.5); add(fx, 50.32 + i * 0.22, tick(3000), 0.08)
# the squares light
for i in range(2): add(fx, 65.8 + i * 0.35, blip(69 + i * 3), 0.09, -0.5)
for i in range(22): add(fx, 70.1 + i * 0.07, blip(74 + [0, 4, 7, 12][i % 4], 0.2), 0.045, 0.5)

# ---------- voice ----------
voice = silence()
starts = [1.0, 7.8, 14.2, 18.3, 29.0, 35.4, 44.6, 50.1, 63.5, 75.0]
for i, at in enumerate(starts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(here / 'audio' / f'v{i + 1}.wav'), '-af',
        'highpass=f=75,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=2,equalizer=f=7500:t=q:w=2:g=-3,acompressor=threshold=0.09:ratio=3:attack=6:release=120:makeup=1',
        '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    s = np.frombuffer(raw, np.float32).astype(float)
    s = s * (0.11 / np.sqrt(np.mean(s[np.abs(s) > 0.01] ** 2)))
    add(voice, at, s)
voice = reverb(voice, 0.9, 0.07)

# music and effects duck under the voice
mono = np.abs(voice).mean(1)
win = int(0.05 * SR)
def smooth(x, n):
    c = np.cumsum(np.concatenate([np.zeros(n // 2 + 1), x, np.zeros(n - n // 2 - 1)]))
    return (c[n:] - c[:-n]) / n
level = smooth(mono, win)
gate = (level > 0.006).astype(float)
k = int(0.35 * SR)
gate = np.minimum(1, smooth(gate, k) * 2.2)[:, None]
music = reverb(music, 2.6, 0.32, 150, 7000)
fx = reverb(fx, 1.6, 0.18, 150, 9000)
music *= 0.19 / np.percentile(np.abs(music), 99.5) * (1 - 0.55 * gate)
fx *= (1 - 0.32 * gate)
mix = music + fx * 0.72 + voice
mix = np.tanh(mix * 1.1) / 1.1
fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
pcm = (np.clip(mix / max(1.0, np.abs(mix).max() / 0.97), -1, 1) * 32767).astype('<i2')
with wave.open(str(here / 'out' / 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('peak', np.abs(mix).max())
