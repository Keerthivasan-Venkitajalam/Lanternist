// What is hidden still counts when the engine looks for words on the object, so it is drawn together first.
const fold = (w, gone, into) => gone.forEach((o) => { o.visible = false; o.position.copy(into.position); o.scale.setScalar(0.001); });
const desk = (w, { tape = 0, claim = false, strike = 0, january = false, tablet = false, feed = 0 } = {}) => {
  w.rows.forEach((r, i) => { r.visible = tape > i; }); w.total.visible = tape > 4; w.claim.visible = claim;
  w.blank.visible = feed > 0; w.blank.scale.y = Math.max(0.01, feed); w.blank.position.z = -0.34 + 0.45 * feed;
  w.strike.visible = strike > 0; w.strike.scale.x = Math.max(0.01, strike); w.old.visible = !january; w.tablet.visible = tablet;
  for (let i = 0; i < 4; i++) w.fly(i, 0);
};
export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2><h2 class="title t fixed" data-word="1" ></h2><p data-voice class="voice fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.invoice, { fill: 0.82, yaw: -4, pitch: 74, side: 0.2 })], [2.8, kit.see([-0.56, 0.03, 0.52], { wide: 2.0, yaw: 0, pitch: 66, side: 0.17 })], [7, kit.see([-0.56, 0.03, 0.56], { wide: 1.75, yaw: 3, pitch: 62, side: 0.2 })]],
  play(t, p, w, kit) {
    desk(w, { january: true });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', exposure: 1 - 0.35 * kit.ease(t, 5.6, 6.3) } });
    p.mood(t, [[0, null], [5.7, '#3a1410']]);
  } } };
