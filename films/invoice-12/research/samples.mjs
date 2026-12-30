// The six kinds of file, made by the built engine (dist/server.mjs) from the project's own fixtures (tests/fixtures.ts).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const fx = await import(new URL('../../tests/fixtures.ts', import.meta.url));
const srv = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '48112', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:48112';
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  for (const [name, path, inv] of [['peppol', 'ubl', fx.domestic], ['xrechnung', 'ubl', fx.xrechnung], ['facturx', 'cii', fx.facturx], ['eracun', 'ubl', fx.croatia], ['ciusro', 'ubl', fx.romania], ['ksef', 'ksef', fx.poland]]) {
    const r = await fetch(base + '/v1/invoices/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(inv) });
    const text = await r.text(); writeFileSync(`film/research/out-${name}.txt`, `$ POST /v1/invoices/${path} < tests/fixtures.ts (${name})\nHTTP ${r.status}\n${text}\n`);
    console.log(name, r.status, text.slice(0, 900).replace(/xmlns(:\w+)?="[^"]*"/g, ''), '\n');
  }
} finally { srv.kill(); }
