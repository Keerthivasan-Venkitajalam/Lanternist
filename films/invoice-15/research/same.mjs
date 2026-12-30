// The invoice of the Studio screenshot, sent through the built server in each format that takes it unchanged.
import { writeFileSync } from 'node:fs';
import { domestic } from '../../tests/fixtures.ts';
const base = 'http://127.0.0.1:47931';
const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
  seller: domestic.seller, buyer: domestic.buyer, payment: domestic.payment, delivery: { date: '2026-12-28' },
  lines: [{ name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } },
          { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } }] };
const post = async (p, body, type = 'application/json') => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': type }, body }); return [r.status, await r.text()]; };
const out = ['$ node film/research/same.mjs'];
const pick = (x, re) => (x.match(re) || []).slice(0, 2).join('\n  ');
for (const [name, p, profile] of [['peppol ubl', '/v1/invoices/ubl'], ['xrechnung ubl', '/v1/invoices/ubl', 'xrechnung'], ['cii', '/v1/invoices/cii'], ['factur-x', '/v1/invoices/facturx']]) {
  const [s, t] = await post(p, JSON.stringify({ ...inv, ...(profile ? { profile, seller: { ...inv.seller, contact: { ...inv.seller.contact, phone: '+32 2 555 01 00' } } } : {}) }));
  out.push(`${name}: ${s}`);
  if (name !== 'factur-x') out.push('  ' + pick(t, /<(cbc:CustomizationID|cbc:PayableAmount|ram:DuePayableAmount)[^>]*>[^<]*<\/[^>]+>|<ram:ID>urn:[^<]*<\/ram:ID>/g));
  else out.push('  ' + t.slice(0, 8));
  if (name === 'cii') {
    out.push('the file with its amount due raised: ' + t.match(/DuePayableAmount>([^<]+)/)[1] + ' -> 2486.56');
    out.push('  ' + (await post('/v1/inbound/validate', t.replace(/(DuePayableAmount>)[^<]+/, '$12486.56'), 'application/xml'))[1]);
  }
}
writeFileSync('film/research/same.txt', out.join('\n') + '\n');
console.log(out.join('\n'));
