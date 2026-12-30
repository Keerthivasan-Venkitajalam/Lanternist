// Sends one invoice, as a small business would have it, to the built server and saves what comes out.
import { writeFileSync } from 'node:fs';
const B = 'http://127.0.0.1:8791';
const seller = { name: 'Atelier Lumière BV', vatId: 'BE0123456749', companyId: '0123456749', companyIdScheme: '0208', endpoint: { scheme: '0208', id: '0123456749' }, address: { street: 'Rue de la Loi 16', city: 'Brussel', postalCode: '1000', country: 'BE' } };
const buyer = { name: 'Brouwerij De Kroon NV', vatId: 'BE0765432146', endpoint: { scheme: '0208', id: '0765432146' }, address: { street: 'Grote Markt 1', city: 'Gent', postalCode: '9000', country: 'BE' } };
const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881', delivery: { date: '2026-12-28' }, seller, buyer,
  payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', reference: 'INV-2026-0042', terms: 'Within 30 days' },
  lines: [ { name: 'Brand identity workshop', quantity: 2, unit: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } },
           { name: 'Design books', quantity: 4, unit: 'C62', unitPrice: 39.99, vat: { category: 'S', rate: 6 } } ] };
const post = async (path, body, type = 'application/json') => { const r = await fetch(B + path, { method: 'POST', headers: { 'content-type': type }, body }); return { status: r.status, buf: Buffer.from(await r.arrayBuffer()) }; };
const save = (n, cmd, s) => writeFileSync(new URL(n, import.meta.url), `$ ${cmd}\n${s}\n`);
writeFileSync(new URL('input.json', import.meta.url), JSON.stringify(inv, null, 2));
const j = JSON.stringify(inv);
const v = await post('/v1/invoices/validate', j); save('validate.txt', 'POST /v1/invoices/validate < input.json', `HTTP ${v.status}\n` + JSON.stringify(JSON.parse(v.buf), null, 2));
for (const [n, p] of [['ubl.xml', '/v1/invoices/ubl'], ['cii.xml', '/v1/invoices/cii'], ['facturx.pdf', '/v1/invoices/facturx']]) {
  const r = await post(p, j); writeFileSync(new URL(n, import.meta.url), r.buf); console.log(p, r.status, r.buf.length);
  if (n === 'cii.xml') { const bad = r.buf.toString().replace(/(<ram:DuePayableAmount>)2468\.56/, '$12486.56'); const c = await post('/v1/inbound/validate', bad, 'application/xml'); save('tampered.txt', 'POST /v1/inbound/validate < cii.xml, amount due raised by 18 euros', `HTTP ${c.status}\n` + JSON.stringify(JSON.parse(c.buf), null, 2)); }
}
const miss = structuredClone(inv); delete miss.buyerReference;
const m = await post('/v1/invoices/ubl', JSON.stringify(miss)); save('refused.txt', 'POST /v1/invoices/ubl < input.json without buyerReference', `HTTP ${m.status}\n` + JSON.stringify(JSON.parse(m.buf), null, 2));
