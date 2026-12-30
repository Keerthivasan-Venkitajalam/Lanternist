export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-2.45, 0.05, 0.05], { wide: 4.5, yaw: 8, pitch: 62, side: 0.2 })], [3, kit.see([-2.45, 0.05, 0.05], { wide: 4.3, yaw: 2, pitch: 74, side: 0.2 })], [6, kit.see([-1.8, 0.05, -0.27], { wide: 1.34, yaw: 0, pitch: 88 })]],
  play(t, p, w, kit) {
    w.show('done'); w.pencil.visible = false; w.pad.visible = true; w.pad.show(1);
    p.$('.col').style.opacity = 1 - kit.ease(t, 4.2, 4.8);
    if (t > 4.8) p.$('.col').style.display = 'none';
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 0.66 } });
  } } };
