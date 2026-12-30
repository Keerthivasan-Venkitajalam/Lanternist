export default {
  subject: (w) => w.calendar,
  camera: (w, kit) => [
    [0, kit.see([-0.82, 0.27, -0.05], { wide: 1.35, yaw: 14, pitch: 12 })],
    [6, kit.see([-0.9, 0.25, -0.05], { wide: 1.0, yaw: 18, pitch: 10, blur: 0.8 })],
  ],
  play(t, w, kit) {
    w.stage(2468.56, { calendar: true });
    w.wear.visible = false;
    const k = kit.ease(t, 0.8, 1.7);
    w.hinge.rotation.x = -kit.degrees(165) * k;
    w.hinge.visible = t < 1.75;
  },
};
