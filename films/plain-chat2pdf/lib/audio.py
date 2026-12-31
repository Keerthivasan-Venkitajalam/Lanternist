# Music, sound effects and the narration, mixed into out/audio.wav. Everything is synthesised here
# except the voice (Windows' built-in "Mark", see voice.ps1).
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve

SR, DUR, BEAT = 48000, 76.8, 0.6
N = int(SR * DUR)
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(SR * d)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def noise(d): return rng.standard_normal(int(SR * d))
def put(bus, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i] * gain
    bus[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2)
    bus[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)

pads, drums, bass, keys, fx = (np.zeros((N, 2)) for _ in range(5))

# ---- instruments ----
def pad(notes, d, bright=1400):
    t = tt(d); x = np.zeros((len(t), 2))
    for m in notes:
        for k, det in enumerate((-0.09, 0.0, 0.1)):
            f = hz(m + det)
            ph = rng.random()
            w = sum(np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.6 for h in range(1, 7))
            x[:, k % 2] += w; x[:, (k + 1) % 2] += w * 0.5
    a = np.minimum(1, t / 0.7) * np.minimum(1, (d - t) / 0.9).clip(0, 1)
    return filt(x * a[:, None], bright) / (len(notes) * 3)
def pluck(m, d=0.7, br=1.0):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t + 1.6 * br * np.exp(-t * 14) * np.sin(2 * np.pi * f * 2 * t))
    x += 0.25 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 18)
    return x * np.exp(-t * 6.5) * np.minimum(1, t / 0.003)
def kick():
    t = tt(0.4); f = 48 + 90 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + filt(noise(0.4), 2500, 'high') * np.exp(-t * 300) * 0.15
def snare():
    t = tt(0.3)
    return filt(noise(0.3), [900, 5200], 'band') * np.exp(-t * 20) + 0.4 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 28)
def hat(open_=False):
    d = 0.22 if open_ else 0.06; t = tt(d)
    return filt(noise(d), 7500, 'high', 4) * np.exp(-t * (16 if open_ else 80))
def low(m, d):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + 0.12 * np.sin(6 * np.pi * f * t)
    return x * np.minimum(1, t / 0.008) * np.minimum(1, (d - t) / 0.06).clip(0, 1)
def whoosh(d=0.7, lo=300, hi=4000, peak=0.6):
    t = tt(d); x = noise(d); out = np.zeros_like(x); step = 512
    for i in range(0, len(x), step):
        k = i / len(x); c = lo * (hi / lo) ** (np.sin(np.pi * min(1, k / (2 * peak))) if k < peak else 1 - (k - peak) / (1 - peak) * 0.8)
        seg = x[max(0, i - 1024):i + step]
        y = filt(seg, [c * 0.7, min(c * 1.5, 20000)], 'band')
        out[i:i + step] = y[-len(out[i:i + step]):]
    env = np.where(t < d * peak, (t / (d * peak)) ** 2, ((d - t) / (d * (1 - peak))).clip(0, 1) ** 1.6)
    return out * env
def click(f=2200, d=0.03):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * 0.6 + filt(noise(d), 3000, 'high') * 0.5) * np.exp(-t * 180)
def thock(m=50):
    t = tt(0.25)
    return np.sin(2 * np.pi * hz(m) * t * (1 + 0.5 * np.exp(-t * 60))) * np.exp(-t * 22) + filt(noise(0.25), [1500, 6000], 'band') * np.exp(-t * 90) * 0.7
def boom(d=2.5):
    t = tt(d); f = 34 + 60 * np.exp(-t * 9)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8) + filt(noise(d), 900) * np.exp(-t * 5) * 0.4
def bell(m, d=1.8):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5)) * np.exp(-t * 3) * np.minimum(1, t / 0.002)
def riser(d):
    t = tt(d); k = t / d
    f = 180 * 2 ** (k * 2.6)
    return (filt(noise(d), 1800, 'high') * 0.35 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3) * k ** 2.4

# ---- harmony: D minor while the chat is stuck, F major once it is typeset ----
INTRO = [([50, 57, 62, 65, 69], 0.0, 4.8), ([46, 53, 58, 62, 65], 4.8, 2.6)]
for n, at, d in INTRO: put2 = pads; pads[int(at * SR):int(at * SR) + int((d + 0.4) * SR)] += pad(n, d + 0.4, 1100) * 1.0
dark = pad([38, 39, 45, 50], 5.0, 600); pads[int(7.2 * SR):int(7.2 * SR) + len(dark)] += dark * 1.2
rise = pad([48, 55, 60, 64, 67], 2.6, 1600); pads[int(12.0 * SR):int(12.0 * SR) + len(rise)] += rise * 0.8
# one chord per bar (2.4 s): F  C  Dm  Bb
PROG = [(41, [53, 57, 60, 64, 69]), (48, [52, 55, 60, 64, 67]), (50, [53, 57, 62, 65, 69]), (46, [53, 58, 62, 65, 70])]
def bars(a, b):
    i, t = 0, a
    while t < b - 0.05:
        yield i, t, PROG[i % 4]
        i += 1; t += 2.4

def groove(a, b, full=True, level=1.0):
    for i, t, (root, ch) in bars(a, b):
        x = pad(ch, 2.7, 1700); j = int(t * SR); pads[j:j + len(x)] += x[:N - j] * 0.75 * level
        for s in range(8):                      # eighths
            at = t + s * BEAT / 2
            if at >= b: break
            note = ch[[0, 2, 4, 3, 1, 3, 4, 2][s]] + 12
            put(keys, pluck(note, 0.6, 0.8), at, 0.20 * level, 0.35 if s % 2 else -0.35)
            if full: put(drums, hat(s == 7), at, (0.15 if s % 2 else 0.08) * level, 0.2)
        for s, ln in ((0, 0.5), (1.5, 0.25), (2, 0.5), (3.5, 0.28)):
            at = t + s * BEAT
            if at < b: put(bass, low(root - 12 if root > 44 else root, ln), at, 0.42 * level)
        for s in range(4):
            at = t + s * BEAT
            if at >= b or not full: continue
            if s in (0, 2): put(drums, kick(), at, 0.8 * level)
            if s in (1, 3): put(drums, snare(), at, 0.30 * level)

# intro: single notes, a clock
for k, (at, m) in enumerate([(1.2, 74), (1.8, 69), (2.4, 77), (3.0, 76), (3.6, 72), (4.2, 74), (4.8, 70), (5.4, 65)]):
    put(keys, pluck(m, 1.4, 0.6), at, 0.22, (-1) ** k * 0.4)
for k in range(8): put(drums, kick(), 1.2 + k * BEAT, 0.22 if k % 2 == 0 else 0.10)
groove(14.4, 52.8)
for i, t, (root, ch) in bars(52.8, 57.6):
    x = pad(ch, 2.8, 1000); j = int(t * SR); pads[j:j + len(x)] += x * 0.9
    put(bass, low(root - 12 if root > 44 else root, 2.2), t, 0.25)
groove(57.6, 64.8, True, 0.95)
end = pad([41, 53, 57, 60, 67, 69, 72], 12.0, 2200); j = int(64.8 * SR); pads[j:j + len(end)] += end[:N - j] * 1.2
for k, m in enumerate([65, 69, 72, 76, 77, 81, 84]): put(keys, pluck(m, 2.4, 0.5), 65.35 + k * 0.15, 0.24, (k - 3) / 5)
for k in range(16):
    at = 67.2 + k * BEAT
    put(keys, pluck([77, 72, 69, 72, 79, 76, 72, 76][k % 8], 0.9, 0.5), at, 0.12 * max(0, 1 - k / 18), 0.3 if k % 2 else -0.3)
put(bass, low(29, 6.0) * np.exp(-tt(6.0) * 0.5), 64.8, 0.45)

# ---- effects, on the picture's own times ----
for k in range(18): put(fx, click(1700 + rng.random() * 900), 0.12 + k * 0.045 + rng.random() * 0.012, 0.16, rng.random() * 0.4 - 0.2)
put(fx, thock(62), 1.12, 0.3)
put(fx, whoosh(1.6, 200, 1800), 1.3, 0.25)
for at, m in ((2.55, 74), (3.0, 77), (3.75, 81)): put(fx, bell(m, 1.2), at, 0.09)
at = 4.7
gap = 0.16
while at < 7.1:                      # the scroll wheel, faster and faster
    put(fx, click(1200 + (at - 4.7) * 500, 0.02), at, 0.2, np.sin(at * 9) * 0.5); at += gap; gap *= 0.91; gap = max(gap, 0.028)
put(fx, whoosh(2.4, 250, 7000, 0.85), 4.9, 0.55)
put(fx, boom(2.0), 7.22, 0.5)
for at in (7.3, 7.6): put(fx, whoosh(0.6, 500, 3000, 0.75), at, 0.35); put(fx, thock(46), at + 0.62, 0.4)
for at in (7.42, 7.58): put(fx, click(1500, 0.05), at, 0.4)
tear = filt(noise(0.55), [1800, 9000], 'band') * (rng.random(int(SR * 0.55)) > 0.55) * np.linspace(1, 0.2, int(SR * 0.55))
put(fx, tear, 9.75, 0.3)
put(fx, low(33, 1.0), 9.9, 0.3); put(fx, low(34, 1.0), 9.9, 0.2)
put(fx, whoosh(0.9, 300, 3500, 0.7), 11.55, 0.45)
put(fx, whoosh(0.8, 400, 2500), 12.2, 0.3)
put(fx, riser(1.9), 12.5, 0.55)
put(fx, click(2600, 0.06), 14.38, 0.8); put(fx, boom(2.6), 14.42, 0.75); put(fx, bell(89, 1.5), 14.45, 0.12)
for i in range(9):
    a = 14.55 + i * 0.27
    put(fx, whoosh(0.8, 600, 4000 + i * 250, 0.6), a, 0.15, -0.5 + i * 0.12)
    put(fx, thock(53 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i]), a + 1.22, 0.33, 0.25)
put(fx, whoosh(1.1, 800, 9000, 0.7), 17.95, 0.28)
for k, m in enumerate((77, 81, 84, 89)): put(fx, bell(m), 18.8 + k * 0.07, 0.08, k * 0.2 - 0.3)
for at in (19.3, 21.4, 23.05, 25.1, 27.15): put(fx, whoosh(0.85, 300, 3000, 0.55), at, 0.33)
for k in range(26): put(fx, click(3000, 0.012), 25.75 + k * 0.048, 0.10, -0.3 + k * 0.02)
for k in range(5): put(fx, click(1800 + k * 150, 0.03), 26.28 + k * 0.12, 0.2, 0.6)
for at in (29.65, 32.8, 34.2): put(fx, whoosh(0.75, 400, 4500, 0.6), at, 0.4, 0.3); put(fx, thock(55), at + 0.55, 0.25)
put(fx, bell(86, 1.2), 30.9, 0.1)
for k in range(6): put(fx, click(2400, 0.02), 31.2 + k * 0.19, 0.16)
put(fx, whoosh(0.8, 300, 3000), 35.0, 0.35); put(fx, whoosh(0.6, 500, 6000, 0.8), 35.65, 0.35)
for k, at in enumerate((36.0, 36.55, 37.2, 38.0, 38.8)):
    put(fx, whoosh(0.34, 900, 5000, 0.5), at - 0.03, 0.3, 0.2); put(fx, thock(57 + k * 2), at + 0.2, 0.3); put(fx, bell(77 + [0, 2, 4, 7, 9][k], 0.9), at, 0.07)
put(fx, whoosh(0.8, 300, 3500), 39.45, 0.35); put(fx, whoosh(0.6, 400, 5000, 0.8), 40.4, 0.3)
put(fx, whoosh(1.1, 700, 6000, 0.5), 41.45, 0.25)
for k, at in enumerate((41.55, 41.75, 41.95, 42.15)): put(fx, click(1600 + 200 * k, 0.03), at, 0.22, -0.5)
put(fx, whoosh(0.8, 300, 3000), 43.25, 0.38); put(fx, thock(48), 44.0, 0.3)
put(fx, whoosh(0.9, 250, 3000, 0.7), 45.5, 0.38)
scan = riser(0.7); put(fx, scan, 48.95, 0.35); put(fx, bell(84, 1.6), 49.65, 0.2); put(fx, thock(41), 49.62, 0.4)
put(fx, whoosh(0.8, 300, 3000, 0.7), 52.45, 0.38)
put(fx, click(900, 0.1), 54.55, 0.7); put(fx, boom(1.6), 54.6, 0.4); put(fx, whoosh(1.2, 3000, 200, 0.2), 54.9, 0.25, 0.6)
put(fx, whoosh(1.0, 300, 5000, 0.7), 57.0, 0.38)
for k in range(24): put(fx, thock(65 + int(rng.integers(0, 12))), 57.7 + rng.random() * 1.3, 0.07, rng.random() * 1.6 - 0.8)
for k in range(5): put(fx, click(2100, 0.025), 60.04 + k * 0.14, 0.35)
for k, m in enumerate((72, 76, 79, 84, 88)): put(fx, bell(m, 1.0), 60.65 + k * 0.1, 0.09, -0.4 + k * 0.2)
put(fx, whoosh(1.0, 300, 3000, 0.6), 62.75, 0.4); put(fx, thock(45), 64.1, 0.45)
put(fx, riser(1.4), 63.4, 0.4); put(fx, boom(3.5), 64.8, 0.7)
for i in range(6): put(fx, bell(72 + [0, 4, 7, 9, 12, 16][i], 0.8), 68.95 + i * 0.14, 0.07, -0.5 + i * 0.2)
put(fx, bell(89, 2.5), 72.15, 0.12); put(fx, thock(53), 72.15, 0.3)

# ---- voice ----
VO = dict(a=0.85, b=5.05, c=7.55, d=12.35, e=19.6, f=27.9, g=36.15, h=41.0, i=46.0, j=53.0, k=58.0, l=65.4)
voice = np.zeros((N, 2))
spans = []
for key, at in VO.items():
    x, sr = sf.read(f'assets/vo/{key}.wav')
    x = resample_poly(x, SR, sr)
    nz = np.where(np.abs(x) > 0.012)[0]; spans.append((key, round(at + nz[0] / SR, 2), round(at + nz[-1] / SR, 2)))
    x = filt(x, 85, 'high')
    x = x + 0.35 * filt(x, 3000, 'high') + 0.2 * filt(x, [120, 300], 'band')
    e = np.sqrt(filt(x * x, 12).clip(1e-6)); x = x * (e / 0.12) ** -0.3      # gentle levelling
    put(voice, x * (0.115 / np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))), at, 1.41)
print(spans)
for (k1, a1, b1), (k2, a2, b2) in zip(spans, spans[1:]):
    assert a2 > b1 + 0.15, (k1, k2, b1, a2)

# ---- mix ----
def reverb(x, secs=1.8, mix=0.2, pre=0.02):
    t = tt(secs); out = x.copy()
    for c in range(2):
        ir = filt(noise(secs), 6000) * np.exp(-t * 3.6); ir[:int(pre * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
        out[:, c] += fftconvolve(x[:, c], ir)[:N] * mix
    return out
music = reverb(pads * 0.55 + keys, 2.4, 0.35) + drums * 0.62 + bass * 0.55
duck = np.sqrt(filt(voice[:, 0] ** 2 + voice[:, 1] ** 2, 6).clip(0))
duck = np.clip(filt(duck / 0.05, 4), 0, 1)
music *= (1 - 0.6 * duck)[:, None]
fxm = reverb(fx, 1.4, 0.18) * (1 - 0.25 * duck)[:, None]
mix = music * 0.62 + fxm * 0.6 + reverb(voice, 0.7, 0.05, 0.008)
mix = filt(mix, 28, 'high')
t = np.arange(N) / SR
mix *= (np.minimum(1, t / 0.15) * np.clip((DUR - t) / 2.2, 0, 1))[:, None]
mix = np.tanh(mix * 1.15) / 1.15
mix *= 0.93 / np.abs(mix).max()
sf.write('out/audio.wav', mix.astype(np.float32), SR, subtype='PCM_16')
print('peak', np.abs(mix).max(), 'voice rms', np.sqrt(np.mean(voice[duck > 0.5] ** 2)), 'music rms under voice', np.sqrt(np.mean(music[duck > 0.5] ** 2)) * 0.62)
