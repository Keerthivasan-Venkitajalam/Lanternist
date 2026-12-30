import { desk } from '../common.mjs';
export default {
  subject: (w) => w.right,
  room: { kind: 'table', colour: '#2f6378' },
  light: 'window',
  camera: (w, kit) => [
    [0, kit.see([0.0, 0, 0.2], { wide: 1.15, yaw: -10, pitch: 58 })],
    [1.5, kit.see([0.0, 0, 0.2], { wide: 1.2, yaw: -8, pitch: 60 })],
    [3.2, kit.see([0.02, 0, -0.03], { wide: 3.3, yaw: -1, pitch: 68, lift: -0.015 })],
    [7.5, kit.see([0.02, 0, -0.03], { wide: 3.45, yaw: 3, pitch: 68, lift: -0.015 })],
  ],
  play(t, w, kit, { light }) {
    desk(w, { slip: t > 1.0 ? w.right : w.typed[0], tape: 6 });
    w.clock.visible = w.lamp.visible = false;
    // laid out side by side, so that the name has the top of the page to itself
    const dx = 1.04, dz = 0.3;
    w.invoice.position.x = -0.95;
    for (const s of [w.typed[0], w.right]) s.position.set(0.0, 0.008, 0.2);
    w.pen.position.set(0.0, 0.022, 0.52);
    for (const o of [w.machine, w.mouth, w.blank, w.torn, ...w.rows]) {
      o.position.x += dx;
      o.position.z += dz;
    }
    light.key.power *= 0.9 + 0.25 * kit.ease(t, 0.8, 2);
  },
};
