export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p class="small fixed note" data-word="1"></p><p data-voice class="fixed"></p>', css: (w) => w.css + ' .note{position:absolute;left:0;right:0;top:210px;text-align:center;color:var(--quiet)}',
  views: (w, kit) => [[0, kit.see([-0.15, 0, 0], { wide: 4.6, yaw: 0, pitch: 56 })], [3.0, kit.see([-0.15, 0, 0.2], { wide: 5.0, yaw: 0, pitch: 78, lift: -0.14 })], [5.4, kit.see([-0.15, 0, 0.2], { wide: 5.0, yaw: 0, pitch: 78, lift: -0.14 })], [7.3, kit.see([4.6, 0, 4.2], { wide: 1.9, yaw: 0, pitch: 88 })], [10.4, kit.see([4.6, 0, 4.2], { wide: 1.3, yaw: 0, pitch: 88 })]],
  play(t, p, w, kit) {
    p.$('.title').style.visibility = t > 4.5 ? 'hidden' : 'visible'; p.$('.note').style.visibility = t > 10 ? 'visible' : 'hidden';
    w.printer.visible = true; w.onRail.visible = false; w.waiting.visible = false; w.moment.visible = t > 5; w.rail.children.at(-1).visible = t < 2.9 || t > 4.4; 
    w.long1.visible = t > 0.8; w.long1.reveal(Math.max(0.001, kit.ease(t, 0.8, 1.8)));
    w.long2.visible = t > 1.9; w.long2.reveal(Math.max(0.001, kit.ease(t, 1.9, 2.8)));
    w.long1.position.x = -1.88; w.long2.position.x = -0.92;
    w.waiter.visible = t > 3; w.waiter.reveal(Math.max(0.001, kit.ease(t, 3, 4.2)));
    w.running.forEach((s, i) => { const at = 3.8 + i * 0.85, k = kit.ease(t, at, at + 1.3); s.visible = t > at && k < 1; s.position.set(kit.mix(-1.9, 1.5, k), 0.09, 0.0); });
    const go = kit.ease(t, 4.0, 4.8); w.long1.position.x = -1.88 + 4.2 * go; w.long1.visible = w.long1.visible && go < 0.98;
    const on = kit.ease(t, 5.0, 5.8); w.waiter.position.set(-1.6 - 0.28 * on, 0.012 + 0.04 * on, 0.52 - 0.52 * on); w.long2.position.x = -0.92 + 4.2 * kit.ease(t, 4.4, 5.2); w.long2.visible = w.long2.visible && t < 5.15;
  } } };
// third look: the headline is taken away before the waiting page arrives
// third look
