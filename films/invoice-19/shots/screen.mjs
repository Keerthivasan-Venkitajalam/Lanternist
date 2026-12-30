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
  views: (w, kit) => [[0, kit.see(w.tablet, { fill: 0.62, yaw: -12, pitch: 36, side: 0.17, blur: 2.4 })], [3.6, kit.see(w.tablet, { fill: 0.66, yaw: -4, pitch: 30, side: 0.16, blur: 2.4 })], [8, kit.see(w.tablet, { fill: 0.67, yaw: 0, pitch: 28, side: 0.16, blur: 2.4 })]],
  play(t, p, w, kit) {
    desk(w, { january: true, strike: 1, tablet: true });
    w.tablet.position.y = 0.37 + 0.5 * (1 - kit.drop(t, 0.2, 0.6, 0.05));
    w.calendar.visible = false; w.pencil.visible = false; fold(w, [w.invoice, w.strike, w.machine, w.blank, w.claim, ...w.rows], w.tablet);
    // the slip from the tape comes to lie in front of the screen: the same figure twice
    const k = kit.ease(t, 4.0, 5.0); w.total.visible = t > 4.0; w.total.scale.setScalar(1.25); w.total.position.set(0.55 + 1.2 * (1 - k), 0.03, 0.8);
  } } };
