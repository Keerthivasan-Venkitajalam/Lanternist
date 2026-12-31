export default { page: {
  html: '<h2 class="title t fixed" style="top:44px" data-word="0"></h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.report, { fill: 0.6, yaw: -10, pitch: 58, side: 0.1, lift: -0.14 })], [3, kit.see(w.report, { wide: 2.2, yaw: 0, pitch: 88, lift: -0.14 })], [5.4, kit.see(w.detail, { wide: 2.28, yaw: 0, pitch: 89 })], [8.7, kit.see(w.detail, { wide: 2.22, yaw: 0, pitch: 89 })]],
  play(t, p, w, kit, length) {
    w.coins.visible = false; w.pose({ filled: 3, gap: 1, pay: true }); w.tool.visible = false;
  },
} };
