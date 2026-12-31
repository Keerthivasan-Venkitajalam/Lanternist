"""Music, effects and voice, all made here with numpy (the voice is Windows' Microsoft Mark)."""
import json, wave, numpy as np
SR = 48000
ev = json.load(open('work/events.json'))
DUR = ev['DURATION']; N = int(DUR * SR)
rng = np.random.default_rng(3)
music = np.zeros((2, N)); fx = np.zeros((2, N)); voice = np.zeros((2, N))

def put(bus, at, sig, gain=1.0, pan=0.0):
    a = int(at * SR)
    if a >= N: return
    if a < 0: sig = sig[-a:]; a = 0
    n = min(len(sig), N - a)
    bus[0, a:a+n] += sig[:n] * gain * np.sqrt((1 - pan) / 2) * 1.414
    bus[1, a:a+n] += sig[:n] * gain * np.sqrt((1 + pan) / 2) * 1.414

t_ = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def band(x, lo=0, hi=SR/2):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1/SR)
    f *= 1 / (1 + (fr / max(hi, 1)) ** 4) * (1 - 1 / (1 + (fr / max(lo, 1e-3)) ** 4))
    return np.fft.irfft(f, len(x))
def env(n, a, r):
    e = np.ones(n); na = min(int(a*SR), n); nr = min(int(r*SR), n)
    e[:na] *= np.linspace(0, 1, na); e[n-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def pad(midis, d, bright=1.0):
    t = t_(d); s = np.zeros_like(t)
    for m in midis:
        for det in (-.07, 0, .08):
            f = hz(m + det); ph = rng.random() * 6.28
            for h, amp in ((1, 1), (2, .28 * bright), (3, .12 * bright), (4, .05 * bright)):
                s += amp * np.sin(2*np.pi*f*h*t + ph*h)
    return s / (len(midis) * 4) * env(len(t), .6, .9)
def pluck(m, d=.55, bright=.5):
    t = t_(d); f = hz(m)
    s = np.sin(2*np.pi*f*t + bright*2.2*np.exp(-t*18)*np.sin(2*np.pi*f*2*t))
    return s * np.exp(-t*7) * env(len(t), .003, .05)
def bass(m, d):
    t = t_(d); f = hz(m)
    return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t) + .1*np.sin(6*np.pi*f*t)) * np.exp(-t*2.5) * env(len(t), .006, .06)
def kick(d=.4):
    t = t_(d); f = 46 + 90*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*9) * env(len(t), .002, .05)
def hat(d=.08):
    n = int(d*SR); return band(rng.standard_normal(n), 7000, 15000) * np.exp(-np.arange(n)/SR*60)
def tick(f=2400, d=.06):
    t = t_(d); return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.76*t)) * np.exp(-t*90)
def bell(m, d=2.5):
    t = t_(d); f = hz(m)
    return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r, a, k in ((1,1,1.6),(2.76,.35,3.5),(5.4,.12,7))) * env(len(t), .002, .3)
def whoosh(d=.7):
    n = int(d*SR); x = rng.standard_normal(n); t = np.linspace(0, 1, n)
    lo = band(x, 200, 900); hi = band(x, 1200, 6000)
    return (lo*(1-t) + hi*t) * np.sin(np.pi*t)**2.5
def riser(d):
    n = int(d*SR); t = np.linspace(0, 1, n)
    s = band(rng.standard_normal(n), 900, 7000) * t**3 * .5
    f = 110 * 2 ** (t * 2)
    s += np.sin(2*np.pi*np.cumsum(f)/SR) * t**2 * .22
    return s * env(n, .1, .03)
def boom(d=2.8):
    t = t_(d); f = 32 + 70*np.exp(-t*9)
    s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*1.7)
    s += band(rng.standard_normal(len(t)), 60, 1400) * np.exp(-t*9) * .9
    return np.tanh(s*1.5) * env(len(t), .002, .4)

B = .625; BAR = 2.5; OFF = .6
minor = [([50,57,62,65], 38), ([46,53,58,62], 34), ([43,50,55,58], 31), ([45,52,57,61], 33)]
major = [([50,57,62,66], 38), ([47,54,59,62], 35), ([43,50,55,59], 31), ([45,52,57,61], 33)]
# the problem: thin, then tighter
for i in range(-1, 11):
    at = OFF + i*BAR; chord, root = minor[i % 4]
    if at >= 28.0: break
    d = min(BAR + .5, 28.2 - at)
    put(music, at, pad(chord, d, .5 if at < 16 else 1.1), .16 if at < 16 else .2)
    for k in range(8):
        tt = at + k*B/2
        if tt < 0 or tt >= 28.0: continue
        if tt < 6.6:
            if k % 2 == 0: put(music, tt, tick(1800 if k else 2400), .05, .2)
        elif tt < 16:
            if k % 2 == 0: put(music, tt, pluck(chord[(k//2) % 4] + 12, .6, .3), .09, -.3 + k*.08); put(music, tt, tick(2100), .035, .3)
            if k == 0: put(music, tt, bass(root, 1.4), .22)
        else:
            g = min(1, (tt - 16) / 9)
            put(music, tt, bass(root + (12 if k % 4 == 3 else 0), B/2*1.1), .16 + .14*g)
            if k % 2 == 0: put(music, tt, kick(), .25 + .25*g)
            put(music, tt + B/4, hat(), .03 + .05*g, .4)
            put(music, tt, pluck(chord[(k*3) % 4] + 24, .25, .8), .025 + .045*g, .5 if k % 2 else -.5)
put(music, 22.0, riser(6.1), .22)
# colour leaves: nearly nothing
put(music, 28.2, pad([74, 81], 3.4, .2), .05)
put(music, 31.0, pad([45, 57, 61, 64], 4.6, .8), .14)
for i, tt in enumerate(np.arange(31.0, 35.3, B/2)):
    put(music, tt, tick(1500 + i*90), .04 + i*.004, (-1)**i * .3)
put(music, 31.9, riser(3.7), .42)
# the gate: the same four bars, now in the major
i = 0
at = 35.6
while at < 73.6:
    chord, root = major[i % 4]; d = min(BAR + .4, 74 - at)
    full = at >= 38.0; big = at >= 60.3 and at < 69.3; soft = at >= 69.3
    put(music, at, pad(chord, d, 1.0), .19)
    for k in range(8):
        tt = at + k*B/2
        if tt >= 73.8: break
        if not full: continue
        up = [0, 1, 2, 3, 2, 1, 3, 2][k]
        put(music, tt, pluck(chord[up] + 12, .6, .45), .085 if not soft else .06, -.45 if k % 2 else .45)
        if big: put(music, tt, pluck(chord[up] + 24, .3, .3), .03, .2)
        if k in (0, 3, 4): put(music, tt, bass(root, B*1.1), .26 if not soft else .15)
        if soft or (at >= 51 and at < 60.3): continue
        if k in (0, 4): put(music, tt, kick(), .42)
        if k % 2 == 1: put(music, tt, hat(), .07, .35)
        if k == 6: put(music, tt, hat(.16), .05, -.3)
    at += BAR; i += 1
put(music, 73.95, pad([38, 50, 57, 62, 66, 69], 9.5, .9), .28)
for k, m in enumerate([74, 78, 81, 86]):
    put(music, 74.0 + k*.16, bell(m, 4.5), .09, -.3 + k*.2)
for k, m in enumerate([81, 78, 74]):
    put(music, 76.5 + k*1.25, bell(m, 3.5), .045, .25)

# effects, on the picture's own cues
last_drop = 0; drops = 0
for e in ev['events']:
    t, k, p = e['t'], e['k'], e['p']
    pan = rng.random() - .5
    if k == 'drop':
        if t - last_drop > .045:
            last_drop = t; n = int(.16*SR); tt = np.arange(n)/SR
            thud = np.sin(2*np.pi*(190 - min(p, 7.5)*14 + rng.random()*25)*tt)*np.exp(-tt*35) + band(rng.standard_normal(n), 800, 4000)*np.exp(-tt*120)*.5
            put(fx, t, thud, .15, pan*1.4)
    elif k == 'land':
        put(fx, t - .4, whoosh(.55), .2, -.5); put(fx, t, bell(69 + [12, 7, 4, 0][int(p)], 1.2), .08); put(fx, t, kick(.25), .25)
    elif k == 'cut': put(fx, t - .3, whoosh(.6), .13, pan)
    elif k == 'whoosh': put(fx, t - .3, whoosh(.8), .25)
    elif k == 'tick': put(fx, t, bell(86 + int(p)*2, .8), .055, pan*.6)
    elif k == 'drain': put(fx, t - .05, whoosh(1.5)[::-1], .3); put(fx, t, boom(1.4), .16)
    elif k == 'sort': put(fx, t, whoosh(1.8), .28)
    elif k == 'impact':
        put(fx, t, boom(), .85); put(fx, t, bell(74, 3), .13, -.3); put(fx, t + .02, bell(81, 3), .09, .3); put(fx, t - .34, whoosh(.45), .45)
    elif k == 'impact2': put(fx, t, boom(2.2), .4)
    elif k == 'scan':
        d = t_(.35); put(fx, t - .05, np.sin(2*np.pi*np.cumsum(600 + 2600*d/.35)/SR)*np.sin(np.pi*d/.35)**2, .06, pan)
        put(fx, t + .3, tick(3200), .09, .5)
    elif k == 'pass': put(fx, t, whoosh(.35), .07, pan)
    elif k == 'hold':
        d = t_(.18); put(fx, t, np.sin(2*np.pi*(300 - p*18)*d)*np.exp(-d*22), .1, -.4)
    elif k == 'hit': put(fx, t, boom(1.3), .28); put(fx, t, bell(78 + int(p)*3, 2), .09)
# the address list, the waiting clock and the typed command each tick
for t in np.arange(16.5, 21.3, .09): put(fx, t, tick(3400 + rng.random()*900, .02), .025, -.7)
for t in np.arange(24.7, 27.0, .16): put(fx, t, tick(1200, .05), .07)
for i in range(41): put(fx, 76.7 + i*1.5/41, band(rng.standard_normal(700), 1500, 6000)*np.exp(-np.arange(700)/90), .09, rng.random()*.4 - .2)

# voice
starts = [1.2, 7.0, 13.2, 16.4, 22.2, 28.2, 31.2, 36.3, 38.2, 43.0, 51.3, 60.6, 69.6, 74.4]
info = json.load(open('work/voice.json'))
speaking = np.zeros(N)
for i, at in enumerate(starts, 1):
    w = wave.open(f'work/t{i}.wav'); sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768; w.close()
    m = int(len(x) * SR / sr)
    # band-limited resampling
    X = np.fft.rfft(x); Y = np.zeros(m//2 + 1, complex); Y[:len(X)] = X[:m//2 + 1]; x = np.fft.irfft(Y, m) * m / len(x)
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1/SR)
    eq = (1 - 1/(1 + (fr/85)**4)) * (1 + .35*np.exp(-((fr - 160)/90)**2)) * (1 - .22*np.exp(-((fr - 450)/220)**2)) * (1 + .4*np.exp(-((fr - 3200)/1400)**2))
    x = np.fft.irfft(f*eq, len(x))
    # compression
    w_ = int(.012*SR); e = np.sqrt(np.convolve(x*x, np.ones(w_)/w_, 'same') + 1e-9)
    x *= np.minimum(1, (.09/e)**.45); x *= .72 / np.abs(x).max()
    put(voice, at, x)
    a = int(at*SR); speaking[max(0, a - int(.15*SR)):a + len(x) + int(.2*SR)] = 1
    print(i, at, round(at + len(x)/SR, 2))

def reverb(bus, sec, wet, lo, hi, seed):
    r = np.random.default_rng(seed); n = int(sec*SR); out = bus.copy()
    for c in range(2):
        ir = band(r.standard_normal(n), lo, hi) * np.exp(-np.arange(n)/SR*(6.9/sec)); ir[:int(.012*SR)] = 0
        ir /= np.sqrt((ir**2).sum())
        L = 1 << int(np.ceil(np.log2(N + n)))
        out[c] += wet * np.fft.irfft(np.fft.rfft(bus[c], L) * np.fft.rfft(ir, L), L)[:N]
    return out
music = reverb(music, 2.2, .35, 200, 7000, 1)
fx = reverb(fx, 1.6, .22, 250, 8000, 2)
voice = reverb(voice, .5, .07, 300, 6000, 4)
k = int(.25*SR)
L = 1 << int(np.ceil(np.log2(N + k)))
duck = np.clip(np.fft.irfft(np.fft.rfft(speaking, L) * np.fft.rfft(np.hanning(k)/np.hanning(k).sum(), L), L)[k//2:k//2 + N], 0, 1)
music *= 1 - .52*duck; fx *= 1 - .3*duck
mix = music*.62 + fx*.62 + voice*1.0
mix *= np.minimum(1, np.maximum(0, (DUR - np.arange(N)/SR) / 1.6))
mix = np.tanh(mix * 1.05) / 1.05
for name, b in (('mix', mix),):
    o = wave.open(f'work/{name}.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(b.T, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
sp = duck > .9
rms = lambda b: 20*np.log10(np.sqrt((b[:, sp]**2).mean()) + 1e-9)
print('under the voice: voice', round(rms(voice), 1), 'music', round(rms(music*.62), 1), 'fx', round(rms(fx*.62), 1), 'peak', np.abs(mix).max())
