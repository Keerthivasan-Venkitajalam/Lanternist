// The six formats, each written by the engine from a JSON invoice (Belgium: the film's invoice; the others: tests/fixtures.ts).
import { writeFileSync, readFileSync } from 'node:fs';
import { createApp } from '../../src/app';
import { MemoryStore } from '../../src/store';
import { SandboxAccessPoint } from '../../src/transport';
import * as f from '../../tests/fixtures';

const film = JSON.parse(readFileSync('film/research/in.json', 'utf8'));
const app = createApp({ store: new MemoryStore(), accessPoint: new SandboxAccessPoint() } as never);
const jobs: [string, string, unknown][] = [
  ['Peppol', '/v1/invoices/ubl', film],
  ['XRechnung', '/v1/invoices/cii', f.xrechnung],
  ['Factur-X', '/v1/invoices/cii', f.facturx],
  ['eRacun', '/v1/invoices/ubl', f.croatia],
  ['CIUS-RO', '/v1/invoices/ubl', f.romania],
  ['KSeF', '/v1/invoices/ksef', f.poland],
];
const out = [];
for (const [name, path, inv] of jobs) {
  const res = await app.request(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(inv) });
  const xml = await res.text();
  writeFileSync(`film/research/${name}.xml`, xml);
  const pick = (re: RegExp) => xml.match(re)?.[1] ?? '';
  out.push({ name, status: res.status, number: (inv as any).number, root: pick(/<([A-Za-z:]+)[ >]/.source ? /\?>\s*<([A-Za-z:]+)/ : /x/),
    id: pick(/CustomizationID>([^<]+)</) || pick(/GuidelineSpecifiedDocumentContextParameter>\s*<ram:ID>([^<]+)</) || pick(/kodSystemowy="([^"]+)"/),
    total: pick(/PayableAmount[^>]*>([^<]+)</) || pick(/DuePayableAmount>([^<]+)</) || pick(/<P_15>([^<]+)</), currency: (inv as any).currency,
    buyer: (inv as any).buyer.name, seller: (inv as any).seller.name, head: xml.split('\n').slice(0, 14) });
}
writeFileSync('film/research/six.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.map(({ head, ...o }) => o), null, 1));
