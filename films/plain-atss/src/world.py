"""Paint the film's canteen table in the layout sim.cpp reads, plus high-resolution textures for the renderer."""
import numpy as np, cv2, json
r=np.random.default_rng(11)
W,H,PXS,HI=1.40,0.86,480.0,2000
w,h=int(W*HI),int(H*HI)
def noise(sx,sy,seed):
    g=np.random.default_rng(seed).random((max(2,int(h/sy)),max(2,int(w/sx)))).astype(np.float32)
    return cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)
# warm wood planks
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
plank=(yy//(0.172*HI)).astype(int)
off=np.random.default_rng(3).random(16)
warp=(noise(500,90,5)-.5)*70+(noise(90,30,6)-.5)*9
grain=(noise(900,5,7)-.5)*.9+(noise(260,2.2,8)-.5)*.6+(noise(1500,22,9)-.5)*1.2
rings=np.sin((yy+warp+off[plank]*900)/13.0+noise(700,60,10)*9)
tone=1+grain*.17+rings*.035+(off[(plank*5+3)%16]-.5)*.22+(noise(2,2,12)-.5)*.07
base=np.array([128,90,58],np.float32)
tab=base[None,None,:]*tone[...,None]
seam=(np.abs((yy%(0.172*HI))-1.5)<1.6)
tab[seam]*=.62
tab=np.clip(tab,0,255).astype(np.float32)
clean=tab.copy()
def blob(cx,cy,rad,irr,seed):
    g=np.random.default_rng(seed); a=np.linspace(0,2*np.pi,90,endpoint=False)
    k=1+sum(g.normal(0,irr/n**.8)*np.sin(n*a+g.random()*6) for n in range(2,11))
    p=np.stack([cx*HI+np.cos(a)*rad*HI*k,cy*HI+np.sin(a)*rad*HI*k],1)
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[p.astype(np.int32)],255,cv2.LINE_AA);return m.astype(np.float32)/255
dirty=clean.copy(); mask=np.zeros((h,w),np.uint8); gloss=np.zeros((h,w),np.float32)
def spill(alpha,col,opac,cls=2,gl=1.0):
    global dirty
    a=cv2.GaussianBlur(alpha,(0,0),1.2)
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,3)/HI*1000
    th=1-np.exp(-d/3.0)
    tex=1+(noise(14,14,int(col[0]))-.5)*.22+(noise(4,4,int(col[1])+2)-.5)*.12
    c=np.array(col,np.float32)*(tex*(0.86+.2*th))[...,None]
    o=(a*opac*(0.72+0.28*th))[...,None]
    dirty=dirty*(1-o)+c*o
    mask[a>.28]=cls; np.maximum(gloss,a*gl*(.55+.45*th),out=gloss)
def splat(cx,cy,rad,col,opac,seed,n=26,spread=2.6):
    g=np.random.default_rng(seed); a=blob(cx,cy,rad,.16,seed)
    for i in range(n):
        t=g.random()*6.28; q=rad*(1.05+g.random()**1.8*spread)
        a=np.maximum(a,blob(cx+np.cos(t)*q,cy+np.sin(t)*q,rad*.16*g.random()+.0022,.1,seed+i+1))
    spill(a,col,opac)
# spills: sambar/dal, mint chutney, chai ring and drops, curry smear
splat(.63,.30,.042,(226,160,24),.95,21)
splat(1.18,.23,.022,(86,128,38),.93,51,14)
ring=np.zeros((h,w),np.uint8)
cv2.ellipse(ring,(int(.47*HI),int(.66*HI)),(int(.034*HI),int(.034*HI)),0,20,335,255,int(.0065*HI),cv2.LINE_AA)
cv2.ellipse(ring,(int(.505*HI),int(.69*HI)),(int(.034*HI),int(.033*HI)),0,150,290,190,int(.004*HI),cv2.LINE_AA)
ra=ring.astype(np.float32)/255*(0.7+.6*noise(22,22,77))
spill(np.clip(ra,0,1),(104,56,24),.92,2,.3)
splat(.535,.615,.009,(142,86,40),.85,61,8,3)
gloss[int(.55*HI):int(.75*HI),int(.4*HI):int(.6*HI)]*=.35
sm=np.zeros((h,w),np.uint8)
pts=(np.array([[.92,.64],[.955,.66],[.99,.655],[1.03,.675],[1.06,.665]])*HI).astype(np.int32)
for i in range(len(pts)-1): cv2.line(sm,tuple(pts[i]),tuple(pts[i+1]),255,int((.022-i*.003)*HI),cv2.LINE_AA)
spill(sm.astype(np.float32)/255*np.clip(noise(30,9,88)*1.5+.15,0,1),(168,62,20),.9)
# grains and crumbs: drawn flat for the simulator, placed as solids by the renderer
grains=[]
def cluster(cx,cy,s,n,kind):
    for i in range(n):
        x=cx+r.normal(0,s);y=cy+r.normal(0,s*.75)
        if .02<x<W-.02 and .02<y<H-.02: grains.append([round(float(x),4),round(float(y),4),int(kind),round(float(r.random()*6.28),2),round(float(r.uniform(.8,1.25)),2)])
for c in [(.40,.43,.028,130),(.72,.56,.035,120),(.86,.19,.030,90),(.30,.70,.028,80),(1.22,.52,.030,70),(.60,.74,.022,45),(1.02,.38,.04,45)]:
    cluster(*c,0)
for c in [(.74,.54,.05,40),(.40,.46,.05,35),(1.15,.70,.035,55),(.55,.20,.035,40)]: cluster(*c,1)   # papad / bread crumbs
for c in [(.70,.58,.05,30),(.42,.42,.04,26),(.88,.22,.05,30)]: cluster(*c,2)                        # mustard seeds
cluster(.34,.66,.04,14,3); cluster(1.2,.5,.04,12,3)                                              # curry leaves
simdirty=dirty.copy(); gm=np.zeros((h,w),np.uint8)
COL=[(240,236,220),(222,178,104),(38,28,22),(62,108,38)]
for x,y,k,a,s in grains:
    ax=[(.0042,.0016),(.0036,.0028),(.0017,.0017),(.0075,.0030)][k]
    el=lambda img,col:cv2.ellipse(img,(int(x*HI*16),int(y*HI*16)),(int(ax[0]*s*HI*16),int(ax[1]*s*HI*16)),a*57.3,0,360,col,-1,cv2.LINE_AA,4)
    el(simdirty,COL[k]); el(gm,255)
mask[(gm>90)&(mask==0)]=1
# tissue
tx,ty=1.02,.60
def tissue(img):
    p=(np.array([[-.045,-.028],[.012,-.046],[.048,-.012],[.028,.036],[-.018,.044],[-.05,.012]])+[tx-.12,ty+.12])*HI
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[p.astype(np.int32)],255,cv2.LINE_AA)
    sh=cv2.GaussianBlur(m,(0,0),7).astype(np.float32)/255
    img*=1-.35*np.roll(sh,(10,10),(0,1))[...,None]*(1-m[...,None]/255)
    a=(m/255.0)[...,None];v=(235+(noise(45,45,91)-.5)*70)[...,None]*np.array([1,.99,.96])
    return img*(1-a)+v*a
items=[  # kind x y r z side top   (0 tumbler, 1 bowl, 2 tissue, 3 plate)
 [3,1.17,.62,.100,.016,196,198,202,190,190,195],
 [0,.80,.40,.034,.105,196,198,202,170,115,70],
 [0,1.04,.14,.034,.105,190,193,198,150,150,156],
 [1,.52,.52,.056,.046,196,198,202,240,207,115],
 [2,tx-.12,ty+.12,.050,0,0,0,0,0,0,0]]
clean_sim=tissue(clean.copy()); simdirty=tissue(simdirty)
# light over the table as the camera of the robot sees it
def u8(a): return np.clip(a,0,255).astype(np.uint8)
ws,hs=int(W*PXS),int(H*PXS)
sim=lambda a:cv2.resize(u8(a),(ws,hs),interpolation=cv2.INTER_AREA)
ms=cv2.resize(mask,(ws,hs),interpolation=cv2.INTER_NEAREST)
floor=u8(np.full((128,128,3),(28,26,26),np.float32)+r.normal(0,3,(128,128,1)))
with open('src/worlds/1.bin','wb') as o:
    o.write(np.array([ws,hs,len(items)],'<i4').tobytes());o.write(np.array([W,H,PXS,.17],'<f4').tobytes())
    for i in items:o.write(np.array(i,'<f4').tobytes())
    for a in (sim(clean_sim),sim(simdirty),ms,floor): o.write(a.tobytes())
bgr=lambda a:u8(a)[...,::-1]
cv2.imwrite('src/data/clean.jpg',bgr(clean),[cv2.IMWRITE_JPEG_QUALITY,93])
cv2.imwrite('src/data/dirty.jpg',bgr(dirty),[cv2.IMWRITE_JPEG_QUALITY,93])
cv2.imwrite('src/data/gloss.png',u8(cv2.GaussianBlur(cv2.resize(gloss,(w//2,h//2)),(0,0),2.2)*255),[cv2.IMWRITE_PNG_COMPRESSION,9])
json.dump(dict(W=W,H=H,items=items,grains=grains,tissue=[tx-.12,ty+.12]),open('src/data/world.json','w'))
cv2.imwrite('look/table.jpg',cv2.resize(bgr(simdirty),(1400,860)))
print(len(grains),ms.max())
