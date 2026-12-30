export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div><p class="foot fixed" data-word="1"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.4, yaw: -18, pitch: 34, side: 0.2 })], [8, kit.see(w.hero, { fill: 0.56, yaw: -8, pitch: 52, side: 0.2 })]],
  play(t, p, w, kit) { w.show('empty'); } } };
