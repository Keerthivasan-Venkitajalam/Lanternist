// Two lines are written, then the total is typed and two digits swap.
export default { page: {
  html: '<div class="t fixed"><h2 class="title" data-word="0"></h2></div><p class="small fixed" data-word="1" style="position:absolute;left:100px;top:300px;margin:0;color:var(--ink);text-shadow:0 2px 10px #000,0 0 30px #000"></p><p data-voice class="v"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.1, -0.12], { wide: 2.5, yaw: -5, pitch: 66, side: 0.2 })], [6.4, kit.see([0, 0.1, -0.05], { wide: 2.4, yaw: 0, pitch: 70, side: 0.2 })], [9, kit.see([0.05, 0.1, 0.18], { wide: 1.6, yaw: 3, pitch: 72, side: 0.2 })]],
  play(t, p, w, kit) {
    w.show(t < 1.4 ? 'blank' : t < 2.6 ? 'one' : t < 5 ? 'two' : t < 7.6 ? 'typing' : 'wrong');
    // the pencil goes to each line as it is written
    const k = kit.ease(t, 0.5, 1.4), k2 = kit.ease(t, 1.9, 2.5), away = kit.ease(t, 3, 4);
    const x = kit.mix(kit.mix(-0.9, 0.55, k), 0.82, away), z = kit.mix(kit.mix(kit.mix(0.3, -0.22, k), -0.08, k2), 0.45, away);
    w.pencil.position.set(x, 0.13 - 0.1 * away, z);
    w.pencil.rotation.set(0, kit.degrees(kit.mix(98, 130, k * (1 - away))), 0);
    p.room(t, this.views(w, kit), { light: { from: 'studio', exposure: 0.85 - 0.3 * kit.ease(t, 8, 9) } });
  },
} };
