export default { page: {
  html: '<svg class="logo fixed" style="position:absolute;left:110px;top:190px;width:120px;height:120px" viewBox="0 0 100 100"><path d="M50 6 88 20v28c0 24-16 38-38 46C28 86 12 72 12 48V20z" fill="#3fae72"/><path d="M31 50l13 13 26-28" fill="none" stroke="#0c1c1a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg><h1 class="display fixed" style="position:absolute;left:100px;top:330px" data-word="0"></h1><p class="line fixed" style="position:absolute;left:110px;top:530px;width:720px" data-word="1"></p><p class="code fixed" style="position:absolute;left:110px;top:680px" data-word="2"></p><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.5, yaw: -12, pitch: 36, side: 0.24 })], [9, kit.see(w.hero, { fill: 0.53, yaw: -4, pitch: 44, side: 0.24 })]],
  play(t, p, w, kit, length) {
    w.coins.position.set(1.95, 0, -0.35); w.pose({ filled: 0, gap: 1, line: 1, ask: true });
    p.arrive(t, '.logo', 0.3, { y: 24 });
  },
} };
