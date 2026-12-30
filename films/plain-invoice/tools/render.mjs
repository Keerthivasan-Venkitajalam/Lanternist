// Renders the film in headless Edge on the GPU.
//   node tools/render.mjs stills 2,8,12     -> work/stills/*.jpg
//   node tools/render.mjs video [from to]   -> work/picture.mp4
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tool/node_modules/playwright-core/index.mjs';

const film = fileURLToPath(new URL('..', import.meta.url));
const roots = { '/three/': '../../node_modules/three/', '/assets/': join(film, '../assets/'), '/': film };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const prefix = Object.keys(roots).find((p) => path.startsWith(p));
  const file = join(roots[prefix], normalize(`/${path.slice(prefix.length)}`));
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('page:', m.text().slice(0, 600)); });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/web/index.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
const grab = async (t, sub) => Buffer.from((await page.evaluate(([t, sub]) => window.still(t, sub), [t, sub])).split(',')[1], 'base64');

const [mode = 'stills', a, b] = process.argv.slice(2);
const TL = JSON.parse(readFileSync(join(film, 'tools/timeline.json'), 'utf8'));
if (mode === 'stills') {
  console.log(await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl2'); return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); }));
  mkdirSync(join(film, 'work/stills'), { recursive: true });
  for (const t of a.split(',').map(Number)) writeFileSync(join(film, `work/stills/t${t.toFixed(2).padStart(5, '0')}.jpg`), await grab(t));
} else {
  const from = Number(a ?? 0), to = Number(b ?? TL.duration);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(TL.fps), '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', join(film, 'work/picture.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((to - from) * TL.fps), started = Date.now();
  for (let i = 0; i < n; i++) {
    const jpg = await grab(from + i / TL.fps);
    if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once('drain', ok));
    if (i % 150 === 0) console.log(`${i}/${n}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on('close', ok));
  console.log('picture done', ((Date.now() - started) / 1000).toFixed(0), 's');
}
await browser.close();
server.close();
