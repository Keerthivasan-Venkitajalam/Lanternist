// The proof: the real code line. One change: the sheet comes forward from the page.
export default {
  light: { key: { power: 1.6 } },
  subject: (w) => w.code,
  camera: (w, kit) => [
    [0, kit.see(w.code, { fill: 0.92, yaw: 0, pitch: 8, side: 0.05 })],
    [3, kit.see(w.code, { fill: 0.85, yaw: 0, pitch: 10, side: 0.05 })],
    [7.5, kit.see(w.code, { fill: 0.8, yaw: 4, pitch: 12, side: 0.05 })],
  ],
  play(t, w, kit) {
    w.code.visible = t > 0.2;
    w.code.position.z = -0.4 + 0.1 * kit.ease(t, 0.2, 2);
  },
};
