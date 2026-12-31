export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.54, yaw: 4, pitch: 30, lift: -0.06 })], [3.6, kit.see([0.35, 0, 0.95], { wide: 4.6, yaw: 0, pitch: 76, lift: -0.02 })], [8, kit.see([0.35, 0, 0.95], { wide: 4.4, yaw: 0, pitch: 78, lift: -0.02 })], [10.8, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 0, pitch: 80, lift: -0.02 })]],
  play(t, p, w, kit) {
    const u = kit.ease(t, 1.2, 4.8), head = -0.93 + u * 3.15;
    w.hero.children[7].visible = false;
    w.spool.visible = t < 6.8;
    w.spool.position.set(head + 0.1 + 3 * kit.ease(t, 6.2, 7.4), 0, 0.75);
    w.spool.scale.set(1 - 0.45 * u, 1 - 0.45 * u, 1);
    w.strip.forEach((s, i) => {
      const left = -1.56 + i * 0.63, f = kit.clamp((head - left) / 0.63);
      const cut = kit.ease(t, 6.2, 7.2), go = kit.ease(t, 8 + i * 0.18, 9.4 + i * 0.18);
      const x = left + 0.315 * f + (i - 2.5) * 0.08 * cut;
      s.visible = f > 0.02 && go < 1;
      s.scale.set(Math.max(0.02, f), 1, 1);
      s.position.set(kit.mix(x, 0.3, go), 0.002 + i * 0.002 + 0.5 * Math.sin(Math.PI * go), 0.75);
    });
    if (t > 2.8) w.hero.position.x = -40;
    w.cuts.forEach((c, i) => { c.visible = t > 6.3 + i * 0.12 && t < 8; c.position.set(-1.56 + (i + 1) * 0.63 + (i - 2) * 0.08, 0.02, 0.75); });
    w.out.visible = t > 9.2;
    w.out.position.set(0.3, 0, 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.85 } });
  },
} };
