import wave, numpy as np, json, sys
info={}
for i in range(1,15):
    w=wave.open(f'work/l{i}.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768; w.close()
    hop=int(sr*.01); e=np.array([np.abs(x[k:k+hop]).max() for k in range(0,len(x),hop)])
    on=np.where(e>0.012)[0]; a=max(on[0]-3,0); b=min(on[-1]+8,len(e))
    seg=[];s=None
    for k in range(a,b):
        if e[k]>0.012:
            if s is None: s=k
            last=k
        elif s is not None and k-last>14:
            seg.append((round((s-a)/100,2),round((last-a)/100,2))); s=None
    if s is not None: seg.append((round((s-a)/100,2),round((last-a)/100,2)))
    y=x[a*hop:b*hop]
    o=wave.open(f'work/t{i}.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((y*32767).astype(np.int16).tobytes());o.close()
    info[f'l{i}']={'dur':len(y)/sr,'phrases':seg,'sr':sr}
json.dump(info,open('work/voice.json','w'))
for k,v in info.items(): print(k,round(v['dur'],2),v['phrases'])
print(sum(v['dur'] for v in info.values()))
