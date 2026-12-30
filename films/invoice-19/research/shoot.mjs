// A sharp picture (3x) of the real Studio checking the changed file. Needs the server on 47311 and Edge.
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
copyFileSync('film/research/in-wrong.xml', '.tmp/INV-2026-0042.xml');
const profile = resolve('.tmp/edge'), port = 47313;
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--disk-cache-size=1', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let page; for (let i = 0; i < 60 && !page; i++) { await wait(500); try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const waiting = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result ?? m.error); });
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 3, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await send('Page.navigate', { url: 'http://127.0.0.1:47311/studio' }); await wait(2500);
  await send('Runtime.evaluate', { expression: "document.getElementById('check-nav').click()" }); await wait(500);
  const { root } = await send('DOM.getDocument');
  const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type=file]' });
  await send('DOM.setFileInputFiles', { nodeId, files: [resolve('.tmp/INV-2026-0042.xml')] }); await wait(2500);
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync('film/assets/studio-check-sharp.png', Buffer.from(data, 'base64'));
  const part = await send('Page.captureScreenshot', { format: 'png', clip: { x: 922, y: 176, width: 478, height: 221, scale: 1 } });
  writeFileSync('film/assets/studio-problem.png', Buffer.from(part.data, 'base64'));
  await send('Browser.close');
} finally { await wait(1500); if (edge.exitCode === null) edge.kill(); await wait(1000); rmSync(profile, { recursive: true, force: true }); }
console.log('done');
