export default { page: {
  place: { light: { from: 'lamp', exposure: 0.55, key: { colour: '#fff4e6' } } },
  html: `<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([2.3, 0.02, 0.1], { wide: 3.0, yaw: -8, pitch: 58, side: 0.23 })], [3.6, kit.see([2.3, 0.1, 0.1], { wide: 1.85, yaw: 0, pitch: 86, side: 0.21 })]],
  play(t, p, w, kit) {
    const up = kit.ease(t, 1.8, 2.8);
    w.lay(w.head, w.lines, w.total, w.tear, w.padA, ...(up > 0 ? [w.fault] : []));
    w.padA.position.x = 2.3;
    w.fault.position.set(kit.mix(2.82, 2.3, up), 0.05 + 0.2 * up, kit.mix(-0.17, 0.1, up));
    w.fault.scale.setScalar(kit.mix(0.35, 1, up));
  } } };
