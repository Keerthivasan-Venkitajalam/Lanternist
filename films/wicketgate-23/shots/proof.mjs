export default { page: {
  html: '<h1 class="big fixed" data-word="0"></h1><p class="small foot fixed" data-word="1"></p><p data-voice class="fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.8, 0, 6.2], { wide: 3.4, yaw: 0, pitch: 62 })], [3.2, kit.see([0, 0, 6.2], { wide: 4.6, yaw: -8, pitch: 54 })]],
  play(t, p, w, kit) {
    w.before.visible = true; w.before.reveal(Math.max(0.12, kit.ease(t, 0.2, 2.6)));
    w.after.visible = t > 3.4; w.after.reveal(Math.max(0.001, kit.ease(t, 3.4, 3.9)));
  } } };
