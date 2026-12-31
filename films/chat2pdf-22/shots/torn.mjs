export default { page: {
  html: '<div class="head fixed"><h2 class="title" data-word="0"></h2></div><p class="voice fixed" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.56, yaw: 0, pitch: 34, lift: 0.16 })], [4.8, kit.see([-1.3, 0, 0.85], { wide: 3.1, yaw: 0, pitch: 68, lift: 0.04 })]],
  play(t, p, w, kit) {
    const k = kit.ease(t, 1, 3);
    const v = p.$('.voice');
    v.style.left = '1340px'; v.style.width = '480px'; v.style.bottom = 'auto'; v.style.top = '640px'; v.style.textAlign = 'left';
    w.torn.visible = t > 0.9;
    w.torn.position.set(kit.mix(-1.65, -1.3, k), 0.002, kit.mix(-0.5, 0.82, k));
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 1 - 0.3 * kit.ease(t, 3.5, 4.5) } });
  },
} };
