export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="small fixed" style="position:absolute;left:110px;top:200px" data-word="1"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.5, yaw: 0, pitch: 82 })], [4.2, kit.see([0.27, 0, -0.3], { wide: 3.2, yaw: 0, pitch: 84, lift: 0.03 })], [7, kit.see([0.27, 0, -0.3], { wide: 3.1, yaw: 3, pitch: 80, lift: 0.03 })], [10.6, kit.see([0.6, 0, 0], { wide: 5.4, yaw: 8, pitch: 66 })]],
  play(t, p, w, kit, length) {
    w.pose({ filled: t > 5.8 ? 3 : t > 4.8 ? 2 : t > 4 ? 1 : 0, pay: t > 8.25 });
    w.report.visible = false; w.done.visible = false; w.detail.visible = false;
    w.lamp.position.set(-1.6, 0, -0.6);
    const go = kit.ease(t, 7.2, 8.0), down = kit.drop(t, 8.0, 0.25, 0.04), away = kit.ease(t, 8.7, 9.6);
    w.tool.position.set(kit.mix(kit.mix(2.25, 0.52, go), 2.4, away), 0.05 + 0.8 * Math.sin(Math.PI * go / 2) * (1 - down) + 0.7 * Math.sin(Math.PI * away), kit.mix(kit.mix(0.6, -0.5, go), 0.85, away));
    w.coins.position.x = 1.95 + 2.2 * kit.ease(t, 9.3, 10.9);
    p.mood(t, [[0, null], [8.3, 'var(--red)']]);
  },
} };
