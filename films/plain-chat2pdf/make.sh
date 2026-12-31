#!/bin/sh
# Rebuilds the film from the project's own code. Run from this folder.
set -e
node lib/diagram.mjs && node lib/build.mjs && python lib/raster.py && node lib/popup.mjs && node lib/chat.mjs && python lib/patches.py && python lib/extra.py
# Word's own rendering of the .docx (needs Microsoft Word)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File lib/word.ps1 && python lib/word.py
powershell.exe -NoProfile -ExecutionPolicy Bypass -File lib/voice.ps1
python lib/audio.py
node lib/render.mjs
ffmpeg -y -loglevel error -i out/video.mp4 -i out/audio.wav -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 224k -shortest -movflags +faststart out/film.mp4
rm out/video.mp4
