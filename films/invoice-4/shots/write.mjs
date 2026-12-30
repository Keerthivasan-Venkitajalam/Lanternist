import { desk } from '../common.mjs';
export default {
  subject: (w) => w.passes,
  room: { kind: 'dark', colour: '#1d4a3a' },
  camera: (w, kit) => [
    [0, kit.see([0, 0.9, -1.55], { wide: 3.1, yaw: 9, pitch: 3 })],
    [2.2, kit.see([0, 0.89, -1.55], { wide: 3.0, yaw: 6, pitch: 2 })],
    [3.6, kit.see([0.05, 0.82, -0.7], { wide: 1.85, yaw: 2, pitch: 1 })],
    [9.9, kit.see([0.05, 0.82, -0.7], { wide: 1.72, yaw: -2, pitch: 0 })],
  ],
  play(t, w, kit) {
    desk(w, { screen: 'write', machine: false, papers: false });
    w.passes.visible = t > 2.4;
    const k = kit.arrive(t, 2.4, 3.3);
    w.scrWrite.position.y = 0.68 - 0.55 * k;
    w.passes.position.set(0.05 * k + 0.5 * (1 - k), 0.66 + 0.25 * (1 - k), -1.5 + 0.8 * k);
    w.passes.scale.setScalar(0.4 + 0.6 * k);
  },
};
