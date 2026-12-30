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
  views: (w, kit) => [[0, kit.see([-0.08, 0.05, 0.1], { wide: 3.3, yaw: 0, pitch: 66, side: 0.2 })], [6.2, kit.see([-0.08, 0.05, 0.14], { wide: 3.3, yaw: -2, pitch: 68, side: 0.18 })], [11, kit.see([-0.06, 0.05, 0.24], { wide: 3.15, yaw: 2, pitch: 70, side: 0.18 })]],
  play(t, p, w, kit) {
    const start = [0.8, 2.0, 3.2, 4.4];
    const printed = start.filter((s) => t >= s + 1.25).length;
    desk(w, { january: true, feed: 1, tape: t >= 6.4 ? 5 : printed, claim: t >= 8.0, strike: kit.ease(t, 8.4, 9.0) });
    start.forEach((s, i) => w.fly(i, Math.max(0, Math.min(1, (t - s) / 1.45))));
    w.total.position.y = 0.016 + 0.25 * (1 - kit.drop(t, 6.4, 0.45, 0.08));
    w.lever.rotation.x = 0.38 + 0.7 * kit.pulse(t, 5.8, 6.5);
  } } };
