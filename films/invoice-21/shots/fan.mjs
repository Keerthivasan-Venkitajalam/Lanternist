export default { page: {
  html: '<h2 class="title top fixed" data-word="0"></h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.1, 0.15], { wide: 3.4, yaw: 0, pitch: 76, lift: -0.04 })], [4.6, kit.see([0, 0.1, 0.2], { wide: 2.8, yaw: 0, pitch: 80, lift: -0.04 })], [8, kit.see([2.03, 0.05, 0], { wide: 5.6, yaw: 0, pitch: 72, lift: -0.04 })]],
  play(t, p, w, kit) {
    // the old total goes, then each amount lands and the sum in the box grows
    const lands = [2.0, 3.2, 4.4];
    w.show(t < 0.8 ? 'ringed' : t < lands[0] ? 'empty' : t < lands[1] ? 'sum1' : t < lands[2] ? 'sum2' : 'right');
    w.pencil.position.set(-1.1, 0.03, 0.4);
    [-0.135, 0, 0.135].forEach((z, i) => {
      const end = lands[i], up = kit.ease(t, end - 1.0, end - 0.6), go = kit.ease(t, end - 0.6, end), c = w.chips[i];
      c.visible = t > end - 1.0 && t < end;
      c.position.set(kit.mix(0.3, 0, go), 0.13 + 0.3 * up * (1 - 0.8 * go), kit.mix(z, 0.47, go));
    });
    for (let i = 0; i < 3; i++) {
      const a = 5.6 + i * 0.4, k = kit.ease(t, a, a + 1.3), [x, z] = w.spots[i], s = w.kinds[i];
      s.visible = t > a; s.position.set(kit.mix(0, x, k), 0.02 + i * 0.002 + 0.5 * Math.sin(Math.PI * k), kit.mix(0, z, k));
    }
  } } };
