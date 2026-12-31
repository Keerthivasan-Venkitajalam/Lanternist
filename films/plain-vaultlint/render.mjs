// node render.mjs stills 3,10,20   -> out/still-*.jpg
// node render.mjs video            -> out/picture.mp4 and out/events.json
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const kit = path.resolve(root, '../kit3/node_modules');
const { chromium } = createRequire(path.join(kit, 'x.js'))('playwright-core');

// what the tool itself says about the fixture, so the film shows nothing it did not report
let json;
try { json = execFileSync('node', ['dist/cli.mjs', 'audit', 'fixtures/HackedPatterns.sol', '--format', 'json'], { cwd: root, encoding: 'utf8' }); }
catch (e) { json = e.stdout; }
const data = JSON.parse(json);
const found = (data.findings ?? data).map((f) => ({ line: f.line, severity: String(f.severity).toLowerCase(), rule: f.rule ?? f.ruleId }));
if (found.length !== 12) throw new Error('expected 12 findings, got ' + json.slice(0, 600));
const source = fs.readFileSync(path.join(root, 'fixtures/HackedPatterns.sol'), 'utf8');

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('page:', m.text()); });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.route('http://film.local/**', (route) => {
    const p = new URL(route.request().url()).pathname;
    const file = p.startsWith('/three/') ? path.join(kit, p) : path.join(here, 'src', p === '/' ? 'index.html' : p);
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ body: fs.readFileSync(file), contentType: file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  });
  await page.goto('http://film.local/');
  await page.waitForFunction(() => window.film, null, { timeout: 30000 });
  await page.evaluate(([s, f]) => window.film.setup(s, f), [source, found]);
  const [mode, list] = process.argv.slice(2);
  const grab = (f, q) => page.evaluate(([f, q]) => { window.film.renderFrame(f); return document.getElementById('film').toDataURL('image/jpeg', q).slice(23); }, [f, q]);
  if (mode === 'stills') {
    for (const s of list.split(',').map(Number).sort((a, b) => a - b)) {
      fs.writeFileSync(path.join(here, 'out', `still-${s}.jpg`), Buffer.from(await grab(Math.round(s * 30), 0.85), 'base64'));
      console.log('still', s);
    }
  } else {
    const total = await page.evaluate(() => window.film.DURATION * window.film.FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', path.join(here, 'out', 'picture.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));
    const started = Date.now();
    for (let f = 0; f < total; f++) {
      if (!ff.stdin.write(Buffer.from(await grab(f, 0.95), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      if (f % 300 === 0) console.log(f, '/', total, ((Date.now() - started) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end();
    await done;
    fs.writeFileSync(path.join(here, 'out', 'events.json'), JSON.stringify(await page.evaluate(() => window.film.getEvents())));
  }
} finally {
  await browser.close();
}
