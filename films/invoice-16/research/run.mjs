// node film/research/run.mjs : one JSON invoice in, files out, then the amount to pay is tampered with
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '8797', HOST: '127.0.0.1', NODE_ENV: 'development', API_KEYS: '', DATABASE_PATH: '' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:8797';
const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
  seller: { name: 'Atelier Lumière BV', vatId: 'BE0123456749', companyId: '0123456749', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0123456749' }, address: { street: 'Rue de la Loi 16', city: 'Brussel', postalCode: '1000', country: 'BE' } },
  buyer: { name: 'Brouwerij De Kroon NV', vatId: 'BE0765432146', companyId: '0765432146', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0765432146' }, address: { street: 'Grote Markt 1', city: 'Gent', postalCode: '9000', country: 'BE' } },
  delivery: { date: '2026-12-28' }, payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', terms: 'Within 30 days' },
  lines: [ { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } }, { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } } ] };
const post = async (path, body) => { const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': typeof body === 'string' ? 'application/xml' : 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) }); return { status: r.status, type: r.headers.get('content-type'), bytes: Buffer.from(await r.arrayBuffer()) }; };
try {
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  let log = '$ node film/research/run.mjs\n';
  writeFileSync('film/research/invoice.json', JSON.stringify(inv, null, 2));
  const out = {};
  for (const [name, path] of [['ubl.xml', '/v1/invoices/ubl'], ['cii.xml', '/v1/invoices/cii'], ['facturx.pdf', '/v1/invoices/facturx']]) {
    const r = await post(path, inv); out[name] = r.bytes; writeFileSync('film/research/' + name, r.bytes);
    log += `POST ${path} -> ${r.status} ${r.type} ${r.bytes.length} bytes\n`;
  }
  const good = out['cii.xml'].toString();
  const check = await post('/v1/inbound/validate', good);
  log += `\nPOST /v1/inbound/validate (the file as written)\n${check.bytes}\n`;
  const bad = good.replace(/(DuePayableAmount>)2468\.56/, '$12486.56');
  writeFileSync('film/research/cii-changed.xml', bad);
  const checkBad = await post('/v1/inbound/validate', bad);
  log += `\nDuePayableAmount changed by hand from 2468.56 to 2486.56\nPOST /v1/inbound/validate\n${checkBad.bytes}\n`;
  writeFileSync('film/research/run.txt', log);
  console.log(log);
} finally { srv.kill(); }
