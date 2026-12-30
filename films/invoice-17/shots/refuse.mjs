// A received file, on the real screen of the Studio: the finding comes up, large.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.checkPage, { wide: 2.15, yaw: 3, pitch: 66, side: 0.16, lift: -0.04 })], [3.6, kit.see(w.checkPage, { wide: 2.0, yaw: 0, pitch: 70, side: 0.14, lift: -0.04 })], [6.6, kit.see([-1.32, 0.3, 0.36], { wide: 1.45, yaw: -2, pitch: 68, lift: -0.02 })], [11, kit.see([-1.32, 0.3, 0.36], { wide: 1.35, yaw: 0, pitch: 68, lift: -0.02 })]],
  play(t, p, w, kit) {
    w.show('right');
    w.checkPage.visible = true; w.checkPage.position.x = kit.mix(-3.6, -1.75, kit.arrive(t, 0, 1.4));
    w.finding.visible = t > 4.4; w.finding.position.y = kit.mix(0.02, 0.3, kit.ease(t, 4.4, 5.6));
    p.room(t, this.views(w, kit), { light: { from: 'studio', exposure: 0.7 - 0.12 * kit.ease(t, 7.2, 8) } });
  },
} };
