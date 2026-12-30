export default { page: {
  html: `<h2 class="title t fixed" data-word="0"></h2><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0, 0.2], { wide: 2.8, yaw: 0, pitch: 86, side: 0.22 })], [5.6, kit.see([0, 0, 0.45], { wide: 2.3, yaw: 0, pitch: 86, side: 0.24 })], [7.6, kit.see([-0.12, 0, 0.45], { wide: 1.9, yaw: 0, pitch: 80, side: 0.2 })], [10.8, kit.see([-0.12, 0, 0.47], { wide: 1.95, yaw: 0, pitch: 82, side: 0.2 })], [13.6, kit.see([0, 0, 0.6], { wide: 2.7, yaw: 0, pitch: 84, side: 0.22 })]],
  play(t, p, w, kit) {
    const tot = t > 3.6, gone = kit.ease(t, 11.6, 12.8), out = t > 9.2;
    w.lay(w.head, w.lines, ...(gone < 1 ? [w.claimed] : []), ...(tot ? [w.total] : []), ...(out ? [w.diff] : []), ...(t > 12 ? [w.peppol, w.okTick] : []), ...(gone > 0 ? [w.tear] : []));
    // The sum is added up line by line: each line lifts as it is counted.
    w.lines.position.y = 0.009 + 0.08 * kit.pulse(t, 0.8, 2.0);
    w.total.position.z = kit.mix(w.Z.claim, w.Z.total, kit.ease(t, 3.6, 5.6));
    w.total.position.y = 0.006 + 0.006 * kit.ease(t, 4.6, 5.6);
    // The two digits come off the paper, turn red and change places.
    const up = kit.ease(t, 6.6, 7.4), go = kit.ease(t, 7.4, 8.8), down = kit.ease(t, 8.8, 9.3);
    [[w.eight, 3, 4, -1], [w.six, 4, 3, 1]].forEach(([d, a, b, side]) => {
      d.red.visible = up > 0.3; d.grey.visible = up <= 0.3;
      d.position.set(kit.mix(w.dx(a), w.dx(b), go), 0.014 + 0.2 * up * (1 - down), w.tileZ + side * 0.11 * Math.sin(Math.PI * go));
    });
    w.diff.position.y = 0.03 + 0.7 * (1 - kit.drop(t, 9.2, 0.45));
    w.claimed.position.x = -2.4 * gone; w.claimed.rotation.y = 0.35 * gone;
    w.peppol.position.z = kit.mix(w.Z.total, w.Z.peppol, kit.ease(t, 12, 13));
  } } };
