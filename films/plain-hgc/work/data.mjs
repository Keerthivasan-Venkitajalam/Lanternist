// Everything the film shows about the guard program, computed by the project's own code and weights.
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from '../../hgcjepa/web/lang.js';
import { Model, unpack } from '../../hgcjepa/web/model.js';
import { rank, arrange, triesNeeded } from '../../hgcjepa/web/engine.js';
const at = (f) => readFileSync(new URL(f, import.meta.url));
const m = new Model(unpack(new Uint8Array(at('weights.bin')).buffer, JSON.parse(at('layout.json'))));
const { bugs } = JSON.parse(at('../../hgcjepa/bugs/contest.json'));
const x = bugs[794];
const good = L.parse(x.good), bug = L.parse(x.bug);
const { ranked } = rank(m, good, bug);
const seq = (p) => L.run(p).map((r) => ({ s: r.steps.map((s) => s[0]).join(''), r: r.outcome === 'return' ? r.result : r.outcome }));
const src = (p) => (L.source)(p).split('\n');
const base = src(bug);
const out = {
  problem: x.problem, wrong: x.wrong, accepted: x.accepted, bug: base, good: src(good), calls: L.TEST_INPUTS,
  seqGood: seq(good), seqBug: seq(bug),
  tries: Object.fromEntries(['blind', 'network', 'lines', 'both'].map((k) => [k, triesNeeded(arrange(ranked, k))])),
  edits: ranked.map((c) => { const p = L.applyAction(bug, c.action), s = src(p); const i = s.length === base.length ? s.findIndex((l, j) => l !== base[j]) : -1;
    return { energy: +c.energy.toFixed(4), right: c.right, fixes: c.fixes, line: i, text: i < 0 ? s.join('\n') : s[i].trim(), run: seq(p).map((q) => [q.s.slice(0, 160), q.r]) }; }),
};
writeFileSync(new URL('../data.json', import.meta.url), JSON.stringify(out, (k, v) => typeof v === 'bigint' ? Number(v) : v));
console.log(JSON.stringify({ ...out, edits: undefined }, (k, v) => typeof v === 'bigint' ? Number(v) : v));
out.edits.forEach((e, i) => console.log(i + 1, e.energy, e.right, e.fixes ? 'FIX' : '', e.line, JSON.stringify(e.text), e.run.map((r) => r[0].slice(0, 14) + '(' + r[0].length + ')>' + r[1]).join(' ')));
