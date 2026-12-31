export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="say" data-voice></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.55, yaw: -4, pitch: 76 })], [6, kit.see(w.hero, { fill: 0.62, yaw: 0, pitch: 84, lift: -0.04 })], [13, kit.see(w.hero, { fill: 0.66, yaw: 5, pitch: 74, lift: -0.04 })]],
  play(t, p, w, kit, length) {
    w.coins.visible = false; w.lamp.position.set(-1.7, 0, -0.7);
    const g = kit.settle(t, 4.5, 0.9, 0.25); w.pose({ filled: 3, gap: g, pay: true });
    w.band.visible = t > 0.8 && t < 4.5; w.band.position.y = kit.mix(0.6, -0.22, kit.ease(t, 1, 4.4));
    p.mood(t, [[0, null], [4.6, 'var(--red)']]);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', exposure: 0.72 - 0.2 * kit.during(t, 0.6, 1.4, 4.4, 5) } });
  },
} };
