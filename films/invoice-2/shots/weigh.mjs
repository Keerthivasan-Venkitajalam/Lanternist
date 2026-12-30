export default {
  subject: (w) => w.counterBody,
  camera: (w, kit) => [
    [0, kit.see([-0.3, 0.45, 0], { wide: 2.1, yaw: 6, pitch: 11 })],
    [4, kit.see([-0.3, 0.45, 0], { wide: 2.05, yaw: 2, pitch: 11 })],
    [5.6, kit.see([-0.3, 0.46, 0], { wide: 1.95, yaw: 0, pitch: 8, blur: 1 })],
    [7.4, kit.see([-0.125, 0.47, 0], { wide: 1.27, yaw: 0, pitch: 7, blur: 1.8 })],
  ],
  play(t, w, kit, { light }) {
    const v = 2299 * kit.ease(t, 1.7, 3.0) + 169.56 * kit.ease(t, 3.3, 5.6);
    w.stage(v > 2468.5 ? 2468.56 : v, { slip: true, lines: true, post: true });
    const a = kit.drop(t, 1.0, 0.6, 0.05), b = kit.drop(t, 2.6, 0.6, 0.05);
    w.line1.position.y = 0.095 + 0.9 * (1 - a);
    w.line2.position.y = 0.095 + 0.9 * (1 - b);
    w.line1.visible = t > 1.0; w.line2.visible = t > 2.6;
    const gone = kit.ease(t, 5.6, 6.1);
    w.line1.position.y -= 0.5 * gone; w.line2.position.y -= 0.5 * gone;
    if (t > 6.0) { w.line1.visible = false; w.line2.visible = false; }
    const m = kit.ease(t, 5.5, 6.6);
    w.slip.position.set(-0.86 + 0.32 * m, 0.46 - 0.09 * m, 0.2 - 0.3 * m);
    w.slip.scale.setScalar(1.3 - 0.3 * m);
    w.stand.visible = t < 5.5;
    const down = kit.pulse(t, 1.55, 1.9) + kit.pulse(t, 3.15, 3.5);
    w.bridge.position.y = -0.012 * down;
    if (t > 6.6) { w.arm.visible = true; w.arm.position.y = 0.4 + 0.5 * (1 - kit.drop(t, 6.6, 0.4, 0.15)); }
  },
};
