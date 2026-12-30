import { desk, work } from '../common.mjs';
export default {
  subject: (w) => w.machine,
  camera: (w, kit) => [
    [0, kit.see([0.04, 0.12, -0.6], { wide: 1.35, yaw: -30, pitch: 26, side: 0.24, lift: -0.04 })],
    [1.2, kit.see([0.04, 0.12, -0.6], { wide: 1.4, yaw: -28, pitch: 28, side: 0.24, lift: -0.04 })],
    [4, kit.see([0.04, 0.05, -0.45], { wide: 1.7, yaw: -18, pitch: 42, side: 0.22, lift: -0.04 })],
  ],
  play(t, w, kit, { light }) {
    desk(w, { tape: t > 2.1 ? 1 : 0, papers: false });
    w.lamp.visible = false;
    work(w, kit, t, [1.4, 1.75, 2.1, 2.45, 2.8, 3.15]);
    light.key.power *= 0.7 + 0.55 * kit.ease(t, 0.2, 0.8);
  },
};
