export default {
  subject: (w) => w.plateName,
  camera: (w, kit) => [
    [0, kit.see([0, 0.34, 0.4], { wide: 1.35, yaw: -10, pitch: 3, blur: 1 })],
    [4, kit.see([0, 0.32, 0.4], { wide: 1.15, yaw: -4, pitch: 3, blur: 1 })],
  ],
  play(t, w, kit) {
    w.stage(2468.56, {});
    w.wear.visible = false; w.dial.visible = false;
    const k = kit.arrive(t, 0.2, 1.0);
    w.plateName.position.set(0, 0.047 + 0.22 * k, 0.478 + 0.22 * k);
    w.plateName.scale.setScalar(1 + 1.0 * k);
  },
};
