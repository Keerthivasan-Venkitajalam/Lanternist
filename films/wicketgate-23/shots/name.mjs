export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([2.1, 0.25, -0.2], { wide: 2.6, yaw: -24, pitch: 14, lift: 0.02 })], [3, kit.see(w.printer, { fill: 0.55, yaw: -10, pitch: 20, lift: 0.02 })]],
  play(t, p, w, kit) {
    w.heap.forEach((s) => { s.visible = false; });
    w.printer.visible = true; w.printer.position.y = 1.1 * (1 - kit.drop(t, 0.2, 0.5, 0.06));
    w.printer.children[4].scale.y = kit.mix(0.15, 1.6, kit.ease(t, 2.4, 3.6)); w.printer.children[4].position.y = kit.mix(0.53, 0.63, kit.ease(t, 2.4, 3.6));
  } } };
