export default {
  set: 'main',
  light: { exposure: 0.86 },
  subject: (w) => w.page,
  camera: (w, kit) => [
    [0, kit.see([-0.2, 1.3, 0], { wide: 1.6, yaw: 14, pitch: 4, side: 0.2 })],
    [1.4, kit.see([-0.85, 0.95, 0], { wide: 4.2, yaw: 0, pitch: 3, side: 0.16 })],
    [4.6, kit.see([-0.85, 0.95, 0], { wide: 4.2, yaw: 0, pitch: 3, side: 0.16 })],
    [7.5, kit.see([-0.5, 1.0, 0], { wide: 3.1, yaw: -26, pitch: 14, side: 0.17 })],
  ],
  play(t, w, kit) {
    w.reader.visible = false;
    // The names lift off the page. What is under them is the page as it was.
    const off = kit.ease(t, 1.9, 2.9);
    w.frames.forEach((f, i) => { f.visible = off < 0.98; f.position.z = 0.016 + 1.2 * off; f.position.x = f.userData.at[0] + 1.5 * off; });
    const k = kit.ease(t, 4.7, 5.9);
    w.before.visible = t > 0.9;
    w.before.position.set(-1.34 + 1.34 * k, w.before.position.y, 0.02 * k);
    w.tagBefore.visible = t > 1.0 && t < 4.7;
    w.tagAfter.visible = t > 2.9 && t < 4.7;
    w.tagBefore.position.set(-1.34, 0.09, 0.12); w.tagAfter.position.set(0, 0.09, 0.12);
    w.equal.visible = t > 5.9;
    w.equal.position.set(0, 0.09 + 0.3 * (1 - kit.drop(t, 5.9, 0.4, 0.15)), 0.25);
  },
};
