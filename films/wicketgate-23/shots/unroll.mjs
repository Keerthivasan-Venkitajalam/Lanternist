export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="code fixed note" data-word="1"></p><p data-voice class="fixed"></p>', css: (w) => w.css + ' .note{position:absolute;left:0;right:0;top:158px;text-align:center;color:var(--quiet)}',
  views: (w, kit) => [[0, kit.see([-1.375, 0, 0.87], { wide: 2.4, yaw: 0, pitch: 86 })], [4.4, kit.see([-0.05, 0, 0.75], { wide: 4.6, yaw: 0, pitch: 86, lift: -0.04 })], [9.8, kit.see([0, 0, 0.7], { wide: 5.6, yaw: -8, pitch: 62, lift: -0.04 })]],
  play(t, p, w, kit) {
    w.onRail.visible = false; w.printer.visible = false; w.roll.visible = false; w.rail.children.at(-1).visible = false; w.rail.children.at(-1).position.z = 0; w.rail.position.z = 0.14;
    w.four.forEach((s, i) => { const a = 2.2 + i * 1.0, on = t >= a; s.visible = on; w.alike[i].visible = !on; s.reveal(Math.max(0.001, kit.ease(t, a, a + (i === 3 ? 1.6 : 0.9)))); });
  } } };
