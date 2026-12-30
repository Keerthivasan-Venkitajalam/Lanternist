// One invoice from the Studio example: written out, then one total changed, then checked.
import { writeFileSync } from 'node:fs';
import { createApp } from '../../src/app';
import { toCii } from '../../src/cii';
import { toUbl } from '../../src/ubl';
import { MemoryStore } from '../../src/store';
import { SandboxAccessPoint } from '../../src/transport';
import { seller, buyerBE } from '../../tests/fixtures';

const inv = {
  number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881',
  seller, buyer: buyerBE,
  payment: { meansCode: '30', iban: 'BE68 5390 0754 7034', terms: 'Within 30 days' },
  lines: [
    { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S' as const, rate: 21 } },
    { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S' as const, rate: 6 } },
  ],
};
const app = createApp({ store: new MemoryStore(), accessPoint: new SandboxAccessPoint() } as never);
const post = async (path: string, body: string) =>
  (await app.request(path, { method: 'POST', headers: { 'content-type': path.includes('inbound') ? 'application/xml' : 'application/json' }, body })).text();

writeFileSync('film/research/in.json', JSON.stringify(inv, null, 2));
writeFileSync('film/research/ubl.xml', toUbl(inv).xml);
const good = toCii({ ...inv, profile: 'peppol' }).xml;
const bad = good.replace('<ram:DuePayableAmount>2468.56<', '<ram:DuePayableAmount>2486.56<');
writeFileSync('film/research/cii-changed.xml', bad);
const out = [
  '$ node film/research/run.mjs',
  `changed one figure in the CII file: ${good !== bad}`,
  `POST /v1/invoices/validate -> ${await post('/v1/invoices/validate', JSON.stringify(inv))}`,
  `POST /v1/inbound/validate (as written) -> ${await post('/v1/inbound/validate', good)}`,
  `POST /v1/inbound/validate (amount to pay changed 2468.56 -> 2486.56) -> ${await post('/v1/inbound/validate', bad)}`,
].join('\n');
writeFileSync('film/research/check.txt', `${out}\n`);
console.log(out);
