export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div><div class="hero" data-hero>${w.sheet}</div>`,
  css: (w) => `${w.css} .hero .to{margin-top:60px} .hero .s1,.hero .s2{display:none} .hero{position:absolute;left:1010px;top:70px;width:700px;height:940px}`,
  play(t, p, w, kit) {
    p.put('.hero', { y: 700 * (1 - kit.settle(t, 0.3, 1.2, 0.15)), turn: -1.2 });
    p.camera(t, [[0, { at: '.hero', fill: 0.96, side: 0.2 }], [2.4, { at: '.a4 .top', fill: 0.46, side: 0.2 }], [5, { at: '.a4 .due', fill: 0.46, side: 0.2 }]]);
    p.light(t, [[0, {}], [3.2, { at: '.hero', dim: 0.5 }]]);
  },
} };
