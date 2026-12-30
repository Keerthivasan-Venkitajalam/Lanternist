export default { page: {
  html: '<h2 class="title top fixed" data-word="0"></h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([2.74, 0.05, -1.45], { wide: 5.0, yaw: 0, pitch: 78, lift: -0.05 })], [4.5, kit.see([2.74, 0.05, -1.4], { wide: 4.6, yaw: -4, pitch: 76, lift: -0.04 })], [9, kit.see([2.03, 0.05, -0.8], { wide: 7.2, yaw: 3, pitch: 70, lift: -0.05 })]],
  play(t, p, w, kit) {
    w.show('done', [0, 1, 2]);
    for (let i = 3; i < 6; i++) {
      const a = 0.6 + (i - 3) * 0.5, k = kit.ease(t, a, a + 1.3), [x, z] = w.spots[i], s = w.kinds[i];
      s.visible = t > a; s.position.set(x, 0.02 + i * 0.002 + 0.35 * (1 - kit.drop(t, a, 0.6, 0.1)), z);
    }
  } } };
