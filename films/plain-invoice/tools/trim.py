"""Cuts the silence off each spoken line and records its length."""
import numpy as np, subprocess, glob, os, json
d = {}
for f in sorted(glob.glob('work/vo48/*.wav')):
    x = np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-']), np.float32)
    n = 480; e = np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, len(x)-n, n)])
    on = np.where(e > 0.006)[0]; a = max(0, on[0]*n - 960); b = min(len(x), (on[-1]+1)*n + 2400)
    k = os.path.basename(f)[:-4]
    np.save(f'work/vo48/{k}.npy', x[a:b]); d[k] = round((b-a)/48000, 3)
json.dump(d, open('work/vo48/dur.json','w')); print(d, round(sum(d.values()),1))
