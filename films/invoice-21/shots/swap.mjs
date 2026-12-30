export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.6, yaw: 4, pitch: 66, side: 0.2 })], [3, kit.see([0, 0.1, 0.3], { wide: 2.7, yaw: 8, pitch: 62, side: 0.18 })], [9.5, kit.see([0.65, 0.05, 0.1], { wide: 4.3, yaw: -6, pitch: 62, side: 0.18 })]],
  play(t, p, w, kit) {
    w.show(t < 2.4 ? 'empty' : 'typed');
    const k = kit.ease(t, 0.6, 1.6), away = kit.ease(t, 3.0, 4.0), wob = t > 1.6 && t < 3 ? Math.sin(t * 22) * 0.04 : 0;
    const tip = kit.mix(-0.45, 0.4, kit.ease(t, 1.6, 2.9));
    w.pencil.position.set(kit.mix(kit.mix(-1.0, tip + 0.5, k), 1.0, away) + wob, kit.mix(0.03, 0.16, k) - 0.12 * away, kit.mix(kit.mix(0.35, 0.79, k), 1.0, away));
    w.pencil.rotation.y = kit.degrees(kit.mix(kit.mix(72, -30, k), 8, away));
    const c = kit.ease(t, 8.2, 9.6); w.wrongcopy.visible = t > 8.2; w.wrongcopy.position.set(kit.mix(0, 1.42, c), 0.02, 0);
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 1 - 0.4 * kit.ease(t, 10.6, 11.6) } });
  } } };
