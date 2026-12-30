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

// film/shots/one.mjs: one thing alone in the middle. The room turns red when it is wrong.
export default { page: {
  html: () => `<div class="middle"><p class="eyebrow">Warfarin, said the machine</p><div class="huge" id="hour" data-hero>08:00</div></div><h2 class="title fixed low" data-word="0"></h2>`,
  css: (w) => `${w.css} .low{position:absolute;left:0;right:0;bottom:150px;text-align:center}`,
  play(t, p, w, kit) {
    p.mood(t, [[0, null], [1.6, 'var(--accent)']]);
    p.$('#hour').style.color = t > 1.6 ? 'var(--accent)' : '';
    p.mark('#hour', kit.ease(t, 2, 2.7), { kind: 'under' });
    p.camera(t, [[0, { at: '#hour', fill: 0.42 }], [4, { at: '#hour', fill: 0.6 }]]);
  },
} };

// film/shots/wonder.mjs: the great shot, and the main thing the project does: the slip falls into light and is four hours of a day.
// Every hour comes to the front with what is really in it. Nothing else moves, the camera least of all.
const HOURS = [['08:00', 'Metformin', '#5fd3a6', ['dose     500 mg', 'with     breakfast', 'left     42', 'next     31 Dec']], ['08:00', 'Atenolol', '#7db8ff', ['dose     50 mg', 'with     water', 'left     18', 'next     31 Dec']], ['18:00', 'Warfarin', '#e9c46a', ['dose     3 mg', 'never    in the morning', 'left     11', 'next     today']], ['22:00', 'Zopiclone', '#b79bff', ['dose     7.5 mg', 'with     nothing', 'left     6', 'next     today']]];
export default { page: {
  html: (w) => `${w.slip}<div class="parade">${HOURS.map(([h, n, c, l]) => `<div class="glass hour" style="--c:${c}"><b>${h}</b><h3>${n}</h3><pre class="code">${l.join('\n')}</pre></div>`).join('')}</div><h2 class="title fixed top" data-word="0"></h2>`,
  css: (w) => `:host{--accent:var(--calm)!important} ${w.css} .slip{left:510px;top:150px} .hour{width:600px;height:620px;box-sizing:border-box} .hour b{font:600 150px/1 var(--head);color:var(--c)} .hour h3{font:600 60px/1.2 var(--body);margin:18px 0 34px} .hour pre{font-size:34px;line-height:1.6;margin:0;color:var(--quiet)} .top{position:absolute;left:0;right:0;top:56px;text-align:center}`,
  play(t, p) { p.spread(t, '.slip', '.hour', 0.8, { every: 1.4 }); },
} };

// film/shots/trust.mjs: why somebody should believe it. The same cards, and the thread of light that runs on under them.
export default { page: {
  html: (w) => `<div class="row">${['#5fd3a6', '#7db8ff', '#e9c46a', '#b79bff'].map((c, i) => `<div class="glass one" style="--c:${c}"><h3>${['Metformin', 'Atenolol', 'Warfarin', 'Zopiclone'][i]}</h3></div>`).join('')}</div><h2 class="title fixed top" data-word="0"></h2>`,
  css: (w) => `${w.css} .row{position:absolute;left:120px;right:120px;top:330px;display:flex;justify-content:space-between} .one{width:380px;height:420px;box-sizing:border-box} .one h3{font:600 48px/1.2 var(--body)} .top{position:absolute;left:0;right:0;top:90px;text-align:center}`,
  play(t, p) { p.mood(t, [[0, null], [2.8, 'var(--calm)']]); p.approve(t, '.one', 0.8); },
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

// film/shots/end.mjs: the last page. The logo comes together out of light, and the colours are the ones the film has used.
export default { page: {
  html: () => `<div class="ending" data-hero><svg class="logo" viewBox="0 0 100 100" width="250" height="250"><rect width="100" height="100" rx="24" fill="#5fd3a6"/><rect x="18" y="38" width="64" height="26" rx="13" fill="#fbfaf6"/><path d="M50 38h19a13 13 0 0 1 0 26H50z" fill="#17323a"/></svg><h1 class="name" data-word="0"></h1><p class="line" data-word="1"></p><ul><li style="--c:#5fd3a6">08:00</li><li style="--c:#e9c46a">18:00</li><li style="--c:#b79bff">22:00</li></ul><p class="code" data-word="2"></p></div>`,
  css: (w) => w.css,
  play(t, p) { p.mood(t, [[0, 'var(--calm)']]); p.gather(t, '.logo', 0.2); p.arrive(t, 'li', 1.8, { every: 0.12, y: 24 }); },
} };
