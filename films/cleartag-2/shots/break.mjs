// The plug is pulled from the jack and drops; the lamp goes dark and the line goes silent.
export default {
  light: { key: { power: 1.6 }, sky: { power: 0.05 } },
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.6, yaw: -8, pitch: 10, side: 0.1 })],
    [3, kit.see(w.hero, { fill: 0.6, yaw: -4, pitch: 12, side: 0.1 })],
  ],
  play(t, w, kit) {
    const out = kit.ease(t, 0.6, 2.0);
    w.plug.position.x = 0.14 + 0.2 * out;
    w.plug.position.y = 0.02 - 0.08 * kit.ease(t, 1.8, 3.2);
    w.glow.intensity = 0.8 * (1 - kit.ease(t, 1.0, 2.0));
    w.lamps[2].material.color.set(kit.ease(t, 1.0, 2.0) > 0.5 ? '#3a3430' : '#ffb347');
  },
};
