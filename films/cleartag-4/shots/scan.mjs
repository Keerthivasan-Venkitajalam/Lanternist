export default {
  set: 'scan',
  light: { exposure: 0.7 },
  subject: (w) => w.scan,
  camera: (w, kit) => [
    [0, kit.see([0, 0.76, 0], { wide: 4.2, yaw: 18, pitch: 8, side: 0.17 })],
    [3.0, kit.see([0, 0.8, 0], { wide: 3.3, yaw: 8, pitch: 4, side: 0.21 })],
    [5, kit.see([0, 0.8, 0], { wide: 3.25, yaw: 4, pitch: 4, side: 0.22 })],
  ],
};
