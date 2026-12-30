export default {
  subject: (w) => w.gate,
  camera: (w, kit) => [
    [0, kit.see([0.75, 0.3, 0.05], { wide: 1.8, yaw: -16, pitch: 20 })],
    [5, kit.see([1.08, 0.27, 0.05], { wide: 1.3, yaw: -24, pitch: 17 })],
  ],
  play(t, w, kit) {
    w.stage(2468.56, { road: true, lines: false });
    w.gate.position.y = 0.45 * (1 - kit.drop(t, 0.5, 0.4, 0.1));
    w.gateSign.visible = t > 1.3; w.wear.visible = false; w.gate.position.y += 0.012 * kit.pulse(t, 3.8, 4.3);
  },
};
