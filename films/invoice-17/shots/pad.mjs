// The pad at rest, the pencil beside it.
export default { page: {
  html: '<h2 class="display fixed" data-word="0" style="position:absolute;left:100px;top:80px;margin:0"></h2><h3 class="line fixed" data-word="1" style="position:absolute;left:100px;bottom:200px;margin:0"></h3><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { wide: 4.6, yaw: -18, pitch: 36, side: 0.27 })], [6, kit.see(w.hero, { wide: 3.1, yaw: -10, pitch: 46, side: 0.26 })]],
  play(t, p, w) { w.show('blank'); },
} };
