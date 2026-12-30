const Y = (py, w) => w.H / 2 - py * w.W / 785;
// When each part gets its name, and where the reading line then stands.
const AT = [2.8, 5.5, 6.7, 7.1, 7.8, 7.95, 8.1, 9.8, 11.4, 11.6];
const ROW = [[2.8, 123], [5.5, 180], [6.7, 223], [7.1, 275], [7.8, 320], [9.8, 464], [11.4, 605]];
export default {
  set: 'main',
  subject: (w) => w.page,
  light: { exposure: 0.84, key: { power: 1.25 } },
  camera: (w, kit) => [
    [0, kit.see([-0.1, 1.34, 0], { wide: 1.6, yaw: -6, pitch: 3, side: 0.17 })],
    [5.2, kit.see([-0.14, 1.1, 0], { wide: 3.0, yaw: -2, pitch: 3 })],
    [8.8, kit.see([-0.14, 0.95, 0], { wide: 3.25, yaw: 2, pitch: 3 })],
    [12.5, kit.see([-0.14, 0.95, 0], { wide: 3.3, yaw: 3, pitch: 4 })],
  ],
  play(t, w, kit) {
    w.frames.forEach((f, i) => { f.visible = t > AT[i]; f.position.z = 0.016 + 0.45 * (1 - kit.drop(t, AT[i], 0.4, 0.12)); });
    const now = ROW.filter(([a]) => t >= a).pop();
    w.reader.visible = !!now;
    if (now) w.reader.position.y = Y(now[1], w);
    [2.8, 5.5, 7.8, 9.8].forEach((a, i) => { w.caps[i].visible = t > a; w.caps[i].position.set(1.06 + 0.25 * (1 - kit.arrive(t, a, a + 0.5)), 1.36 - i * 0.22, 0.04); });
  },
};
