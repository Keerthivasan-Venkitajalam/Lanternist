"""One clock for picture and sound. Writes timeline.json, read by film.js and score.py.

Every step of every "play" is a line the real program really visits (data.json, from work/data.mjs)."""
import json, math
from pathlib import Path
H = Path(__file__).parent
D = json.loads((H / 'data.json').read_text())
B = 0.56                                   # one beat; the loop's three lines are its triplet
good = {tuple(c): s['s'] for c, s in zip(D['calls'], D['seqGood'])}
bug = {tuple(c): s['s'] for c, s in zip(D['calls'], D['seqBug'])}
one = {tuple(c): s[0] for c, s in zip(D['calls'], D['edits'][0]['run'])}
two = {tuple(c): s[0] for c, s in zip(D['calls'], D['edits'][1]['run'])}
assert two == good

def play(id, roll, call, seq, t0, times=None):
    st, beat = [], 0.0
    for k, ch in enumerate(seq):
        b = k / 3                          # 123 | 453 | 453 | … | 6
        st.append([round(t0 + b * B, 4) if times is None else times[k], int(ch), round(b, 4)])
    land = [s[0] for s in st if s[1] == 5]
    return dict(id=id, roll=roll, call=list(call), t0=t0, steps=st, land=land)

P = [play('A', 'good', (10, 0), good[10, 0], 1.0),
     play('B', 'good', (10, 0), good[10, 0], 12.5),
     play('C', 'bug', (10, 0), bug[10, 0], 27.7)]

# The call that never ends: 2.6 s at the normal pace, then ever faster until someone stops it.
T0, STOP = 39.7, 48.9
hold, k = 3.2, 0.80
def beats(t):
    u = t - T0
    if u <= hold: return u / B
    return (hold + (math.exp(k * (u - hold)) - 1) / k) / B
def when(b):
    s = b * B
    return T0 + (s if s <= hold else hold + math.log(1 + (s - hold) * k) / k)
st, i = [], 0
while True:
    b = i / 3; t = when(b)
    if t > STOP: break
    st.append([round(t, 5), [1, 2, 3][i] if i < 3 else [4, 5, 3][i % 3], round(b, 4)]); i += 1
P.append(dict(id='X', roll='endless', call=[0, -4], t0=T0, steps=st, land=[s[0] for s in st if s[1] == 5], hold=hold, k=k, stop=STOP))
P += [play('D', 'one', (0, -4), one[0, -4], 76.3),
      play('E', 'two', (10, 0), two[10, 0], 83.1),
      play('F', 'two', (0, -4), two[0, -4], 91.2),
      play('Z', 'two', (3, 5), good[3, 5], 112.9, [112.9, 113.4, 113.95, 114.6, 115.25, 116.05, 117.5])]

V = dict(v01=1.8, v02=4.2, v03=8.1, v04=19.1, v05=22.4, v06=26.3, v07=34.9, v08=38.1, v09=43.3,
         v10=50.4, v11=54.9, v12=60.7, v13=66.0, v14=68.4, v15=75.1, v16=77.9, v17=81.9, v18=89.7, v19=92.2,
         v20=94.7, v21=96.4, v22=100.3, v23=104.9, v24=109.0, v25=113.2, v26=115.5)
C = dict(open=0, wide=7.8, wrong=22.1, flip=25.9, clear=37.7, slam=STOP, rolls=50.1, hush=59.9, order=68.2, front=73.8,
         guess1=74.2, land1=74.9, out1=80.9, land2=81.7, trees2=82.0, clear2=90.1, stats=94.5,
         red0=102.6, red1=104.4, gold0=107.3, gold1=108.4, end=112.5, total=119.6)
C['trees'] = 8.3
out = dict(beat=B, plays=P, voice=V, cue=C, lines=dict(json.loads((H / 'work/voice.json').read_text(encoding='utf-8'))))
(H / 'timeline.json').write_text(json.dumps(out))
for p in P: print(p['id'], p['call'], len(p['steps']), 'steps', 'guards', len(p['land']), 'from', p['t0'], 'to', p['steps'][-1][0])
print('fastest', 1 / (st[-1][0] - st[-2][0]), 'steps/s')
