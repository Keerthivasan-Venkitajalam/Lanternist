import { desk, work } from '../common.mjs';
export default {
  subject: (w) => w.rows[5],
  room: { kind: 'table', colour: '#1f3440' },
  light: { key: { yaw: -70, pitch: 32 } },
  camera: (w, kit) => [
    [0, kit.see([0.04, 0, -0.34], { wide: 1.15, yaw: -16, pitch: 56, side: 0.2 })],
    [4, kit.see([0.04, 0, -0.18], { wide: 1.4, yaw: -10, pitch: 64, side: 0.2 })],
    [7.4, kit.see([0.04, 0, -0.04], { wide: 1.3, yaw: -6, pitch: 68, side: 0.2 })],
  ],
  play(t, w, kit, { light }) {
    const hits = [1.0, 2.2, 3.4, 4.6, 5.8];
    desk(w, { slip: null, tape: 1 + hits.filter((h) => t >= h).length, papers: false });
    work(w, kit, t, hits);
    light.key.power *= 1.05 + 0.25 * kit.ease(t, 7.4, 8.0);
  },
};
