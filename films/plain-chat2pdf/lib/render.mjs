// node lib/render.mjs            -> renders every frame straight into ffmpeg (no frame files)
// node lib/render.mjs 3 14.6 ... -> stills at those seconds, on one contact sheet (assets/check.jpg)
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../kit3/node_modules/playwright-core/index.mjs';
const film = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const three = resolve(film, '../../kit3/node_modules/three/build');
const br = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await br.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.log('PAGE', e.message));
page.on('console', (m) => m.type() !== 'log' && console.log('CONSOLE', m.text().slice(0, 300)));
const types = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.html': 'text/html', '.md': 'text/plain; charset=utf-8' };
await page.route('http://film.test/**', (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>body{margin:0}</style><script type="module" src="/lib/scene.js"></script>' });
  const file = path.startsWith('/three/') ? join(three, path.slice(7)) : join(film, path);
  r.fulfill({ contentType: types[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
});
await page.goto('http://film.test/');
await page.waitForFunction(() => window.ready);
await page.evaluate(() => window.ready);
const shot = async (t) => Buffer.from((await page.evaluate((t) => window.frame(t), t)).split(',')[1], 'base64');
const times = process.argv.slice(2).map(Number);
const run = (args) => spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
const put = (ff, buf) => new Promise((ok) => (ff.stdin.write(buf) ? ok() : ff.stdin.once('drain', ok)));
if (times.length) {
  const cols = 3, rows = Math.ceil(times.length / cols);
  const ff = run(['-f', 'image2pipe', '-framerate', '1', '-i', '-', '-vf', `scale=640:360,tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', join(film, 'assets/check.jpg')]);
  for (const t of times) await put(ff, await shot(t));
  ff.stdin.end();
  await new Promise((ok) => ff.on('close', ok));
} else {
  const fps = 30, N = Math.round((await page.evaluate(() => window.DUR)) * fps);
  const ff = run(['-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', join(film, 'out/video.mp4')]);
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await put(ff, await shot(f / fps));
    if (f % 150 === 0) console.log(f, N, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on('close', ok));
  console.log('video done');
}
await br.close();
