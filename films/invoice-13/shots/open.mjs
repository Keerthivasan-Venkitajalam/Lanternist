// Slugs slide into the empty forme; the proof of Lea's invoice lies beside it.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const lines = [0.5, 1.4, 2.3, 3.1].map((a) => kit.arrive(t, a - 0.45, a + 0.1));
      const z = 0.96 - 0.1 * kit.ease(t, 3.2, 5.4);
      c.translate(960, 550); c.scale(z, z); c.translate(-960, -550);
      w.forme(c, 730, 570, 0.94, { lines, lock: 0, turn: -0.025 });
      w.proof(c, 1550, 570, 0.76, { turn: 0.045, total: '—' });
    }, ['#060a11', '150,170,210,.09']);
  },
};
