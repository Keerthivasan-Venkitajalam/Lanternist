export default { page: {
  html: '<h1 class="big fixed" data-word="0"></h1><div class="under fixed"><p class="line" data-word="1"></p><p class="code" data-word="2"></p></div><p data-voice class="fixed"></p>',
  css: (w) => w.css + ' .under{position:absolute;left:0;right:0;top:232px;text-align:center;color:var(--ink)} .under p{margin:8px}',
  views: (w, kit) => [[0, kit.see([0.3, 0.1, 0], { wide: 4.6, yaw: -6, pitch: 36, lift: -0.08 })], [5, kit.see([0.3, 0.1, 0], { wide: 4.9, yaw: 6, pitch: 40, lift: -0.08 })]],
  play(t, p, w, kit) {
    w.printer.visible = true; w.onRail.visible = false;
    w.running.forEach((s, i) => { s.visible = true; s.position.set(-1.85 + ((i * 0.66 + t * 0.22) % 3.3), 0.09, 0); });
    w.waiter.visible = true; w.waiter.position.set(-1.6, 0.012, 0.52);
  } } };
