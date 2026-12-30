// The limits: slower, darker. One change: the lamp goes down and the note is left on the table.
export default {
  subject: (w) => w.limits,
  camera: (w, kit) => [
    [0, kit.see(w.limits, { wide: 0.36, yaw: -10, pitch: 18, side: 0.25 })],
    [10, kit.see(w.limits, { wide: 0.36, yaw: -4, pitch: 22, side: 0.25 })],
  ],
  play(t, w, kit, { light }) {
    w.limits.visible = t > 0.2;
    light.key.power = 1.2 - 0.9 * kit.ease(t, 1, 6);
  },
};
