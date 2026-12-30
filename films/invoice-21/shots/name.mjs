export default { page: {
  html: '<div class="col fixed"><h2 class="title" data-word="0"></h2><p class="say" data-voice></p></div>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.1, 0.1], { wide: 3.9, yaw: 14, pitch: 50, side: 0.2 })], [3.5, kit.see([0, 0.1, 0.15], { wide: 3.3, yaw: 5, pitch: 68, side: 0.2 })]],
  play(t, p, w, kit) {
    w.show(t < 1.1 ? 'typed' : 'ringed');
    const k = kit.ease(t, 0.4, 1.1), away = kit.ease(t, 1.5, 2.4);
    w.pencil.position.set(kit.mix(kit.mix(-1.0, 0.9, k), -1.05, away), 0.03 + 0.13 * k * (1 - away), kit.mix(kit.mix(0.35, 0.8, k), 0.3, away) + 0.8 * Math.sin(Math.PI * away));
    w.pencil.rotation.y = kit.degrees(kit.mix(kit.mix(72, -30, k), 72, away));
  } } };
