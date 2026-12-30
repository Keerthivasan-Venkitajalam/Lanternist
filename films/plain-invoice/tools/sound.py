"""Score, effects and voice mix, all synthesised here (numpy) -> work/mix.wav."""
import numpy as np, json, subprocess, wave
SR = 48000
TL = json.load(open('tools/timeline.json')); C = TL['cue']; D = TL['duration']
N = int(D * SR); BEAT = 60 / TL['bpm']; BAR = 4 * BEAT
rng = np.random.default_rng(5)
buses = {k: np.zeros((N, 2)) for k in ('pad', 'pluck', 'drum', 'fx', 'verb')}

def t_(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def put(bus, at, x, gain=1.0, pan=0.0, send=0.0):
    i = int(at * SR); x = x[: max(0, N - i)]
    if i < 0 or not len(x): return
    st = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * gain * 1.41 if x.ndim == 1 else x * gain
    buses[bus][i:i + len(st)] += st
    if send: buses['verb'][i:i + len(st)] += st * send
def env(d, a, r):
    t = t_(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))
def noise(d, lo=None, hi=None): return filt(rng.standard_normal(int(d * SR)), lo, hi)

# ---- instruments
def pad(at, dur, notes, gain=1.0, bright=1.0):
    d = dur + 1.6
    for k, m in enumerate(notes):
        t = t_(d); out = np.zeros((len(t), 2))
        for c, det in enumerate((-0.11, 0.12)):
            f = hz(m + det)
            for h in range(1, 9):
                out[:, c] += np.sin(2 * np.pi * f * h * t + rng.random() * 6) / h ** (2.1 - 0.35 * bright) * (1 + 0.25 * np.sin(2 * np.pi * (0.13 + 0.03 * h) * t + k))
        out *= (env(d, 1.1, 1.6) * gain * 0.028)[:, None]
        put('pad', at, out, send=0.45)
def pluck(at, m, gain=1.0, pan=0.0, d=1.1, send=0.5):
    t = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 14) * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 4.2)
    x += 0.25 * np.sin(2 * np.pi * f * 2.001 * t) * np.exp(-t * 7)
    put('pluck', at, x * np.minimum(1, t / 0.004), gain * 0.11, pan, send)
def bell(at, m, gain=1.0, pan=0.0):
    t = t_(2.6); f = hz(m); x = 0
    for r, a, k in ((1, 1, 1.7), (2.0, .45, 2.6), (2.76, .3, 3.6), (5.4, .12, 6)):
        x = x + a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k)
    put('pluck', at, x * np.minimum(1, t / 0.003), gain * 0.12, pan, 0.8)
def bass(at, m, dur=0.5, gain=1.0):
    t = t_(dur); f = hz(m)
    x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(dur, 0.008, 0.12) * np.exp(-t * 1.4)
    put('drum', at, x, gain * 0.2)
def kick(at, gain=1.0):
    t = t_(0.45); f = 46 + 90 * np.exp(-t * 32)
    put('drum', at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * np.minimum(1, t / 0.002), gain * 0.36)
def hat(at, gain=1.0, pan=0.2):
    put('drum', at, noise(0.08, 7000) * np.exp(-t_(0.08) * 70), gain * 0.05, pan)
def clap(at, gain=1.0):
    x = noise(0.3, 900, 5000) * np.exp(-t_(0.3) * 22)
    put('drum', at, x, gain * 0.1, -0.1, 0.5)
def boom(at, gain=1.0):
    t = t_(2.8); f = 34 + 60 * np.exp(-t * 5)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * np.minimum(1, t / 0.004)
    put('fx', at, x, gain * 0.55)
    put('fx', at, noise(1.6, 200, 3500) * np.exp(-t_(1.6) * 4), gain * 0.09, 0, 0.9)
def riser(end, dur, gain=1.0):
    t = t_(dur); p = t / dur
    a, b = noise(dur, 300, 2500), noise(dur, 2500, 11000)
    x = (a * (1 - p) + b * p) * p ** 2.4 * env(dur, 0.05, 0.02)
    x += 0.5 * np.sin(2 * np.pi * np.cumsum(180 + 700 * p ** 2) / SR) * p ** 3
    put('fx', end - dur, x, gain * 0.11, 0, 0.3)
def whoosh(at, dur=0.8, gain=1.0, pan0=-0.7, pan1=0.7):
    t = t_(dur); p = t / dur
    x = (noise(dur, 250, 1800) * (1 - p) + noise(dur, 1500, 7000) * p) * np.sin(np.pi * p) ** 2
    pan = pan0 + (pan1 - pan0) * p
    put('fx', at, np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1), gain * 0.2, send=0.35)
def rustle(at, dur, gain=1.0):
    x = noise(dur, 1800, 9000)
    lump = np.interp(t_(dur), np.linspace(0, dur, int(dur * 14) + 2), rng.random(int(dur * 14) + 2) ** 3)
    put('fx', at, x * lump * env(dur, 0.1, 0.3), gain * 0.09, -0.1, 0.2)
def click(at, gain=1.0, pan=0.0):
    x = noise(0.035, 1500, 7000) * np.exp(-t_(0.035) * 160) + 0.5 * np.sin(2 * np.pi * (1700 + rng.random() * 500) * t_(0.035)) * np.exp(-t_(0.035) * 220)
    put('fx', at, x, gain * 0.14, pan, 0.08)
def thunk(at, gain=1.0, pan=0.0):
    t = t_(0.35)
    x = np.sin(2 * np.pi * np.cumsum(90 + 160 * np.exp(-t * 40)) / SR) * np.exp(-t * 16) + 0.5 * noise(0.35, 500, 3000) * np.exp(-t * 45)
    put('fx', at, x, gain * 0.26, pan, 0.3)
def shimmer(at, dur, gain=1.0):
    for _ in range(int(dur * 45)):
        s = at + rng.random() * dur; f = hz(rng.choice([74, 77, 79, 81, 84, 86, 89, 93]))
        t = t_(0.18)
        put('fx', s, np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 26) * np.minimum(1, t / 0.004), gain * 0.012 * np.sin(np.pi * (s - at) / dur + 0.05), rng.uniform(-0.9, 0.9), 0.7)

# ---- score: D minor, opening into D major at the end
Dm, Bb, F, Cq, Gm, Am, Dmaj = [50, 57, 62, 65], [46, 53, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [43, 55, 58, 62], [45, 57, 60, 64], [50, 57, 62, 66, 69]
# 1 · paper
pad(0.0, 4.8, [38, 50, 57, 65], 0.8, 0.4); pad(4.8, 4.8, [34, 46, 57, 62], 0.9, 0.5)
for i, (at, m) in enumerate([(1.2, 74), (2.4, 69), (3.6, 77), (4.8, 74), (6.0, 81), (7.2, 77), (8.4, 76)]):
    pluck(at, m, 0.6, (-1) ** i * 0.3, 2.0, 0.9)
rustle(0.15, 2.6, 1.0); rustle(C['flip'], 0.6, 1.6); whoosh(C['flip'] - 0.05, 0.6, 0.55, 0.0, -0.8)
click(C['flip'] + 0.05, 1.4, -0.6); thunk(C['flip'] + 0.5, 0.5, -0.5)
riser(C['lift'], 2.6, 1.0)
# 2 · ink takes flight
boom(C['lift'], 1.0); shimmer(C['lift'], 3.2, 1.2); whoosh(C['lift'], 1.8, 0.8)
def groove(a, b, chords, level=1.0, drums=1.0, arp=1.0, hats=True):
    n = int(round((b - a) / BAR))
    for bar in range(n):
        s = a + bar * BAR; ch = chords[bar % len(chords)]
        pad(s, BAR, ch, 0.8 * level, 0.8)
        for k in range(8):
            u = s + k * BEAT / 2
            notes = [ch[-3] + 12, ch[-2] + 12, ch[-1] + 12, ch[-2] + 12]
            if arp: pluck(u, notes[k % 4] + (12 if k == 6 else 0), arp * (0.55 if k % 2 else 0.8), 0.45 * np.sin(k * 1.7), 0.7, 0.35)
            if k % 2 == 0 and drums: kick(u, drums * (1 if k % 4 == 0 else 0.6))
            if hats and drums: hat(u + BEAT / 4, drums * 0.8, 0.3); hat(u, drums * 0.4, -0.3)
        if drums > 0.7: clap(s + BEAT, drums * 0.8); clap(s + 3 * BEAT, drums * 0.8)
        for k, off in enumerate((0, 1.5, 2.5)):
            bass(s + off * BEAT, ch[0] - 12, 0.55, level)
groove(9.6, 16.8, [Dm, Bb, F], 0.9, 0.55, 0.7, hats=False)
whoosh(13.7, 1.6, 0.6, 0.6, -0.1); shimmer(14.0, 2.6, 0.9)
# 3 · JSON
thunk(C['json'], 0.7)
pad(16.8, 2.4, Gm, 0.9); pad(19.2, 2.4, Am, 1.0)
for i in range(16): pluck(16.8 + i * BEAT / 2, [67, 70, 74, 79, 69, 72, 76, 81][i // 2 if i < 8 else 4 + (i - 8) // 2] , 0.6, 0.4 * (-1) ** i, 0.8)
for i in range(14): click(17.0 + i * 0.075 + rng.random() * 0.03, 0.35, rng.uniform(-0.4, 0.4))
for b in range(8): kick(16.8 + b * BEAT, 0.4)
riser(C['prism'] + 0.35, 1.7, 1.1)
# 4 · prism and the six
boom(C['prism'] + 0.35, 0.8); whoosh(C['prism'], 0.6, 0.9, -1, 0)
groove(21.6, 38.4, [Dm, Bb, F, Cq, Gm, Bb, Cq], 0.85, 0.85, 0.45)
SIX = [74, 77, 79, 81, 84, 86]
for i in range(6): pluck(22.5 + i * 0.13, SIX[i] + 12, 0.5, (i - 2.5) / 3)
for i, at in enumerate(C['cards']):
    whoosh(at - 0.45, 0.55, 0.45, (i - 3) / 3, (i - 2) / 3); bell(at, SIX[i], 1.0, (i - 2.5) / 4); thunk(at, 0.35)
whoosh(C['fan'] - 0.2, 1.4, 0.8)
for i, m in enumerate(SIX): bell(38.9 + i * 0.05, m, 0.55, (i - 2.5) / 3)
pad(38.4, 2.4, [46, 53, 62, 65, 69], 1.2, 1.0); boom(39.0, 0.35)
# 5 · totals and validators
pad(40.8, 3.6, Gm, 0.9)
for i, m in enumerate([67, 70, 74, 77]):
    at = C['totals'] + 0.35 + i * 0.32; click(at, 1.0, 0.4); pluck(at, m, 0.9, 0.3)
for i in range(16): click(C['totals'] + 1.8 + 0.9 * (i / 16) ** 1.8, 0.4, 0.4)
bell(C['totals'] + 2.75, 86, 0.9, 0.3); bass(C['totals'] + 2.75, 31, 1.2)
for b in range(6): kick(40.8 + b * BEAT, 0.35)
groove(44.4, 49.2, [Bb, Cq], 0.85, 0.7, 0.4)
whoosh(C['scan'] + 0.35, 2.8, 0.55, -0.9, 0.9)
for i in range(6):
    x = (i - 2.5) * 1.78; at = C['scan'] + 0.4 + 2.7 * np.clip((x + 0.25 + 6.6) / 13.2, 0, 1)
    thunk(at, 0.85, (i - 2.5) / 3.5); pluck(at + 0.02, SIX[i], 0.8, (i - 2.5) / 3.5)
# 6 · the swapped digits: the music holds its breath
pad(49.2, 2.8, [38, 50, 57], 0.8, 0.2)
for k in range(6): kick(49.2 + k * BEAT, 0.3 + 0.05 * k); click(49.2 + k * BEAT + BEAT / 2, 0.5)
whoosh(C['swap'] - 0.05, 1.0, 1.0, -0.4, 0.4); riser(C['alarm'], 1.2, 0.8)
boom(C['alarm'], 1.0)
for m in (50, 51, 56):
    t = t_(1.0); x = sum(np.sin(2 * np.pi * hz(m) * h * t) / h for h in (1, 3, 5, 7)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.005)
    put('fx', C['alarm'], x, 0.07, 0, 0.4)
click(52.9, 1.5); thunk(52.92, 0.6)
pad(52.8, 2.4, [43, 55, 58, 62], 0.8, 0.3); pad(55.2, 2.4, [45, 57, 61, 64], 1.0, 0.6)
for i, m in enumerate([70, 74, 69, 73]): pluck(54.0 + i * BEAT * 1.5, m, 0.7, 0, 1.8, 0.9)
riser(C['studio'], 1.6, 0.8)
# 7 · studio
boom(C['studio'], 0.45)
groove(57.6, 67.2, [F, Cq, Dm, Bb], 0.8, 0.6, 0.5)
click(59.25, 1.6); thunk(59.3, 0.3)
for i in range(12): click(60.45 + i * 0.2, 1.25, -0.2)
for k, m in enumerate((58, 57)): pluck(63.17 + k * 0.13, m, 1.6, 0.25, 0.5, 0.2)
click(64.8, 1.2); click(65.05, 1.2)
for k, m in enumerate((81, 86, 90)): bell(65.2 + k * 0.09, m, 0.8, 0.3)
whoosh(65.8, 1.5, 0.4)
riser(C['end'] + 1.6, 3.0, 1.0)
# 8 · the mark
pad(67.2, 1.6, [45, 57, 62, 64], 0.9); shimmer(67.2, 1.7, 1.6)
boom(C['end'] + 1.6, 0.9)
pad(68.8, 6.6, [38, 50, 57, 62, 66, 69], 1.25, 0.9)
for i, m in enumerate([74, 78, 81, 86, 88, 90]): bell(68.8 + i * 0.1, m, 0.7, (i - 2.5) / 3)
for i, m in enumerate([86, 81, 78, 74, 81, 86]): pluck(71.4 + i * BEAT * (1 if i < 4 else 1.5), m, 0.6, (-1) ** i * 0.3, 2.2, 0.9)
bass(68.8, 26, 4.0, 1.0)

# ---- reverb (a synthetic hall)
def conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[: len(x)]
def hall(sec, lo, hi):
    h = noise(sec, lo, hi) * np.exp(-t_(sec) * 6.9 / sec); h[: int(0.018 * SR)] = 0
    return h / np.sqrt(np.sum(h ** 2))
verb = np.stack([conv(buses['verb'][:, c], hall(2.6, 180, 6500)) for c in range(2)], 1)
music = buses['pad'] * 1.0 + buses['pluck'] + buses['drum'] * 0.85 + buses['fx'] + verb * 0.32

# ---- voice
dur = json.load(open('work/vo48/dur.json'))
voice = np.zeros(N)
for k, at in TL['voice'].items():
    x = np.load(f'work/vo48/{k}.npy').astype(float)
    x *= 0.11 / np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))
    x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960)
    i = int(at * SR); voice[i:i + len(x)] += x[: N - i]
# polish: warmth, presence, a little air, gentle compression
voice.astype(np.float32).tofile('work/voice_raw.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'work/voice_raw.f32', '-af',
    'highpass=f=75,equalizer=f=170:t=q:w=1:g=2,equalizer=f=450:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1:g=2.5,aexciter=level_in=1:level_out=1:amount=1.6:drive=6:freq=6200,deesser=i=0.25,acompressor=threshold=0.09:ratio=2.5:attack=8:release=140:makeup=1.5',
    '-f', 'f32le', 'work/voice.f32'], check=True)
voice = np.fromfile('work/voice.f32', np.float32).astype(float)[:N]
voice = np.pad(voice, (0, N - len(voice)))
room = conv(voice, hall(0.7, 300, 5000))
# the music steps back while someone speaks
hop = 480
e = np.sqrt(np.add.reduceat(voice ** 2, np.arange(0, N, hop)) / hop)
on = (e > 0.012).astype(float); g = np.zeros_like(on); v = 0
for i in range(len(on)):
    look = on[i: i + 15].max() if i < len(on) else 0
    v += (look - v) * (0.18 if look > v else 0.035); g[i] = v
duck = 1 - 0.55 * np.interp(np.arange(N), np.arange(len(g)) * hop, g)
mix = music * duck[:, None] * 0.82 + (voice * 1.25)[:, None] + (room * 0.07)[:, None]
fade = np.minimum(1, np.arange(N) / (0.3 * SR)) * np.minimum(1, (N - np.arange(N)) / (2.2 * SR))
mix *= fade[:, None]
mix = np.tanh(mix * 0.95) / 0.95
mix.astype(np.float32).tofile('work/mix.f32')
def rms(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
speak = duck < 0.6
print('voice dB', round(rms(voice[speak] * 1.25), 1), 'music under voice dB', round(rms((music * duck[:, None] * 0.82)[speak]), 1), 'music alone dB', round(rms((music * 0.82)[~speak]), 1), 'peak', round(float(np.abs(mix).max()), 2))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'work/mix.f32', '-c:a', 'pcm_s24le', 'work/mix.wav'], check=True)
