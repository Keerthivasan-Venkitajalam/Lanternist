export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c);
    const x = 700, k = kit.arrive(t, 0.1, 0.9), z = kit.ease(t, 1.4, 3.4);
    const s = 1.0 + 0.16 * z;
    w.invoice(c, x, 540 - 110 * z + 260 * (1 - k), s, { turn: -0.017 - 0.05 * (1 - k) });
    const p = kit.arrive(t, 2.0, 2.8);
    w.pencil(c, x + 370 * s + 900 * (1 - p), 540 - 110 * z + 258 * s, -0.04, 440);
  });
} };
