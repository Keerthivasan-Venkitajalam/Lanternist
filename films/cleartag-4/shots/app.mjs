// ClearTag's own panel: the count of failed checks, then down to what is read aloud.
export default {
  set: 'app',
  light: { exposure: 0.68 },
  subject: (w) => w.app,
  camera: (w, kit) => [
    [0, kit.see([0, 1.3, 0], { wide: 1.9, yaw: -12, pitch: 2, side: 0.2 })],
    [2.0, kit.see([0, 1.28, 0], { wide: 1.85, yaw: -9, pitch: 2, side: 0.2 })],
    [3.8, kit.see([0, 0.66, 0], { wide: 1.8, yaw: -5, pitch: 2, side: 0.2 })],
    [5.2, kit.see([0, 0.66, 0], { wide: 1.8, yaw: -5, pitch: 2, side: 0.2 })],
    [6.8, kit.see([0, 1.3, 0], { wide: 1.75, yaw: 0, pitch: 2, side: 0.2 })],
  ],
};
