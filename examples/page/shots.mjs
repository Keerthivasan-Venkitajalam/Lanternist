// film/shots/slip.mjs: what is there, large, in good light, and then the light goes to the one line that matters
export default { page: {
  html: (w) => `<div class="left fixed"><p class="eyebrow">Harbour Pharmacy</p><h2 class="title" data-word="0"></h2><p data-voice></p></div>${w.slip}`,
  css: (w) => `${w.css} .slip{left:900px;top:150px}`,
  play(t, p, w, kit) { p.camera(t, [[0, { nod: 8, yaw: -20 }], [4, { nod: 2, yaw: -7 }]]); p.light(t, [[0, {}], [3, { at: '.r1', dim: 0.5 }]]); },
} };

// film/shots/machine.mjs: the fault, shown happening: the order is wrong, and everybody sees the tangle
export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="eyebrow" data-word="0"></h2><div data-wave></div><div class="panel out"></div><p class="n"><b class="i">0</b> of 15</p><p data-voice></p></div>${w.slip}`,
  css: (w) => `${w.css} .slip{left:900px;top:150px} .out{font:500 34px/1.45 var(--code);height:330px;overflow:hidden} .n{font-size:40px;color:var(--quiet)} .n b{font:600 110px/1 var(--head);color:var(--ink)}`,
  play(t, p) {
    // Down the columns, as the file has them, and not along the rows.
    const cells = [0, 1, 2].flatMap((c) => [0, 1, 2, 3, 4].map((r) => p.$(`.k${c}${r}`))), i = p.follow(t, cells, 0.9, { every: 0.42 });
    p.$('.i').textContent = i + 1; p.$('.out').textContent = cells.slice(0, i + 1).map((e) => e.textContent).slice(-9).join(' ');
  },
} };

// film/shots/after.mjs: the same slip, solved: it is gone over, comes apart, and every row belongs together
export default { page: {
  html: (w) => `<div class="left fixed"><p class="eyebrow">After</p><h2 class="title" data-word="0"></h2><p data-voice></p></div>${w.slip}`,
  css: (w) => `:host{--accent:var(--calm)!important} ${w.css} .slip{left:860px;top:130px} tr{position:relative} .cell{padding:2px 10px;border-radius:8px}`,
  play(t, p, w, kit) { p.camera(t, [[0, {}], [3.4, { nod: 30, yaw: -24 }]]); p.scan(t, '.slip', 0.4, 2.2); [1, 2, 3, 4].forEach((r) => p.lift(`.r${r} .cell`, kit.ease(t, 2.4 + r * 0.25, 3.4 + r * 0.25), { high: 70 })); p.light(t, [[0, {}], [5, { at: '.r1', dim: 0.45 }]]); },
} };

