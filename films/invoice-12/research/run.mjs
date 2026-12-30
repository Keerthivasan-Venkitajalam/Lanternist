// Runs the built engine (dist/server.mjs, 1.5.0) on one invoice and saves what goes in and comes out.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '48111', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:48111';
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  const body = readFileSync('film/research/invoice.json', 'utf8');
  const post = async (path, b, type = 'application/json') => { const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': type }, body: b }); return { status: r.status, buf: Buffer.from(await r.arrayBuffer()) }; };
  const save = (name, cmd, r) => writeFileSync('film/research/' + name, `$ ${cmd}\nHTTP ${r.status}\n${r.buf.toString('utf8')}\n`);
  save('validate.txt', 'POST /v1/invoices/validate < invoice.json', await post('/v1/invoices/validate', body));
  save('ubl.txt', 'POST /v1/invoices/ubl < invoice.json', await post('/v1/invoices/ubl', body));
  const cii = await post('/v1/invoices/cii', body);
  save('cii.txt', 'POST /v1/invoices/cii < invoice.json', cii);
  const pdf = await post('/v1/invoices/facturx', body);
  writeFileSync('film/research/facturx.pdf', pdf.buf);
  writeFileSync('film/research/facturx.txt', `$ POST /v1/invoices/facturx < invoice.json\nHTTP ${pdf.status}\n${pdf.buf.length} bytes, starts ${pdf.buf.subarray(0, 8)}\n`);
  const bad = cii.buf.toString('utf8').replace(/(<ram:DuePayableAmount>)2468\.56/, '$12486.56');
  save('tampered.txt', 'POST /v1/inbound/validate < the CII above with the amount due changed from 2468.56 to 2486.56', await post('/v1/inbound/validate', bad, 'application/xml'));
} finally { srv.kill(); }
