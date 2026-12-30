export default { page: {
  html: `<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0, 0.1], { wide: 3.2, yaw: -24, pitch: 32, side: 0.25 })], [2.6, kit.see([0, 0, 0.45], { wide: 2.4, yaw: -14, pitch: 46, side: 0.29 })]],
  play(t, p, w, kit) {
    w.lay(w.head, w.lines, w.claimed, ...(t > 0.5 ? [w.nameSlip] : []));
    w.nameSlip.position.z = kit.mix(w.Z.claim, w.Z.name, kit.ease(t, 0.5, 1.6));
  } } };
