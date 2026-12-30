export default { page: {
  html: '<h2 class="title t" data-word="0"></h2><p class="code b2" data-word="1" style="font-size:54px;color:#000;top:80px;bottom:auto"></p><p data-voice class="voice"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.6, 0.1, 0], { wide: 4.8, yaw: -6, pitch: 56, side: 0.23 })], [6, kit.see([0.9, 0.1, 0], { wide: 4.8, yaw: 0, pitch: 62, side: 0.22 })], [8.6, kit.see([0.9, 0.05, 0.1], { wide: 4.65, yaw: 1, pitch: 64, side: 0.22 })]],
  play(t, p, w, kit) {
    const at = [[0.98, -0.36, 5], [1.68, -0.3, -4], [1.0, 0.3, -6], [1.66, 0.38, 4]], when = [1.0, 2.4, 3.6, 6.6];
    w.slips.forEach((s, i) => {
      const k = kit.drop(t, when[i], 0.5, 0.06);
      s.visible = t > when[i]; s.position.set(at[i][0], 0.02 + i * 0.004 + 1.1 * (1 - k), at[i][1]); s.rotation.set(-Math.PI / 2, 0, kit.degrees(at[i][2]));
    });
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 1 + 0.05 * kit.ease(t, 7, 8) } });
  },
} };
