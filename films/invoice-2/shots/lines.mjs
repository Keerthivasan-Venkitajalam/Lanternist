export default {
  subject: (w) => w.bridge,
  camera: (w, kit) => [
    [0, kit.see([0, 0.4, 0], { wide: 2.1, yaw: -8, pitch: 10, side: 0.2 })],
    [5.5, kit.see([0, 0.34, 0.1], { wide: 1.85, yaw: 2, pitch: 11, side: 0.2 })],
    [8, kit.see([0, 0.4, 0], { wide: 2.0, yaw: 5, pitch: 10, side: 0.2 })],
  ],
  play(t, w, kit) {
    const v = 2468.56 * kit.ease(t, 6.0, 7.4);
    w.stage(t > 7.4 ? 2468.56 : v, { lines: true });
    
    w.line2.position.y = 0.095 + 0.5 * (1 - kit.drop(t, 1.5, 0.5, 0.05));
    w.line1.visible = true; w.wear.visible = false; w.line2.visible = t > 1.5;
  },
};
