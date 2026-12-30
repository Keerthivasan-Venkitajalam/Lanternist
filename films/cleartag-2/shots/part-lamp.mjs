// One word under 80% sure: its lamp lights, and only that one.
export default {
  subject: (w) => w.glow,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.62, yaw: -22, pitch: 10, side: 0.2 })],
    [3, kit.see(w.hero, { fill: 0.7, yaw: -18, pitch: 10, side: 0.2 })],
  ],
  play(t, w, kit) {
    w.glow.intensity = 0.8 * kit.ease(t, 1.5, 2.2);
    w.plug.position.x = 0.14;
    w.plug.position.y = 0.02;
  },
};
