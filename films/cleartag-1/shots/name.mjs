// The name: a small brass label slides under each stamp. One change: the labels appear, nothing moves.
export default {
  subject: (w) => w.tray,
  camera: (w, kit) => [
    [0, kit.see(w.tray, { fill: 0.6, yaw: -18, pitch: 30, side: 0.25 })],
    [5, kit.see(w.tray, { fill: 0.62, yaw: -14, pitch: 34, side: 0.25 })],
  ],
  play(t, w, kit) {
    w.name.visible = t > 0.8;
  },
};
