export default { page: {
  html: '<h2 class="display t fixed" data-word="0"></h2><p class="line fixed" style="position:absolute;left:110px;top:270px" data-word="1"></p><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-8.14, 0, -0.15], { wide: 7.4, yaw: 0, pitch: 76, side: 0.17, lift: -0.04 })], [4, kit.see([-8.14, 0, -0.15], { wide: 7, yaw: 0, pitch: 76, side: 0.17, lift: -0.04 })], [11, kit.see([-8.14, 0, -0.1], { wide: 5.8, yaw: 0, pitch: 70, side: 0.08 })]],
  play(t, p, w, kit, length) {
    w.seals.forEach((s, i) => { const at = 0.9 + i * 0.16; s.visible = t > at; s.scale.setScalar(1 + 0.6 * (1 - kit.ease(t, at, at + 0.25))); });
  },
} };
