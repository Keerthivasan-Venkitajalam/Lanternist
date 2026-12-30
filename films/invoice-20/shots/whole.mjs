export default { subject: (w) => w.strips[2], page: {
  place: { light: { from: 'lamp', exposure: 0.66, key: { colour: '#fff4e6' } } },
  subject: (w) => w.strips[2],
  html: `<h2 class="title top fixed" data-word="0"></h2><p data-voice class="wide low fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0, 0.3], { wide: 3.4, yaw: 0, pitch: 84, lift: -0.04 })], [3, kit.see([0, 0, 0.45], { wide: 4.6, yaw: 0, pitch: 86, lift: -0.015 })], [11.8, kit.see([-0.12, 0, 0.5], { wide: 4.5, yaw: 2, pitch: 84, lift: -0.01 })]],
  play(t, p, w, kit) {
    const split = t > 3;
    w.lay(...(split ? [] : [w.head, w.lines]), ...w.strips.filter((s, i) => t > 3 + i * 0.45), ...(t > 11.5 ? [w.xml] : []));
    w.machine(false); if (split) w.hero.position.x = 40; w.pencil.visible = false; w.coins.forEach((c) => { c.visible = false; });
    w.head.position.z = 0.3; w.lines.position.z = kit.mix(0.3, 0.7, kit.ease(t, 0.5, 1.6));
    const out = kit.ease(t, 11.4, 12.6);
    w.strips.forEach((s, i) => { const k = kit.ease(t, 3 + i * 0.45, 4.2 + i * 0.45), [x, y, z] = w.spot(i);
      s.position.set(kit.mix(0, x, k), y + 0.2 * Math.sin(Math.PI * k) + (i === 2 ? 0.08 * out : 0), kit.mix(0.5, z, k) - (i === 2 ? 0.14 * out : 0)); s.scale.setScalar(kit.mix(0.5, 1, k) * (i === 2 ? 1 + 0.08 * out : 1)); });
    w.xml.scale.setScalar(1.1); w.xml.position.set(w.spot(2)[0] + 0.12 * out, 0.012 + 0.09 * out, kit.mix(0.6, 0.92, out));
  } } };
