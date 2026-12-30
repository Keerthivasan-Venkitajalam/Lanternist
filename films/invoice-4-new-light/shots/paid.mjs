import { desk } from '../common.mjs';
export default {
  subject: (w) => w.paid,
  room: { kind: 'table', colour: '#2b4250' },
  camera: (w, kit) => [
    [0, kit.see([0.05, 0, 0.0], { wide: 2.45, yaw: 8, pitch: 58 })],
    [2.6, kit.see([0.72, 0, 0.3], { wide: 1.35, yaw: 12, pitch: 56, lift: 0.1 })],
    [6.4, kit.see([0.72, 0, 0.3], { wide: 1.3, yaw: 12, pitch: 58, lift: 0.1 })],
    [9.5, kit.see([0.05, 0, -0.03], { wide: 2.55, yaw: 0, pitch: 58, lift: 0.11 })],
  ],
  play(t, w, kit, { light }) {
    const n = Math.max(0, Math.min(8, Math.floor((t - 0.9) / 0.3) + 1));
    desk(w, { slip: t < 5.2 ? w.typed[n] : w.paid, machine: true, stamper: t > 4.2 && t < 6.6 });
    const down = kit.drop(t, 4.95, 0.25, 0.04);
    const away = kit.ease(t, 5.6, 6.5);
    w.stamper.position.set(0.79 + 0.55 * away, 0.015 + 0.55 * (1 - down) + 0.5 * away, 0.22);
    // the room turns cold and dim once the money has left
    const bad = kit.ease(t, 6.4, 7.4);
    light.key.power *= 1.05 - 0.55 * bad;
    light.sky.power *= 1 - 0.35 * bad;
  },
};
