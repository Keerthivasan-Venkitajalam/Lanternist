import subprocess,os,json,base64,collections,sys
import numpy as np, cv2
env=dict(os.environ,ATSS_WORLDS=os.path.abspath('src/worlds'))
def run(*a,**kw): return subprocess.run([os.path.abspath('src/sim.exe'),*a],capture_output=True,check=True,env=dict(env,**kw)).stdout
def trace(seed,mode):
    o=dict(path=[],wipes=[],shots=[],items=[],help=0,pod=None);shown=None
    for l in run('trace',str(seed),mode,'worlds').decode().splitlines():
        p=l.split(',')
        if p[0]=='T':
            o['path'].append([float(v) for v in p[1:5]]+[int(p[5])])
            if p[7]!=shown: shown=p[7];o['items'].append([float(p[1]),[[float(v) for v in i.split()] for i in shown.split(';') if i]])
        elif p[0]=='W':o['wipes'].append([int(p[1]),int(p[2]),float(p[3])])
        elif p[0]=='V':o['shots'].append([float(v) for v in p[1:5]])
        elif p[0]=='P':o['pod']=[float(p[1]),float(p[2])]
        elif p[0]=='H':o['help']=float(p[1])
    return o
W,H=1.40,0.86
def fell(o):
    for t,x,y,th,s in o['path']:
        for px,py in ((0,.095),(0,-.095)):
            X=x+px*np.cos(th)-py*np.sin(th);Y=y+px*np.sin(th)+py*np.cos(th)
    return None
best=None
for k in range(int(sys.argv[1])):
    seed=1+k*100000
    o=trace(seed,'camera')
    last=o['path'][-1]
    st=collections.Counter(p[4] for p in o['path'])
    ntot=len(o['wipes'])
    print(seed,'t',last[0],'end state',last[4],'help',o['help'],'wipes',ntot,'items',len(o['items'][-1][1]) if o['items'] else 0,'found@help',max((len(i[1]) for i in o['items']),default=0))
    if last[4]==12 and (best is None or ntot>best[1]): best=(seed,ntot,o)
seed,_,o=best
v=np.frombuffer(run('views',str(seed),'camera','worlds'),np.uint8);v=v[:len(v)//27792*27792].reshape(-1,27792)
print('best',seed,'views',len(v),'shots',len(o['shots']))
o['seed']=seed
json.dump(o,open('src/data/run.json','w'),separators=(',',':'))
np.save('src/data/views.npy',v)
