export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="code fixed note" data-word="1"></p><p data-voice class="fixed"></p>', css: (w) => w.css + ' .note{position:absolute;left:0;right:0;top:138px;text-align:center;color:var(--ink)}',
  views: (w, kit) => [[0, kit.see([-4.6, 0, -3], { wide: 2.66, yaw: -5, pitch: 72 })], [3.0, kit.see([-4.6, 0, -3], { wide: 2.63, yaw: 0, pitch: 84 })], [4.55, kit.see([-4.6, 0, -0.9], { wide: 2.55, yaw: 0, pitch: 88 })]],
  play(t, p, w, kit) {
    w.printer.visible = false; w.headline.visible = t < 4.6; w.costs.visible = t > 3.4;
  } } };
