export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.3, 0, 0.75], { wide: 2.9, yaw: -8, pitch: 62, lift: -0.02 })], [3, kit.see([0.3, 0, 0.75], { wide: 2.35, yaw: 0, pitch: 76, lift: -0.04 })], [7, kit.see([0.3, 0, 0.75], { wide: 2.3, yaw: 3, pitch: 76, lift: -0.04 })]],
  play(t, p, w, kit) {
    w.hero.position.x = -40;
    const v = p.$('.voice');
    v.style.bottom = 'auto'; v.style.top = '74px'; v.style.left = '760px'; v.style.width = '1060px'; v.style.textAlign = 'right';
    w.out.visible = true; w.out.position.set(0.3, 0, 0.75);
    const spot = [[-0.95, -0.32], [0.95, -0.32], [-0.95, 0.3], [0.95, 0.3]];
    w.checks.forEach((c, i) => {
      const at = 3.2 + i * 0.35;
      c.visible = t > at;
      c.position.set(0.3 + spot[i][0], 0.08 + 0.6 * (1 - kit.drop(t, at, 0.25)), 0.75 + spot[i][1]);
    });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.85 } });
  },
} };
