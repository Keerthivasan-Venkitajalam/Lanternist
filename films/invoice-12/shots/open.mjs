export default { page: {
  html: (w) => `${w.sheet({ cls: 'a' })}<div class="glass leaf" style="--c:#c9d3de"><h1 data-word="0"></h1></div><p data-voice></p>`,
  css: (w) => `${w.css} .a{left:90px;top:270px} .leaf{position:absolute;left:1100px;top:110px;width:760px;height:330px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#16243d}
   .leaf h1{margin:0;font:700 128px/1.05 var(--head);text-align:center}`,
  play(t, p, w, kit) {
    const k = kit.settle(t, 0.3, 1.2, 0.25);
    p.$('.leaf').style.transform = `translateY(${-520 * (1 - k)}px) rotate(${3 - 7 * (1 - k)}deg)`;
    p.mood(t, [[0, null], [2.6, 'var(--red)']]);
    p.light(t, [[0, {}], [3.2, { at: '.a', dim: 0.3 }], [6, {}]]);
    p.$('.file').style.color = t > 2.6 ? '#a3151d' : '';
    p.mark('.file', kit.ease(t, 2.6, 3.2), { kind: 'ring', colour: '#a3151d' });
    p.camera(t, [[0, {}], [3, { at: { x: 0, y: 70, w: 1920, h: 940 }, fill: 1 }]]);
  },
} };
