export default { page: {
  html: '<div class="t"><h2 class="title" data-word="0"></h2><p class="code" data-word="1" style="font-size:54px;color:#000"></p></div><p data-voice class="voice"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.15, 0.1], { wide: 2.7, yaw: -8, pitch: 60, side: 0.2 })], [4.4, kit.see([0, 0.2, 0.15], { wide: 2.6, yaw: 0, pitch: 68, side: 0.2 })], [7.0, kit.see([0, 0.2, 0.17], { wide: 2.55, yaw: 0, pitch: 69, side: 0.2 })], [9.4, kit.see([0, 0.05, 2.3], { wide: 2.15, yaw: 0, pitch: 70, lift: -0.02 })]],
  play(t, p, w, kit) {
    const lie = (s, x, y, z, turn = 0) => { s.visible = true; s.position.set(x, y, z); s.rotation.set(-Math.PI / 2, 0, kit.degrees(turn)); };
    w.label.visible = true; w.sheets.empty.visible = false; w.sheets.full.visible = true;
    const k = kit.drop(t, 0.7, 0.6, 0.05);
    if (t > 0.7) lie(w.back, kit.mix(1.2, 0, k), 0.21 + 0.8 * (1 - k), -0.12, -3);
    w.strike.visible = t > 4.7; w.strike.position.set(0.2, 0.23, -0.07); w.strike.scale.x = Math.max(0.01, kit.ease(t, 4.7, 5.3));
    const s = kit.ease(t, 5.0, 6.2);
    if (t > 5.0) lie(w.sum, 0.02 * s, kit.mix(0.15, 0.2, s), kit.mix(-0.12, 0.52, s), 1);
    const q = kit.ease(t, 7.4, 8.6);
    if (t > 7.4) lie(w.problem, kit.mix(2.8, 0, q), 0.04, 2.3);
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 1 - 0.42 * kit.during(t, 0.8, 1.6, 6.2, 7.2) } });
    p.mood(t, [[0, null], [4.6, 'var(--accent)'], [6.6, null]]);
  },
} };
