export default { page: {
  html: '<div class="t"><h2 class="title" data-word="0"></h2><p class="line" data-word="1"></p></div><p data-voice class="voice"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.68, yaw: -4, pitch: 64, side: 0.24 })], [3.4, kit.see([0.05, 0.13, 0.2], { wide: 2.6, yaw: -2, pitch: 66, side: 0.27 })], [8.2, kit.see([1.3, 0.2, 0.18], { wide: 4.7, yaw: -20, pitch: 50, side: 0.05, lift: -0.15 })], [13.5, kit.see([1.3, 0.2, 0.18], { wide: 4.55, yaw: -13, pitch: 52, side: 0.05, lift: -0.15 })]],
  play(t, p, w, kit) {
    w.label.visible = true;
    const v = p.$('.voice'); v.style.left = t < 6 ? '100px' : 'auto'; v.style.right = t < 6 ? 'auto' : '100px';
    w.sheets.empty.visible = t < 3.6; w.sheets.full.visible = t >= 3.6;
    w.copies.forEach((c, i) => {
      const a = 5.9 + i * 0.55, k = kit.ease(t, a, a + 1.5);
      c.visible = t > a;
      c.position.set(kit.mix(0, 0.94 * (i + 1), k), kit.mix(0.11, 0.06 + 0.13 * (i + 1), k) + 0.25 * Math.sin(Math.PI * k), kit.mix(0.03, -0.3 * (i + 1), k));
      c.rotation.set(-Math.PI / 2, 0, kit.degrees((i - 1) * 2 * k));
    });
  },
} };
