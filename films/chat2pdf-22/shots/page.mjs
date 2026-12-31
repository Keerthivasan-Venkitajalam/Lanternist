export default { page: {
  html: '<div class="head fixed" style="width:520px;top:120px"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" style="left:100px;width:480px;bottom:auto;top:560px;text-align:left" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.3, 0, 0.75], { wide: 2.75, yaw: 0, pitch: 80, side: 0.14 })], [3, kit.see([0.3, 0, 0.45], { wide: 2.85, yaw: 0, pitch: 82, side: 0.2 })], [6, kit.see([0.3, 0, 0.45], { wide: 2.85, yaw: 0, pitch: 82, side: 0.2 })], [8.5, kit.see([0.3, 0, 1.0], { wide: 2.75, yaw: 0, pitch: 82, side: 0.2 })]],
  play(t, p, w, kit) {
    w.hero.position.x = -40;
    w.reader.visible = true; w.reader.position.set(0.3, 0, 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.8 } });
  },
} };
