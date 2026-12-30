// Runs the built server's API on one invoice from the tests, then raises the amount due by 18 euros.
import { writeFileSync } from 'node:fs';
import { domestic } from '../../tests/fixtures.ts';
const base = 'http://127.0.0.1:47931';
const post = (p, body, type = 'application/json') => fetch(base + p, { method: 'POST', headers: { 'content-type': type }, body });
const out = [];
const api = await (await fetch(base + '/openapi.json')).json();
out.push(`version of the running server: ${api.info.version}`);
writeFileSync('film/research/in.json', JSON.stringify(domestic, null, 2));
const inJson = JSON.stringify(domestic);
for (const p of ['/v1/invoices/ubl', '/v1/invoices/cii', '/v1/invoices/facturx']) {
  const r = await post(p, inJson);
  const b = Buffer.from(await r.arrayBuffer());
  out.push(`POST ${p} -> ${r.status} ${r.headers.get('content-type')} ${b.length} bytes`);
  writeFileSync('film/research/out-' + p.split('/').pop() + (p.endsWith('facturx') ? '.pdf' : '.xml'), b);
}
const v = await (await post('/v1/invoices/validate', inJson)).json();
out.push('POST /v1/invoices/validate -> ' + JSON.stringify(v, null, 1));
const cii = await (await post('/v1/invoices/cii', inJson)).text();
const good = /<ram:DuePayableAmount>([^<]+)</.exec(cii)[1];
const bad = (Number(good) + 18).toFixed(2);
const forged = cii.replace(`<ram:DuePayableAmount>${good}<`, `<ram:DuePayableAmount>${bad}<`);
out.push(`amount due in the file changed from ${good} to ${bad}`);
out.push('POST /v1/inbound/validate -> ' + JSON.stringify(await (await post('/v1/inbound/validate', forged, 'application/xml')).json(), null, 1));
writeFileSync('film/research/run.txt', '$ node film/research/run.mjs\n' + out.join('\n') + '\n');
console.log(out.join('\n'));
