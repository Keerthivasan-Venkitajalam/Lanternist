"""Original score, effects and the voice, mixed to audio/mix.wav; writes film.srt."""
import numpy as np, wave, json, subprocess
SR=48000; DUR=85.0; N=int(SR*DUR)
rng=np.random.default_rng(5)
def buf(): return np.zeros((N,2))
def avg(x,n):  # centred moving average
    c=np.concatenate([[0],np.cumsum(x)]); i=np.arange(len(x))
    return (c[np.minimum(len(x),i+n//2)]-c[np.maximum(0,i-n//2)])/n
def add(b,x,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i>=N: return
    x=x[:N-i]
    l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
    if x.ndim==1: b[i:i+len(x),0]+=x*g*l*1.414; b[i:i+len(x),1]+=x*g*r*1.414
    else: b[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def hz(m): return 440*2**((m-69)/12)
def lp(x,fc):
    # smooth low pass by FFT shaping
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR); H=1/np.sqrt(1+(f/fc)**4)
    return np.fft.irfft(X*(H if x.ndim==1 else H[:,None]),len(x),axis=0)
def hp(x,fc): return x-lp(x,fc)
def bp(x,lo,hi): return hp(lp(x,hi),lo)
def env(n,a,r):
    e=np.ones(n); na=min(n,int(a*SR)); nr=min(n,int(r*SR))
    if na: e[:na]*=np.linspace(0,1,na)
    if nr: e[-nr:]*=np.linspace(1,0,nr)**1.5
    return e
def pluck(m,d=1.4,br=1.0):
    t=tt(d); f=hz(m)
    y=(np.sin(2*np.pi*f*t)*np.exp(-t*4.2)+.35*br*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*14)+.18*br*np.sin(2*np.pi*f*2*t)*np.exp(-t*8)+.06*br*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*30))
    return y*np.clip(t/.003,0,1)
def pad(notes,d,a=1.2,r=1.6,fc=1400):
    t=tt(d); y=np.zeros((len(t),2))
    for m in notes:
        f=hz(m)
        for k,det in enumerate((-0.11,0.0,0.12)):
            ff=f*2**(det/12); ph=rng.random()*6.28
            s=sum(np.sin(2*np.pi*ff*h*t+ph*h)/h**1.7 for h in range(1,7))
            y[:,k%2]+=s; 
            if k==1: y[:,0]+=s*.5
    y/=len(notes)*2.2
    return lp(y,fc)*env(len(t),a,r)[:,None]
def bass(m,d):
    t=tt(d); f=hz(m)
    return (np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*env(len(t),.012,.12)*np.exp(-t*.9)
def kick():
    t=tt(.4); f=46+80*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11)
def shaker():
    t=tt(.09); return hp(rng.normal(0,1,len(t)),6500)*np.exp(-t*55)*np.clip(t/.006,0,1)
def rim():
    t=tt(.12); return (bp(rng.normal(0,1,len(t)),1500,4000)*.6+np.sin(2*np.pi*820*t)*.5)*np.exp(-t*48)

music=buf(); drums=buf(); fx=buf()
BEAT=0.6
# chords: D  Bm  G  A   (two bars each = 4.8 s)
CH=[([50,57,62,66,69],38),([47,54,59,62,66],35),([43,55,59,62,67],31),([45,52,57,61,64],33)]
# opening: held low D, three wooden notes on the three words
add(music,pad([38,50,57,64],9.0,3.5,2.0,700),0,.5)
for t,m in ((1.35,69),(3.4,74),(4.58,78),(5.66,81)): add(music,pluck(m,2.2),t,.17,(m-76)/14)
add(music,pad([43,55,59,62,69],5.2,1.8,1.0,1300),7.4,.55)
add(music,pad([45,57,61,64,71],3.6,1.0,.8,2200),11.6,.6)
# theme from the title on
def theme(t0,t1,level=1.0,full=True,drum=True):
    t=t0; i=0
    while t<t1-0.05:
        c,b=CH[i%4]; d=min(4.8,t1-t)
        add(music,pad(c,d+.6,.25,.7,1500),t,.38*level)
        pat=[0,2,3,4,2,3,1,3, 4,3,2,4,1,3,2,3]
        for k in range(int(d/(BEAT/2)+1e-6)):
            m=c[pat[k%16]]+12
            acc=1.0 if k%4==0 else .65
            add(music,pluck(m,1.1,acc),t+k*BEAT/2,.085*level*acc,.35 if k%2 else -.35)
        for k in range(int(d/BEAT+1e-6)):
            tk=t+k*BEAT
            if k%4 in (0,) : add(music,bass(b,1.1),tk,.22*level)
            if k%8 in (3,6): add(music,bass(b+12 if k%8==6 else b,.5),tk+BEAT/2,.13*level)
            if drum:
                if k%2==0: add(drums,kick(),tk,.30*level)
                elif full: add(drums,rim(),tk,.10*level,.1)
                add(drums,shaker(),tk+BEAT/2,.07*level,.3); 
                if full: add(drums,shaker(),tk+BEAT*.75,.035*level,-.3); add(drums,shaker(),tk+BEAT*.25,.035*level,.3)
        t+=d; i+=1
# title hit
add(music,pad([38,50,62,66,69,76],4.2,.02,2.0,3000),14.4,.6)
for k,m in enumerate((62,69,74,78,81,86)): add(music,pluck(m,2.4),14.4+k*.09,.12,(k-2.5)/4)
theme(18.0,25.9,.75,False,True)
theme(25.9,43.8,1.0,True,True)
# the other robot: a low pulse that stops at the edge
add(music,pad([35,47,50,53],4.4,.6,.15,600),43.6,.55)
for k in range(7): add(drums,kick(),43.9+k*.6,.28); add(music,bass(35,.35),43.9+k*.6+.3,.14)
# after the fall
add(music,pad([38,45,57],4.0,1.4,1.0,600),49.9,.4)
add(music,pad([38,50,57,62,66,73],6.4,.08,2.4,2600),51.95,.62)
for k,m in enumerate((74,78,81,86)): add(music,pluck(m,3.0),52.0+k*.16,.11,(k-1.5)/3)
theme(57.8,63.4,.7,False,True)
add(music,pad([45,57,61,64],2.6,.2,.8,1600),63.2,.4)
theme(65.7,76.6,1.0,True,True)
add(music,pad([38,50,57,62,66,69,76],8.4,.03,4.0,2600),76.8,.72)
add(music,bass(26,3.5),76.8,.3); add(drums,kick(),76.8,.45)
for k,m in enumerate((62,66,69,74,78,81,86)): add(music,pluck(m,3.0),76.8+k*.11,.12,(k-3)/4)
for t,m in ((78.9,81),(79.5,78),(80.1,86),(81.3,74),(82.5,81)): add(music,pluck(m,3.0),t,.09)

# ---- effects
def noise(d): return rng.normal(0,1,int(d*SR))
# a canteen emptying: murmur and cutlery
d=11.0; n=noise(d); mur=bp(n,220,900)
mod=np.interp(tt(d),np.arange(0,d+.2,.18),rng.random(len(np.arange(0,d+.2,.18))))
add(fx,mur*(.4+mod)*env(len(mur),.8,5.5),0,.05)
def clink(f,d=.6):
    t=tt(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*i)) for i,k in enumerate((1,1.47,2.09,2.56)))/3
for t,f,p in ((.35,2300,-.6),(.52,2750,-.55),(2.1,3100,.6),(2.9,1900,.4),(4.2,2600,-.3),(6.4,2200,.7),(7.0,3400,-.7)): add(fx,clink(f),t,.045,p)
def whoosh(d,lo,hi,up=True):
    t=tt(d); n=noise(d); k=t/d; a=bp(n,lo,lo*2.2); b=bp(n,hi*.6,hi)
    m=k if up else 1-k
    return (a*(1-m)+b*m)*np.sin(np.pi*k)**2
for t,g in ((3.22,.10),(4.4,.09),(5.48,.09),(25.7,.12),(30.4,.10),(38.2,.10),(43.6,.08),(57.6,.08)): add(fx,whoosh(.4,300,5000),t,g)
add(fx,whoosh(2.6,200,3000),7.6,.16)
def boom(d=2.2,f0=70):
    t=tt(d); f=30+f0*np.exp(-t*5); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2)*np.clip(t/.004,0,1)
add(fx,boom(),11.75,.4); add(fx,whoosh(1.6,2500,11000),11.5,.07); add(fx,boom(2.5,90),14.4,.45)
# edge sensors answering
for i,(t,m) in enumerate(((21.33,81),(21.82,83),(21.9,85),(22.67,86),(23.5,88),(24.3,90))):
    x=tt(.16); add(fx,np.sin(2*np.pi*hz(m)*x)*env(len(x),.003,.12),t,.11,-.2+i*.08)
for k,m in enumerate((86,90,93)): add(fx,pluck(m,1.2),24.55+k*.08,.14)
# motors, following what the wheels really did
run=json.load(open('src/data/run.json')); P=np.array(run['path'])
dl=np.zeros(len(P)); dr=dl.copy()
for i in range(1,len(P)):
    a,b=P[i-1],P[i]; f=(b[1]-a[1])*np.cos(a[3])+(b[2]-a[2])*np.sin(a[3]); q=(b[3]-a[3])*.095
    dl[i]=f-q; dr[i]=f+q
v=(np.abs(dl)+np.abs(dr))/2/0.1
def keyt(t,K): return np.interp(t,[k[0] for k in K],[k[1] for k in K])
SEG=[([(18,0),(19.2,1.4),(25.9,12.4)],1.0),([(25.9,41),(30.6,69.5)],.45),([(30.6,26),(32.2,27.6),(36.2,29.4),(38.4,31.4)],.8),
     ([(38.4,184.2),(43.8,195)],.8),([(50,45.7),(53,47.9),(54.8,48.05),(57.8,50.6)],1.0),([(57.8,232.6),(61.2,237.4),(63.6,240.6),(65.7,242.4)],.9)]
speed=np.zeros(N); tax=np.arange(N)/SR
for K,g in SEG:
    a,b=K[0][0],K[-1][0]; m=(tax>=a)&(tax<b)
    speed[m]=np.interp(keyt(tax[m],K),P[:,0],v)*g
speed[(tax>=43.9)&(tax<47.85)]=.2
speed=avg(speed,2400)
s=np.clip(speed/.22,0,1.2)
ph=2*np.pi*np.cumsum(95+150*s)/SR
motor=(np.sin(ph)+.5*np.sin(2*ph)+.35*np.sin(3.02*ph)+.2*np.sin(7.1*ph))+.6*np.sin(ph*11.3)*.3
motor=lp(motor+hp(rng.normal(0,.35,N),1800),2600)*np.clip(s*1.6,0,1)
add(fx,motor,0,.028)
# vision
add(fx,whoosh(1.4,1200,9000),31.7,.08)
for i,t in enumerate(np.arange(32.0,38.0,.3)):
    x=tt(.04); add(fx,np.sin(2*np.pi*hz(93+[0,4,7,2][i%4])*x)*env(len(x),.002,.03),t,.032,.5)
# phone
add(fx,pluck(88,1.2),40.2,.14,.5); add(fx,pluck(93,1.4),40.32,.14,.5)
for j in range(4): x=tt(.03); add(fx,rim()[:len(x)],40.62+j*.28,.09,.5)
# the fall
x=tt(1.6); f=900*np.exp(-x*1.5)+90
add(fx,np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(x),.1,.5),47.85,.07); add(fx,whoosh(1.7,250,2500,False),47.75,.22)
def crash():
    t=tt(1.3); y=bp(noise(1.3),150,3500)*np.exp(-t*7)
    for f,d in ((310,5),(587,7),(1240,9),(2110,12),(3300,14)): y+=np.sin(2*np.pi*f*t+rng.random()*6)*np.exp(-t*d)*.25
    return y+boom(1.3,80)*1.2
cr=lp(crash(),2600); add(fx,cr,49.35,.22)
for dt,g in ((.17,.09),(.31,.05),(.5,.03)): add(fx,cr,49.35+dt,g,.3)
add(fx,boom(2.6,60),51.95,.4)
# dock
def click(f=900):
    t=tt(.08); return (bp(noise(.08),f,f*5)+np.sin(2*np.pi*f*t))*np.exp(-t*90)
add(fx,click(700),61.15,.28,.3); add(fx,click(1100),61.24,.18,.3)
x=tt(.9); add(fx,np.sin(2*np.pi*np.cumsum(420+60*np.sin(x*40))/SR)*env(len(x),.05,.1),61.5,.025)
for i in range(90):
    t=62.15+rng.random()**1.4*1.25; add(fx,click(2200+rng.random()*3000),t,.02+rng.random()*.03,rng.uniform(-.5,.3))
for b in (63.62,64.02):
    x=tt(.2); add(fx,np.sign(np.sin(2*np.pi*2350*x))*.5*env(len(x),.004,.01)+np.sin(2*np.pi*2350*x)*.5*env(len(x),.004,.01),b,.11)
# apart and together
add(fx,whoosh(2.4,200,6000),66.2,.16); add(fx,boom(1.8,60),66.35,.25)
for t in (68.3,68.8,69.3,69.8): add(fx,click(1600),t,.13,.4); add(fx,pluck(93,.6),t,.05,.4)
add(fx,whoosh(2.2,200,6000,False),74.6,.15)
for i in range(14): add(fx,click(900+i*120),74.9+(i/14)**.8*1.55,.10,rng.uniform(-.5,.5))
add(fx,click(420),76.5,.4); add(fx,boom(1.6,70),76.5,.28)

# ---- reverb
def verb(x,d=2.2,decay=3.2):
    n=int(d*SR); t=np.arange(n)/SR; out=np.zeros_like(x)
    for c in range(2):
        ir=lp(rng.normal(0,1,n),6000)*np.exp(-t*decay); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum())
        L=1<<int(np.ceil(np.log2(len(x)+n)))
        out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],L)*np.fft.rfft(ir,L),L)[:len(x)]
    return out
music=music+verb(music)*.35; fx=fx+verb(fx)*.22; drums=drums+verb(drums,1.0,6)*.12

# ---- voice
lines=dict(l.rstrip('\n').split('\t') for l in open('src/lines.tsv',encoding='utf-8'))
V=json.load(open('src/voice.json'))
AT={'l01':1.35,'l02':3.4,'l03':8.4,'l04':11.8,'l05':15.3,'l06':18.4,'l07':26.2,'l08':31.0,'l09':39.0,'l10':44.6,'l11':51.0,'l12':58.4,'l13':66.2,'l14':71.2,'l15':77.6}
voice=np.zeros(N)
for k,t in AT.items():
    v=V[k]
    raw=subprocess.run(['ffmpeg','-v','error','-ss',f"{v['s']}",'-t',f"{v['dur']}",'-i',f'audio/{k}.wav','-af',
        'aresample=48000,highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=420:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1:g=2.5,aexciter=amount=1.6:drive=5:freq=5200,deesser=i=0.25,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2','-f','f32le','-ac','1','-'],capture_output=True,check=True).stdout
    a=np.frombuffer(raw,np.float32).astype(float)
    a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.13
    a*=env(len(a),.01,.04)
    i=int(t*SR); voice[i:i+len(a)]+=a[:N-i]
vs=np.stack([voice,voice],1); vs=vs+verb(vs,.7,7)*.07
# duck the rest under the voice
e=avg(np.abs(voice),4800); duck=np.clip(e/.03,0,1)
duck=avg(duck,14400)
mix=music*(1-.55*duck)[:,None]*.9+drums*(1-.45*duck)[:,None]*.75+fx*(1-.25*duck)[:,None]+vs
# the held breath around the fall
gate=np.interp(tax,[0,47.6,47.9,49.8,50.3,84,85],[1,1,1,1,1,1,0])
mg=np.interp(tax,[0,47.5,47.9,49.8,50.2,85],[1,1,0,0,1,1])
mix=(mix-(music*.9+drums*.75)*(1-.55*duck)[:,None]*(1-mg)[:,None])*gate[:,None]
mix=np.tanh(mix*1.1)/1.1
mix/=max(1,np.abs(mix).max()/.95)
w=wave.open('audio/mix_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-v','error','-i','audio/mix_raw.wav','-af','loudnorm=I=-15:TP=-1.2:LRA=11','-ar','48000','audio/mix.wav'],check=True)
def ts(t): ms=int(round(t*1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
with open('film.srt','w',encoding='utf-8') as f:
    for n,(k,t) in enumerate(AT.items(),1):
        f.write(f"{n}\n{ts(t)} --> {ts(t+V[k]['dur'])}\n{lines[k].replace('A T S S','ATSS')}\n\n")
ends=[(k,t,round(t+V[k]['dur'],2)) for k,t in AT.items()]
assert all(ends[i][2]<=ends[i+1][1] for i in range(len(ends)-1)),ends
print('ok',ends)
