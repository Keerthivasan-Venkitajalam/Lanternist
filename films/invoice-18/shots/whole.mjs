export default { page: {
  html: '<h2 class="title fixed" data-word="0" style="position:absolute;left:0;right:0;top:56px;margin:0;text-align:center;color:var(--ink)"></h2><p data-voice class="voice" style="width:470px"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([1.3, 0.1, -0.3], { wide: 5.8, yaw: -3, pitch: 64 })], [4.8, kit.see([1.6, 0.1, -0.15], { wide: 6.0, yaw: 0, pitch: 66 })]],
  play(t, p, w, kit) {
    const lie = (s, x, y, z, turn = 0) => { s.visible = true; s.position.set(x, y, z); s.rotation.set(-Math.PI / 2, 0, kit.degrees(turn)); };
    w.label.visible = true; w.sheets.empty.visible = false; w.sheets.full.visible = true;
    w.markets.forEach((s, i) => {
      const a = 0.8 + i * 0.75, k = kit.ease(t, a, a + 1.1);
      if (t > a) lie(s, kit.mix(0, 1.15 + 1.06 * (i % 3), k), kit.mix(0.11, 0.04 + 0.004 * i, k) + 0.05 * Math.sin(Math.PI * k), kit.mix(0.03, i < 3 ? -0.67 : 0.7, k), (i % 3 - 1) * 1.5 * k);
    });
    const b = kit.drop(t, 8.2, 0.6, 0.05);
    if (t > 8.2) lie(w.back, -0.05, 0.2 + 0.9 * (1 - b), 0.1, -5);
  },
} };
