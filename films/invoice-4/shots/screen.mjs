import { desk } from '../common.mjs';
export default {
  subject: (w) => w.finding,
  room: { kind: 'dark', colour: '#16303c' },
  camera: (w, kit) => [
    [0, kit.see([0, 0.9, -1.55], { wide: 3.1, yaw: -9, pitch: 3 })],
    [2.4, kit.see([0, 0.89, -1.55], { wide: 3.0, yaw: -6, pitch: 2 })],
    [4.4, kit.see([0.05, 0.82, -0.7], { wide: 1.85, yaw: -2, pitch: 1 })],
    [12.4, kit.see([0.05, 0.82, -0.7], { wide: 1.72, yaw: 2, pitch: 0 })],
  ],
  play(t, w, kit) {
    desk(w, { screen: 'check', machine: false, papers: false });
    w.finding.visible = t > 3.2;
    const k = kit.arrive(t, 3.2, 4.1);
    w.scrCheck.position.y = 0.68 - 0.55 * k;
    w.finding.position.set(0.05 * k + 0.5 * (1 - k), 0.66 + 0.25 * (1 - k), -1.5 + 0.8 * k);
    w.finding.scale.setScalar(0.4 + 0.6 * k);
  },
};
