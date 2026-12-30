// Drives the built ClearTag app (.output/chrome-mv3) and keeps what it shows: screenshots and page boxes.
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { launch, serve, FILM, PROJECT } from './lib.mjs';
const A = (f) => join(FILM, 'assets', f);
const fx = (f) => join(PROJECT, 'tests/fixtures', f);
const srv = await serve({ '/': join(PROJECT, '.output/chrome-mv3') });
const b = await launch();
async function open(files) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(srv.url + '/studio.html');
  await p.setInputFiles('#file', files);
  return p;
}
const data = {};
let p = await open(A('notice.pdf'));
await p.waitForSelector('#work:not([hidden])');
await p.getByRole('button', { name: 'Add tags automatically' }).first().click();
await p.waitForTimeout(5000);
data.boxes = await p.evaluate(() => {
  const f = document.querySelector('.page-frame').getBoundingClientRect();
  return [...document.querySelectorAll('.page-frame .box')].map((e) => {
    const r = e.getBoundingClientRect();
    return { kind: e.className.replace('box kind-', ''), x: (r.x - f.x) / f.width, y: (r.y - f.y) / f.height, w: r.width / f.width, h: r.height / f.height };
  });
});
await p.screenshot({ path: A('ui-checks.png') });
await p.click('#tab-reader'); await p.waitForTimeout(1200);
await p.screenshot({ path: A('ui-reader.png') });
await p.close();

p = await open(fx('contrast.pdf'));
await p.waitForSelector('#work:not([hidden])'); await p.waitForTimeout(4000);
await p.screenshot({ path: A('ui-contrast.png') });
await p.close();

p = await open(fx('scanned.pdf'));
await p.waitForSelector('#work:not([hidden])'); await p.waitForTimeout(1500);
console.log(await p.innerText('.panel-col').then((t) => t.slice(0, 700)));
await p.getByRole('button', { name: /Read the text/i }).first().click();
await p.waitForTimeout(25000);
console.log(await p.innerText('.panel-col').then((t) => t.slice(0, 700)));
await p.click('#tab-reader'); await p.waitForTimeout(1200);
await p.screenshot({ path: A('ui-scan.png') });
await p.close();

p = await open(['untagged.pdf', 'untagged-rich.pdf', 'columns.pdf', 'writer.pdf', 'contrast.pdf', 'typst-ua.pdf'].map(fx).concat(A('notice.pdf')));
await p.waitForSelector('#batch-fix:not([disabled])', { timeout: 60000 }); await p.waitForTimeout(1000);
await p.click('#batch-fix');
await p.waitForSelector('#batch-zip:not([hidden])', { timeout: 120000 }); await p.waitForTimeout(1500);
console.log(await p.innerText('#batch'));
await p.screenshot({ path: A('ui-batch.png') });
await b.close(); srv.close();
writeFileSync(A('data.json'), JSON.stringify(data, null, 1));
console.log(data.boxes.length);
