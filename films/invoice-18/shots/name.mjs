export default { page: {
  html: '<h2 class="title t" data-word="0"></h2><p data-voice class="voice"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.15, -0.4], { wide: 2.3, yaw: 16, pitch: 42, side: 0.22 })], [3, kit.see([0, 0.15, -0.25], { wide: 2.7, yaw: 6, pitch: 52, side: 0.22 })]],
  play(t, p, w, kit) {
    w.label.visible = t > 0.95;
    const down = kit.drop(t, 0.6, 0.35, 0.04), up = kit.ease(t, 1.3, 2.2);
    w.stamp.visible = t > 0.3 && t < 2.3; w.stamp.position.set(up * 1.3, 0.17 + 0.5 * (1 - down) + 0.5 * up, -0.64);
  },
} };
