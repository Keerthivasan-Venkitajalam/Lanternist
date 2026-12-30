// node film/research/shot.mjs : the real Studio (the one-file demo build) is given the changed CII file and photographed sharp
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const tmp = resolve('film/research/tmp'); mkdirSync(tmp + '/profile', { recursive: true });
copyFileSync('film/research/cii-changed.xml', tmp + '/INV-2026-0042.xml');
const browser = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + tmp + '/profile', '--disk-cache-size=1', 'file:///<home>/Downloads/eu-einvoice/dist/studio-demo.html'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let page; for (let i = 0; i < 100 && !page; i++) { await sleep(200); try { page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && t.url.startsWith('file')); } catch {} }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result ?? m.error); };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 3.4, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await sleep(1500);
  await run(`document.querySelector('#check-nav').click()`);
  const doc = await send('DOM.getDocument'); const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#c-file' });
  await send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [tmp + '/INV-2026-0042.xml'] });
  await sleep(2500);
  const box = await run(`(() => { const all = [...document.querySelectorAll('h2,h3,div,p,section')]; const h = all.find((e) => e.textContent.trim() === '1 problem found'); let c = h; while (c && !c.textContent.includes('Written as')) c = c.parentElement; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, text: c.innerText }; })()`);
  console.log(box);
  const png = await send('Page.captureScreenshot', { format: 'png', clip: { x: box.x + 8, y: box.y + 10, width: 418, height: 106, scale: 1 } });
  writeFileSync('film/assets/studio-problem.png', Buffer.from(png.data, 'base64'));
  ws.close();
} finally { browser.kill(); await sleep(1500); try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch (e) { console.log(e.message); } }
