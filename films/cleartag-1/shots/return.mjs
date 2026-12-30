// The return: the same tray, now with the tall stamp lifted onto the velvet row. One change: the stamp lands.
export default {
  subject: (w) => w.return,
  camera: (w, kit) => [
    [0, kit.see(w.return, { fill: 0.74, yaw: -12, pitch: 20, side: 0.1 })],
    [7.5, kit.see(w.return, { fill: 0.68, yaw: -6, pitch: 26, side: 0.1 })],
  ],
  play(t, w, kit) {
    const k = kit.ease(t, 1, 3);
    w.hero.position.z = -0.12 + 0.26 * k;
    w.hero.position.y = 0.0875 + 0.15 * Math.sin(Math.PI * k) + 0.006 * k;
  },
};
