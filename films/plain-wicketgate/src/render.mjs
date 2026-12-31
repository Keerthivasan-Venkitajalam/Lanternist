// node render.mjs still 1.5 8 ...   -> work/stills.jpg-s
// node render.mjs film              -> work/picture.mp4
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launch, FILM, ROOT, KIT } from './common.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/three/') ? path.join(KIT, u) : path.join(ROOT, u);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  const h = { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
  if (m) { const a = +m[1], b = m[2] ? +m[2] : size - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(200, { ...h, 'content-length': size }); fs.createReadStream(f).pipe(r); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', m => console.log('page:', m.text()));
  page.on('pageerror', e => console.log('pageerror:', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/film/src/scene.html`);
  await page.waitForFunction('window.film', null, { timeout: 60000 });
  const shot = async (t, s, q) => Buffer.from(await page.evaluate(async ([t, s, q]) => { await film.renderAt(t, s); return document.getElementById('out').toDataURL('image/jpeg', q).slice(23); }, [t, s, q]), 'base64');
  const { events, DURATION } = await page.evaluate(() => ({ events: film.events, DURATION: film.DURATION }));
  fs.writeFileSync(`${FILM}/work/events.json`, JSON.stringify({ events, DURATION }));
  const [mode, ...args] = process.argv.slice(2);
  if (mode === 'still') {
    const times = args.map(Number);
    const rows = Math.ceil(times.length / 3);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '1', '-i', '-', '-vf', `scale=640:360,tile=3x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', `${FILM}/work/stills.jpg`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (const t of times) ff.stdin.write(await shot(t, 4, .93));
    ff.stdin.end(); await new Promise(r => ff.on('exit', r));
  } else {
    const N = Math.round(DURATION * 30), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', `${FILM}/work/picture.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      const b = await shot(i / 30, 4, .95);
      if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 300 === 0) console.log(i, N, ((Date.now() - t0) / 1000 | 0) + 's');
    }
    ff.stdin.end(); await new Promise(r => ff.on('exit', r));
    console.log('done', (Date.now() - t0) / 1000);
  }
} finally { await browser.close(); server.close(); }
