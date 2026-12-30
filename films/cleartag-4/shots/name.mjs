export default {
  set: 'main',
  light: { exposure: 0.86 },
  subject: (w) => w.page,
  enter: 'cut',
  camera: (w, kit) => [
    [0, kit.see([-0.55, 1.34, 0], { wide: 1.75, yaw: 22, pitch: 10 })],
    [3.5, kit.see([-0.62, 1.25, 0], { wide: 2.15, yaw: 30, pitch: 12 })],
  ],
  play(t, w, kit) {
    w.reader.visible = false;
    w.frames.forEach((f, i) => (f.visible = i === 0 && t > 1.6));
    w.frames[0].position.z = 0.016 + 0.5 * (1 - kit.drop(t, 1.6, 0.6, 0.12));
    w.mark.visible = true;
    w.mark.scale.setScalar(1.0);
    w.mark.scale.setScalar(1.08);
    w.mark.position.set(-1.0 - 0.6 * (1 - kit.arrive(t, 0.6, 1.4)), 0.86, 0.1);
    w.mark.visible = t > 0.6;
  },
};
