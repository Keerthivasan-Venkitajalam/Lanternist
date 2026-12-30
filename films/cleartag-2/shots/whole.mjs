// The whole panel: its rows light one after another, all on this one desk.
export default {
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.6, yaw: 0, pitch: 8, side: 0.25 })],
    [4, kit.see(w.hero, { fill: 0.7, yaw: -12, pitch: 10, side: 0.25 })],
  ],
  play(t, w, kit) {
    w.glow.intensity = 0.4 + 0.4 * kit.pulse(t, 1.0, 2.5);
    w.plug.position.x = 0.14;
    w.plug.position.y = 0.02;
  },
};
