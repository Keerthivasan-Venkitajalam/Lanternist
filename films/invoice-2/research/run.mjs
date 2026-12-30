// Runs the project's own engine (no installed packages needed) and prints what it really answers.
import { register } from 'node:module';
register('./hook.mjs', import.meta.url);
const { validateInvoice } = await import('../../src/validate.ts');
const { computeTotals } = await import('../../src/calc.ts');
const { toUbl } = await import('../../src/ubl.ts').then((m) => ({ toUbl: m.toUbl ?? m.buildUbl ?? m.generateUbl ?? Object.values(m).find((f) => typeof f === 'function') }));
const { seller, buyerBE } = await import('../../tests/fixtures.ts');
const inv = { number: 'INV-2026-0042', issueDate: '2026-12-28', dueDate: '2027-01-27', currency: 'EUR', buyerReference: 'PO-77881', seller, buyer: buyerBE,
  payment: { meansCode: '30', iban: 'BE68 5390 0754 7034' },
  lines: [ { name: 'Brand identity workshop', quantity: 2, unitCode: 'DAY', unitPrice: 950, vat: { category: 'S', rate: 21 } },
           { name: 'Design books', quantity: 4, unitPrice: 39.99, vat: { category: 'S', rate: 6 } } ] };
console.log('INPUT ' + JSON.stringify(inv.lines));
console.log('VALIDATE ' + JSON.stringify(validateInvoice(inv)));
console.log('TOTALS ' + JSON.stringify(computeTotals(inv), (k, v) => (typeof v === 'bigint' ? String(v) : v)));
const bad = structuredClone(inv); delete bad.buyerReference; bad.seller = { ...seller, vatId: 'BE0123456700' };
console.log('BROKEN ' + JSON.stringify(validateInvoice(bad), null, 1));
console.log(toUbl(inv));
