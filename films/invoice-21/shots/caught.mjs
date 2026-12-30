export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div><p class="foot fixed" data-word="1"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-2.45, 0.05, 0.05], { wide: 4.6, yaw: -6, pitch: 66, side: 0.2 })], [3.6, kit.see([-2.45, 0.05, 0.05], { wide: 4.4, yaw: 0, pitch: 76, side: 0.2 })], [6.4, kit.see([-1.82, 0.05, -0.1], { wide: 1.34, yaw: 0, pitch: 88 })]],
  play(t, p, w, kit) {
    w.show('right'); w.pencil.visible = false; w.pad.visible = true; w.pad.show(0);
    // the received file comes down onto the tablet, then the tablet shows what was found
    const k = kit.ease(t, 1.2, 2.8); w.file.visible = t > 1.2 && t < 3.3;
    w.file.position.set(-2.45, kit.mix(1.0, 0.12, k), kit.mix(0.6, 0.05, k));
    if (t < 3.3) { w.pad.visible = true; }
    const gone = 1 - kit.ease(t, 4.3, 4.9);
    p.$('.col').style.opacity = gone; p.$('.foot').style.opacity = gone;
    if (gone === 0) { p.$('.col').style.display = 'none'; p.$('.foot').style.display = 'none'; }
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 0.66 } });
  } } };
