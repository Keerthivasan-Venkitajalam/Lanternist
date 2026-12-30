// The proof: the real test line. One change: the sheet comes forward from the page.
export default {
  light: { key: { power: 1.6 } },
  subject: (w) => w.test,
  camera: (w, kit) => [
    [0, kit.see(w.test, { fill: 0.8, yaw: 0, pitch: 8, side: 0.05 })],
    [5, kit.see(w.test, { fill: 0.7, yaw: 2, pitch: 10, side: 0.05 })],
  ],
  play(t, w, kit) {
    w.test.visible = t > 0.2;
    w.test.position.z = -0.5 + 0.1 * kit.ease(t, 0.2, 2);
  },
};
