export default { page: {
  html: '<h1 class="big fixed" data-word="0"></h1><p class="small foot fixed" data-word="1"></p><p class="corner fixed" data-word="2"></p><p data-voice class="fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.6, 0, 0], { wide: 2.8, yaw: -8, pitch: 40, lift: 0.04 })], [4.5, kit.see([0, 0, 0.55], { wide: 6.6, yaw: 0, pitch: 66, lift: -0.02 })]],
  play(t, p, w, kit) {
    w.rail.children.at(-1).visible = t < 2.4;
    w.heap.forEach((s, i) => {
      const at = i === 27 ? 0 : 1.2 + 6.2 * Math.pow(i / 27, 0.6), [x, y, z, a] = s.userData.at, k = kit.drop(t, at, 0.45, 0.05);
      s.visible = i !== 27 && t > at; s.position.set(x, y + 1.3 * (1 - k), z); s.rotation.z = kit.degrees(a + 40 * (1 - k));
    });
  } } };
