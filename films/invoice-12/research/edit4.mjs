import { readFileSync as r, writeFileSync as w } from 'node:fs';
const ed = (f, list) => { let s = r(f, 'utf8'); for (const [a, b] of list) { if (!s.includes(a)) console.log('MISSING', f, a.slice(0, 60)); s = s.replace(a, () => b); } w(f, s); };
ed('film/shots/whole.mjs', [['wersjaSchemy\\n 1-0E', 'schema 1-0E']]);
ed('film/shots/break.mjs', [['kit.leave(t, 1, 1.9), back = kit.arrive(t, 2.4, 3.6)', 'kit.leave(t, 1.3, 1.9), back = kit.arrive(t, 2, 3)'], ['t < 2.2 ? 1900', 't < 1.95 ? 1900'], ['t < 2.2 ? 4', 't < 1.95 ? 4']]);
ed('film/shots/studio.mjs', [['[3.2, { at:', '[2.4, { at:'], ['[8, { at:', '[7, { at:']]);
