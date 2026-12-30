// Starts the built server, sends one invoice, raises the amount due by 18 euros, checks it.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '<project>/dist/server.mjs'], { env: { ...process.env, PORT: '47333', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:47333';
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  const addr = (street, city, postalCode) => ({ street, city, postalCode, country: 'BE' });
  const invoice = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
    seller: { name: 'Atelier Lumière BV', vatId: 'BE0123456749', companyId: '0123456749', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0123456749' }, address: addr('Rue de la Loi 16', 'Brussel', '1000') },
    buyer: { name: 'Brouwerij De Kroon NV', vatId: 'BE0765432146', endpoint: { scheme: '0208', id: '0765432146' }, address: addr('Grote Markt 1', 'Gent', '9000') },
    delivery: { date: '2026-12-28' }, payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', reference: 'INV-2026-0042' },
    lines: [ { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } }, { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } } ] };
  const post = (p, body, type = 'application/json') => fetch(base + p, { method: 'POST', headers: { 'content-type': type }, body });
  writeFileSync('film/research/in.json', JSON.stringify(invoice, null, 2));
  let out = '$ node film/research/run.mjs\n';
  const ubl = await (await post('/v1/invoices/ubl', JSON.stringify(invoice))).text();
  writeFileSync('film/research/out-ubl.xml', ubl);
  const cii = await (await post('/v1/invoices/cii', JSON.stringify(invoice))).text();
  writeFileSync('film/research/out-cii.xml', cii);
  const pdf = new Uint8Array(await (await post('/v1/invoices/facturx', JSON.stringify(invoice))).arrayBuffer());
  writeFileSync('film/assets/facturx.pdf', pdf);
  out += 'POST /v1/invoices/validate -> ' + await (await post('/v1/invoices/validate', JSON.stringify(invoice))).text() + '\n';
  out += 'UBL: ' + ubl.match(/<cbc:PayableAmount[^<]*<\/cbc:PayableAmount>/)?.[0] + '\n';
  const bad = cii.replace(/(<ram:DuePayableAmount>)[^<]+/, '$12486.56');
  writeFileSync('film/research/received-wrong.xml', bad);
  out += 'received CII with amount due 2486.56, POST /v1/inbound/validate -> ' + await (await post('/v1/inbound/validate', bad, 'application/xml')).text() + '\n';
  writeFileSync('film/research/output.txt', out); console.log(out); console.log(ubl.slice(0, 1800)); console.log(pdf.length);
} finally { srv.kill(); }
