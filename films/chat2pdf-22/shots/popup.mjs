export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" style="left:1270px;width:560px;bottom:auto;top:760px;text-align:left" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.1, 0, 0.75], { wide: 3.0, yaw: 0, pitch: 80 })], [2.4, kit.see([0.1, 0, 1.15], { wide: 1.6, yaw: 0, pitch: 84, side: -0.17 })], [3.4, kit.see([0.1, 0, 1.15], { wide: 1.6, yaw: 0, pitch: 84, side: -0.17 })], [7.4, kit.see([0.95, 0, 0.75], { wide: 3.9, yaw: -14, pitch: 46, lift: -0.11 })], [10.5, kit.see([1.0, 0, 0.75], { wide: 3.7, yaw: -20, pitch: 42, lift: -0.11 })]],
  play(t, p, w, kit) {
    w.hero.position.x = -40;
    w.popup.visible = true; w.popup.position.set(0.1, 0, 0.75);
    w.popup.scale.setScalar(1 - 0.04 * kit.pulse(t, 2.4, 2.8));
    const done = t > 6.4;
    w.open.visible = t > 4.2 && !done; w.closed.visible = done;
    w.open.position.set(1.75, 0, 0.75); w.closed.position.set(1.75, 0.12 * (1 - kit.drop(t, 6.4, 0.3)), 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.82 } });
  },
} };
