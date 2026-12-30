const Y = (py, w) => w.H / 2 - py * w.W / 785;
export default {
  set: 'p2',
  light: { exposure: 0.84 },
  subject: (w) => w.page2,
  camera: (w, kit) => [
    [0, kit.see([0, 1.18, 0], { wide: 2.3, yaw: 10, pitch: 5, side: 0.19 })],
    [2.4, kit.see([0, 1.18, 0], { wide: 2.3, yaw: 10, pitch: 5, side: 0.19 })],
    [4.4, kit.see([-0.2, 1.27, 0], { wide: 1.7, yaw: -4, pitch: 3, side: 0.19 })],
  ],
  play(t, w, kit) {
    const k = kit.ease(t, 2.4, 2.9);
    w.reader2.position.y = kit.mix(Y(127, w), Y(274, w), k);
    const lift = kit.ease(t, 3.0, 3.6), f = w.frames2[5];
    f.position.z = 0.016 + 0.1 * lift;
    f.scale.setScalar(1 + 0.55 * lift);
    w.reader2.position.z = 0.03 + 0.02 * lift;
    w.parks.visible = t > 3.2;
    w.parks.position.set(0.06 + 0.3 * (1 - kit.arrive(t, 3.2, 3.8)), 1.29, 0.13);
    w.parks.scale.setScalar(0.92);
  },
};
