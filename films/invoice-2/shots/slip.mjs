export default {
  subject: (w) => w.slip,
  camera: (w, kit) => [
    [0, kit.see([-0.38, 0.55, 0], { wide: 2.0, yaw: 6, pitch: 8 })],
    [2.2, kit.see([-0.38, 0.55, 0], { wide: 2.0, yaw: 6, pitch: 8 })],
    [4.4, kit.see([-0.62, 0.55, 0.12], { wide: 1.55, yaw: 2, pitch: 5, blur: 1.5 })],
  ],
  play(t, w, kit) {
    w.stage(0, { slip: true });
    const k = kit.drop(t, 0.6, 0.6, 0.12);
    w.slip.position.y = 0.46 + 0.6 * (1 - k);
    w.slip.rotation.z = kit.degrees(-1.4 - 14 * (1 - k));
    w.stand.visible = true;
  },
};
