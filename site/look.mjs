// Takes pictures of the website as a visitor gets it. node site/look.mjs [where] ; WIDTH=390 for a phone.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { chromium } from 'playwright-core';
const TYPES = {
    html: 'text/html',
    js: 'text/javascript',
    css: 'text/css',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    woff2: 'font/woff2',
    mp4: 'video/mp4',
    vtt: 'text/vtt',
    jpg: 'image/jpeg',
  },
  server = createServer((q, a) => {
    const p = `dist-site${new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')}`;
    if (!existsSync(p) || p.includes('..')) return a.writeHead(404).end();
    a.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] ?? 'application/octet-stream', 'content-length': statSync(p).size });
    createReadStream(p).pipe(a);
  }).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const out = process.argv[2] ?? 'build/site',
  W = Number(process.env.WIDTH ?? 1440),
  browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }),
  page = await browser.newPage({ viewport: { width: W, height: W < 600 ? 844 : 900 } });
mkdirSync(out, { recursive: true });
page.on('pageerror', (e) => console.log('ERROR', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForTimeout(3500);
await page.screenshot({ path: `${out}/${W}-top.jpg`, quality: 85, type: 'jpeg' });
for (const id of (process.env.ONLY ?? 'films,wicketgate,critwall,cleartag-1,steps,votes,use').split(',')) {
  await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${W}-${id}.jpg`, quality: 80, type: 'jpeg' });
}
console.log(
  'sideways:',
  await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  'broken pictures:',
  await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length),
);
await browser.close();
server.close();
