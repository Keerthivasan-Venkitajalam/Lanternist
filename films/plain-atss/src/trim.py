import numpy as np,wave,json,glob
out={}
for i in range(1,16):
    w=wave.open(f'audio/l{i:02d}.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)
    sr=w.getframerate();idx=np.nonzero(np.abs(a)>250)[0];s,e=max(0,idx[0]-200),min(len(a),idx[-1]+800)
    gaps=[];q=np.convolve(np.abs(a[s:e]),np.ones(800)/800,'same')<120
    d=np.diff(q.astype(int));ups=np.nonzero(d==1)[0];dn=np.nonzero(d==-1)[0]
    for u in ups:
        v=dn[dn>u]
        if len(v) and (v[0]-u)/sr>.15: gaps.append((round(u/sr,2),round(v[0]/sr,2)))
    out[f'l{i:02d}']={'s':s/sr,'dur':(e-s)/sr,'gaps':gaps}
    print(i,round((e-s)/sr,2),gaps)
json.dump(out,open('src/voice.json','w'))
print(sum(v['dur'] for v in out.values()))
