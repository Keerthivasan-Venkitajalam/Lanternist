import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '8931', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:8931';
const post = (p, body, type = 'application/json') => fetch(base + p, { method: 'POST', headers: { 'content-type': type }, body });
for (let i = 0; i < 80; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
try {
  const addr = (street, city, postalCode) => ({ street, city, postalCode, country: 'BE' });
  const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
    seller: { name: 'Atelier Lumière BV', vatId: 'BE0123456749', companyId: '0123456749', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0123456749' }, address: addr('Rue de la Loi 16', 'Brussel', '1000') },
    buyer: { name: 'Brouwerij De Kroon NV', vatId: 'BE0765432146', endpoint: { scheme: '0208', id: '0765432146' }, address: addr('Grote Markt 1', 'Gent', '9000') },
    payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', reference: 'INV-2026-0042' }, delivery: { date: '2026-12-28' },
    lines: [ { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } }, { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } } ] };
  writeFileSync('film/research/invoice.json', JSON.stringify(inv, null, 1));
  const out = ['$ node film/research/run.mjs', 'IN  film/research/invoice.json: two lines, no totals'];
  const val = await (await post('/v1/invoices/validate', JSON.stringify(inv))).json();
  out.push('POST /v1/invoices/validate -> ' + JSON.stringify(val));
  let cii;
  for (const p of ['ubl', 'cii', 'facturx']) {
    const r = await post('/v1/invoices/' + p, JSON.stringify(inv));
    const b = Buffer.from(await r.arrayBuffer());
    writeFileSync(`film/research/out-${p}.${p === 'facturx' ? 'pdf' : 'xml'}`, b);
    out.push(`POST /v1/invoices/${p} -> ${r.status} ${r.headers.get('content-type')} ${b.length} bytes`);
    if (p === 'cii') cii = b.toString();
  }
  const bad = cii.replace(/(<ram:DuePayableAmount>)2468\.56/, '$12486.56');
  writeFileSync('film/research/tampered-cii.xml', bad);
  out.push('CHANGED in the CII file: DuePayableAmount 2468.56 -> 2486.56');
  out.push('POST /v1/inbound/validate -> ' + JSON.stringify(await (await post('/v1/inbound/validate', bad, 'application/xml')).json()));
  writeFileSync('film/research/output.txt', out.join('\n') + '\n');
  console.log(out.join('\n'));
} finally { srv.kill(); }
