// film/shots/slip.mjs: what is there, large, in good light. The camera goes in, and the light goes to the one line that matters.
export default { page: {
  html: (w) => `<div class="left fixed"><p class="eyebrow">Harbour Pharmacy</p><h2 class="title" data-word="0"></h2><p data-voice></p></div>${w.slip}`,
  css: (w) => `${w.css} .slip{left:900px;top:150px}`,
  play(t, p) {
    p.camera(t, [[0, { nod: 8, yaw: -20 }], [2.6, { nod: 2, yaw: -7 }], [4.6, { at: '.r1', fill: 0.5, side: 0.2 }]]);
    p.light(t, [[0, {}], [3, { at: '.r1' }]]);
  },
} };

// film/shots/machine.mjs: the fault, and the viewer goes through it. Nearly dark, one thing lit at a time, in the wrong order.
export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="eyebrow" data-word="0"></h2><div data-wave></div><div class="log" data-log></div><p class="n"><b class="i">0</b> of 15</p><p data-voice></p></div>${w.slip}`,
  css: (w) => `${w.css} .slip{left:900px;top:150px} .n{font-size:40px;color:var(--quiet)} .n b{font:600 110px/1 var(--head);color:var(--ink)}`,
  play(t, p) {
    // Down the columns, as the file has them, and not along the rows.
    const cells = [0, 1, 2].flatMap((c) => [0, 1, 2, 3, 4].map((r) => p.$(`.k${c}${r}`))),
      i = p.follow(t, cells, 0.9, { every: 0.42 });
    p.camera(t, [[0, {}], [3, { at: 'table', fill: 0.52, side: 0.22 }], [7.4, {}]]);
    p.log('.log', cells.map((e) => e.textContent), i);
    p.$('.i').textContent = i + 1;
  },
} };

// film/shots/after.mjs: the same slip on the same ground, solved. Only the accent has changed. It is gone over, and comes apart.
export default { page: {
  html: (w) => `<div class="left fixed"><p class="eyebrow">After</p><h2 class="title" data-word="0"></h2><p data-voice></p></div>${w.slip}`,
  css: (w) => `:host{--accent:var(--calm)!important} ${w.css} .slip{left:860px;top:130px} .cell{padding:2px 10px;border-radius:8px}`,
  play(t, p, w, kit) {
    p.scan(t, '.slip', 0.3, 1.9);
    p.apart('.slip', '.cell', kit.ease(t, 2.1, 3.6) - kit.ease(t, 5.2, 6.2), { high: 60, step: 5 });
    p.light(t, [[0, {}], [6, { at: '.r1' }]]);
  },
} };

// film/shots/end.mjs: the name, written the way the project itself writes: as the last line of the slip.
export default { page: {
  html: () => `<div class="middle"><div class="sheet last" data-hero><p class="shop">Every pill, its own hour</p><h2 class="display" data-word="0"></h2><p class="where" data-word="1"></p></div></div>`,
  css: (w) => `:host{--accent:var(--calm)!important} ${w.css} .middle{position:absolute;inset:0;display:grid;place-items:center} .last{position:relative;padding:60px 90px;text-align:center} .last .display{border-top:3px solid #17181c;border-bottom:8px double #17181c;padding:20px 40px;color:#17181c} .where{margin-top:26px;font:500 38px var(--code)}`,
  play(t, p) { p.camera(t, [[0, { at: '.last', fill: 0.5, nod: 4, yaw: 9 }], [3, { at: '.last', fill: 0.56 }]]); },
} };
