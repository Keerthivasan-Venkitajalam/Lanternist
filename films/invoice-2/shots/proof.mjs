export default {
  set: 'proof',
  subject: (w) => w.xml,
  camera: (w, kit) => [
    [0, kit.see([0, 0.55, 0], { wide: 1.7, yaw: 0, pitch: 0 })],
    [2.2, kit.see([0, 0.55, 0], { wide: 1.7, yaw: 0, pitch: 0 })],
    [4.2, kit.see([0.5, 0.79, 0], { wide: 0.68, yaw: 0, pitch: 0 })],
    [8.2, kit.see([0.5, 0.79, 0], { wide: 0.66, yaw: 0, pitch: 0 })],
    [8.25, kit.see([-0.08, 0.5, 0], { lift: -0.06, wide: 1.4, yaw: -3, pitch: 2 })],
    [17, kit.see([-0.08, 0.5, 0], { lift: -0.06, wide: 1.32, yaw: 1, pitch: 2 })],
  ],
  play(t, w) {
    w.stage(0, {});
    w.bridge.visible = false; w.flagPost.visible = false;
    w.page.visible = t < 8.2;
    w.xml.visible = t >= 8.2;
  },
};
