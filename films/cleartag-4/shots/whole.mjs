export default {
  set: 'whole',
  light: { exposure: 0.84 },
  subject: (w) => w.rim,
  camera: (w, kit) => [
    [0, kit.see([0, 1.12, 0], { wide: 1.18, yaw: -3, pitch: 2 })],
    [2.2, kit.see([0, 0.97, 0], { wide: 1.65, yaw: -4, pitch: 3 })],
    [3.6, kit.see([-0.8, 0.94, 0], { wide: 1.85, yaw: -12, pitch: 4 })],
    [4.6, kit.see([-0.8, 0.94, 0], { wide: 1.85, yaw: -10, pitch: 4 })],
    [6.6, kit.see([0, 0.95, 0], { wide: 4.3, yaw: 10, pitch: 11 })],
    [10, kit.see([0, 0.88, 0], { wide: 4.4, yaw: 0, pitch: 6 })],
  ],
  play(t, w, kit) {
    w.miniFrames.forEach((f, i) => { const a = 0.5 + i * 0.12; f.visible = t > a; f.position.z = 0.016 + 0.35 * (1 - kit.arrive(t, a, a + 0.5)); });
    w.scanSmall.visible = t > 2.6;
    w.scanSmall.position.x = -1.02 - 1.4 * (1 - kit.arrive(t, 2.6, 3.4));
    w.folder.forEach((s, i) => { const a = 4.6 + i * 0.16; s.visible = t > a; s.position.x = 0.98 + 1.4 * (1 - kit.arrive(t, a, a + 0.6)); });
    w.rim.visible = t > 7.3;
    w.rim.scale.setScalar(1 + 0.35 * (1 - kit.arrive(t, 7.3, 8.1)));
  },
};
