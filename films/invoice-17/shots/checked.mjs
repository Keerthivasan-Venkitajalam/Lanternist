// The six sheets again; on each a stamp says who checked that format.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p class="number fixed" data-word="1" style="position:absolute;left:100px;top:600px;margin:0;font-size:96px;font-weight:700;color:var(--ink);text-shadow:0 3px 20px #000"></p><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([2.02, 0.05, 0], { wide: 4.7, yaw: -3, pitch: 68, side: 0.21 })], [10, kit.see([2.02, 0.05, 0], { wide: 4.5, yaw: 2, pitch: 70, side: 0.21 })]],
  play(t, p, w, kit) {
    w.show('right'); w.hero.visible = false; w.hero.position.x = -20; w.pencil.visible = false;
    w.copies.forEach((c, i) => { w.fan(i, 1); });
    w.stamps.forEach((s, i) => { const at = 4.4 + i * 0.6; s.visible = t > at; s.scale.setScalar(1.08); s.position.y = 0.03 + 0.4 * (1 - kit.drop(t, at, 0.18, 0.04)); });
  },
} };
