// The same invoice in each country's format, and what a missing field is told.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '<project>/dist/server.mjs'], { env: { ...process.env, PORT: '47333', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:47333';
try {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  const inv = () => JSON.parse(readFileSync('film/research/in.json', 'utf8'));
  const post = async (p, b) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); return [r.status, await r.text()]; };
  let out = '$ node film/research/formats.mjs\n';
  const show = async (label, path, b) => { const [s, t] = await post(path, b); out += `\n=== ${label} ${path} ${s}\n${t.slice(0, 700)}\n`; };
  await show('Peppol', '/v1/invoices/ubl', inv());
  const de = inv(); de.profile = 'xrechnung'; de.seller.contact = { name: 'Lea Peeters', phone: '+32 2 000 00 00', email: 'billing@lumiere.example' };
  await show('XRechnung', '/v1/invoices/cii', de);
  await show('Factur-X', '/v1/invoices/cii', inv());
  const hr = inv(); hr.profile = 'hr'; hr.issueTime = '11:40:00'; hr.seller.vatId = 'HR48201937567'; hr.seller.address.country='HR'; hr.seller.operator = { name: 'Iva Marić', id: '50933177428' }; delete hr.seller.endpoint; delete hr.seller.companyId; delete hr.seller.companyIdScheme; hr.buyer.endpoint={scheme:'9934',id:'50933177428'}; hr.buyer.vatId='HR50933177428'; hr.lines.forEach(l => { l.classifications = [{ scheme: 'CG', code: '74.12.11' }]; l.vat.rate = 25; }); hr.payment.iban='HR1210010051863000160';
  await show('eRacun', '/v1/invoices/ubl', hr);
  const ro = inv(); ro.profile = 'ro'; ro.seller.address.country='RO'; ro.seller.vatId='RO12345678'; ro.currency='RON'; ro.seller.address.subdivision='RO-B'; ro.seller.address.city='SECTOR1'; ro.buyer.address.country='RO'; ro.buyer.address.subdivision='RO-CJ'; ro.buyer.vatId='RO87654321';
  await show('CIUS-RO', '/v1/invoices/ubl', ro);
  const pl = inv(); pl.seller.vatId='PL5260250274'; pl.seller.address.country='PL'; pl.currency='PLN'; pl.lines.forEach(l => { l.vat.rate = 23; });
  await show('KSeF', '/v1/invoices/ksef', pl);
  const miss = inv(); delete miss.buyerReference;
  await show('missing buyer reference', '/v1/invoices/validate', miss);
  const k = { 'content-type': 'application/json', 'idempotency-key': 'INV-2026-0042' };
  for (const n of [1, 2]) { const r = await fetch(base + '/v1/invoices/send', { method: 'POST', headers: k, body: JSON.stringify(inv()) }); out += `\n=== send ${n} with the same Idempotency-Key ${r.status}\n${(await r.text()).slice(0, 300)}\n`; }
  writeFileSync('film/research/formats.txt', out); console.log(out);
} finally { srv.kill(); }
