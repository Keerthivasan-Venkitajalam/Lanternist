import subprocess,json,re,numpy as np
exec(open('C:/Users/keert/AppData/Local/Temp/claude/s/098155772328/scratchpad/craft/measure.py').read().split('for n,(p,w,h)')[0])
cues=json.load(open('C:/Users/keert/AppData/Local/Temp/claude/s/098155772328/scratchpad/craft/cues.json'))
# scene set-ups: cluster 1 fps thumbs (32x32 rgb) greedily; edge-free frames; low information
for n,(p,w,h) in F.items():
    x=np.frombuffer(ff('-i',B+p,'-vf','fps=2,scale=32:32:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'),np.uint8).reshape(-1,32,32,3).astype(np.float32)/255
    reps=[];cnt=[]
    for f in x:
        d=[np.abs(f-r).mean() for r in reps]
        if d and min(d)<.09: cnt[int(np.argmin(d))]+=1
        else: reps.append(f);cnt.append(1)
    bg=[np.median(f.reshape(-1,3),0) for f in x]; bgr=[]
    for b in bg:
        if not any(np.abs(b-r).sum()<.35 for r in bgr): bgr.append(b)
    # horizontal thirds: where is the detail
    X=np.frombuffer(ff('-i',B+p,'-vf','fps=1,scale=480:-2:flags=area','-pix_fmt','gray','-f','rawvideo','-'),np.uint8); H=int(round(h*480/w/2)*2); X=X.reshape(-1,H,480).astype(np.float32)/255
    g=np.abs(np.diff(X,axis=2))[:,1:,:]+np.abs(np.diff(X,axis=1))[:,:,1:]
    # fine texture ratio: small-scale detail share
    low=X[:,:H//4*4,:].reshape(len(X),H//4,4,120,4).mean((2,4)); fine=np.abs(X[:,:H//4*4,:]-np.repeat(np.repeat(low,4,1),4,2)).mean((1,2)); 
    print(n,'setups',len(reps),'per min %.1f'%(len(reps)/len(x)*120),'biggest setup share %.2f'%(max(cnt)/len(x)),'median-bg colours',len(bgr),'fine detail med %.4f p90 %.4f'%(np.median(fine),np.percentile(fine,90)))
    if n in cues:
        a=np.frombuffer(ff('-i',B+p,'-vn','-ac','1','-ar','16000','-f','f32le','-'),np.float32); m=np.zeros(len(a),bool)
        for s,e in cues[n]: m[int(s*16000):int(e*16000)]=1
        t=lambda k:20*np.log10(np.sqrt((a[k]**2).mean())+1e-9)
        print('   rms speech %.1f gaps %.1f diff %.1f'%(t(m),t(~m),t(m)-t(~m)))
for n,p in {'wicket nv':'wicketgate/promo/linkedin/wicketgate-no-voice.mp4','vault nv':'fhe-vault-audit/promo/film/vaultlint-no-voice.mp4','hgc nv':'hgc-jepa/promo/film/hgc-jepa-no-voice.mp4','vercel bed':'project-root/promo/film/build/sound.wav','vercel voice':'project-root/promo/film/build/voice.wav'}.items():
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',B+p,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,stdin=subprocess.DEVNULL).stderr.decode(); o=o[o.rfind('Summary'):]
    print(n,re.findall(r'(?:I|LRA|Peak):\s+-?[\d.]+',o))
