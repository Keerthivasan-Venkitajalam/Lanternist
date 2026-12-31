export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.9, 0, 2.8], { wide: 3.6, yaw: 0, pitch: 60, lift: -0.08 })], [2.8, kit.see([-1.5, 0, 3.0], { wide: 5.0, yaw: -4, pitch: 62, lift: -0.04 })], [5.6, kit.see([0.76, 0, 3.35], { wide: 2.3, yaw: 0, pitch: 70, lift: -0.11 })], [8.6, kit.see([-0.7, 0.1, 2.75], { wide: 4.8, yaw: -8, pitch: 46, lift: -0.02 })]],
  play(t, p, w, kit) {
    const P = [-0.7, 0.012, 2.35];
    w.printer.visible = true; w.rail.visible = false; w.roll.visible = false; w.printer.position.set(P[0], 0, P[2]);
    const out = (s, k, x, y, z) => { s.visible = k > 0; s.position.set(kit.mix(P[0], x, k), y + 0.6 * Math.sin(Math.PI * k), kit.mix(P[2], z, k)); };
    out(w.log, kit.ease(t, 0.4, 1.4), -3.2, 0.016, 3.0);
    w.fromLog.forEach((s, i) => { const a = 1.7 + i * 0.45; s.visible = t > a; s.position.set(-2.45, 0.02, 2.6 + i * 0.32); s.reveal(Math.max(0.001, kit.ease(t, a, a + 0.8))); });
    const come = kit.ease(t, 4.2, 5), tear = kit.ease(t, 5.6, 6.1);
    w.printer.visible = t < 3.5 || t > 6.9; w.bot.forEach((s, i) => { s.visible = come > 0; s.position.set(kit.mix(P[0], 0.45 + i * 0.62, come), 0.02, kit.mix(P[2], 3.35, come)); s.position.x += (i ? 1 : -1) * 0.14 * tear; s.rotation.z = (i ? -1 : 1) * 0.2 * tear; });
  } } };
