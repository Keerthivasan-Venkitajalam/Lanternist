export default {
  draw(ink, t, w, kit) {
    w.ground(ink, (c) => {
      w.envelope(c, 1480 + 700 * kit.ease(t, 0.4, 2.4), 560, 8, 1.05);
      const v = w.between({ px: 330, py: 465, x: 800, y: 548, k: 1.12 }, { px: 360, py: 640, x: 700, y: 560, k: 1.6 }, kit.ease(t, 0.6, 3.0));
      w.view(c, v, () => {
        w.sheet(c);
        w.at(c, w.LABEL[0], w.LABEL[1], 1, -1.6, () => w.label(c, { high: 5 }));
        w.tick(c, kit.ease(t, 3.0, 3.6));
        // the pencil that made the tick comes in, ticks, and rests beside it
        const come = kit.arrive(t, 2.2, 3.0), away = kit.ease(t, 3.7, 4.6), k = kit.ease(t, 3.0, 3.6);
        if (t > 2.2) {
          const tip = k < 0.5 ? [626 + 32 * k, 744 + 44 * k] : [642 + 84 * (k - 0.5), 766 - 112 * (k - 0.5)];
          w.pencil(c, tip[0] + 190 + 500 * (1 - come) + 40 * away, tip[1] - 150 - 300 * (1 - come) + 330 * away, 141 - 20 * away);
        }
      });
    });
  },
};
