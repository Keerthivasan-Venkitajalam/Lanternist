// The race of the live page, in full: share of the 833 real mistakes repaired within 1..20 tries.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from '../../hgcjepa/web/lang.js';
import { METHODS, race } from '../../hgcjepa/web/engine.js';
import { Model, unpack } from '../../hgcjepa/web/model.js';
const html = readFileSync(new URL('live.html', import.meta.url), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
const b = Buffer.from(data.weights, 'base64');
const model = new Model(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), data.layout));
const sums = METHODS.map(() => Array(20).fill(0)); let n = 0;
for (const [, , g, w] of data.bugs) { const r = race(model, parse(g), parse(w), 20); if (r) { n++; r.forEach((l, m) => l.forEach((p, k) => { sums[m][k] += p; })); } }
writeFileSync(new URL('curves.json', import.meta.url), JSON.stringify({ n, ...Object.fromEntries(METHODS.map((m, i) => [m, sums[i].map((x) => +(x / n).toFixed(4))])) }));
