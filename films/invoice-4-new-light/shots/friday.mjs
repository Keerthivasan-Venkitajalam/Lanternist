import { desk } from '../common.mjs';
export default {
  subject: (w) => w.invoice,
  camera: (w, kit) => [
    [0, kit.see([-0.46, 0, 0.24], { wide: 1.65, yaw: -10, pitch: 52, side: 0.36 })],
    [1.6, kit.see([-0.46, 0, 0.24], { wide: 1.7, yaw: -10, pitch: 52, side: 0.36 })],
    [2.8, kit.see([-0.25, 0, 0.14], { wide: 2.1, yaw: -10, pitch: 54, side: 0.18, lift: -0.16 })],
    [4, kit.see([0.02, 0, 0.06], { wide: 2.6, yaw: -10, pitch: 56, side: 0.02, lift: -0.17 })],
  ],
  play(t, w, kit, { light }) {
    desk(w, { slip: w.typed[0], machine: false });
    w.lamp.visible = false;
    light.key.power *= 0.55 + 0.6 * kit.ease(t, 1.6, 3.2);
  },
};
