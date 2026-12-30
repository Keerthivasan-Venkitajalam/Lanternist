export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 30);
    const k = kit.ease(t, 0, 1.0);
    const x = 470 - 30 * k, s = 0.96 + 0.02 * k;
    w.invoice(c, x, 540, s, { added: 4, ringK: 1, dim: 1, turn: -0.017 - 0.03 * k });
    if (t > 2.4) { w.say(c, 'lines: €2,468.56', 1420, 700, 58, { fam: 'IBM Plex Mono', wt: 700, align: 'center' }); w.tick(c, 1775, 682, 30, kit.ease(t, 2.6, 3.1)); }
    const p = kit.arrive(t, 1.4, 2.4);
    w.pencil(c, x + 190 * s + 120 * (1 - p), 540 + 330 * s + 600 * (1 - p), 0.45, 420);
  });
} };
