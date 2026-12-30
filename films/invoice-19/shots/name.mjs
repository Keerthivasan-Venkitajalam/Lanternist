// What is hidden still counts when the engine looks for words on the object, so it is drawn together first.
const fold = (w, gone, into) => gone.forEach((o) => { o.visible = false; o.position.copy(into.position); o.scale.setScalar(0.001); });
const desk = (w, { tape = 0, claim = false, strike = 0, january = false, tablet = false, feed = 0 } = {}) => {
  w.rows.forEach((r, i) => { r.visible = tape > i; }); w.total.visible = tape > 4; w.claim.visible = claim;
  w.blank.visible = feed > 0; w.blank.scale.y = Math.max(0.01, feed); w.blank.position.z = -0.34 + 0.45 * feed;
  w.strike.visible = strike > 0; w.strike.scale.x = Math.max(0.01, strike); w.old.visible = !january; w.tablet.visible = tablet;
  for (let i = 0; i < 4; i++) w.fly(i, 0);
};
export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><p data-voice class="voice fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.machine, { fill: 0.6, yaw: -30, pitch: 26, side: 0.22 })], [3.5, kit.see(w.machine, { fill: 0.56, yaw: -8, pitch: 36, side: 0.22, lift: 0.05 })]],
  play(t, p, w, kit) {
    desk(w, { january: true, feed: kit.ease(t, 1.6, 3.6) }); w.calendar.visible = false; w.pencil.visible = false; fold(w, [w.invoice, w.strike, w.total, w.claim, ...w.rows], w.machine);
    w.lever.rotation.x = 0.38 + 0.7 * kit.pulse(t, 1.0, 1.8);
  } } };
