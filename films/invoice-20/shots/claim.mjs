export default { page: {
  html: `<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0, -0.3], { wide: 2.6, yaw: 16, pitch: 34, side: 0.22 })], [2.8, kit.see([0, 0, 0.1], { wide: 2.15, yaw: 4, pitch: 56, side: 0.24 })]],
  play(t, p, w, kit) {
    w.lay(w.head, ...(t > 0.8 ? [w.lines] : []), ...(t > 3.4 ? [w.claimed] : []));
    w.lines.position.z = kit.mix(w.Z.head, w.Z.lines, kit.ease(t, 0.8, 1.8));
    w.claimed.position.z = kit.mix(w.Z.lines, w.Z.claim, kit.ease(t, 3.4, 4.4));
  } } };
