export default { subject: (w) => w.strips[2], page: {
  place: { light: { from: 'lamp', exposure: 0.66, key: { colour: '#fff4e6' } } },
  subject: (w) => w.strips[2],
  html: `<h2 class="title top fixed" data-word="0"></h2><p class="title num fixed" data-word="1"></p><p data-voice class="wide low fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0, 0.5], { wide: 4.7, yaw: -4, pitch: 80, lift: -0.04 })], [4, kit.see([0, 0, 0.55], { wide: 4.55, yaw: 2, pitch: 86, lift: -0.04 })]],
  play(t, p, w, kit) {
    const at = (i) => 4.2 + i * 0.55;
    w.lay(...w.strips, ...w.marks.filter((m, i) => t > at(i)), ...(t > 3.8 && t < at(5) + 0.6 ? [w.stamp] : []));
    w.machine(false); w.hero.position.x = 40; w.pencil.visible = false; w.coins.forEach((c) => { c.visible = false; });
    w.strips.forEach((s, i) => { s.position.set(...w.spot(i)); });
    const i = Math.max(0, Math.min(5, Math.floor((t - 3.9) / 0.55)));
    w.stamp.position.set(w.spot(i)[0], 0.03 + 0.55 * Math.min(1, Math.abs(t - at(i)) / 0.27), 0.98);
  } } };
