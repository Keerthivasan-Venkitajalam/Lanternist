"""Music, sound and voice, all made here with numpy. Writes work/mix.flac and film.srt.

The tune is not composed. Each line of the program has its own tooth on the comb, and the notes are the
lines the program visits, in order. Only the tuning of the six teeth and what is played around them is ours."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
H = Path(__file__).parent; TL = json.loads((H / 'timeline.json').read_text()); DATA = json.loads((H / 'data.json').read_text())
SR = 48000; C = TL['cue']; B = TL['beat']; N = int((C['total'] + .4) * SR)
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
bus = {k: np.zeros((N, 2), np.float32) for k in ('box', 'orch', 'fx', 'ghost')}
def put(b, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]
    if not len(x): return
    a = (pan + 1) * np.pi / 4
    bus[b][i:i + len(x), 0] += x * g * np.cos(a) * 1.3; bus[b][i:i + len(x), 1] += x * g * np.sin(a) * 1.3
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, lo=None, hi=None, o=2):
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    if hi: X = X / np.sqrt(1 + (f / hi) ** (2 * o))
    if lo: X = X * np.sqrt(1 / (1 + (lo / np.maximum(f, 1e-3)) ** (2 * o)))
    return np.fft.irfft(X, len(x))
def noise(d): return rng.standard_normal(int(d * SR))

# ---------- the music box: a steel tooth is a bar clamped at one end, so its overtones are 6.27 and 17.5 times the note
TUNE = {1: 93, 2: 90, 3: 86, 4: 83, 5: 81, 6: 74}
cache = {}
def tooth(m, d=2.6, bright=1.):
    key = (m, round(d, 2), bright)
    if key in cache: return cache[key]
    t = tt(d); f = hz(m); dec = 1.15 * (hz(81) / f) ** .55
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + .35 * np.sin(2 * np.pi * f * 1.0032 * t + 1) * np.exp(-t / dec / 1.3)
    x += .20 * np.sin(2 * np.pi * 2.003 * f * t) * np.exp(-t / (dec * .4))
    if f * 6.27 < 20000: x += .30 * bright * np.sin(2 * np.pi * 6.27 * f * t) * np.exp(-t / .07)
    if f * 17.5 < 20000: x += .1 * bright * np.sin(2 * np.pi * 17.5 * f * t) * np.exp(-t / .02)
    n = int(.02 * SR); c = filt(noise(.02), 2500, 9000) * np.exp(-tt(.02) / .003); x[:n] += .22 * bright * c
    b = tt(.09); x[:len(b)] += .22 * np.sin(2 * np.pi * 235 * b) * np.exp(-b / .018)     # the wooden case
    x *= np.minimum(1, t / .0008) * np.minimum(1, (d - t) / .05)
    cache[key] = x; return x
_rest = {}                                        # a tooth that is plucked again stops ringing first
for p in TL['plays']:
    for i, (t, l, b) in enumerate(p['steps']): _rest[t, l] = next((q[0] - t for q in p['steps'][i + 1:i + 9] if q[1] == l), 9)
def box(line, t, g=.2, d=2.6, bright=1., b='box', tr=0): put(b, tooth(TUNE[line] + tr, min(d, round(_rest.get((t, line), 9) + .06, 1)), bright), t, g, (line - 3.5) * .12)

# ---------- the players around it
def pluck(m, d=1.2, damp=.5, bright=.6):
    key = ('p', m, d, damp, bright)
    if key in cache: return cache[key]
    f = hz(m); n = int(SR / f - .5); y = np.zeros(int(d * SR)); e = filt(rng.standard_normal(n * 4), None, 900 + 5000 * bright)[:n]; e -= e.mean()
    s = np.exp(-6.9 / (d * f * (1 - damp * .6)))
    buf = e.copy(); out = []
    for _ in range(len(y) // n + 1): out.append(buf); buf = s * (.5 * buf + .5 * np.roll(buf, 1)) if bright < .5 else s * (.75 * buf + .25 * np.roll(buf, 1))
    y = np.concatenate(out)[:len(y)]; y *= np.minimum(1, (d - tt(d)) / .06)[:len(y)]
    y /= np.abs(y).max(); cache[key] = y; return y
def strings(ms, t, d, g=.05, att=.5, rel=.8, hi=1800, vib=.004, swell=0.):
    n = int((d + rel) * SR); T = np.arange(n) / SR
    env = np.minimum(1, T / att) ** 1.5 * np.clip((d + rel - T) / rel, 0, 1) ** 1.5 * (1 + swell * np.clip(T / d, 0, 1))
    for j, m in enumerate(ms):
        for c in range(4):
            f = hz(m) * 2 ** ((rng.uniform(-7, 7)) / 1200); v = 1 + vib * np.sin(2 * np.pi * rng.uniform(4.6, 5.6) * T + rng.uniform(0, 6)) * np.minimum(1, T / 1.)
            ph = np.cumsum(f * v) / SR + rng.random(); x = np.zeros(n)
            for h in range(1, 13):
                if f * h < 9000: x += np.sin(2 * np.pi * h * ph) / h / (1 + (f * h / hi) ** 2)
            put('orch', (x * env), t, g * .5, (-.75 + .5 * c) * .9)
def pizz(m, t, g=.2, pan=0., d=.8): put('orch', pluck(m, d, .5, .35), t, g, pan)
def harp(m, t, g=.13, pan=0.): put('orch', pluck(m, 2.4, .1, .7), t, g, pan)
def bass(m, t, g=.3, d=1.1):
    T = tt(d); f = hz(m); put('orch', (np.sin(2 * np.pi * f * T) + .35 * np.sin(4 * np.pi * f * T) * np.exp(-T / .2)) * np.exp(-T / .42) * np.minimum(1, T / .004), t, g)
def timp(m, t, g=.4):
    T = tt(1.6); f = hz(m); x = sum(a * np.sin(2 * np.pi * f * r * T) * np.exp(-T / q) for r, a, q in ((1, 1, .55), (1.5, .5, .4), (1.98, .35, .3), (2.44, .2, .2)))
    x[:int(.03 * SR)] += filt(noise(.03), 100, 1500) * np.exp(-tt(.03) / .008) * .6; put('orch', x, t, g)
def snare(t, g=.12, d=.13, pan=.15):
    T = tt(d); put('orch', filt(noise(d), 900, 7500) * np.exp(-T / .035) * .5 + np.sin(2 * np.pi * 215 * T) * np.exp(-T / .03), t, g, pan)
def shaker(t, g=.03, pan=-.3): put('orch', filt(noise(.06), 5000, 12000) * np.exp(-tt(.06) / .015), t, g, pan)
def bell(m, t, g=.1, pan=0., d=2.2, b='orch'):
    T = tt(d); f = hz(m); put(b, (np.sin(2 * np.pi * f * T) * np.exp(-T / .8) + .4 * np.sin(2 * np.pi * 2.76 * f * T) * np.exp(-T / .3) + .2 * np.sin(2 * np.pi * 5.4 * f * T) * np.exp(-T / .12)), t, g, pan)

# ---------- things
def knock(t, f=900, g=.2, pan=0., thud=1.):
    T = tt(.16); r = rng.uniform(.96, 1.04)
    x = np.sin(2 * np.pi * f * r * T) * np.exp(-T / .018) + .6 * np.sin(2 * np.pi * f * 2.31 * r * T) * np.exp(-T / .01) + thud * np.sin(2 * np.pi * 150 * T) * np.exp(-T / .03)
    x[:240] += rng.standard_normal(240) * .3 * np.exp(-np.arange(240) / 50); put('fx', x, t, g, pan)
def whoosh(t, d, g=.1, lo=300, hi=2500, up=True, pan=0.):
    x = noise(d); T = tt(d) / d; e = np.sin(np.pi * T) ** 2
    a = filt(x, lo, lo * 2.5); b = filt(x, hi * .5, hi); k = T if up else 1 - T
    put('fx', (a * (1 - k) + b * k) * e, t, g, pan)
def clunk(t, g=.35):
    T = tt(1.4); x = sum(a * np.sin(2 * np.pi * f * T) * np.exp(-T / q) for f, a, q in ((92, 1, .09), (410, .5, .12), (1130, .3, .35), (1874, .2, .5), (2790, .12, .3)))
    x[:400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 90) * .5; put('fx', x, t, g)
def tick(t, g=.1, f=3200): put('fx', np.sin(2 * np.pi * f * tt(.03)) * np.exp(-tt(.03) / .004) + .5 * filt(noise(.03), 1500, 8000) * np.exp(-tt(.03) / .003), t, g, .3)

room = filt(noise(C['total'] + .4), 60, 420)[:N]; put('fx', room, 0, .0035)
play = {p['id']: p for p in TL['plays']}
Dm = {'D': (38, 62, 66, 69), 'Bm': (35, 59, 62, 66), 'G': (43, 59, 62, 67), 'Em': (40, 59, 64, 67), 'A': (45, 57, 61, 64), 'A7': (33, 55, 61, 64), 'Gm': (43, 58, 62, 67)}
WALK = ['D', 'D', 'D', 'Bm', 'Bm', 'G', 'G', 'Em', 'Em', 'A', 'A7', 'D']

# opening: the spring is wound, then the tune, alone
for i in range(9): tick(.05 + i * .085, .09 + .004 * i, 2600 + 60 * i)
for t, l, b in play['A']['steps']: box(l, t, .25)
strings((50, 57), 3.5, 3.6, .03, 1.5, 1.0); strings((50, 57, 62, 66), 7.16, 1.6, .035, .2, 1.4); bass(38, 7.16, .28)

# ten trees
for i in range(10): knock(C['trees'] + .3 + i * .13, 420 + 22 * i, .16, -.6 + .12 * i, 1.2)
for i, m in enumerate((50, 57, 62, 57, 50, 57, 62, 66)): pizz(m, 7.9 + i * B, .15, -.2 + .05 * i)
def accompany(t0, chords, big=0, stop=99):
    for j, c in enumerate(chords):
        t = t0 + j * B; r, *u = Dm[c]
        if t > stop: return
        bass(r, t, .26 + .1 * big)
        for q in (1, 2): pizz(u[(j + q) % 3], t + q * B / 3, .10 + .02 * big, -.3 + .3 * q)
        if big:
            for q in range(6): harp(u[(q) % 3] + 12 * (q // 3), t + q * B / 6, .07, .5 - .15 * q)
            if j % 2 == 0: timp(max(r, 38) if r > 34 else r + 12, t, .22)
            snare(t + B * 2 / 3, .035); shaker(t + B / 3); shaker(t + B * 2 / 3)
def fall(t, i, n=11, g=.14): knock(t, 980 + 30 * (i % 5), g, -.7 + 1.3 * (i % n) / n, .8)
for t, l, b in play['B']['steps']: box(l, t, .22)
for i, t in enumerate(play['B']['land']): fall(t, i)
accompany(12.5, WALK); home = play['B']['steps'][-1][0]
strings((50, 57, 62, 66), 12.5 + 3 * B, 8.4 * B, .022, 1.2, 1.2, swell=.5); strings((50, 57, 62, 66, 74), home, 1.5, .035, .1, 1.6); bell(86, home, .05)

# somebody's version
for i, m in enumerate((47, 54, 59, 54, 47, 54, 59, 62)): pizz(m, 22.2 + i * B, .14, -.2 + .05 * i)
whoosh(C['flip'] - .12, .3, .12); knock(C['flip'] + .17, 700, .3, -.2); bell(77, C['flip'] + .18, .035, -.2, 1.); strings((46, 53), C['flip'] + .2, 1.2, .03, .1, .5)
for t, l, b in play['C']['steps']: box(l, t, .22)
for i, t in enumerate(play['C']['land']): fall(t, i, g=.14 if i < 10 else .3)
accompany(27.7, WALK[:11]); bass(38, 27.7 + 11 * B, .26)
e = play['C']['steps'][-1][0]
for m, g in ((61, .03), (62, .03), (55, .03)): strings((m,), e, .5, g, .05, .7)

# no trees: the call that never comes home
whoosh(C['clear'], 1.1, .16, 200, 1800)
for i in range(10): knock(C['clear'] + .05 + i * .07, 500, .04, 0, .2)
X = play['X']; T0, STOP = X['t0'], X['stop']; last = 0
for n, (t, l, b) in enumerate(X['steps']):
    nxt = X['steps'][n + 1][0] - t if n + 1 < len(X['steps']) else .002
    r = min(1, nxt / .15); box(l, t, .21 * (.32 + .68 * r ** .5), .35 + 2.2 * r, .6 + .4 * r)
for i, t in enumerate(X['land']):
    gap = t - last; last = t
    if i < 90 or i % 3 == 0: fall(t, i * 7, g=.13 * min(1, (gap / .4) ** .5 + .22))
    if gap < .6:
        snare(t, .05 + .03 * min(1, i / 60), .1)
        if gap > .06: snare(t + gap / 2, .03, .08)
for j in range(24):
    t = T0 + j * B / (1 if j < 8 else 1.) 
    if t < STOP - .3: bass((38, 38, 35, 35, 43, 43, 45, 45, 46, 46, 47, 47, 48, 48, 49, 49)[min(j, 15)], t, .3)
T = tt(STOP - T0 - 3); u = T / T[-1]; f = 55 * 2 ** (u ** 2 * 1.6); dr = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.498) / SR) + .3 * np.sign(np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR))
put('orch', dr * u ** 1.6, T0 + 3, .11)
strings((58, 61, 64, 67), T0 + 4.6, STOP - T0 - 4.6, .012, 3, .02, 3200, swell=3.5); whoosh(STOP - 2.6, 5.2, .22, 200, 5000)
j = int(STOP * SR); f = np.exp(-np.arange(N - j) / (.012 * SR))[:, None]
for k in ('box', 'orch'): bus[k][j:] *= f
f2 = np.exp(-np.arange(N - j) / (.05 * SR))[:, None]; bus['fx'][j:] *= f2; put('fx', room[j:], STOP, .0035)
clunk(STOP, .8); timp(38, STOP, .5); T = tt(.9); put('fx', np.sin(2 * np.pi * (300 + 500 * np.exp(-T / .12)) * T) * np.exp(-T / .16) * (1 + .5 * np.sin(2 * np.pi * 31 * T)), STOP + .01, .09)
for i, g in enumerate((.16, .1, .06, .035)): knock(STOP + .62 + sum((.17, .12, .08)[:i]), 1050, g, .4, .4)     # one of them falls over

# seventy-five rolls, all at once
t = C['rolls']
for n in range(26):
    ed = DATA['edits'][(n * 29 + 2) % 75]; seq = ''.join(r[0] for r in ed['run'])[:48]; s = t + .1 + 8.2 * (n / 26) ** 1.25; sp = rng.uniform(.10, .21); g = (.05 + .05 * rng.random()) * (.6 + .4 * n / 26); pn = rng.uniform(-.9, .9)
    for q, ch in enumerate(seq):
        tq = s + q * sp
        if tq < C['hush']: put('box', tooth(TUNE[int(ch)], 1.4, .8), tq, g, pn)
for j in range(int((C['hush'] - t) / B)):
    bass((38, 38, 35, 35, 43, 43, 45, 45)[j // 2 % 8], t + j * B, .2); tick(t + j * B, .03); tick(t + j * B + B / 2, .02)
strings((57, 62, 64, 67), t + 4, C['hush'] - t - 4, .014, 4, .02, 2500, swell=2)
j = int(C['hush'] * SR); f = np.exp(-np.arange(N - j) / (.02 * SR))[:, None]
for k in ('box', 'orch', 'fx'): bus[k][j:] *= f
put('fx', room[j:], C['hush'], .0024); put('orch', np.sin(2 * np.pi * 73.4 * tt(1.5)) * np.exp(-tt(1.5) / .4), C['hush'], .25)

# silence; then only breath: the tune as it is imagined
def ghost(line, t, g):
    T = tt(1.1); f = hz(TUNE[line] - 12); e = np.sin(np.pi * np.minimum(1, T / 1.1)) ** 2
    put('ghost', (np.sin(2 * np.pi * f * T) + .3 * np.sin(4 * np.pi * f * T + 1)) * e + filt(noise(1.1), f * .97, f * 1.03, 3) * e * 1.5, t - .5, g, (line - 3.5) * .25)
seq = good = ''.join(s['s'] for s in DATA['seqGood'])[:48]
for i, ch in enumerate(seq[7:45]): ghost(int(ch), 64.6 + i * B / 2 * 1.0, .022 * min(1, (i + 2) / 9))
strings((50, 57), 66.2, 8, .016, 3, 1.); strings((62, 66, 69), 69.4, 5, .014, 3, 1.2, swell=1.2); strings((74, 78), 71.6, 2.6, .008, 2, 1.2, swell=1.)
whoosh(C['order'], 3.2, .12, 120, 700); whoosh(C['order'] + 1.2, 4, .10, 160, 900, False)
for i in range(30): knock(C['order'] + .5 + i * .16 + rng.random() * .05, 300 + rng.random() * 90, .018, rng.uniform(-.7, .7), .5)
bell(86, C['front'] - .1, .05); bell(90, C['front'] + .05, .04)

# first guess, second guess
def seat(t): whoosh(t - .5, .55, .10, 300, 1500, False); clunk(t, .4)
seat(C['land1']); bass(45, 75.2, .2); strings((57, 61, 64), 75.2, 1.0, .015, .4, .4)
for t, l, b in play['D']['steps']: box(l, t, .24)
for t in play['D']['land']: fall(t, 8, g=.26)
bass(38, play['D']['t0'], .26); pizz(62, play['D']['t0'] + B, .12); s = play['D']['steps'][-1][0]; pizz(50, s, .16); pizz(56, s + .02, .10)
whoosh(C['out1'] - .1, .7, .12, 300, 2200); seat(C['land2'])
for i in range(10): knock(C['trees2'] + .15 + i * .07, 420 + 22 * i, .13, -.6 + .12 * i, 1.2)
strings((45, 57, 61, 64), 81.4, 1.6, .022, 1.0, .15, swell=1.5)
for i in range(8): snare(82.0 + i * .14, .02 + .006 * i)
for t, l, b in play['E']['steps']: box(l, t, .25); box(l, t, .05, tr=-12)
for i, t in enumerate(play['E']['land']): fall(t, i)
accompany(83.1, WALK, 1); t0 = 83.1
for j, c in enumerate(['D', 'Bm', 'G', 'Em', 'A']):
    b0, ln = [(0, 3), (3, 2), (5, 2), (7, 2), (9, 2)][j]; r, *u = Dm[c]
    strings((r + 12, *u), t0 + b0 * B, ln * B, .032, .15, .35, 2600)
for b0, ln, m in ((1, 2, 78), (3, 1, 78), (4, 1, 76), (5, 1.5, 74), (6.5, .5, 76), (7, 1, 79), (8, 1, 78), (9, 1.5, 76), (10.5, .5, 73)): strings((m, m - 12), t0 + b0 * B, ln * B, .03, .09, .22, 3600, .006)
h = play['E']['steps'][-1][0]; strings((38, 50, 57, 62, 66, 74, 78), h, 2.0, .034, .06, 1.8, 3200); timp(38, h, .5); bell(86, h, .08); bell(74, h, .06); [harp(m, h + i * .045, .1, -.5 + .1 * i) for i, m in enumerate((50, 57, 62, 66, 69, 74, 78, 81, 86))]
whoosh(C['clear2'], .9, .13, 200, 1800)
for t, l, b in play['F']['steps']: box(l, t, .25)
h = play['F']['steps'][-1][0]; bass(38, h, .3); strings((50, 57, 62, 66), h, 2.0, .026, .1, 1.5)

# a hundred mistakes
seqc = ['D', 'D', 'Bm', 'Bm', 'G', 'G', 'A', 'A7'] * 4; t = C['stats']
for j, c in enumerate(seqc):
    s = t + .1 + j * B; r, *u = Dm[c]
    if s > C['end'] - .4: break
    bass(r, s, .2); pizz(u[j % 3], s + B / 3, .09, -.3); pizz(u[(j + 1) % 3], s + 2 * B / 3, .09, .3)
    if j % 2 == 0 and s < C['end'] - 1.4: strings(u, s, 2 * B, .012, .3, .6)
for i in range(100): knock(95.0 + .012 * i + .0, 900 + rng.random() * 500, .02, rng.uniform(-.7, .7), .3)
scale = [62, 64, 66, 69, 71]
for i in range(43):
    s = C['red0'] + (C['red1'] - C['red0']) * i / 42; knock(s, 700 + 12 * i, .10, -.6 + .13 * (i % 10), .4)
    if i % 3 == 0: pizz(scale[i // 3 % 5] + 12 * (i // 15), s, .10, 0, .5)
for i in range(10):
    s = C['gold0'] + (C['gold1'] - C['gold0']) * i / 9; bell([86, 88, 90, 93, 95, 98, 100, 102, 105, 110][i], s, .07, -.5 + .1 * i, 1.6); knock(s, 1300, .07, 0, .3)

# the spring runs down, and the last note is home
Z = play['Z']['steps']
for t, l, b in Z: box(l, t, .27, 3.4)
fall(play['Z']['land'][0], 6, g=.16)
for i in range(3): knock(112.6 + .12 * i, 440 + 30 * i, .1, -.2 + .2 * i, 1.)
strings((50, 57, 62), 112.9, 2.2, .022, .6, .9); strings((43, 55, 59, 62), 115.0, 1.3, .022, .5, .8); strings((45, 57, 61, 64), 116.2, 1.2, .022, .5, .4)
h = Z[-1][0]; strings((38, 50, 57, 62, 66), h, 1.1, .034, .12, 1.1); bass(38, h, .34); bell(86, h, .035)

# ---------- voice: speech from this computer (16 kHz), cleaned, warmed, given a little air
def load(f):
    w = wave.open(str(f)); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; r = w.getframerate(); i = np.where(np.abs(a) > .008)[0]
    a = a[max(0, i[0] - int(.03 * r)): i[-1] + int(.12 * r)]; n = int(len(a) * SR / r); X = np.fft.rfft(a); Y = np.zeros(n // 2 + 1, complex); m = min(len(X), len(Y)); Y[:m] = X[:m]; return np.fft.irfft(Y, n) * n / len(a)
voice = np.zeros(N); spans = []
for k, t in TL['voice'].items():
    x = load(H / 'work/v_Mark' / (k + '.wav')); x = filt(x, 85, None, 2)
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    g = 1 + .35 * np.exp(-((np.log2(np.maximum(f, 1) / 190)) / .7) ** 2) - .25 * np.exp(-((np.log2(np.maximum(f, 1) / 450)) / .5) ** 2) + .45 * np.exp(-((np.log2(np.maximum(f, 1) / 3400)) / .7) ** 2) + .5 * (f > 5500)
    x = np.fft.irfft(X * g, len(x)); hiB = filt(x, 4200, 8000); air = filt(np.abs(hiB) * hiB * 6, 7600, 14000, 3); x = x + .5 * air
    e = np.sqrt(filt(x ** 2, None, 12) .clip(1e-7)); x = x * (e / .12) ** -.38 * (e > .004) ** 1.; x *= .125 / np.sqrt((x[np.abs(x) > .02] ** 2).mean())
    fd = int(.01 * SR); x[:fd] *= np.linspace(0, 1, fd); x[-fd:] *= np.linspace(1, 0, fd)
    i = int(t * SR); voice[i:i + len(x)] += x[:N - i]; spans.append((k, t, t + len(x) / SR - .1))
for (a, b, c), (d, e, f) in zip(spans, spans[1:]): assert c < e, (a, d, c, e)

def ir(d, pre, lo, hi, seed):
    r = np.random.default_rng(seed); n = int(d * SR); T = np.arange(n) / SR; x = r.standard_normal((n, 2)) * np.exp(-T * 6.9 / d)[:, None]; x[:int(pre * SR)] = 0
    for c in (0, 1): x[:, c] = filt(x[:, c], lo, hi, 1)
    return x / np.sqrt((x ** 2).sum(0))
def conv(x, h):
    n = len(x) + len(h); L = 1 << int(np.ceil(np.log2(n))); return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(h[:, c], L), L)[:len(x)] for c in (0, 1)], 1)
hall = ir(2.4, .018, 180, 6500, 1); small = ir(.5, .006, 200, 5000, 2); far = ir(4.5, .03, 250, 4500, 3)
j = int(STOP * SR); jh = int(C['hush'] * SR)
def cut(w):                                       # the hall is stopped by hand too, so that silence is silence
    for q in (j, jh): w[q:q + SR * 2] *= np.concatenate([np.linspace(1, .12, SR // 4), np.linspace(.12, 1, SR * 2 - SR // 4)])[:, None]
    return w
v2 = np.stack([voice, voice], 1); duck = 1 - .5 * np.minimum(1, filt(np.minimum(1, np.abs(voice) * 14), None, 2.2, 1).clip(0) * 1.5)
mus = bus['box'] * .50 + cut(conv(bus['box'], hall)) * .17 + bus['orch'] * .85 + cut(conv(bus['orch'], hall)) * .26 + bus['ghost'] * 1.4 + conv(bus['ghost'], far) * 1.3
fx = bus['fx'] * 1.5 + conv(bus['fx'], small) * .35 + cut(conv(bus['fx'], hall)) * .08
mix = mus * duck[:, None] + fx * (.35 + .65 * duck[:, None]) + v2 * 1.15 + conv(v2, small) * .07
mix -= mix.mean(0); T = np.arange(N) / SR; mix *= np.clip((C['total'] + .02 - T) / .7, 0, 1)[:, None]
mix *= 1.12; pk = np.abs(mix).max(1); need = np.minimum(1, .84 / np.maximum(pk, 1e-6)); w = int(.004 * SR)         # look-ahead limiter
g = need.copy()
for s in range(1, w, 12): g[:-s] = np.minimum(g[:-s], need[s:])
r = np.exp(-1 / (.12 * SR)); o = 1.; gg = np.empty(N)
for i in range(N): o = min(g[i], 1 - (1 - o) * r); gg[i] = o
mix *= gg[:, None]
pcm = (np.clip(mix, -1, 1)[:int(C['total'] * SR)] * 32767 + rng.random((int(C['total'] * SR), 2)) - .5).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', str(H / 'work/mix.flac')], input=pcm, check=True)
import re
def clock(t): return f'{int(t // 3600):02}:{int(t // 60) % 60:02}:{int(t) % 60:02},{int(round(t % 1 * 1000)) % 1000:03}'
txt = {k: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', v)).replace('H, G, C, JEPA', 'H-GC-JEPA') for k, v in TL['lines'].items()}
(H / 'film.srt').write_text('\n'.join(f'{i}\n{clock(a)} --> {clock(b)}\n{txt[k]}\n' for i, (k, a, b) in enumerate(spans, 1)), encoding='utf-8')
for k in bus: print(k, 'rms', np.sqrt((bus[k] ** 2).mean()).round(4), 'peak', np.abs(bus[k]).max().round(2))
if '--levels' in sys.argv:
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
    print('sec voice box orch fx music(ducked) mix gain')
    for s in range(0, int(C['total']), 2):
        q = slice(s * SR, (s + 2) * SR); print(s, *(f'{db(x[q]):6.1f}' for x in (voice * 1.15, bus['box'], bus['orch'], bus['fx'], mus * duck[:, None], mix)), f'{gg[q].min():.2f}')
