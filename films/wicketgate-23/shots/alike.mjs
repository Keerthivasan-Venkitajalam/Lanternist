export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-7, 0, 0.5], { wide: 2.4, yaw: -10, pitch: 58, lift: 0.02 })], [5.5, kit.see([-7, 0, 0.5], { wide: 3.3, yaw: 0, pitch: 76 })]],
  play(t, p, w, kit) {
    w.tally.forEach((g, i) => { g.visible = t > i * 1.1; });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', exposure: 0.8 - 0.35 * kit.ease(t, 5.6, 7.4) } });
  } } };
