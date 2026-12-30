export default { page: {
  html: '<div class="t"><h2 class="title" data-word="0"></h2><p class="code" data-word="1" style="font-size:40px;color:#000"></p></div><p data-voice class="voice"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.32, 0.15, -0.05], { wide: 3.5, yaw: 8, pitch: 62, side: 0.12 })], [6.2, kit.see([0.32, 0.1, 0.35], { wide: 3.6, yaw: -4, pitch: 66, side: 0.12, lift: -0.05 })]],
  play(t, p, w, kit) {
    const lie = (s, x, y, z, turn = 0) => { s.visible = true; s.position.set(x, y, z); s.rotation.set(-Math.PI / 2, 0, kit.degrees(turn)); };
    w.label.visible = true; w.sheets.empty.visible = false;
    w.sheets.noref.visible = t < 5.8; w.sheets.full.visible = t >= 5.8;
    const down = kit.drop(t, 2.1, 0.3, 0.04), up = kit.ease(t, 2.9, 3.6);
    w.stamp.visible = t > 1.8 && t < 3.7; w.stamp.position.set(1.12 + up * 0.9, 0.1 + 0.6 * (1 - down) + 0.5 * up, -0.14);
    if (t > 2.4) lie(w.refusal, 1.12, 0.05, -0.14, 3);
    const q = kit.ease(t, 6.2, 7.2);
    if (t > 6.2) { lie(w.passes, kit.mix(2.8, 0.5, q), 0.04, 1.02); w.passes.scale.setScalar(1.25); };
    p.mood(t, [[0, null], [2.4, 'var(--accent)'], [6.0, null]]);
  },
} };
