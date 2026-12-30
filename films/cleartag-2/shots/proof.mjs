// The real output: the table row and the test line, on a sheet brought in front of the panel.
export default {
  subject: (w) => w.proof,
  camera: (w, kit) => [
    [0, kit.see(w.proof, { fill: 0.5, yaw: 0, pitch: 0 })],
    [4, kit.see(w.proof, { fill: 0.55, yaw: 0, pitch: 0 })],
  ],
  play(t, w) {
    w.hero.visible = false;
    w.glow.intensity = 0;
    w.proof.position.x = 0;
    w.proof.position.y = 0.4;
    w.proof.position.z = 0.3;
  },
};
