export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c);
    const move = kit.ease(t, 0, 0.9);
    const x = 700 - 230 * move, y = 540, s = 1.0 - 0.06 * move, turn = -0.017;
    const at = [1.0, 1.7, 2.4, 3.1];
    const added = at.filter((a) => t >= a).length;
    w.invoice(c, x, y, s, { added, turn, ringK: kit.ease(t, 4.7, 5.4), dim: kit.ease(t, 4.4, 5.0) });
    const cx = 1540, rows = [200, 310, 420, 530];
    w.say(c, 'its own lines', cx, 100, 40, { align: 'right', col: '#2f6b52', fam: 'IBM Plex Mono', wt: 600 });
    at.forEach((a, i) => {
      if (t < a) return;
      const k = kit.ease(t, a, a + 0.55);
      const [lx, ly] = w.AT[i];
      const fx = x + lx * s, fy = y + (ly + 10) * s;
      const px = fx + (cx - fx) * k, py = fy + (rows[i] - fy) * k - 90 * Math.sin(Math.PI * k);
      w.say(c, (i ? '+ ' : '') + '€' + w.AMOUNTS[i][0], px, py, 30 + 46 * k, { align: 'right', wt: 750, fam: 'Archivo' });
    });
    if (t > 3.9) w.rule(c, 1100, 590, 1100 + 440 * kit.ease(t, 3.9, 4.3), 590, w.INK, 7);
    if (t > 4.4) {
      const k = kit.arrive(t, 4.4, 4.9);
      w.say(c, '€2,468.56', cx, 730 + 30 * (1 - k), 124, { align: 'right', fam: 'Archivo', wt: 800 });
    }
    if (t > 5.6) w.say(c, '18.00 too much', cx, 830, 54, { align: 'right', fam: 'IBM Plex Mono', wt: 700, col: w.RED });
  });
} };
