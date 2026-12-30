export default {
  subject: (w) => w.formats[1],
  camera: (w, kit) => [
    [0, kit.see([0, 0.4, 0.3], { wide: 1.6, yaw: 0, pitch: 18 })],
    [2.6, kit.see([0, 0.4, 0.3], { wide: 1.6, yaw: 0, pitch: 18 })],
    [4.6, kit.see([0, 0.57, 0.5], { wide: 2.35, yaw: 0, pitch: 4, blur: 0 })],
    [6.4, kit.see([0, 0.57, 0.5], { wide: 2.35, yaw: 0, pitch: 4, blur: 0 })],
    [8, kit.see([0, 0.57, 0.5], { wide: 2.55, yaw: 0, pitch: 4, blur: 0 })],
  ],
  play(t, w, kit) {
    w.stage(t > 1.6 ? 2468.56 : 0, {});
    w.wear.visible = false;
    w.dial.visible = false; w.counterBody.visible = false;
    w.ticket.visible = t < 6.4;
    w.ticket.position.y = 0.22 + 0.7 * (1 - kit.drop(t, 0.5, 0.6, 0.06));
    const up = kit.ease(t, 6.4, 7.2);
    w.formats.forEach((f, i) => {
      const a = 3.2 + i * 0.4, k = kit.arrive(t, a, a + 0.6);
      const x = ((i % 3) - 1) * 0.5 - 0.36 * up, y = i < 3 ? 0.7 : 0.33;
      f.visible = t > a;
      f.position.set(x * k, 0.15 + (y - 0.15) * k, 0.2 + 0.35 * k);
      f.rotation.x = kit.degrees(84 * k);
      f.scale.setScalar(0.5 + 0.85 * k);
    });
    if (t > 6.4) {
      const r = kit.arrive(t, 6.4, 7.4);
      w.received.visible = true;
      w.received.position.set(0.82 + 1.4 * (1 - r), 0.515, 0.55);
      w.received.rotation.set(0, 0, 0);
      w.received.scale.setScalar(1.5);
    }
  },
};
