// The lamp lights beside the open line, and the name is read off the panel.
export default {
  subject: (w) => w.hero,
  camera: (w, kit) => [
    [0, kit.see(w.hero, { fill: 0.6, yaw: -6, pitch: 6, side: 0.25 })],
    [3, kit.see(w.hero, { fill: 0.66, yaw: -4, pitch: 6, side: 0.25 })],
  ],
  play(t, w, kit) {
    w.glow.intensity = 0.8 * kit.ease(t, 0.8, 1.6);
    w.plug.position.x = 0.14;
    w.plug.position.y = 0.02;
  },
};
