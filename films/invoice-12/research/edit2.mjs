import { readFileSync as r, writeFileSync as w } from 'node:fs';
const ed = (f, list) => { let s = r(f, 'utf8'); for (const [a, b] of list) { if (!s.includes(a)) console.log('MISSING', f, a.slice(0, 60)); s = s.replace(a, () => b); } w(f, s); };
ed('film/shots/part.mjs', [
 ['<div class="claim"><span>2,4</span><i class="d">86</i><span>.56</span><em>the file says</em></div>', '<div class="claim"><span>2,4</span><i class="d">86</i><span>.56</span></div><em class="says">the file says</em>'],
 ['.d{font-style:normal;', '.claim{display:flex;justify-content:flex-end} .says{text-align:right} .d{font-style:normal;'],
 ["p.$('.claim').style.opacity = kit.ease(t, 4.8, 5.3) * (1 - kit.ease(t, 8.3, 9));", "p.$('.claim').style.opacity = p.$('.says').style.opacity = kit.ease(t, 4.8, 5.3) * (1 - kit.ease(t, 8.3, 9));"],
]);
