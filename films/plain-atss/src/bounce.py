import os,subprocess,json,numpy as np
env=dict(os.environ,ATSS_WORLDS=os.path.abspath('src/worlds'))
for k in range(150):
    seed=1+k*100000
    P=[]
    for l in subprocess.run([os.path.abspath('src/sim.exe'),'trace',str(seed),'bounce','worlds'],capture_output=True,env=env).stdout.decode().splitlines():
        if l[0]=='T': P.append([float(v) for v in l.split(',')[1:5]])
    if P[-1][0]<178:
        print('fell',seed,k,P[-3:]); json.dump(dict(seed=seed,tried=k+1,path=P),open('src/data/bounce.json','w')); break
else: print('none')
