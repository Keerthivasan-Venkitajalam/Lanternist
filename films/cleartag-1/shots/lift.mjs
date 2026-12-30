// The lift: brass jaws come down on the 1.15 stamp, close and raise it into the light.
export default {
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.5, yaw: -20, pitch: 12, side: 0.1 })],
    [5, kit.see(w.hero, { fill: 0.5, yaw: -30, pitch: 20, side: 0.1 })],
    [10, kit.see(w.hero, { fill: 0.5, yaw: -22, pitch: 16, side: 0.1 })],
  ],
  play(t, w, kit) {
    const down = 0.25 * (1 - kit.ease(t, 0.5, 2));
    const up = kit.ease(t, 2.5, 4) * 0.06;
    const fwd = 0;
    const y = down + up;
    const z = 0.26 * fwd;
    w.lift.visible = t > 0.2;
    w.lift.position.y = y;
    w.lift.position.z = z;
    w.hero.position.y = 0.0875 + up;
    w.hero.position.z = -0.12 + z;
  },
};
