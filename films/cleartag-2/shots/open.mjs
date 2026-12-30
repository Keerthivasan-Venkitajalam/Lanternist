// A hand-pushed plug slides into the jack; every lamp is still dark.
export default {
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.6, yaw: -16, pitch: 8, side: 0.12 })],
    [4, kit.see(w.hero, { fill: 0.66, yaw: -8, pitch: 10, side: 0.1 })],
  ],
  play(t, w, kit) {
    const k = kit.ease(t, 0.8, 2.6);
    w.plug.position.x = 0.14 + 0.7 * (1 - k);
    w.plug.position.y = 0.02 + 0.25 * (1 - k);
    w.glow.intensity = 0;
    w.lamps[2].material.color.set('#3a3430');
  },
};
