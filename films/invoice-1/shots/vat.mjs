export default {
  draw(ink, t, w, kit) {
    const a = kit.ease(t, 0.7, 2.0), b = kit.ease(t, 1.9, 3.2);
    w.ground(ink, (c) => {
      // the days and books of the scene before leave the table
      const out = kit.ease(t, 0, 1.1) * 900;
      if (out < 900) {
        [0, 1].forEach((i) => w.day(c, 1420 + i * 250 + out, 360 + i * 14, i + 1, i ? 4 : -3));
        [0, 1, 2, 3].forEach((i) => w.book(c, 1330 + i * 160 + out * 1.2, 720 + (i % 2) * 18, [-5, 3, -2, 6][i]));
      }
      const v = w.between({ px: 330, py: 530, x: 660, y: 540, k: 1.5 }, { px: 340, py: 595, x: 640, y: 540, k: 1.86 }, kit.ease(t, 0.8, 3.4));
      // rate by rate: what each tax is a share of
      [['21 %', '1,900.00', '399.00', 1.1, 340], ['6 %', '159.96', '9.60', 2.3, 700]].forEach(([rate, of, is, when, y], i) => {
        const k = kit.arrive(t, when, when + 0.6);
        if (k <= 0) return;
        w.at(c, 1520 + (1 - k) * 700, y, 1, i ? 2 : -2, () => {
          w.cut(c, w.rect(-265, -135, 530, 270, 4), w.BOND, 14);
          w.cut(c, w.rect(-265, -135, 530, 14, 1), w.INK, 1, '#0b1225');
          w.txt(c, rate, -225, -36, 72, { f: 'Archivo', w: 700 });
          w.txt(c, 'of ' + of, 225, -42, 36, { a: 'right', f: 'IBM Plex Mono', c: w.QUIET });
          w.rule(c, -225, 6, 225, 5, 2);
          w.txt(c, is, 225, 92, 76, { a: 'right', f: 'IBM Plex Mono', w: 700 });
        });
      });
      w.view(c, v, () => {
        w.sheet(c, { holes: [1, 1], veil: kit.ease(t, 0.2, 1.2) });
        w.at(c, w.LABEL[0], w.LABEL[1], 1, -1.6, () => w.label(c, { high: 5 }));
        w.column(c, [1, 1, a, b]);
      });
    });
  },
};
