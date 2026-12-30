import { computeTotals } from '../../src/calc';
import { validateInvoice } from '../../src/validate';
import { domestic } from '../../tests/fixtures';

// The invoice of the Studio's "Check a file" picture: two of the lines.
const invoice: any = { ...domestic, allowances: undefined, charges: undefined, prepaidAmount: undefined,
  lines: [domestic.lines[0], domestic.lines[2]] };
const t = computeTotals(invoice);
const c = (n: bigint) => (Number(n) / 100).toFixed(2);
console.log('line 1:', invoice.lines[0].name, invoice.lines[0].quantity, 'x', invoice.lines[0].unitPrice, '=', c(t.lines[0].net));
console.log('line 2:', invoice.lines[1].name, invoice.lines[1].quantity, 'x', invoice.lines[1].unitPrice, '=', c(t.lines[1].net));
for (const b of t.breakdown) console.log('VAT', b.vat.rate, '% on', c(b.taxable), '=', c(b.tax));
console.log('amount due computed from the lines:', c(t.payable));
const ok = validateInvoice(invoice);
console.log('valid:', ok.valid, 'errors:', ok.errors.length);
const bad = validateInvoice({ ...invoice, buyerReference: undefined, orderReference: undefined });
console.log('without a buyer reference:', JSON.stringify(bad.errors[0]));
const vat = validateInvoice({ ...invoice, seller: { ...invoice.seller, vatId: 'BE0123456748' } });
console.log('one digit of the VAT number changed:', JSON.stringify(vat.errors[0]));
