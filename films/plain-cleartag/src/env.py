# Trims each voice clip to its speech (rewrites word times to match) and writes loudness envelopes for the picture.
import wave, json, numpy as np, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
S = json.load(open('src/script.json')); TL = json.load(open('src/timeline.json'))
W = json.load(open('voice/words.json', encoding='utf-8-sig'))
env = {'dur': {}, 'reader': [0.0] * int(TL['end'] * 100), 'head': {}}
for x in S:
    i = x['id']; w = wave.open(f'voice/{i}.wav'); r = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    on = np.where(np.abs(a) > 0.01)[0]; head = max(0, on[0] - int(0.02 * r)); tail = min(len(a), on[-1] + int(0.08 * r))
    d = (tail - head) / r
    if i in TL['cut']: d = min(d, TL['cut'][i])
    env['dur'][i] = d; env['head'][i] = head / r
    for c in W[i]: c[0] = max(0, c[0] - head / r)
    if x['who'] == 'reader':
        seg = a[head:head + int(d * r)]; hop = r // 100
        for k in range(len(seg) // hop):
            j = int(TL['at'][i] * 100) + k
            env['reader'][j] = round(float(min(1, np.sqrt(np.mean(seg[k*hop:(k+1)*hop]**2)) * 5)), 3)
json.dump(env, open('voice/env.json', 'w'))
json.dump(W, open('voice/words-trimmed.json', 'w'))
prev = 0
for i, t in sorted(TL['at'].items(), key=lambda kv: kv[1]):
    print(i, t, round(t + env['dur'][i], 2), 'OVERLAP' if t < prev else '')
    prev = t + env['dur'][i]
