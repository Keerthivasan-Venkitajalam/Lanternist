export default { page: {
  html: '<div class="t"><h2 class="title" data-word="0"></h2><p class="code" data-word="1" style="font-size:60px;color:#000"></p></div><p data-voice class="voice" style="width:640px;bottom:auto;top:440px"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([1.5, 0.1, -0.8], { wide: 5.9, yaw: 5, pitch: 62 })], [5.4, kit.see([1.5, 0.1, -0.72], { wide: 5.35, yaw: 0, pitch: 70 })]],
  play(t, p, w, kit) {
    const lie = (s, x, y, z, turn = 0) => { s.visible = true; s.position.set(x, y, z); s.rotation.set(-Math.PI / 2, 0, kit.degrees(turn)); };
    w.label.visible = true; w.sheets.empty.visible = false; w.sheets.full.visible = true;
    p.$('.voice').style.top = t < 5.4 ? '230px' : '390px';
    w.copies.forEach((c, i) => lie(c, 1.0 * (i + 1), 0.04, -0.05, (i - 1) * 2));
    lie(w.passes, 2.5, 0.05, -1.25); w.passes.scale.setScalar(1.2);
    w.checks.forEach((m, i) => {
      const a = 5.5 + i * 1.0, x = 1.12 * [2, 1, 3][0] , at = [2, 1, 3][i];
      if (t > a + 0.3) { lie(m, at, 0.09, 0.14, [4, -5, 3][i]); m.scale.setScalar(1.42); }
    });
    const i = Math.max(0, Math.min(2, Math.floor(t - 5.5))), a = 5.5 + i, at = [2, 1, 3][i];
    const down = kit.drop(t, a, 0.3, 0.04), up = kit.ease(t, a + 0.45, a + 0.9);
    w.stamp.visible = t > a - 0.05 && t < a + 0.95; w.stamp.position.set(at + 0.3 * up, 0.11 + 0.5 * (1 - down) + 0.7 * up, 0.14);
  },
} };
