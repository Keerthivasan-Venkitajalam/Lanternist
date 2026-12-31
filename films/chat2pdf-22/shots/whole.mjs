export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-1.04, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [2, kit.see([-1.04, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [7, kit.see([0.9, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [11.8, kit.see([0, 0, 1.45], { wide: 5.7, yaw: 0, pitch: 70, lift: -0.03 })]],
  play(t, p, w, kit) {
    w.hero.position.x = -40;
    const v = p.$('.voice');
    if (t < 10) { v.style.bottom = 'auto'; v.style.top = '46px'; }
    w.kinds.forEach((s, i) => {
      const at = i * 0.55, k = i === 0 ? 1 : kit.ease(t, at, at + 1.2);
      s.visible = k > 0;
      s.position.set(-2.08 + i * 1.04, 0.01 + i * 0.002 + 0.14 * (1 - k), 1.3);
    });
    w.tags.forEach((s, i) => {
      const k = kit.ease(t, 5 + i * 0.22, 5.8 + i * 0.22);
      s.visible = t > 5 + i * 0.22;
      s.position.set(-1.9 + i * 0.76, 0.12 * (1 - k), 2.22);
    });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.82 } });
  },
} };
