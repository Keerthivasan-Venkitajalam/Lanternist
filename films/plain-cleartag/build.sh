#!/bin/sh
# Rebuilds out/film.mp4 from the sources. Run from anywhere; needs the built extension in ../.output/chrome-mv3.
set -e
cd "$(dirname "$0")/src"
node make-doc.mjs          # the demo notice, as an untagged PDF
python drawn-order.py ../assets/notice.pdf ../assets/drawn-order.txt >/dev/null
node capture.mjs           # ClearTag itself: boxes and screenshots
node capture-alt.mjs       # alt text typed and applied in ClearTag
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tts.ps1 "$(cygpath -w "$(cd .. && pwd)")"
python env.py
python audio.py
node render.mjs film
cd ..
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest out/film.mp4
rm out/video.mp4 out/mix.wav
