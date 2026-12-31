// Every real mistake with a plain-words task, all four orders, on the bundled network.
import { readFileSync } from 'node:fs';
import { applyAction, parse, run, source } from '../../hgcjepa/web/lang.js';
import { METHODS, arrange, rank, triesNeeded } from '../../hgcjepa/web/engine.js';
import { Model, unpack } from '../../hgcjepa/web/model.js';
import { TASKS } from '../../hgcjepa/web/tasks.js';
const html = readFileSync(new URL('live.html', import.meta.url), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
const b = Buffer.from(data.weights, 'base64');
const model = new Model(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), data.layout));
const out = [];
for (const [p, id, good, wrong] of data.bugs) {
  if (!TASKS[p]) continue;
  const { ranked } = rank(model, parse(good), parse(wrong));
  const tries = METHODS.map((m) => triesNeeded(arrange(ranked, m)));
  const i = ranked.findIndex((c) => c.fixes);
  const fix = source(applyAction(parse(wrong), ranked[i].action));
  // on a grid
  out.push({ p, id, n: ranked.length, fixes: ranked.filter((c) => c.fixes).length, tries, good, wrong, fix, author: fix.trim() === good.trim() });
}
console.log(JSON.stringify(out));
