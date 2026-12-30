"""Contact sheet of the stills, two across, for looking at."""
import subprocess, glob, sys, math
f = sorted(glob.glob('work/stills/*.jpg'))
cmd = ['ffmpeg','-v','error','-y']
for x in f: cmd += ['-i', x]
n = len(f); cols = 2
layout = '|'.join(f'{(i%cols)*960}_{(i//cols)*540}' for i in range(n))
fc = ''.join(f'[{i}]scale=960:540[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n)) + f'xstack=inputs={n}:layout={layout}:fill=white'
subprocess.run(cmd + ['-filter_complex', fc, '-frames:v', '1', '-q:v', '3', 'work/sheet.jpg'], check=True)
