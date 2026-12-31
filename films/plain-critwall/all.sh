# the whole film in pieces of 240 frames, each in its own browser; a piece that fails is tried again
cd "$(dirname "$0")"
N=2644; STEP=240
for ((f=0; f<N; f+=STEP)); do
  seg=$(printf 'out/seg_%05d.mp4' $f)
  [ -f "out/.ok_$f" ] && continue
  for try in 1 2 3 4; do
    if node render.mjs seg $f $((f+STEP)) >> work/render.log 2>&1; then touch "out/.ok_$f"; echo "ok $f" >> work/render.log; break; fi
    echo "retry $f ($try)" >> work/render.log
  done
  [ -f "out/.ok_$f" ] || { echo "FAILED $f" >> work/render.log; exit 1; }
done
ls out/seg_*.mp4 | sed "s#out/#file '#; s#\$#'#" > out/list.txt
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt -i out/sound.wav -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/film.mp4 >> work/render.log 2>&1 && rm -f out/seg_*.mp4 out/.ok_* out/list.txt && echo DONE >> work/render.log
