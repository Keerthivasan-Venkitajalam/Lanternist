// The balance is still tipped. The name arrives over it.
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="obj" data-hero></div><p class="count fixed" id="n"></p>`,
  css: (w) => `${w.css} .count{position:absolute;left:0;right:0;top:960px;margin:0;text-align:center;font:600 48px var(--code);color:var(--ink)} .obj{left:460px;top:300px;width:1000px;height:680px}`,
  play(t, p, w, kit) {
    const h = w.hero; h.weights.forEach((g) => { g.visible = true; g.position.y = 0.03; }); h.card.visible = true; h.card.position.y = 0.14; h.tag.show(0); h.tip(0.8);
    h.weights.forEach((g, i) => { g.position.y = 0.03 + 0.26 * kit.pulse(t, 1.0 + i * 0.8, 1.8 + i * 0.8); });
    const n = Math.min(3, Math.floor((t - 1.0) / 0.8));
    p.$('#n').textContent = t < 1.0 ? '' : ['1,900.00', '1,900.00 + 159.96', '1,900.00 + 159.96 + 399.00', '1,900.00 + 159.96 + 399.00 + 9.60'][n];
    p.mood(t, [[0, 'var(--wrong)']]);
    p.solid(t, '.obj', h, { yaw: 18 - 4 * t, pitch: 12 });
    p.camera(t, [[0, { at: '.obj', fill: 0.66 }], [2.8, { at: '.obj', fill: 0.56 }]]);
  },
} };
