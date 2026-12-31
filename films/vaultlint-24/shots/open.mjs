export default { page: {
  html: '<h2 class="display fixed" style="position:absolute;left:100px;top:300px;font-size:210px" data-word="0"></h2><p class="line fixed" style="position:absolute;left:110px;top:560px" data-word="1"></p><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.58, yaw: -18, pitch: 38, side: 0.24 })], [7, kit.see(w.hero, { fill: 0.68, yaw: -5, pitch: 54, side: 0.22 })]],
  play(t, p, w, kit, length) {
    w.pose(); w.coins.position.x = 1.95;
  },
} };
