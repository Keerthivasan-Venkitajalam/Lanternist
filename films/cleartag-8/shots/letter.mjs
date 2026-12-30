export default { page: {
  html: (w) => `${w.hero}<div class="side fixed" style="top:380px"><h1 class="display" data-word="0"></h1><p data-voice></p></div>`,
  css: (w) => `${w.css} .stage{background:#0d2a33} .display{font-size:112px;line-height:1.05;margin:0 0 40px}`,
  play(t, p, w, kit) {
    p.camera(t, [[0, { at: '.letter', fill: 0.99, side: -0.2 }], [2.5, {}]]);
    p.light(t, [[0, {}], [1.6, { at: '.h', dim: 0.07 }], [3.6, {}]]);
  },
} };
