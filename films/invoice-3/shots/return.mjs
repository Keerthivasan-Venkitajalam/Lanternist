export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c);
    const done = t > 0.6, k = kit.ease(t, 0.8, 2.4);
    const s = 1.0 - 0.14 * k, x = 540 - 195 * k;
    const quiet = kit.ease(t, 1.0, 2.0);
    w.invoice(c, x, 540, s, done ? { total: '€2,468.56', added: 4, sum: true, dim: quiet * 0.55 } : { added: 4 });
    if (done) w.tick(c, x + 338 * s, 540 + 232 * s, 26, kit.ease(t, 0.7, 1.2));
    const tap = kit.pulse(t, 3.6, 4.4) + kit.pulse(t, 5.0, 5.8) + kit.pulse(t, 6.4, 7.2);
    w.pencil(c, x + 410 * s - 30 * tap, 540 + 240 * s, -0.03 - 0.05 * tap, 400);
  });
} };
