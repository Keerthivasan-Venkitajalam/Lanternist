import { readFileSync } from 'node:fs';
import { parse, run, applyAction } from '../../hgcjepa/web/lang.js';
import { Model, unpack } from '../../hgcjepa/web/model.js';
import { rank, arrange, triesNeeded } from '../../hgcjepa/web/engine.js';
import { TASKS } from '../../hgcjepa/web/tasks.js';
const b = readFileSync(new URL('weights.bin', import.meta.url));
const m = new Model(unpack(new Uint8Array(b).buffer, JSON.parse(readFileSync(new URL('layout.json', import.meta.url)))));
const { bugs } = JSON.parse(readFileSync(new URL('../../hgcjepa/bugs/contest.json', import.meta.url)));
const rows = [];
for (const [i, x] of bugs.entries()) {
  if (!x.repairs) continue;
  const good = parse(x.good), bug = parse(x.bug);
  const { ranked } = rank(m, good, bug);
  const t = Object.fromEntries(['blind', 'network', 'lines', 'both'].map((k) => [k, +triesNeeded(arrange(ranked, k)).toFixed(1)]));
  const seq = (p) => run(p).map((r) => r.steps.map((s) => s[0]).join('') + (r.outcome === 'return' ? '>' + r.result : '!' + r.outcome));
  rows.push({ i, p: x.problem, n: ranked.length, ...t, g: seq(good), b: seq(bug), good: x.good, bug: x.bug, task: TASKS[x.problem] });
}
const ok = rows.filter((r) => r.n >= 40 && r.network <= 4 && r.blind >= 10 && r.good.split('\n').length <= 9 && r.g.join() .replace(/[>!][^,]*/g,'') !== r.b.join().replace(/[>!][^,]*/g,'') && r.task);
console.log(rows.length, ok.length);
const seen=new Set();
for (const r of ok.sort((a, b) => b.g.join('').length - a.g.join('').length)) { const k=r.p+r.g.join()+r.b.join(); if(seen.has(k)) continue; seen.add(k); if (seen.size > 26) break; console.log(`#${r.i} ${r.p} n=${r.n} net=${r.network} lines=${r.lines} both=${r.both} blind=${r.blind}\n  ${r.task}\n  G ${r.g.join('  ')}\n  B ${r.b.join('  ')}\n--bug\n${r.bug}\n--good\n${r.good}`); }
