import { desk } from '../common.mjs';
export default {
  subject: (w) => w.numbers,
  room: { kind: 'table', colour: '#5d8495' },
  light: { key: { yaw: -35, pitch: 55, power: 1.3 } },
  camera: (w, kit) => [
    [0, kit.see([3.2, 0, -0.24], { wide: 3.05, yaw: 0, pitch: 70, lift: -0.02, blur: 1.2 })],
    [3.5, kit.see([3.2, 0, -0.24], { wide: 3.05, yaw: -3, pitch: 66, lift: -0.06, blur: 1.2 })],
    [7.4, kit.see([3.2, 0, -0.22], { wide: 3.15, yaw: -6, pitch: 62, lift: -0.06, blur: 1.2 })],
  ],
  play(t, w, kit) {
    desk(w, { numbers: true, machine: true, papers: false });
    w.mouth.visible = w.blank.visible = false;
    w.keys.visible = false;
    w.machine.position.set(4.2, 0, -0.2);
    w.machine.scale.setScalar(0.62);
    w.machine.rotation.y = -0.45;
    w.lamp.visible = false;
    // the lower row comes down out of the upper one, and on the way the 8 and the 6 trade places
    const out = kit.ease(t, 1.6, 2.6);
    const k = kit.ease(t, 2.4, 3.8);
    w.moving.forEach((m) => { m.visible = false; });
    w.greened.forEach((m, i) => {
      m.visible = t >= 1.6;
      m.position.x = 3 + w.xs[i];
      m.position.z = -0.24 + 0.48 * out;
      if (i === 3 || i === 4) {
        const from = 3 + w.xs[i];
        const to = 3 + w.xs[i === 3 ? 4 : 3];
        m.position.x = from + (to - from) * k;
        m.position.y = 0.03 + 0.22 * Math.sin(Math.PI * k);
        m.position.z += (i === 3 ? -0.13 : 0.13) * Math.sin(Math.PI * k);
      }
    });
    w.tagLines.visible = t >= 2.6;
  },
};
