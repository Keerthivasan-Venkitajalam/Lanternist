// node render.mjs stills 1,2,3   -> contact sheet in work/     node render.mjs film -> out/video.mp4
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const KIT = '<exam>/kit3/node_modules';
const { chromium } = createRequire(KIT + '/x.js')('playwright-core');
const ROOT = path.resolve(import.meta.dirname, '..');
const types = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.html': 'text/html' };
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => console.log('page:', m.text())); page.on('pageerror', (e) => console.log('ERR', e.stack));
  await page.route('http://film.local/**', (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    if (p === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><script type="module" src="/film/film.js"></script>' });
    const file = p.startsWith('/three/') ? KIT + p : ROOT + p;
    if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
    route.fulfill({ contentType: types[path.extname(file)], body: fs.readFileSync(file) });
  });
  await page.goto('http://film.local/');
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  const [mode, arg, name] = process.argv.slice(2);
  if (mode === 'stills') {
    const ts = arg.split(',').map(Number);
    const cols = 3, rows = Math.ceil(ts.length / cols);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '1', '-i', '-', '-vf', `scale=640:360,tile=${cols}x${rows}:padding=6`, '-frames:v', '1', '-q:v', '3', `${ROOT}/film/work/${name || 'sheet'}.jpg`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (const t of ts) ff.stdin.write(Buffer.from(await page.evaluate((t) => window.shot(t), t), 'base64'));
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  } else if (mode === 'one') {
    fs.writeFileSync(`${ROOT}/film/work/${name || 'one'}.jpg`, Buffer.from(await page.evaluate((t) => window.shot(t), Number(arg)), 'base64'));
  } else if (mode === 'seg') {
    // one piece of the film: frames [arg, name), at 30 a second
    const fps = 30, n = Math.round((await page.evaluate(() => window.DUR)) * fps);
    const from = Number(arg), to = Math.min(n, Number(name));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-threads', '4', '-crf', '20', '-maxrate', '7M', '-bufsize', '14M', '-pix_fmt', 'yuv420p', `${ROOT}/film/out/seg_${String(from).padStart(5, '0')}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = from; i < to; i++) {
      let timer;
      const shot = await Promise.race([page.evaluate((t) => window.shot(t), i / fps), new Promise((_, no) => { timer = setTimeout(() => no(new Error('frame ' + i + ' hung')), 45000); })]);
      clearTimeout(timer);
      if (!ff.stdin.write(Buffer.from(shot, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); const code = await new Promise((r) => ff.on('close', r));
    if (code) throw new Error('ffmpeg ' + code);
  }
} finally { await browser.close(); }
