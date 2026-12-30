export default { page: {
  html: `<h2 class="title t fixed" data-word="0"></h2><p class="small s fixed" data-word="1"></p><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.15, -0.7], { wide: 3.4, yaw: -16, pitch: 30, side: 0.2 })], [4.5, kit.see([0, 0.05, -0.55], { wide: 2.7, yaw: -8, pitch: 50, side: 0.21 })]],
  play(t, p, w, kit) {
    w.lay(w.head);
    w.head.position.z = kit.mix(-0.76, w.Z.head, kit.ease(t, 1.5, 3.2));
  } } };
