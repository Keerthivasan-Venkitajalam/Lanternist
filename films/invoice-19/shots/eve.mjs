// What is hidden still counts when the engine looks for words on the object, so it is drawn together first.
const fold = (w, gone, into) => gone.forEach((o) => { o.visible = false; o.position.copy(into.position); o.scale.setScalar(0.001); });
const desk = (w, { tape = 0, claim = false, strike = 0, january = false, tablet = false, feed = 0 } = {}) => {
  w.rows.forEach((r, i) => { r.visible = tape > i; }); w.total.visible = tape > 4; w.claim.visible = claim;
  w.blank.visible = feed > 0; w.blank.scale.y = Math.max(0.01, feed); w.blank.position.z = -0.34 + 0.45 * feed;
  w.strike.visible = strike > 0; w.strike.scale.x = Math.max(0.01, strike); w.old.visible = !january; w.tablet.visible = tablet;
  for (let i = 0; i < 4; i++) w.fly(i, 0);
};
export default { page: {
  html: '<h2 class="display t fixed" data-word="0"></h2><p data-voice class="voice fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.3, 0.05, -0.25], { wide: 2.5, yaw: -10, pitch: 36, side: 0.18 })], [3, kit.see(w.calendar, { wide: 1.5, yaw: 6, pitch: 20, side: 0.25, lift: -0.1 })]],
  play(t, p, w, kit) {
    const k = kit.ease(t, 3.2, 4.0); desk(w, { january: k >= 1 });
    w.old.rotation.x = -0.21 - 2.6 * k; w.old.position.y = 0.25 + 0.3 * Math.sin(Math.PI * k * 0.9); w.old.position.z = 0.062 - 0.2 * k;
    if (t > 3.1) fold(w, [w.machine, w.blank, w.total, w.claim, w.strike, ...w.rows], w.invoice);
  } } };
