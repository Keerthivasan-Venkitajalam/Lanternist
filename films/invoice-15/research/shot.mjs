// Sharp screenshots (5x) of the built serverless Studio (dist/studio-demo.html of the finished copy), driven over the DevTools protocol.
// Check a file: the CII of the same invoice with its amount due raised to 2486.56.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { domestic } from '../../tests/fixtures.ts';
const profile = resolve('film/research/.edge');
mkdirSync(profile, { recursive: true });
const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881', seller: domestic.seller, buyer: domestic.buyer, payment: domestic.payment, delivery: { date: '2026-12-28' },
  lines: [{ name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } }, { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } }] };
const api = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '47931', HOST: '127.0.0.1' }, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2500);
const cii = await (await fetch('http://127.0.0.1:47931/v1/invoices/cii', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(inv) })).text();
api.kill();
const file = resolve('film/research/INV-2026-0042.xml');
writeFileSync(file, cii.replace(/(DuePayableAmount>)[^<]+/, '$12486.56'));
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=47932', `--user-data-dir=${profile}`, '--no-first-run', '--disk-cache-size=1', 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await sleep(500); try { page = (await (await fetch('http://127.0.0.1:47932/json')).json()).find((t) => t.type === 'page'); } catch {} }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 5, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  const grab = async (name, selector, scale = 1) => {
    const b = await js(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`);
    const s = await send('Page.captureScreenshot', { clip: { ...b, scale } });
    writeFileSync(`film/assets/${name}`, Buffer.from(s.data, 'base64'));
    console.log(name, JSON.stringify(b));
  };
  await send('Page.navigate', { url: 'file:///<home>/Downloads/eu-einvoice/dist/studio-demo.html' });
  await sleep(2500);
  console.log(await js(`[...document.querySelectorAll('.ready, #verdict, [class*=pay], [class*=card]')].map((e) => e.tagName + '#' + e.id + '.' + e.className + ' ' + e.textContent.trim().slice(0, 50)).join('\\n')`));
  await js(`document.querySelector('#verdict').closest('.card').setAttribute('data-ready','1')`);
  await grab('ready.png', '[data-ready]', 0.7);
  await js(`document.querySelector('#check-nav').click()`);
  await sleep(500);
  const doc = await send('DOM.getDocument');
  const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#c-file' });
  await send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [file] });
  await sleep(2000);
  console.log(await js(`[...document.querySelectorAll('#c-head')].map((e) => e.textContent + ' | ' + e.parentElement.tagName + '.' + e.parentElement.className + ' | ' + e.parentElement.textContent.trim().slice(0, 300)).join('\\n')`));
  await js(`document.querySelector('#c-head').parentElement.id ||= 'x-check'; document.querySelector('#c-head').parentElement.setAttribute('data-grab','1')`);
  await grab('problem.png', '[data-grab]');
  ws.close();
} finally {
  edge.kill();
}
