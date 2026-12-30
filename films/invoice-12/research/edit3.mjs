import { readFileSync as r, writeFileSync as w } from 'node:fs';
const ed = (f, list) => { let s = r(f, 'utf8'); for (const [a, b] of list) { if (!s.includes(a)) console.log('MISSING', f, a.slice(0, 60)); s = s.replace(a, () => b); } w(f, s); };
ed('film/shots/return.mjs', [
  ['.a{left:330px;top:220px}', '.a{left:300px;top:200px} .a .stamp{left:24px;top:545px;font-size:42px;background:#f7f8f6}'],
  ['left:1260px;top:110px;width:400px', 'left:1390px;top:140px;width:460px'],
  ['.leaf b{display:block;', '.leaf b{white-space:nowrap;display:block;'],
  ["p.mood(t, [[0, 'var(--green)']]);", "p.mood(t, [[0, 'var(--green)']]);\n    p.$('.file').style.opacity = t > 1 ? 0 : 1;"],
]);
ed('film/research/s6.mjs', [["[0.6,'Same lines, and this time it goes through.']", "[0.6,'Same lines, and now the file checks out.',['json']]"]]);
