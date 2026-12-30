// The untouched tray: nothing in it moves. One change: the camera pushes in from wide onto the tall stamp.
export default {
  light: { key: { power: 1.5 } },
  subject: (w) => w.untouched,
  camera: (w, kit) => [
    [0, kit.see(w.untouched, { fill: 0.45, yaw: -30, pitch: 26, side: 0.1 })],
    [5, kit.see(w.untouched, { fill: 0.72, yaw: 8, pitch: 20, side: 0.1 })],
  ],
  play(t, w, kit) {
    w.name.visible = t > 1.5;
  },
};
