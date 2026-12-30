export default {
  set: 'main',
  subject: (w) => w.page,
  enter: 'dissolve',
  light: { exposure: 0.84, key: { power: 1.25 } },
  camera: (w, kit) => [
    [0, kit.see([-0.2, 1.4, 0], { wide: 1.3, yaw: -24, pitch: 2 })],
    [1.0, kit.see([-0.2, 1.4, 0], { wide: 1.35, yaw: -23, pitch: 2 })],
    [3.6, kit.see([0, 0.9, 0], { wide: 3.7, yaw: -26, pitch: 14, side: 0.31 })],
  ],
  play(t, w, kit) {
    w.reader.visible = false;
    w.frames.forEach((f, i) => { const a = 0.3 + i * 0.14; f.visible = t > a; f.position.z = 0.016 + 0.3 * (1 - kit.arrive(t, a, a + 0.5)); });
    w.mark.visible = true;
    w.mark.scale.setScalar(1.2);
    w.mark.position.set(-1.58, 1.66, 0.05);
  },
};
