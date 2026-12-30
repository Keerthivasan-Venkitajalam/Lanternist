// Records real Invoice Studio states: the actual page, checked by the actual engine.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../../../tool/node_modules/playwright-core/index.mjs';
import { start } from './serve.mjs';

const out = new URL('../work/ui/', import.meta.url);
mkdirSync(out, { recursive: true });
const server = await start();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });
page.on('pageerror', (e) => console.log('PAGEERR', e.message));
await page.goto(`${base}/studio`);
await page.waitForTimeout(900);
const shot = async (name) => { await page.screenshot({ path: new URL(`${name}.png`, out).pathname.slice(1) }); };
await shot('start');
const log = [];
let n = 0;
const state = async (kind, focus) => {
  await page.waitForTimeout(650);
  const name = `s${String(n++).padStart(3, '0')}`;
  await shot(name);
  const rects = await page.evaluate((focus) => {
    const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    return { focus: q(focus), amount: q('.amount'), status: q('.sum + *') || q('.ready'), sheet: q('.sheet'), state: document.querySelector('.state')?.textContent };
  }, focus);
  log.push({ name, kind, ...rects });
};
await state('start', '#f-seller-vatId');
// Change a quantity: every total follows.
await page.fill('#f-lines-0-quantity', '');
await page.evaluate(() => window.scrollTo(0, 0));
await page.focus('#f-lines-0-quantity');
await page.keyboard.type('3');
await page.evaluate(() => document.activeElement.blur());
await page.evaluate(() => window.scrollTo(0, 0));
await state('qty', '#f-lines-0-quantity');
// Type a VAT number with one wrong check digit, then correct it.
await page.focus('#f-seller-vatId');
await page.keyboard.press('Control+A');
await page.keyboard.press('Delete');
await page.evaluate(() => window.scrollTo(0, 0));
await state('vat', '#f-seller-vatId');
for (const c of 'BE0123456748') { await page.keyboard.type(c); await state('vat', '#f-seller-vatId'); }
await page.evaluate(() => document.activeElement.blur());
await state('bad', '#f-seller-vatId');
await page.focus('#f-seller-vatId');
await page.keyboard.press('End');
await page.keyboard.press('Backspace');
await state('vat', '#f-seller-vatId');
await page.keyboard.type('9');
await page.evaluate(() => document.activeElement.blur());
await state('good', '#f-seller-vatId');
writeFileSync(new URL('log.json', out), JSON.stringify(log, null, 1));
await browser.close();
server.close();
