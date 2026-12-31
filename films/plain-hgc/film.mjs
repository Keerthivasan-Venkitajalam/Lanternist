// node film.mjs still 5,12.5,30 [samples]   pictures in work/still.jpg (small) or --big one file each
// node film.mjs film [from] [to]            frames go straight into ffmpeg, in parts of work/
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { statfsSync } from 'node:fs'; import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), kit = path.resolve(root, '../kit3/node_modules');
const { chromium } = createRequire(import.meta.url)(path.join(kit, 'playwright-core'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }; let sink = null;
const server = http.createServer(async (q, s) => {
  if (q.method === 'POST') { const b = []; q.on('data', (c) => b.push(c)); q.on('end', async () => { await sink(Buffer.concat(b)); s.end('ok'); }); return; }
  const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/three/') ? path.join(kit, u) : path.join(root, u);
  try { s.setHeader('content-type', mime[path.extname(f)] ?? 'application/octet-stream'); s.end(await readFile(f)); } catch { s.statusCode = 404; s.end(); }
}).listen(0, '127.0.0.1'); await new Promise((r) => server.once('listening', r));
const [mode, ...args] = process.argv.slice(2), big = args.includes('--big'), rest = args.filter((a) => !a.startsWith('--'));
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--disk-cache-size=1', '--force-high-performance-gpu'] });
const page = await browser.newPage(); page.on('console', (m) => m.type() !== 'debug' && !/404/.test(m.text()) && console.log('page:', m.text().slice(0, 900))); page.on('pageerror', (e) => console.log('error:', e.stack.slice(0, 900)));
const enc = (extra, out) => { const p = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-r', '30', '-i', '-', ...extra, out], { stdio: ['pipe', 'inherit', 'inherit'] }); return { put: (b) => new Promise((r) => (p.stdin.write(b) ? r() : p.stdin.once('drain', r))), end: () => new Promise((r) => { p.on('close', r); p.stdin.end(); }) }; };
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/film/film.html`); await page.waitForFunction('window.ready', null, { timeout: 90000 }); console.log(await page.evaluate('gpu()'));
  if (mode === 'still') {
    const ts = rest[0].split(',').map(Number), n = Number(rest[1] ?? 16), t0 = Date.now(), cols = ts.length < 3 ? ts.length : ts.length < 5 ? 2 : 3, rows = Math.ceil(ts.length / cols);
    if (big) for (const t of ts) { const e = enc(['-vf', 'vflip', '-frames:v', '1', '-q:v', '3'], path.join(here, `work/still-${t}.jpg`)); sink = e.put; await page.evaluate(([a, b]) => send(a, b), [t, n]); await e.end(); }
    else { const e = enc(['-vf', `vflip,scale=${cols > 2 ? 720 : 960}:-1,tile=${cols}x${rows}`, '-frames:v', '1', '-q:v', '3'], path.join(here, 'work/still.jpg')); sink = e.put; for (const t of ts) await page.evaluate(([a, b]) => send(a, b), [t, n]); await e.end(); }
    console.log(((Date.now() - t0) / ts.length).toFixed(0), 'ms a frame');
  } else {
    const from = Number(rest[0] ?? 0), to = Number(rest[1] ?? 119.6), n = Number(rest[2] ?? 28), SIZE = 300, t0 = Date.now(); let done = 0;
    for (let a = Math.round(from * 30); a < Math.round(to * 30); ) {
      const b = Math.min(Math.round(to * 30), (Math.floor(a / SIZE) + 1) * SIZE), out = path.join(here, `work/part-${String(a).padStart(5, '0')}.mp4`);
      { const d = statfsSync(here), free = d.bavail * d.bsize / 1e6; if (free < 200) { console.log(`only ${free.toFixed(0)} MB free: stopped at ${a / 30} s`); process.exitCode = 3; break; } }
      const e = enc(['-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '6'], out); sink = e.put;
      for (; a < b; a++, done++) await page.evaluate(([x, y]) => send(x, y), [(a + .5) / 30, n]); await e.end(); console.log(`${(b / 30).toFixed(1)} s, ${((Date.now() - t0) / done).toFixed(0)} ms a frame`);
    }
  }
} finally { await browser.close(); server.close(); }
