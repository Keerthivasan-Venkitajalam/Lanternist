// One change: the button goes down, and a stroke appears. First near, then wide enough to see what it did.
export default {
  subject: (w) => w.bell,
  camera: (w, kit) => [
    [0, kit.see(w.bell, { fill: 0.72, yaw: -24, pitch: 16, side: 0.16 })],
    [1.8, kit.see(w.bell, { fill: 0.6, yaw: -16, pitch: 18, side: 0.12 })],
    [4, kit.see(w.pad, { fill: 0.8, yaw: 10, pitch: 42, blur: 0.6 })],
  ],
  play(t, w, kit, { light }) {
    const hits = [1, 2.6, 3.2, 3.8]; // the same times as the cues in script.json
    const down = hits.reduce((a, h) => a + kit.pulse(t, h - 0.08, h + 0.18), 0);
    w.button.position.y = 0.215 - 0.018 * down;
    w.dome.rotation.z = hits.reduce((a, h) => a + (t > h ? Math.sin((t - h) * 70) * Math.exp(-(t - h) * 5) * 0.012 : 0), 0);
    const n = 12 + hits.filter((h) => t > h + 0.1).length;
    for (let i = n; i < 40; i++) w.strokes.set(i, [0, -999, 0]);
    light.key.power *= 1 + 0.15 * down;
  },
};
