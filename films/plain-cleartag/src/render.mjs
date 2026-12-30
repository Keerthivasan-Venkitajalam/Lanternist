// node render.mjs stills 2 10 30     → a contact sheet of those moments (film/out/sheet.jpg)
// node render.mjs film               → film/out/video.mp4 (frames piped straight into ffmpeg)
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { readFileSync, mkdirSync } from 'node:fs';
import { launch, serve, FILM, PROJECT } from './lib.mjs';

const TL = JSON.parse(readFileSync(join(FILM, 'src/timeline.json')));
const srv = await serve({
  '/': join(FILM, 'src'), '/assets/': join(FILM, 'assets'), '/voice/': join(FILM, 'voice'), '/icon/': join(PROJECT, 'public/icon'),
  '/three/': '../../node_modules/three', '/fonts/': 'C:/Windows/Fonts',
});
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => { console.log('ERR', e.message); process.exit(1); });
page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await page.goto(`${srv.url}/film.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
const frame = async (t, q = 0.95) => Buffer.from(await page.evaluate(([t, q]) => { window.draw(t); return document.getElementById('out').toDataURL('image/jpeg', q).slice(23); }, [t, q]), 'base64');
mkdirSync(join(FILM, 'out'), { recursive: true });

const [mode, ...rest] = process.argv.slice(2);
if (mode === 'stills') {
  const ts = rest.map(Number), cols = 2;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '1', '-i', '-', '-vf', `scale=960:540,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', join(FILM, 'out/sheet.jpg')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (const t of ts) ff.stdin.write(await frame(t));
  ff.stdin.end(); await once(ff, 'close');
} else {
  const n = Math.round(TL.end * TL.fps);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(TL.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', join(FILM, 'out/video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const start = Date.now();
  for (let i = 0; i < n; i++) {
    if (!ff.stdin.write(await frame(i / TL.fps))) await once(ff.stdin, 'drain');
    if (i % 300 === 0) console.log(i, '/', n, Math.round((Date.now() - start) / 1000), 's');
  }
  ff.stdin.end(); await once(ff, 'close');
}
await browser.close(); srv.close();
