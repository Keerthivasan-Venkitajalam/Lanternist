# The soundtrack, made from nothing: the two Windows voices, a small score and the sound effects.
import json, os, subprocess, wave, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SR = 48000
TL = json.load(open('src/timeline.json')); S = json.load(open('src/script.json'))
ENV = json.load(open('voice/env.json')); W = json.load(open('voice/words-trimmed.json'))
at = TL['at']; N = int(TL['end'] * SR)
rng = np.random.default_rng(7)
def wt(i, w): return at[i] + next(c[0] for c in W[i] if c[1] == w)
def bus(): return np.zeros((N, 2))
def put(b, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[:N - i]; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    b[i:i+len(sig), 0] += sig * gain * l * 1.414; b[i:i+len(sig), 1] += sig * gain * r * 1.414
def T(d): return np.arange(int(d * SR)) / SR
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
def reverb(b, secs=2.2, wet=0.22):
    t = T(secs); out = b.copy()
    for c in range(2):
        ir = band(rng.standard_normal(len(t)) * np.exp(-t * 3.2), 200, 6000); ir /= np.sqrt(np.sum(ir**2))
        n = N + len(ir); out[:, c] += wet * np.fft.irfft(np.fft.rfft(b[:, c], n) * np.fft.rfft(ir, n), n)[:N]
    return out

# ---- voices ----
voice = bus()
for x in S:
    i = x['id']
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voice/{i}.wav', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).astype(float)
    a = a[int(ENV['head'][i] * SR):][:int(ENV['dur'][i] * SR)]
    a = band(a, 85, 7600 if x['who'] == 'narrator' else 6200)
    f = int(0.02 * SR); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    rms = np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2))
    a *= (0.14 if x['who'] == 'narrator' else 0.12) / rms
    a = np.tanh(a * 1.6) / 1.6
    put(voice, a, at[i], 1.0, 0.0)
voice = reverb(voice, 0.7, 0.06)

# ---- score ----
def pluck(n, d=1.6, bright=1.0):
    t = T(d); f = midi(n)
    s = sum(a * np.sin(2*np.pi*f*h*t) * np.exp(-t * k) for h, a, k in [(1, 1, 3.0), (2, .35*bright, 5), (3, .12*bright, 8), (4.01, .05*bright, 11)])
    return s * np.minimum(1, t / 0.004)
def pad(notes, d, attack=0.8, release=1.2):
    t = T(d + release); s = 0
    for n in notes:
        for det in (-0.06, 0.05):
            f = midi(n + det)
            s = s + np.sin(2*np.pi*f*t + rng.random()*6) + 0.22*np.sin(2*np.pi*2*f*t + rng.random()*6) + 0.07*np.sin(2*np.pi*3*f*t)
    e = np.minimum(1, t / attack) * np.clip((d + release - t) / release, 0, 1)
    return s * e / len(notes) / 2
def kick(): t = T(0.45); return np.sin(2*np.pi*(46*t + 34*(1-np.exp(-t*28))/28)) * np.exp(-t*9)
def hat(): t = T(0.09); return band(rng.standard_normal(len(t)), 6500, 15000) * np.exp(-t*60)
music = bus(); fx = bus()
BEAT = 0.625

# opening: a few quiet notes over a warm chord
put(music, pad([50, 57, 62, 66], 7.2, 1.8), 0.3, 0.16)
for t0, n in [(1.4, 74), (2.0, 78), (2.65, 81), (3.9, 76), (4.55, 74), (5.6, 69)]: put(music, pluck(n, 2.2, .6), t0, 0.09, 0.2)
# untagged: the floor drops to a low, uneasy drone
t = T(19.6)
drone = (np.sin(2*np.pi*midi(38)*t) + 0.7*np.sin(2*np.pi*midi(38.35)*t) + 0.35*np.sin(2*np.pi*midi(45)*t) + 0.2*np.sin(2*np.pi*midi(51)*t) * np.clip((t-9)/8, 0, 1))
drone *= np.minimum(1, t/2) * np.clip((16.7 - t)/0.25, 0, 1)
put(music, drone, 8.1, 0.085)
for k in range(11): put(music, kick(), 9.0 + k * 1.4, 0.16); put(music, kick(), 9.22 + k * 1.4, 0.09)
put(music, pad([38, 45, 50], 2.2, 0.6), 26.2, 0.13)
# why: a pulse gathers
put(music, pad([47, 54, 59, 62], 3.2, 1.2), 28.0, 0.2); put(music, pad([43, 50, 55, 59, 61], 3.0, 0.6), 31.3, 0.24)
for k in range(10): put(music, pluck(35 + (0 if k < 5 else -4), 0.5, .3), 28.4 + k * BEAT, 0.12 + k*0.008)
# ClearTag: D, B minor, G, A
CH = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
start = 35.0
bar = 0; tt = start
while tt < 78.4:
    c = CH[bar % 4]
    put(music, pad(c[:4], 2.5, 0.5, 0.9), tt, 0.15)
    put(music, pluck(c[0] - 12, 2.0, .3), tt, 0.13)
    order = [2, 3, 4, 3, 2, 4, 3, 1]
    soft = 0.45 if 47.3 < tt < 63 else 1.0
    for k in range(8):
        put(music, pluck(c[order[k]] + 12, 1.0, .5), tt + k * BEAT / 2, 0.04 * soft * (1.15 if k % 4 == 0 else 1), 0.45 * (-1)**k)
    if 39.3 <= tt < 47 or 65 <= tt < 78:
        for k in range(4): put(music, kick(), tt + k * BEAT, 0.2 if 65 <= tt < 72 else 0.13); put(music, hat(), tt + k * BEAT + BEAT/2, 0.06, 0.3)
    bar += 1; tt += 2.5
# end: one bright chord that rings
put(music, pad([38, 50, 57, 62, 64, 66, 69], 7.2, 0.6, 1.4), 78.8, 0.3)
for k, n in enumerate([62, 66, 69, 74, 76, 81]): put(music, pluck(n, 3.0, .7), 79.0 + k * 0.11, 0.09, -0.5 + k*0.2)

# ---- effects ----
def drop(pitch=1.0):
    t = T(0.7); f = 520*pitch + 900*pitch*np.minimum(1, t/0.07)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*13) * np.minimum(1, t/0.003)
def whoosh(d, up=True):
    t = T(d); n = rng.standard_normal(len(t)); x = t/d
    lo, mid, hi = band(n, 150, 700), band(n, 700, 2500), band(n, 2500, 9000)
    if not up: x = 1 - x
    s = lo*np.clip(1-2*x, 0, 1) + mid*(1-np.abs(2*x-1)) + hi*np.clip(2*x-1, 0, 1)
    return s * np.sin(np.pi*t/d)**2
def click(f): t = T(0.07); return (np.sin(2*np.pi*f*t) + 0.5*band(rng.standard_normal(len(t)), 2000, 8000)) * np.exp(-t*90)
def thud(): t = T(1.6); return np.sin(2*np.pi*(38*t + 40*(1-np.exp(-t*14))/14)) * np.exp(-t*3)
for t0, p in [(0.15, 1.0), (0.36, 1.35), (86.0, 1.0), (86.22, 1.5)]: put(fx, drop(p), t0, 0.22 if p == 1 else 0.1)
for t0 in (3.9, 4.25, 4.6): put(fx, click(1400), t0, 0.1, 0.4)
put(fx, whoosh(1.4, False), 7.7, 0.16)
heard = [at['u1'], wt('u2','Fill'), wt('u2','Keep'), wt('u2','Leave'), at['u3'], wt('u3','If'), wt('u3','Street'), wt('u3','Day'), wt('u3','Water'), wt('u3','Back')]
heard += [at['u3'] + TL['cut']['u3'] + k*0.062 for k in range(13)] + [at['u4']]
for k, h in enumerate(heard): put(fx, click(rng.uniform(280, 900)), h, 0.2 if k < 10 else 0.13, rng.uniform(-.3, .7))
put(fx, whoosh(0.8), at['u3'] + TL['cut']['u3'] - 0.05, 0.2)
put(fx, thud(), at['u4'] + 0.9, 0.45)
put(fx, whoosh(1.3), 27.3, 0.2); put(fx, whoosh(2.0), 32.9, 0.3); put(fx, thud(), 34.7, 0.4); put(fx, thud(), wt('n4','large') - 0.05, 0.3)
put(fx, whoosh(2.8), 36.0, 0.1)
scale = [74, 76, 78, 81, 83, 86, 88, 90, 93]
for i in range(28): put(fx, pluck(scale[(i % 9)] , 0.45, .8), TL['boxes']['from'] + i*TL['boxes']['step'], 0.055, -0.2 + i*0.03)
put(fx, whoosh(1.6), wt('n6','Headings') - 0.4, 0.17); put(fx, whoosh(1.2, False), wt('n6','And') - 0.1, 0.15)
for t0, n in [(at['r1'], 86), (at['r2'], 88), (at['r3'], 90), (wt('r3','Water') + 0.45, 93), (wt('r3','Back') + 0.45, 95), (at['r4'], 90)]: put(fx, pluck(n, 0.8, .3), t0 - 0.12, 0.05, 0.3)
for k in range(40):
    put(fx, click(rng.uniform(1700, 2300)), 58.8 + k*0.052 + rng.uniform(0, .012), 0.03, -0.5)
put(fx, pluck(86, 1.2), 63.6, 0.09); put(fx, pluck(93, 1.2), 63.72, 0.07)
for t0 in (at['n8'] - 0.15, wt('n8','finds') - 0.35, wt('n8','fixes') - 0.35): put(fx, whoosh(0.85), t0, 0.2)
for i in range(5): put(fx, click(1100 + i*130), wt('n9','What') + i*0.22 + 0.08, 0.08, 0.5)
for t0, n in [(at['r5'], 81), (wt('r5','Free') - 0.6, 85), (wt('r5','in'), 88)]: put(fx, pluck(n, 1.0, .5), t0, 0.09)

# ---- mix: the score gives way to whoever is speaking ----
env = np.abs(voice).max(axis=1)
hop = SR // 100; e = np.array([env[i:i+hop].max() for i in range(0, N, hop)])
duck = np.zeros_like(e); v = 0
for i, x in enumerate(e):
    target = 1.0 if x > 0.03 else 0.0
    v += (target - v) * (0.25 if target > v else 0.035); duck[i] = v
duck = np.interp(np.arange(N), np.arange(len(duck)) * hop, duck)[:, None]
mix = voice * 1.15 + reverb(music, 2.6, 0.3) * (1 - 0.66 * duck) * 0.9 + reverb(fx, 1.6, 0.18) * (1 - 0.25 * duck)
f = int(1.0 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.97)
with wave.open('out/mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('peak', np.abs(mix).max(), 'voice rms', np.sqrt((voice**2).mean()), 'music rms', np.sqrt((music**2).mean()))
