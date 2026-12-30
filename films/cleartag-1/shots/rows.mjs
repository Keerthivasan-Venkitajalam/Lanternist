// The rows: the velvet row fills with stamps, tallest in front. One change: the row moves forward into the light.
export default {
  light: { key: { power: 1.6 } },
  subject: (w) => w.rows,
  camera: (w, kit) => [
    [0, kit.see(w.rows, { fill: 0.6, yaw: -15, pitch: 14, side: 0.1 })],
    [10, kit.see(w.rows, { fill: 0.55, yaw: -10, pitch: 20, side: 0.1 })],
  ],
  play(t, w, kit) {
    w.rows.visible = t > 0.3;
    w.rows.position.z = -0.25 + 0.25 * kit.ease(t, 0.5, 4);
  },
};
