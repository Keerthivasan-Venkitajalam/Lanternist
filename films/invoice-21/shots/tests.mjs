export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div><p class="code foot fixed" data-word="1"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.8, 0.05, 0], { wide: 4.8, yaw: -10, pitch: 56, side: 0.2 })], [5, kit.see([-0.8, 0.05, 0], { wide: 4.1, yaw: 0, pitch: 80, side: 0.2 })]],
  play(t, p, w, kit) {
    w.show('done', [0, 1, 2, 3, 4, 5]); w.checks.visible = true; w.checks.position.x = -1.6; w.pencil.position.set(-1.0, 0.03, 1.05); w.pencil.rotation.y = 0.1;
    w.ticks.forEach((m, i) => { m.visible = t > 5.2 + i * 0.4; });
  } } };
