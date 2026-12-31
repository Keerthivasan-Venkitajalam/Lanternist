export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.48, yaw: 4, pitch: 36, lift: -0.13 })], [2.6, kit.see([-1.2, 0, 0.75], { wide: 2.6, yaw: 0, pitch: 70, lift: -0.02 })]],
  play(t, p, w, kit) {
    const k = kit.ease(t, 0.3, 1.8);
    w.torn.visible = k < 1;
    w.torn.position.set(kit.mix(-1.3, -5.5, k), 0.002, 0.82);
    w.torn.rotation.y = -0.6 * k;
    const go = kit.ease(t, 1.8, 3.0), lay = kit.ease(t, 3.0, 4.6), head = -1.56 + 0.63 * lay;
    w.hero.children[7].visible = t < 1.8;
    w.spool.visible = t >= 1.8;
    w.spool.position.set(kit.mix(-0.66, head + 0.1, go), 0, kit.mix(-0.62, 0.75, go));
    const s = w.strip[0];
    s.visible = lay > 0.02;
    s.scale.set(Math.max(0.02, lay), 1, 1);
    s.position.set(-1.56 + 0.315 * lay, 0.002, 0.75);
  },
} };
