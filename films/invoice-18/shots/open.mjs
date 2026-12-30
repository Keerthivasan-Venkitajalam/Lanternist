export default { page: {
  html: '<div class="t"><h2 class="display" data-word="0"></h2><p class="line" data-word="1"></p></div><p data-voice class="voice"></p><p class="code" style="position:absolute;right:60px;bottom:36px;margin:0;font-size:26px;color:#000">example invoice, invented names</p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.56, yaw: -14, pitch: 48, side: 0.27, lift: -0.02 })], [4.5, kit.see(w.hero, { fill: 0.68, yaw: -5, pitch: 58, side: 0.26 })]],
  play() {},
} };
