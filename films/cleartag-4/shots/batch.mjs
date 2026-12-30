// File names and their failed checks, struck out and lower: the two columns that matter.
export default {
  set: 'batch',
  light: { exposure: 0.7 },
  subject: (w) => w.batch,
  camera: (w, kit) => [
    [0, kit.see([0, 0.8, 0], { wide: 3.3, yaw: -14, pitch: 4, side: 0.19 })],
    [2.4, kit.see([0, 0.8, 0], { wide: 3.1, yaw: -6, pitch: 3, side: 0.19 })],
    [3.8, kit.see([0.1, 1.05, 0], { wide: 2.65, yaw: 2, pitch: 3, side: 0.19 })],
    [5.0, kit.see([0.1, 1.05, 0], { wide: 2.65, yaw: 2, pitch: 3, side: 0.19 })],
    [6.6, kit.see([0, 0.8, 0], { wide: 3.3, yaw: 12, pitch: 6, side: 0.19 })],
  ],
};
