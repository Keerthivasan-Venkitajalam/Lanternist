// The usual belief: a new print is laid over the old stamp. One change: the print drops and lands.
export default {
  subject: (w) => w.belief,
  camera: (w, kit) => [
    [0, kit.see(w.belief, { fill: 0.6, yaw: -20, pitch: 10, side: 0.1 })],
    [7.5, kit.see(w.belief, { fill: 0.6, yaw: -28, pitch: 14, side: 0.1 })],
  ],
  play(t, w, kit) {
    w.belief.position.y = 0.08 * (1 - kit.drop(t, 0.2, 0.9, 0.1));
  },
};
