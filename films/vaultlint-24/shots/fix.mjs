export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><h2 class="title t fixed" data-word="1"></h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.1, 0, 0], { wide: 4.4, yaw: -20, pitch: 58, side: 0.04, lift: 0.04 })], [2.6, kit.see([0.1, 0, 0], { wide: 4.2, yaw: -10, pitch: 66, side: 0.04, lift: 0.04 })], [5.4, kit.see([0.3, 0, 0.3], { wide: 2.35, yaw: 0, pitch: 88 })], [6.3, kit.see([0.3, 0, 0.3], { wide: 2.3, yaw: 0, pitch: 88 })], [8.4, kit.see(w.done, { wide: 2.3, yaw: 0, pitch: 88, lift: -0.02 })]],
  play(t, p, w, kit, length) {
    w.coins.visible = false; w.pose({ filled: 3, gap: 1, line: kit.arrive(t, 0.6, 1.8), pay: t < 2.3, ask: t >= 2.3 });
    w.done.visible = true; w.report.visible = false; w.tool.visible = false; w.lamp.position.set(-1.7, 0, -0.7);
    p.mood(t, [[0, 'var(--red)'], [2.3, 'var(--green)']]);
  },
} };
