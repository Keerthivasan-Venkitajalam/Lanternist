// node src/film.mjs still 1.5 12 40      -> look/still_*.jpg
// node src/film.mjs render [from to]    -> out/picture.mp4 (frames are piped, never written to disk)
import {createRequire} from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import {spawn} from 'child_process';
import {fileURLToPath} from 'url';

const FILM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KIT = '<exam>/kit3';
const require = createRequire(KIT + '/package.json');
const {chromium} = require('playwright-core');
const FPS = 30;
const mode = process.argv[2] || 'still';
const types = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.npy': 'application/octet-stream', '.svg': 'image/svg+xml'};
let ff = null, stillName = '';

const server = http.createServer((q, res) => {
  const url = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') {
    const parts = [];
    q.on('data', d => parts.push(d));
    q.on('end', () => {
      const b = Buffer.concat(parts);
      if (url === '/frame') { if (ff.stdin.write(b)) res.end('ok'); else ff.stdin.once('drain', () => res.end('ok')); }
      else { fs.writeFileSync(`${FILM}/look/${stillName}.jpg`, b); res.end('ok'); }
    });
    return;
  }
  let file;
  if (url.startsWith('/three/')) file = KIT + '/node_modules' + url;
  else if (url.startsWith('/proj/')) file = path.join(FILM, '..', url.slice(6));
  else file = path.join(FILM, url);
  fs.readFile(file, (e, d) => {
    if (e) { res.statusCode = 404; res.end(); return; }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(d);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const beta = 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe';
const browser = await chromium.launch({executablePath: beta, headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu']});
try {
  const page = await browser.newPage({viewport: {width: 1920, height: 1080}});
  page.on('pageerror', e => console.log('PAGE', e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/src/scene.html`);
  await page.waitForFunction('window.ready === true', null, {timeout: 120000});
  console.log('gpu:', await page.evaluate('window.gpu'), 'length', await page.evaluate('window.DURATION'));
  if (mode === 'still') {
    for (const a of process.argv.slice(3)) {
      stillName = 'still_' + a;
      const t0 = Date.now();
      await page.evaluate(t => window.frame(t, '/still', 16), +a);
      console.log(a, Date.now() - t0, 'ms');
    }
  } else {
    const dur = await page.evaluate('window.DURATION');
    const from = +(process.argv[3] ?? 0), to = +(process.argv[4] ?? dur);
    const out = process.argv[5] || 'out/picture.mp4';
    const samples = +(process.env.SAMPLES || 20);
    ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19',
      '-maxrate', '12M', '-bufsize', '24M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${FILM}/${out}`], {stdio: ['pipe', 'inherit', 'inherit']});
    const done = new Promise(r => ff.on('close', r));
    const t0 = Date.now();
    const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS);
    for (let n = n0; n < n1; n++) {
      await page.evaluate(([t, s]) => window.frame(t, '/frame', s), [n / FPS, samples]);
      if ((n - n0) % 150 === 0) console.log('frame', n, 'of', n1, ((Date.now() - t0) / 1000).toFixed(0), 's');
    }
    ff.stdin.end();
    await done;
    console.log('rendered', out, ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
} finally {
  await browser.close();
  server.close();
}
