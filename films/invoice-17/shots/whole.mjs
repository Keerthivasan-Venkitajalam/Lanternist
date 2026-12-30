// The same invoice, every way out: PDF with data, the form, one offline file, a send rehearsal.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-1.15, 0.05, 2.5], { wide: 2.15, yaw: -8, pitch: 62, side: 0.18 })], [2.8, kit.see([-1.15, 0.05, 2.5], { wide: 2.1, yaw: -5, pitch: 64, side: 0.18 })], [4.2, kit.see([0.35, 0.05, 2.5], { wide: 2.5, yaw: 0, pitch: 66, side: 0.14 })], [5.9, kit.see([0.35, 0.05, 2.5], { wide: 2.4, yaw: 1, pitch: 66, side: 0.14 })], [7.4, kit.see([1.9, 0.05, 2.55], { wide: 2.3, yaw: 3, pitch: 60, side: 0.18 })], [9, kit.see([1.9, 0.05, 2.55], { wide: 2.3, yaw: 4, pitch: 60, side: 0.18 })], [10.6, kit.see([3.4, 0.1, 2.45], { wide: 2.4, yaw: 8, pitch: 52, side: 0.18 })], [13, kit.see([3.4, 0.1, 2.45], { wide: 2.3, yaw: 10, pitch: 52, side: 0.18 })]],
  play(t, p, w, kit) {
    w.show('right');
    [w.pdf, w.studio, w.offCard, w.plug, w.tray, w.torn].forEach((o) => { o.visible = true; });
    w.slip.position.x = kit.mix(0.02, 0.4, kit.ease(t, 0.8, 2));
    const k = kit.drop(t, 10.8, 0.7, 0.08);
    w.torn.visible = t > 9.6; w.torn.position.set(3.4, 0.06 + 0.7 * (1 - k), 2.45);
  },
} };
