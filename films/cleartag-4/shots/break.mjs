const Y = (py, w) => w.H / 2 - py * w.W / 785;
// The reading line starts at the running header and creeps: line by line, in the order of the drawing.
const ROWS = [58, 125, 181, 214, 231, 275, 298, 319, 340];
export default {
  set: 'main',
  subject: (w) => w.page,
  room: { kind: 'dark', colour: '#10142e' },
  light: { exposure: 0.86, key: { power: 0.85 }, sky: { power: 0.35 } },
  camera: (w, kit) => [
    [0, kit.see([-0.08, 1.33, 0], { wide: 1.75, yaw: -6, pitch: 6, side: 0.17 })],
    [3.4, kit.see([-0.08, 1.3, 0], { wide: 1.8, yaw: -10, pitch: 8, side: 0.17 })],
    [6.4, kit.see([0, 0.9, 0], { wide: 2.7, yaw: -22, pitch: 14, side: 0.19 })],
  ],
  play(t, w, kit) {
    w.frames.forEach((f) => (f.visible = false));
    w.reader.visible = t > 0.8;
    const n = Math.max(0, Math.min(ROWS.length - 1, Math.floor((t - 2.9) / 0.65)));
    w.reader.position.y = Y(ROWS[n], w);
    w.reader.material.color.set('#6a7096');
    // What the voice gets: loose text in the order drawn, laid on the blank lower half.
    w.loose.forEach((c, i) => { const a = 3.6 + i * 1.3; c.visible = i < 3 && t > a; c.position.set(0.0 + 0.1 * (1 - kit.arrive(t, a, a + 0.4)), 0.67 - i * 0.185, 0.05); });
  },
};
