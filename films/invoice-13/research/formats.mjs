import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const srv = spawn(process.execPath, ['<home>/Downloads/eu-einvoice/dist/server.mjs'], { env: { ...process.env, PORT: '8932', HOST: '127.0.0.1' }, stdio: 'ignore' });
const base = 'http://127.0.0.1:8932';
for (let i = 0; i < 80; i++) { try { await fetch(base + '/openapi.json'); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
try {
  const out = ['$ node film/research/formats.mjs', 'The invoice of film/research/invoice.json, with the fields each country adds.'];
  const make = () => JSON.parse(readFileSync('film/research/invoice.json', 'utf8'));
  const go = async (name, path, inv) => {
    const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(inv) });
    const t = await r.text();
    out.push(`${name}: POST ${path} -> ${r.status} ${r.status === 200 ? (t.startsWith('%PDF') ? '%PDF' : t.slice(0, 700)) : t.slice(0, 900)}`);
    if (r.status === 200 && !t.startsWith('%PDF')) writeFileSync(`film/research/fmt-${name}.xml`, t);
  };
  await go('peppol', '/v1/invoices/ubl', make());
  const de = make(); de.profile = 'xrechnung'; de.buyerReference = '04011000-12345-67'; de.seller.contact = { name: 'Lea Peeters', phone: '+32 2 000 00 00', email: 'billing@lumiere.example' };
  await go('xrechnung', '/v1/invoices/ubl', de);
  await go('facturx', '/v1/invoices/facturx', make());
  const ro = make(); ro.profile = 'ro'; ro.seller.address = { street: 'Str. Exemplu 1', city: 'Cluj-Napoca', postalCode: '400001', country: 'RO', region: 'RO-CJ' }; ro.seller.vatId = 'RO1234567897'; delete ro.seller.companyId; delete ro.seller.companyIdScheme; ro.seller.endpoint = { scheme: '9947', id: 'RO1234567897' }; ro.taxCurrency = { code: 'RON', rate: 5 }; ro.seller.address.subdivision = 'RO-CJ';
  await go('ro', '/v1/invoices/ubl', ro);
  const hr = make(); hr.profile = 'hr'; hr.issueTime = '11:40:43'; hr.seller = { name: 'Studio Kvarner d.o.o.', vatId: 'HR48201937567', address: { street: 'Korzo 12', city: 'Rijeka', postalCode: '51000', country: 'HR' }, operator: { name: 'Iva Marić', id: '48201937567' } }; hr.buyer = { name: 'Konoba Učka d.o.o.', vatId: 'HR50933177428', address: { street: 'Obala 3', city: 'Opatija', postalCode: '51410', country: 'HR' } }; hr.lines.forEach((l) => { l.classifications = [{ scheme: 'CG', code: '74.12.11' }]; l.vat.rate = 25; });
  await go('hr', '/v1/invoices/ubl', hr);
  const pl = make(); pl.currency = 'EUR'; pl.seller.vatId = 'PL5260001246'; pl.seller.address.country = 'PL'; pl.taxCurrency = { code: 'PLN', rate: 4.3 }; pl.lines.forEach((l) => (l.vat = { category: 'K' })); pl.delivery.address = { city: 'Gent', country: 'BE' };
  await go('ksef', '/v1/invoices/ksef', pl);
  writeFileSync('film/research/formats.txt', out.join('\n') + '\n');
  console.log(out.join('\n\n'));
} finally { srv.kill(); }
