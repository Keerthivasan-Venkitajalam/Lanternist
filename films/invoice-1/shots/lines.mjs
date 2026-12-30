export default {
  draw(ink, t, w, kit) {
    const a = kit.ease(t, 1.5, 3.0), b = kit.ease(t, 3.2, 4.7);
    w.ground(ink, (c) => {
      // the things the two lines charge for, as many as each line says
      [0, 1].forEach((i) => {
        const k = kit.arrive(t, 3.6 + i * 0.3, 4.1 + i * 0.3);
        if (k > 0) w.day(c, 1420 + i * 250 + (1 - k) * 700, 360 + i * 14, i + 1, i ? 4 : -3);
      });
      [0, 1, 2, 3].forEach((i) => {
        const k = kit.arrive(t, 4.9 + i * 0.22, 5.4 + i * 0.22);
        if (k > 0) w.book(c, 1330 + i * 160 + (1 - k) * 800, 720 + (i % 2) * 18, [-5, 3, -2, 6][i]);
      });
      const v = w.between({ px: 330, py: 465, x: 560, y: 540, k: 0.98 }, { px: 330, py: 530, x: 660, y: 540, k: 1.5 }, kit.ease(t, 0, 1.6));
      w.view(c, v, () => {
        w.sheet(c, { holes: [a > 0.02 ? 1 : 0, b > 0.02 ? 1 : 0] });
        if (a <= 0.02) w.txt(c, '1,900.00', w.RIGHT, 378, 33, { f: 'IBM Plex Mono', a: 'right' });
        w.at(c, w.LABEL[0], w.LABEL[1], 1, -1.6, () => w.label(c, { high: 5 }));
        w.column(c, [a > 0.02 ? a : 0, b > 0.02 ? b : 0, 0, 0]);
      });
    });
  },
};
