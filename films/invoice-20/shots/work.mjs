export default { page: {
  place: { light: { from: 'lamp', exposure: 0.55, key: { colour: '#fff4e6' } } },
  html: `<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>`, css: (w) => w.css + '.t{width:520px}',
  views: (w, kit) => [[0, kit.see([2.3, 0.02, 0.1], { wide: 2.8, yaw: 8, pitch: 60, side: 0.2 })], [2.4, kit.see([2.28, 0.2, 0.08], { wide: 1.56, yaw: 0, pitch: 88, side: 0.15 })]],
  play(t, p, w, kit) {
    const up = kit.ease(t, 0.9, 1.9), typed = t > 3.4;
    w.lay(w.padB, ...(up > 0 ? (typed ? [w.priceTyped, w.payDone] : [w.priceEmpty, w.payEmpty]) : []));
    w.padB.show(typed ? 1 : 0);
    w.padB.position.x = 2.3 + 3.2 * kit.ease(t, 1.3, 2.4);
    [w.priceEmpty, w.priceTyped, w.payEmpty, w.payDone].forEach((c) => { c.position.y = 0.05 + 0.2 * up; c.scale.setScalar(kit.mix(0.4, 1, up)); });
  } } };
