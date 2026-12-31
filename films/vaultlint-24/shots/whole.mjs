export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.55, yaw: 0, pitch: 58, side: 0.12 })], [2.4, kit.see([-1.6, 0, 3.5], { wide: 3.6, pitch: 72, yaw: 0, lift: 0.01 })], [6, kit.see([-0.9, 0, 3.5], { wide: 3.6, pitch: 72, yaw: 0, lift: 0.01 })], [9.4, kit.see([0.2, 0, 3.5], { wide: 4.2, pitch: 72, yaw: 0, lift: 0.01 })], [14, kit.see([0, 0, 2.6], { wide: 6.4, pitch: 72, yaw: 0, lift: 0.08 })]],
  play(t, p, w, kit, length) {
    w.coins.visible = false; w.report.visible = false; w.detail.visible = false; w.pose({ filled: 3, gap: 1, line: 1, ask: true });
    [0.4, 3.6, 7.0, 9.8, 12.2].forEach((at, i) => { const o = w.kinds[i], k = kit.ease(t, at, at + 1.1), x = i * 1.05 - 2.1; o.visible = t > at; o.position.set(kit.mix(x + 2.4, x, k), 0.06 + 0.15 * Math.sin(Math.PI * k), kit.mix(4.1, 3.5, k)); o.rotation.y = (1 - k) * 0.5; });
  },
} };
