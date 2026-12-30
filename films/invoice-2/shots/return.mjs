export default {
  subject: (w) => w.slipRight,
  camera: (w, kit) => [
    [0, kit.see([-0.45, 0.52, 0.1], { wide: 1.9, yaw: 2, pitch: 6 })],
    [3.5, kit.see([-0.2, 0.56, 0], { wide: 2.55, yaw: 6, pitch: 10, lift: 0.1, side: -0.09 })],
    [10, kit.see([-0.2, 0.56, 0], { wide: 2.65, yaw: 3, pitch: 10, lift: 0.1, side: -0.09 })],
  ],
  play(t, w) {
    w.stage(2468.56, { post: false });
    w.bridge.position.y = 0;
    w.slipRight.visible = true; w.wear.visible = false;
    w.stand.visible = true;
  },
};
