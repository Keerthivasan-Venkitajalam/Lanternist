import { readFileSync } from 'node:fs';
import { validateInvoice } from '../../src/validate';
const inv = JSON.parse(readFileSync('film/research/in.json', 'utf8'));
inv.seller = { ...inv.seller, vatId: 'BE0123456748' };
console.log('$ node film/research/vat.mjs  (seller VAT number mistyped as BE0123456748)');
console.log(JSON.stringify(validateInvoice(inv).errors));
