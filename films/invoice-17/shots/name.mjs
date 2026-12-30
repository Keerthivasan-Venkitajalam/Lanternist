// The name is pressed on the sheet: from here on the engine does the adding.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { wide: 2.2, yaw: 14, pitch: 58, side: 0.2 })], [4.5, kit.see(w.hero, { wide: 2.7, yaw: 8, pitch: 52, side: 0.2 })]],
  play(t, p, w) { w.show(t < 0.35 ? 'two' : 'name'); w.pencil.position.set(-0.68, 0.03, 0.2); w.pencil.rotation.set(0, 1.68, 0); },
} };
