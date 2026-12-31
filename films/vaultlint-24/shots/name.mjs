export default { page: {
  html: '<h2 class="display fixed" style="position:absolute;left:100px;top:330px" data-word="0"></h2><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.56, yaw: 12, pitch: 28, side: 0.22 })], [4.5, kit.see(w.hero, { fill: 0.6, yaw: 4, pitch: 40, side: 0.2 })]],
  play(t, p, w, kit, length) {
    w.pose({ filled: 3, pay: true }); w.coins.visible = false;
    const k = kit.ease(t, 0.4, 2.4); w.lamp.position.set(1.3 * k, 0.05 * k, 0.55 * k); w.bulb.position.x = -1.1 + 1.3 * k; w.bulb.intensity *= 1 + 0.8 * k;
  },
} };
