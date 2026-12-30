// The open: the tray under the lamp. One change: the lamp slides slowly along the row.
export default {
  subject: (w) => w.tray,
  camera: (w, kit) => [
    [0, kit.see(w.tray, { fill: 0.66, yaw: -12, pitch: 22, side: 0.1 })],
    [5, kit.see(w.tray, { fill: 0.62, yaw: -6, pitch: 28, side: 0.1 })],
  ],
  play(t, w, kit) {
    w.lamp.position.x = -0.6 + 1.2 * kit.ease(t, 0, 5);
  },
};
