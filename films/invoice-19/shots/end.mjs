// What is hidden still counts when the engine looks for words on the object, so it is drawn together first.
const fold = (w, gone, into) => gone.forEach((o) => { o.visible = false; o.position.copy(into.position); o.scale.setScalar(0.001); });
const desk = (w, { tape = 0, claim = false, strike = 0, january = false, tablet = false, feed = 0 } = {}) => {
  w.rows.forEach((r, i) => { r.visible = tape > i; }); w.total.visible = tape > 4; w.claim.visible = claim;
  w.blank.visible = feed > 0; w.blank.scale.y = Math.max(0.01, feed); w.blank.position.z = -0.34 + 0.45 * feed;
  w.strike.visible = strike > 0; w.strike.scale.x = Math.max(0.01, strike); w.old.visible = !january; w.tablet.visible = tablet;
  for (let i = 0; i < 4; i++) w.fly(i, 0);
};
export default { page: {
  html: '<div class="ending fixed" style="position:absolute;left:0;right:0;top:170px;text-align:center"><img class="logo" src="assets/logo.svg" style="width:190px;height:190px"><h1 class="display" data-word="0" style="margin:28px 0 8px"></h1><p class="line" data-word="1" style="margin:0 0 30px"></p><p class="code" data-word="2" style="margin:0 0 22px;font-size:34px"></p><p class="mit" style="font:450 30px var(--body);color:var(--ink);margin:0">Free, MIT licence</p></div><p data-voice class="voice fixed"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([-0.1, 0.02, 0.05], { wide: 3.6, yaw: 0, pitch: 86, side: 0.17 })], [4.6, kit.see([-0.1, 0.02, 0.1], { wide: 3.4, yaw: 0, pitch: 86, side: 0.17 })], [6.4, kit.see(w.hero, { wide: 7, yaw: 0, pitch: 15, blur: 2.5, lift: 0.43 })]],
  play(t, p, w, kit) {
    desk(w, { january: true, feed: 1, tape: 5, claim: true, strike: 1 });
    p.gather(t, '.logo', 4.9);
    p.arrive(t, '.mit', 7.6, { y: 20 });
    if (t > 4.8) { w.calendar.visible = false; w.pencil.visible = false; }
    p.room(t, this.views(w, kit), { light: { from: 'lamp', exposure: 1 - 0.6 * kit.ease(t, 4.8, 6.2) } });
  } } };
