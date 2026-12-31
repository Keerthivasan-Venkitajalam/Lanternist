"""Music, sound and voice, all made here: numpy and the voice built into Windows. Writes out/sound.wav."""
import json, wave, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(f'{HERE}/voice/timeline.json'))
SR = 48000
DUR = TL['end']
N = int(DUR * SR)
rng = np.random.default_rng(7)
L = lambda k: TL[k][0]
E = lambda k: TL[k][0] + TL[k][1]

def bus():
    return np.zeros((2, N))

music, sfx, voice, send = bus(), bus(), bus(), bus()

def add(b, x, at, gain=1.0, pan=0.0, rev=0.0):
    i = int(at * SR)
    if i >= N or i + len(x) <= 0:
        return
    j = min(N, i + len(x)); x = x[max(0, -i):j - i]; i = max(0, i)
    a = (pan + 1) * np.pi / 4
    st = np.stack([x * np.cos(a), x * np.sin(a)]) * gain * 1.414
    b[:, i:i + st.shape[1]] += st
    if rev:
        send[:, i:i + st.shape[1]] += st * rev

def tt(d):
    return np.arange(int(d * SR)) / SR

def filt(x, lo=None, hi=None, order=2):
    """Smooth band filter in the frequency domain."""
    n = len(x) + 2048
    X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    H = np.ones_like(f)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi: H *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * H, n)[:len(x)]

def noise(d):
    return rng.standard_normal(int(d * SR))

def env(d, a=0.005, r=None):
    t = tt(d); e = np.minimum(1, t / a)
    if r: e *= np.exp(-t / r)
    e *= np.minimum(1, (d - t) / 0.01)
    return e

hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def marimba(m, d=1.1):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.06) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.02)
    return x * env(d, 0.002)

def bell(m, d=3.0):
    t = tt(d); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / r) for k, a, r in [(1, 1, 1.2), (2.0, .4, .7), (2.76, .25, .4), (5.4, .12, .15)])
    return x * env(d, 0.003)

def bass(m, d=0.55):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.15) + 0.15 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.08)
    return x * env(d, 0.008, 0.45)

def pad(ms, d, bright=1500):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-0.09, 0.0, 0.085):
            f = hz(m + det); ph = rng.random() * 6.28
            x += sum(np.sin(2 * np.pi * f * k * t + ph * k) / k ** 1.7 for k in range(1, 8))
    x = filt(x, 120, bright)
    e = np.minimum(1, t / 0.7) * np.minimum(1, (d - t) / 0.9)
    return x * e / (len(ms) * 3)

def kick():
    t = tt(0.3); f = 45 + 80 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.3, 0.002, 0.1)

def brush(d=0.09, r=0.025):
    return filt(noise(d), 5000, 13000) * env(d, 0.004, r)

def snap():
    return filt(noise(0.12), 1200, 5000) * env(0.12, 0.001, 0.022) + 0.4 * np.sin(2 * np.pi * 190 * tt(0.12)) * env(0.12, 0.001, 0.02)

# ---------- things in the room ----------
def thunk(low=90):
    t = tt(0.35)
    body = np.sin(2 * np.pi * (low + 60 * np.exp(-t / 0.02)) * t) * env(0.35, 0.001, 0.07)
    click = filt(noise(0.35), 1500, 7000) * env(0.35, 0.0005, 0.006)
    return body + 0.5 * click

def slap():
    return filt(noise(0.14), 400, 5500) * env(0.14, 0.002, 0.025) + 0.5 * thunk(130)[:int(.14 * SR)]

def whoosh(d=0.6, lo=300, hi=3000, up=True):
    n = noise(d); t = tt(d); k = t / d
    a = filt(n, lo, lo * 2.5); b = filt(n, hi * 0.6, hi * 1.6)
    mix = k if up else 1 - k
    return (a * (1 - mix) + b * mix) * np.sin(np.pi * k) ** 2

def paper(d=0.45):
    x = filt(noise(d), 1800, 9000)
    crackle = filt((rng.random(int(d * SR)) > 0.996) * noise(d) * 8, 1500, 10000)
    t = tt(d)
    return (x * 0.5 + crackle) * np.sin(np.pi * t / d) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 17 * t))

def pencil(d=0.7, strokes=5):
    x = filt(noise(d), 2200, 7500)
    t = tt(d)
    am = 0.25 + 0.75 * np.abs(np.sin(np.pi * strokes * t / d + 0.6 * np.sin(9 * t))) ** 0.6
    return x * am * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08)

def key(pitch=1.0):
    t = tt(0.06)
    return filt(noise(0.06), 1800 * pitch, 6500) * env(0.06, 0.0005, 0.006) + 0.35 * np.sin(2 * np.pi * 320 * pitch * t) * env(0.06, 0.001, 0.012)

def tick(f=2200):
    return np.sin(2 * np.pi * f * tt(0.07)) * env(0.07, 0.001, 0.012)

def boom():
    t = tt(2.2); f = 38 + 50 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(2.2, 0.003, 0.55) + 0.25 * filt(noise(2.2), 60, 900) * env(2.2, 0.002, 0.18)

# ---------- the score ----------
BPM = 96; B = 60 / BPM

# opening: a lamp, a hesitant little tune that never lands
add(sfx, key(0.5), 0.25, 0.5); add(sfx, key(0.7), 0.42, 0.6, rev=0.4)
add(music, pad([38, 45], L('c') - 0.2, 600), 0.1, 0.5, rev=0.2)
for i, (m, off) in enumerate([(62, 0), (65, 1), (64, 1.5), (69, 3), (68, 3.5), (62, 4.5), (65, 5), (63, 6), (70, 7), (69, 7.5), (61, 8), (66, 8.5)]):
    at = 1.3 + off * B * 0.95
    if at < L('b') + 0.8:
        add(music, marimba(m, 0.6), at, 0.16, pan=(-0.5 if i % 2 else 0.5), rev=0.25)

CHORDS = [  # Dm9, Bbmaj7, Fmaj7, C6
    (38, [57, 60, 64, 65]), (34, [57, 58, 62, 65]), (41, [57, 60, 64, 67]), (36, [55, 57, 60, 64])]
ARP = [0, 2, 1, 3, 2, 0, 3, 1]

def groove(start, stop, drums=1.0, arp=1.0, bassg=1.0, padg=1.0):
    origin = L('d')
    k = int(np.ceil((start - origin) / (B / 2) - 0.01))
    while origin + k * B / 2 < stop - 0.02:
        at = origin + k * B / 2
        bar = k // 8; step = k % 8
        root, notes = CHORDS[bar % 4]
        if step == 0 and padg:
            add(music, pad(notes, min(B * 4 + 0.5, stop - at + 0.4)), at, 0.3 * padg, rev=0.3)
        if bassg and step in (0, 3, 5):
            add(music, bass(root if step != 5 else root + 7), at, {0: .34, 3: .22, 5: .24}[step] * bassg)
        if arp:
            add(music, marimba(notes[ARP[step]] + 12, 0.8), at, (0.13 if step % 2 == 0 else 0.085) * arp, pan=np.sin(k * 0.9) * 0.55, rev=0.35)
        if drums:
            if step in (0, 4): add(music, kick(), at, 0.38 * drums)
            if step in (2, 6): add(music, snap(), at, 0.15 * drums, rev=0.25)
            add(music, brush(), at, (0.05 if step % 2 == 0 else 0.085) * drums, pan=0.3)
            add(music, brush(0.05, 0.012), at + B / 4, 0.03 * drums, pan=-0.3)
        k += 1

# the line lands: silence, one deep note
add(sfx, boom(), L('c') + 0.02, 0.75, rev=0.25)
add(sfx, boom(), L('c') + 1.27, 0.5, rev=0.25)
add(music, pad([50, 57, 62], 3.2, 900), L('c') + 0.1, 0.35, rev=0.4)
add(music, bell(74, 2.5), L('c') + 1.27, 0.12, rev=0.5)

groove(L('d'), L('e'), drums=0.0, arp=0.9, bassg=0.7)
groove(L('e'), L('f'), drums=0.6, arp=0.9)
groove(L('f'), L('j') - 0.1, drums=0.9, arp=0.75)
groove(L('j') - 0.1, L('k') - 0.05, drums=1.1, arp=0.45)
groove(L('k'), L('n'), drums=0.0, arp=0.35, bassg=0.6, padg=0.9)
for i in range(int((L('m') - L('k')) / B)):
    add(music, tick(900), L('k') + i * B, 0.05, pan=0.2 if i % 2 else -0.2, rev=0.3)
groove(L('n'), L('p') - 0.05, drums=1.0, arp=0.9)
# fifteen fixed rises; one new: everything stops
for i, m in enumerate([62, 65, 69, 72, 74, 77]):
    add(music, marimba(m, 0.7), L('p') + i * 0.1, 0.2, pan=-0.4 + i * 0.16, rev=0.4)
add(sfx, thunk(55), L('p') + 1.75, 0.9, rev=0.3)
add(music, pad([38, 39, 45], L('r') - L('p') - 1.8, 700), L('p') + 1.75, 0.55, rev=0.3)
t = L('q') + 0.2
while t < E('q') - 2.0:
    add(music, kick(), t, 0.3); add(music, kick(), t + 0.2, 0.18); t += B * 2
# resolved
add(music, pad([53, 57, 60, 64, 67], L('s') - L('r') - 0.4, 2400), L('r') + 0.6, 0.55, rev=0.4)
for i, m in enumerate([77, 81, 84]):
    add(music, bell(m, 2.6), L('r') + 0.85 + i * 0.38, 0.13, pan=-0.4 + i * 0.4, rev=0.5)
groove(L('r') + 1.0, L('s') - 0.3, drums=0.6, arp=0.8, padg=0)
# the honest part: nearly nothing
add(music, pad([46, 53, 57, 62], L('t') - L('s'), 900), L('s') - 0.2, 0.4, rev=0.35)
for i, (m, off) in enumerate([(69, 0.2), (72, 1.4), (67, 2.9), (65, 4.3)]):
    add(music, marimba(m, 1.4), L('s') + off, 0.12, rev=0.6)
# the end
add(sfx, thunk(60), L('t') + 0.25, 0.8, rev=0.3); add(sfx, boom(), L('t') + 0.25, 0.35, rev=0.3)
add(music, pad([41, 53, 57, 60, 64, 67], DUR - L('t') + 0.1, 2600), L('t') - 0.1, 0.62, rev=0.5)
add(music, bass(29, 2.5), L('t') + 0.25, 0.35)
for i, m in enumerate([65, 69, 72, 76, 79]):
    add(music, bell(m + 12, 3.0), L('t') + 1.3 + i * 0.17, 0.085, pan=-0.6 + i * 0.3, rev=0.6)

# ---------- the sounds of the wall, on the picture's own times ----------
add(sfx, whoosh(0.7, 200, 2000, False), 0.3, 0.22)
add(sfx, thunk(), 1.14, 0.6, -0.4, rev=0.25); add(sfx, thunk(100), 1.36, 0.6, 0.4, rev=0.25)
for i in range(9):
    at = 1.45 + i * 0.3 if i < 6 else 3.3 + (i - 6) * 0.34
    add(sfx, slap(), at + 0.24, 0.32, pan=[-.6, .6, -.7, .4, .7, -.4, .3, -.3, .1][i], rev=0.2)
for i in range(9):
    at = L('b') + 0.85 + ((i * 5) % 9) * 0.07
    add(sfx, paper(0.7), at, 0.16, pan=(i % 3 - 1) * 0.6)
add(sfx, whoosh(1.0, 250, 2500, False), L('b') + 0.85, 0.3)
add(sfx, pencil(0.5, 1), L('c') + 1.6, 0.2)

def typing(start, chars, cps):
    for i in range(chars):
        add(sfx, key(0.85 + rng.random() * 0.4), start + i / cps + rng.random() * 0.01, 0.16 + rng.random() * 0.06, pan=-0.2 + 0.4 * i / chars)

typing(L('d') + 0.5, 32, 26); typing(L('o') + 0.2, 18, 26)
add(sfx, paper(0.35), L('d') + 0.2, 0.2); add(sfx, paper(0.35), L('o') - 0.1, 0.16)
for i in range(4):
    add(sfx, slap(), L('e') + 0.15 + i * 0.27 + 0.2, 0.28, pan=-0.6 + i * 0.4, rev=0.2)
add(sfx, whoosh(1.2, 180, 2600), L('f') - 0.35, 0.4, rev=0.3)
for k, d in [('f', 1.7), ('g', 1.8), ('h', 1.9), ('i', 1.3)]:
    add(sfx, pencil(d, int(d * 4.5)), L(k) + 0.1, 0.13, pan={'f': -.4, 'g': -.1, 'h': .2, 'i': .45}[k])
    add(sfx, tick(1400), L(k), 0.1, rev=0.3)
add(sfx, whoosh(0.7, 200, 2200, False), L('j') - 0.65, 0.32)
for i in range(9):
    add(sfx, key(0.6), L('j') + i * 0.16, 0.42, pan=0.55)
add(sfx, whoosh(0.45, 500, 4000), L('u') - 0.1, 0.3)
add(sfx, whoosh(0.45, 300, 2400), L('v') - 0.15, 0.25, pan=0.4)
add(sfx, tick(700), L('v') + 0.85, 0.3, pan=0.4)
add(sfx, whoosh(0.9, 700, 5000), L('w') - 0.05, 0.24)
add(sfx, whoosh(0.9, 150, 1500), L('k') + 0.2, 0.22)
add(sfx, pencil(0.65, 2), L('k') + 0.45, 0.2, -0.3)
add(sfx, paper(0.4), L('l') + 0.05, 0.25, 0.4)
add(sfx, marimba(74), L('l') + 0.45, 0.2, rev=0.3); add(sfx, pencil(0.65, 8), L('l') + 2.0, 0.17, -0.3); add(sfx, marimba(74), L('l') + 2.3, 0.2, rev=0.3)
add(sfx, marimba(81), L('l') + 3.2, 0.13, rev=0.4)
stamp = E('l') - 0.5 + 0.2
add(sfx, thunk(70), stamp, 1.0, 0.3, rev=0.3); add(sfx, slap(), stamp, 0.55, 0.3)
add(sfx, paper(0.4), L('m'), 0.25, 0.4)
add(sfx, tick(420), L('m') + 0.95, 0.3, 0.4); add(sfx, tick(330), L('m') + 1.1, 0.3, 0.4)
add(sfx, pencil(0.5, 1), L('m') + 2.2, 0.3, 0.4)
add(sfx, whoosh(0.8, 200, 2000, False), L('m') + 4.0, 0.3, 0.4)
add(sfx, paper(0.55), L('n') + 0.15, 0.3, 0.3)
for i in range(16):
    add(sfx, tick(1500 + i * 55), L('n') + 0.4 + i * 0.11, 0.09, pan=0.4)
for i, off in enumerate([3.9, 4.9, 5.8, 6.6]):
    add(sfx, marimba([69, 72, 76, 81][i], 0.7), L('n') + off, 0.16, pan=0.35, rev=0.35)
add(sfx, whoosh(1.0, 200, 3000), L('o') + 0.2, 0.4, rev=0.3)
for i in range(15):
    add(sfx, tick(1700 + i * 70), L('o') + 1.0 + i * 0.11, 0.08, pan=0.45)
add(sfx, paper(0.4), L('p') - 0.2, 0.22, 0.4)
add(sfx, pencil(0.8, 2), L('q') + 0.5, 0.24, -0.2)
add(sfx, paper(0.45), L('q') + 2.5, 0.28)
for off in (3.0, 4.1):
    add(sfx, key(0.45), L('q') + off, 0.6); add(sfx, key(0.9), L('q') + off + 0.07, 0.4)
add(sfx, thunk(50), E('q') - 2.0 + 0.1, 0.7, rev=0.4)
add(sfx, paper(0.45), L('r') + 0.5, 0.22, 0.3)
add(sfx, marimba(88), L('r') + 0.75, 0.16, rev=0.5)
add(sfx, whoosh(0.6, 250, 2500, False), L('s') - 0.45, 0.3)
add(sfx, thunk(), L('s') + 0.27, 0.4, rev=0.3)
add(sfx, pencil(0.7, 1), L('s') + 2.4, 0.22)
add(sfx, slap(), L('s') + 3.65, 0.35, 0.5, rev=0.3)
add(sfx, paper(0.6), L('t') - 0.25, 0.3)
add(sfx, pencil(0.7, 1), L('t') + 0.4, 0.22)
typing(L('t') + 1.5, 14, 40)

# ---------- the voice ----------
def resample(x, sr):
    n = int(round(len(x) * SR / sr))
    X = np.fft.rfft(x, len(x))
    Y = np.zeros(n // 2 + 1, complex); m = min(len(X), len(Y)); Y[:m] = X[:m]
    return np.fft.irfft(Y, n) * n / len(x)

for k in TL:
    if k in ('end', 'sr'):
        continue
    x = resample(np.load(f'{HERE}/voice/{k}.npy'), TL['sr'])
    x = filt(x, 85, 7800)
    x = x + 0.25 * filt(x, 2200, 5500) + 0.2 * filt(x, 100, 260)
    # level the line, then hold its peaks
    x *= 0.13 / (np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) + 1e-9)
    win = np.ones(480) / 480
    lev = np.sqrt(np.convolve(x ** 2, win, 'same') + 1e-9)
    x *= np.minimum(1, (0.17 / lev) ** 0.45)
    fade = int(0.008 * SR); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    add(voice, x, TL[k][0], 1.15, rev=0.06)

# ---------- the room, the mix ----------
def conv(x, ir):
    n = len(x) + len(ir)
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)]

reverb = bus()
for c in range(2):
    ir = filt(noise(1.6), 250, 6000) * np.exp(-tt(1.6) / 0.35)
    ir[:int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    reverb[c] = conv(send[c], ir) * 0.55

# music steps back while somebody speaks
speaking = np.zeros(N)
for k in TL:
    if k not in ('end', 'sr'):
        speaking[int((L(k) - 0.12) * SR):int((E(k) + 0.18) * SR)] = 1
w = int(0.3 * SR)
cs = np.cumsum(np.pad(speaking, (w // 2 + 1, w // 2)))
duck = (cs[w:] - cs[:-w])[:N] / w
music *= 1 - 0.45 * duck
sfx *= 1 - 0.2 * duck

mix = music * 0.95 + sfx * 0.8 + voice + reverb
mix = np.stack([filt(c, 32, 17000) for c in mix])
fade = np.ones(N)
a = int(1.6 * SR); fade[-a:] = np.linspace(1, 0, a) ** 1.3
mix *= fade
mix = np.tanh(mix * 1.15) / 1.15
mix *= 0.93 / np.abs(mix).max()
with wave.open(f'{HERE}/out/sound.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('sound', DUR, 's')
for name, b in [('voice', voice), ('music', music), ('sfx', sfx)]:
    print(name, round(float(20 * np.log10(np.sqrt(np.mean(b ** 2)) + 1e-9)), 1), 'dB')
