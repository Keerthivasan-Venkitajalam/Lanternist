// The real waiting page, filmed: CSS animations are stepped frame by frame.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { launch, FILM, ROOT } from './common.mjs';
const b = await launch();
const p = await b.newPage({ viewport: { width: 640, height: 600 }, deviceScaleFactor: 1.5, colorScheme: 'dark' });
const inter = fs.readFileSync(`${ROOT}/dashboard/fonts/inter-400.woff2`).toString('base64');
const inter6 = fs.readFileSync(`${ROOT}/dashboard/fonts/inter-600.woff2`).toString('base64');
let html = fs.readFileSync(`${FILM}/work/waiting.html`, 'utf8').replace(/<meta http-equiv="refresh"[^>]*>/, '')
  .replace('</head>', `<style>@font-face{font-family:Inter;font-weight:400;src:url(data:font/woff2;base64,${inter})}@font-face{font-family:Inter;font-weight:600 700;src:url(data:font/woff2;base64,${inter6})}</style></head>`);
await p.setContent(html); await p.evaluate(() => document.fonts.ready);
const secs = await p.evaluate(() => parseFloat(document.querySelector('.bar i').style.animationDuration));
console.log('wait seconds', secs, await p.evaluate(() => document.querySelector('p[role=status]').textContent));
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-g', '1', '-pix_fmt', 'yuv420p', `${FILM}/work/wait.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < 270; i++) {
  await p.evaluate(ms => document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; }), i / 30 * 1000 * secs / 7);
  ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 95 }));
}
ff.stdin.end(); await new Promise(r => ff.on('exit', r)); await b.close();
