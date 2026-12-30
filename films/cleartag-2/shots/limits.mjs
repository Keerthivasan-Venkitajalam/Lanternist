// A handwritten note lies on the desk in front of the panel: no lamp lights for it.
export default {
  subject: (w) => w.note,
  camera: (w, kit) => [
    [0, kit.see(w.note, { fill: 0.6, yaw: 0, pitch: 40, side: 0.1 })],
    [3, kit.see(w.note, { fill: 0.66, yaw: -4, pitch: 36, side: 0.1 })],
  ],
  play(t, w) {
    w.proof.visible = false;
    w.glow.intensity = 0;
    w.lamps[2].material.color.set('#3a3430');
    w.plug.position.x = 0.14;
    w.plug.position.y = 0.02;
  },
};
