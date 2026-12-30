export default {
  subject: (w) => w.badCard,
  camera: (w, kit) => [
    [0, kit.see([0, 0.42, 0.15], { wide: 1.6, yaw: -6, pitch: 9, side: 0.14 })],
    [6, kit.see([0, 0.38, 0.15], { wide: 1.3, yaw: 0, pitch: 8, side: 0.14 })],
  ],
  play(t, w, kit) {
    w.stage(0, { post: true });
    w.badCard.visible = true; w.wear.visible = false; w.dial.visible = false;
    w.badCard.position.y = 0.215 + 0.7 * (1 - kit.drop(t, 0.8, 0.6, 0.08));
    if (t > 2.4) { w.arm.visible = true; w.arm.position.y = 0.4 + 0.5 * (1 - kit.drop(t, 2.4, 0.3, 0.2)); }
  },
};
