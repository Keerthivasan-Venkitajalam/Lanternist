// The first picture again: the same jack, the lamp lit, the call still connected.
export default {
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.6, yaw: -16, pitch: 8, side: 0.3 })],
    [4, kit.see(w.hero, { fill: 0.62, yaw: -8, pitch: 10, side: 0.3 })],
  ],
  play(t, w, kit) {
    w.glow.intensity = 1.3;
    w.lamps[2].material.color.set("#ffb347");
    w.plug.position.x = 0.14;
    w.plug.position.y = 0.02;
  },
};
