// node film/research/run.mjs : starts the built server, sends one invoice as a Belgian studio would, saves what comes back.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '47631', HOST: '127.0.0.1', DATABASE_PATH: '' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:47631';
const R = 'film/research/';
const invoice = {
  number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
  seller: { name: 'Atelier Lumière BV', vatId: 'BE0123456749', companyId: '0123456749', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0123456749' }, address: { street: 'Rue de la Loi 16', city: 'Brussel', postalCode: '1000', country: 'BE' } },
  buyer: { name: 'Brouwerij De Kroon NV', vatId: 'BE0765432146', endpoint: { scheme: '0208', id: '0765432146' }, address: { street: 'Grote Markt 1', city: 'Gent', postalCode: '9000', country: 'BE' } },
  delivery: { date: '2026-12-28' },
  payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', reference: 'INV-2026-0042', terms: 'Within 30 days' },
  lines: [
    { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } },
    { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } },
  ],
};
const post = (p, body, type = 'application/json') => fetch(base + p, { method: 'POST', headers: { 'content-type': type }, body });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  const api = await (await fetch(base + '/openapi.json')).json();
  const log = ['$ node film/research/run.mjs', `server version ${api.info.version}`];
  const json = JSON.stringify(invoice, null, 2);
  writeFileSync(R + 'invoice.json', json);
  const v = await (await post('/v1/invoices/validate', json)).json();
  log.push('POST /v1/invoices/validate -> ' + JSON.stringify(v));
  let cii;
  for (const [path, file] of [['/v1/invoices/ubl', 'out-ubl.xml'], ['/v1/invoices/cii', 'out-cii.xml'], ['/v1/invoices/facturx', 'out-facturx.pdf']]) {
    const res = await post(path, json);
    const buf = Buffer.from(await res.arrayBuffer());
    if (file !== 'out-facturx.pdf') writeFileSync(R + file, buf); else writeFileSync('film/assets/' + file, buf);
    if (file === 'out-cii.xml') cii = buf.toString();
    log.push(`POST ${path} -> ${res.status} ${res.headers.get('content-type')} ${buf.length} bytes`);
  }
  const bad = cii.replace('>2468.56</ram:DuePayableAmount>', '>2486.56</ram:DuePayableAmount>');
  if (bad === cii) log.push('tamper failed');
  const r = await (await post('/v1/inbound/validate', bad, 'application/xml')).json();
  log.push('CII with amount due changed from 2468.56 to 2486.56, POST /v1/inbound/validate ->', JSON.stringify(r, null, 2));
  const noRef = { ...invoice, buyerReference: undefined };
  const e = await post('/v1/invoices/ubl', JSON.stringify(noRef));
  log.push(`without buyerReference, POST /v1/invoices/ubl -> ${e.status} ${await e.text()}`);
  writeFileSync(R + 'session.txt', log.join('\n') + '\n');
  console.log(log.join('\n'));
} finally { srv.kill(); }
