export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="display" data-word="0"></h2><h3 class="line" data-word="1"></h3><p data-voice></p></div>${w.sheet('d', '<span class="total claimed" id="total">€2,486.56</span>')}`,
  css: (w) => `${w.css} .left{position:absolute;left:110px;top:250px;width:860px} .left h2{font-size:150px;line-height:1;margin:0 0 40px} .left h3{margin:0 0 110px} .left [data-voice]{font-size:38px;max-width:760px} .inv.d{left:1060px;top:40px}`,
  play(t, p, w, kit) {
    const k = kit.arrive(t, 2.6, 3.8);
    p.put(".inv", { x: 700 * (1 - k) - 0, turn: 2 + 5 * (1 - k) });
    p.light(t, [[0, {}], [4.2, { at: '.inv .pay', dim: 0.12 }], [6.4, {}]]);
    p.camera(t, [[0, {}], [7.5, { at: '.inv', fill: 0.95, side: 0.24 }]]);
  },
} };
