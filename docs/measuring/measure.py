import subprocess,sys,json,re,numpy as np
B='C:/Users/keert/Downloads/'
F={'wicket':('wicketgate/promo/linkedin/wicketgate.mp4',1080,1350),'vault':('fhe-vault-audit/promo/film/vaultlint.mp4',1080,1350),'hgc':('hgc-jepa/promo/film/hgc-jepa.mp4',1200,900),'vercel':('project-root/promo/film/critwall.mp4',1920,1080),'doll':('project-root/promo/film/doll-house/critwall.mp4',1920,1080),'first':('project-root/promo/film/first-cut/critwall.mp4',1080,1080)}
def ff(*a): return subprocess.run(['ffmpeg','-v','error',*a],stdout=subprocess.PIPE,stdin=subprocess.DEVNULL).stdout
for n,(p,w,h) in F.items():
    p=B+p; W=320; H=int(round(h*W/w/2)*2)
    x=np.frombuffer(ff('-i',p,'-vf',f'fps=6,scale={W}:{H}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'),np.uint8).reshape(-1,H,W,3).astype(np.float32)/255
    L=x@np.array([.2126,.7152,.0722],np.float32); N=len(x)
    d=np.abs(np.diff(L,axis=0)).mean((1,2))
    # still: change below 0.001; longest still run
    run=best=0
    for v in d:
        run=run+1 if v<0.0008 else 0; best=max(best,run)
    # cuts: spike vs neighbours
    med=np.array([np.median(np.r_[d[max(0,i-4):i],d[i+1:i+5]]) for i in range(len(d))])
    cuts=[i for i in range(len(d)) if d[i]>.05 and d[i]>4*med[i]+.01]
    hh=[]
    for i in range(len(d)):
        a=np.histogram(L[i],32,(0,1))[0]/L[i].size;b=np.histogram(L[i+1],32,(0,1))[0]/L[i].size;hh.append(np.abs(a-b).sum()/2)
    hc=[i for i in range(len(hh)) if hh[i]>.35]
    s=x[::3]; l=L[::3]
    sat=(s.max(3)-s.min(3)); 
    gx=np.abs(np.diff(l,axis=2))[:,:-1,:]; gy=np.abs(np.diff(l,axis=1))[:,:,:-1]; e=(gx+gy)>.06
    # flat share: 16x16 tiles w/o edges
    T=16; hh2,ww2=(e.shape[1]//T)*T,(e.shape[2]//T)*T
    tiles=e[:,:hh2,:ww2].reshape(len(e),hh2//T,T,ww2//T,T).mean((2,4)); flat=(tiles<.01).mean((1,2)); busy=(tiles>.15).mean((1,2))
    # colours: coarse 4-bit->hue families for whole film
    q=(s[::2].reshape(-1,3)*7.99).astype(int); u,c=np.unique(q[:,0]*64+q[:,1]*8+q[:,2],return_counts=True); c=c/c.sum(); n90=(np.sort(c)[::-1].cumsum()<.9).sum()+1
    mx=s.max(3);mn=s.min(3);hueful=(mx-mn)>.18
    r,g,b=s[...,0][hueful],s[...,1][hueful],s[...,2][hueful]; m=np.maximum.reduce([r,g,b]);dd=m-np.minimum.reduce([r,g,b])
    hue=np.where(m==r,((g-b)/dd)%6,np.where(m==g,(b-r)/dd+2,(r-g)/dd+4))*30/3*6/6 if len(r) else np.array([])
    hist=np.histogram(hue,12,(0,60))[0]/max(1,len(hue))
    p95=np.percentile(l,99,axis=(1,2)); p5=np.percentile(l,1,axis=(1,2)); 
    blank=(e.mean((1,2))<.004)
    tb=[round(i/2,1) for i in np.where(blank)[0]]
    print('##',n,'dur',round(N/6,1)); print(' luma mean %.3f sd over time %.3f range %.2f-%.2f; contrast p99-p1 med %.2f'%(l.mean(),l.mean((1,2)).std(),l.mean((1,2)).min(),l.mean((1,2)).max(),np.median(p95-p5)))
    print(' sat mean %.3f hueful share %.2f hues>8%%: %d hist12 %s n90colours(512) %d'%(sat.mean(),hueful.mean(),(hist>.08).sum(),np.round(hist,2).tolist(),n90))
    print(' motion mean %.4f med %.4f p90 %.4f still share(<.0008) %.2f longest still %.1fs'%(d.mean(),np.median(d),np.percentile(d,90),(d<.0008).mean(),best/6))
    print(' diffcuts',len(cuts),[round(i/6,1) for i in cuts][:30],'| histcuts',len(hc),[round(i/6,1) for i in hc][:30])
    print(' flat share med %.2f (p10 %.2f p90 %.2f) busy med %.3f p90 %.3f edge med %.3f'%(np.median(flat),*np.percentile(flat,[10,90]),np.median(busy),np.percentile(busy,90),np.median(e.mean((1,2)))))
    print(' near blank',len(tb)/2,'s at',tb[:40])
    # first and last frame
    print(' first frame luma %.2f edge %.3f'%(l[0].mean(),e[0].mean()))
    # composition distance between 5 s apart frames
    k=[np.abs(L[i]-L[i+30]).mean() for i in range(0,N-30,6)]; print(' change over 5 s med %.3f p10 %.3f'%(np.median(k),np.percentile(k,10)))
    a=np.frombuffer(ff('-i',p,'-vn','-ac','1','-ar','16000','-f','f32le','-'),np.float32); st=np.frombuffer(ff('-i',p,'-vn','-ac','2','-ar','16000','-f','f32le','-'),np.float32).reshape(-1,2)
    fr=a[:len(a)//320*320].reshape(-1,320); db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-6)
    sp=np.abs(np.fft.rfft(a[:len(a)//1024*1024].reshape(-1,1024)*np.hanning(1024),axis=1)); fq=np.fft.rfftfreq(1024,1/16000); cen=(sp*fq).sum(1)/(sp.sum(1)+1e-9)
    fl=np.maximum(0,np.diff(np.log1p(100*sp),axis=0)).mean(1); th=np.median(fl)*1.8; on=((fl[1:-1]>th)&(fl[1:-1]>=fl[:-2])&(fl[1:-1]>fl[2:])).sum()
    side=np.sqrt(((st[:,0]-st[:,1])**2).mean())/np.sqrt(((st[:,0]+st[:,1])**2).mean())
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,stdin=subprocess.DEVNULL).stderr.decode(); o=o[o.rfind('Summary'):]
    g=lambda k:re.search(k+r':\s+(-?[\d.]+)',o).group(1)
    print(' audio I %s LRA %s TP %s | rms dB p10 %.0f p50 %.0f p90 %.0f | silent(<-50) %.2f | centroid med %.0f | onsets/s %.2f | side/mid %.2f'%(g('I'),g('LRA'),g('Peak'),*np.percentile(db,[10,50,90]),(db<-50).mean(),np.median(cen),on/(len(a)/16000),side))
