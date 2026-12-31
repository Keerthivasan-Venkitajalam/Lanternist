export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p><p class="note fixed" style="font-size:30px;color:var(--ink)" data-word="1"></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.46, yaw: -18, pitch: 24, lift: -0.06 })], [6, kit.see(w.hero, { fill: 0.54, yaw: -2, pitch: 19, lift: -0.06 })]],
  play(t, p, w, kit) {
    w.hero.visible = true;
  },
} };
