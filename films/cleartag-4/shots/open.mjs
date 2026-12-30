export default {
  set: 'main',
  light: { exposure: 0.86 },
  subject: (w) => w.page,
  camera: (w, kit) => [
    [0, kit.see([-0.15, 1.42, 0], { wide: 1.25, yaw: 4, pitch: 4, side: 0.2 })],
    [3.6, kit.see([0, 1.17, 0], { wide: 2.6, yaw: 16, pitch: 16, side: 0.19 })],
  ],
  play(t, w, kit) { w.frames.forEach((f) => (f.visible = false)); w.reader.visible = false; },
};
