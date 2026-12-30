# A rough stand-in for "full of small detail": the share of 16px tiles of a draft frame that hold edges.
import subprocess,statistics
W,H=640,360
def share(t):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i','build/draft.mp4','-frames:v','1','-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    n=0;tot=0
    for y in range(0,H-15,16):
        for x in range(0,W,16):
            e=sum(1 for j in range(y,y+15) for i in range(x,x+15) if abs(b[j*W+i]-b[j*W+i+1])+abs(b[j*W+i]-b[(j+1)*W+i])>24)
            tot+=1;n+=e>12
    return round(100*n/tot)
T=[1.5,4.0,6.8,9.8,12.8,15.8,18.8,21.9,25.0,27.9,30.6,33.4,36.1,38.9,41.8,44.7,47.6,50.5,53.4,56.3,59.1,61.9,64.7,67.4,70.2,72.8,75.3,77.8]
v=[share(t) for t in T]
print(list(zip(T,v)));print('median',statistics.median(v))
