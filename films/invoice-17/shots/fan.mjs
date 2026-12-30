// The wonder: two lines are written once, the total prints itself, six sheets fan out from under the pad.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.1, 0], { wide: 2.3, yaw: 0, pitch: 68, side: 0.18 })], [4.6, kit.see([0, 0.1, 0], { wide: 2.3, yaw: 0, pitch: 70, side: 0.18 })], [7, kit.see([1.38, 0.05, -0.45], { wide: 5.7, yaw: 0, pitch: 70 })], [9.2, kit.see([1.38, 0.05, -0.45], { wide: 5.6, yaw: 0, pitch: 71 })], [11, kit.see([2.02, 0.05, -0.62], { wide: 2.9, yaw: -3, pitch: 72 })], [13.2, kit.see([2.02, 0.05, -0.62], { wide: 2.8, yaw: -2, pitch: 72 })], [14.7, kit.see([2.02, 0.05, 0.56], { wide: 2.9, yaw: 2, pitch: 70 })], [18.7, kit.see([2.02, 0.05, 0.56], { wide: 2.8, yaw: 3, pitch: 70 })]],
  play(t, p, w, kit) {
    w.show(t < 0.8 ? 'blank' : t < 1.8 ? 'one' : t < 3.4 ? 'two' : 'right');
    w.copies.forEach((c, i) => { w.fan(i, kit.ease(t, 5 + i * 0.38, 6.2 + i * 0.38)); });
    p.$('.t').style.opacity = String(1 - kit.ease(t, 9.6, 10.2));
    w.pencil.position.set(-0.75, 0.03, 0.15); w.pencil.rotation.set(0, 1.71, 0);
    p.room(t, this.views(w, kit), { light: { from: 'studio', exposure: 0.72 + 0.14 * kit.ease(t, 3.2, 4) } });
  },
} };
