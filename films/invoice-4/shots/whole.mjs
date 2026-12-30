import { desk, work } from '../common.mjs';
export default {
  subject: (w) => w.machine,
  room: { kind: 'table', colour: '#7fa6b6' },
  light: 'window',
  camera: (w, kit) => [
    [0, kit.see([0.04, 0, -0.4], { wide: 1.5, yaw: 14, pitch: 46 })],
    [2.6, kit.see([0, 0, -0.06], { wide: 3.1, yaw: 6, pitch: 55, lift: -0.01 })],
    [7, kit.see([0, 0, -0.06], { wide: 3.1, yaw: 2, pitch: 55, lift: -0.01 })],
    [10, kit.see([0, 0.15, -0.3], { wide: 3.4, yaw: -4, pitch: 45, lift: -0.01 })],
    [17.4, kit.see([0, 0.15, -0.3], { wide: 3.4, yaw: -3, pitch: 46, lift: -0.01 })],
  ],
  play(t, w, kit, { light }) {
    desk(w, { slip: null, tape: t > 1 ? 6 : 1, envelopes: true, ticks: t > 12.8, screen: t > 8.2 && t < 12.8 ? 'write' : null, papers: false });
    w.lamp.visible = false;
    work(w, kit, t, [1, 3, 3.3, 3.6, 3.9, 4.2, 4.5]);
    w.envelopes.forEach((e, i) => {
      const at = 3.0 + i * 0.3;
      e.visible = t > at;
      const k = kit.arrive(t, at, at + 0.7);
      const x = -1.02 + i * 0.43, z = 0.54 + 0.04 * Math.abs(i - 2.5);
      e.position.set(0.04 + (x - 0.04) * k, 0.02 + 0.25 * Math.sin(Math.PI * k), -0.2 + (z + 0.2) * k);
      e.rotation.y = (i - 2.5) * -0.07;
    });
    // one comes back, to be checked
    const back = kit.ease(t, 6.0, 7.4) - kit.ease(t, 9.6, 10.6);
    const e = w.envelopes[5];
    if (t > 6) e.position.set(e.position.x + (0.6 - e.position.x) * back, 0.02 + 0.22 * back, e.position.z + (-0.1 - e.position.z) * back);
    w.tick.visible = t > 7.8 && t < 9.8;
    w.tick.position.set(0.66, 0.36 + 0.1 * (1 - kit.drop(t, 7.8, 0.25, 0.1)), -0.16);
    w.scrWrite.position.y = 0.36 - 1.4 * (1 - kit.arrive(t, 8.2, 9.2));
    w.scrWrite.scale.setScalar(0.56);
    w.scrWrite.position.x = 0.95;
    w.scrWrite.position.z = -1.05;
    w.ticks.position.set(-0.8, 0.008, -0.28);
    w.ticks.scale.setScalar(1.35);
    w.lamp.position.x = -1.3;
  },
};
