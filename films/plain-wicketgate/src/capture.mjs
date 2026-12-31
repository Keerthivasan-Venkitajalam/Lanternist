// Records the real dashboard while `wicketgate demo` runs, and saves a real waiting page.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { launch, FILM, ROOT } from './common.mjs';

const demo = spawn(`${ROOT}/target/release/wicketgate.exe`, ['demo', '--seconds', '30'], { stdio: ['ignore', 'pipe', 'pipe'] });
let out = ''; demo.stdout.on('data', d => out += d); demo.stderr.on('data', d => out += d);
console.log('demo pid', demo.pid);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, colorScheme: 'dark' });
await new Promise(r => setTimeout(r, 500));
await page.goto('http://127.0.0.1:9180');
const gl = await page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); const e = c.getExtension('WEBGL_debug_renderer_info'); return c.getParameter(e.UNMASKED_RENDERER_WEBGL); });
console.log(gl);

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-g', '1', '-pix_fmt', 'yuv420p', `${FILM}/work/dash.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
const cdp = await page.context().newCDPSession(page);
let t0 = null, written = 0, last = null;
const states = [];
cdp.on('Page.screencastFrame', async f => {
  const t = f.metadata.timestamp; if (t0 === null) t0 = t;
  const due = Math.floor((t - t0) * 30);
  const buf = Buffer.from(f.data, 'base64');
  while (last && written < due) { ff.stdin.write(last); written++; }
  last = buf;
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080 });

let waiting = false;
const start = Date.now();
const gatePort = () => {
  const lines = execSync('netstat -ano -p TCP').toString().split('\n').filter(l => l.includes('LISTENING') && l.trim().endsWith(' ' + demo.pid));
  return lines.map(l => +l.trim().split(/\s+/)[1].split(':').pop());
};
const get = (port, p) => new Promise(res => {
  http.get({ host: '127.0.0.1', port, path: p, headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0 Chrome/143.0 Safari/537.36', 'x-forwarded-for': `81.${Math.random()*250|0}.7.9` } },
    r => { let b = ''; r.on('data', d => b += d); r.on('end', () => res({ status: r.statusCode, body: b })); }).on('error', () => res({}));
});
let done = false; demo.on('exit', () => done = true);
while (!done && Date.now() - start < 70000) {
  try {
    const s = await (await fetch('http://127.0.0.1:9180/api/state')).json();
    states.push({ t: (Date.now() - start) / 1000, s });
  } catch {}
  if (!waiting && Date.now() - start > 40000) {
    const ports = gatePort();
    for (const port of ports.filter(p => p !== 9180)) {
      for (let i = 0; i < 12 && !waiting; i++) {
        const r = await get(port, `/ada/kernel/commit/${Date.now().toString(16)}${i}abcdef0123456789`);
        if (r.status === 503 && r.body.includes('<html')) { fs.writeFileSync(`${FILM}/work/waiting.html`, r.body); waiting = true; console.log('got waiting page'); }
      }
    }
  }
  await new Promise(r => setTimeout(r, 500));
}
await cdp.send('Page.stopScreencast').catch(() => {});
ff.stdin.end(); await new Promise(r => ff.on('exit', r));
fs.writeFileSync(`${FILM}/work/states.json`, JSON.stringify(states));
console.log(out, 'frames', written);
await browser.close();
if (!done) demo.kill();
