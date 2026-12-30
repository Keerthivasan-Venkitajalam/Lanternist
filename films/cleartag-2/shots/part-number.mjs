// The count on the clean-scan row: 98.0% found; the lamps stay dark where the words are sure.
export default {
  subject: (w) => w.proof,
  camera: (w, kit) => [
    [0, kit.see(w.proof, { fill: 0.6, yaw: 0, pitch: 0, side: 0.2 })],
    [2.5, kit.see(w.proof, { fill: 0.66, yaw: 0, pitch: 0, side: 0.2 })],
  ],
  play(t, w) {
    w.hero.visible = false;
    w.glow.intensity = 0;
    w.proof.position.x = 0;
    w.proof.position.y = 0.4;
    w.proof.position.z = 0.3;
  },
};
