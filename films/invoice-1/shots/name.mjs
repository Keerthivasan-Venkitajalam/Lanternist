export default {
  draw(ink, t, w, kit) {
    const move = kit.ease(t, 0.2, 1.6);
    const slip = kit.arrive(t, 0.3, 1.0);
    w.ground(ink, (c) => {
      const v = w.between({ px: 360, py: 640, x: 800, y: 560, k: 1.55 }, { px: 330, py: 465, x: 540, y: 540, k: 1.12 }, move);
      w.view(c, v, () => {
        w.sheet(c);
        w.at(c, w.LABEL[0], w.LABEL[1], 1, -1.6, () => w.label(c, { high: 5 }));
        w.tick(c, 1);
        const k = kit.arrive(t, 2.4, 2.8);
        if (k > 0) w.at(c, 655 + (1 - k) * 400, 740, 1, -28, () => w.cut(c, w.rect(-85, -15, 176, 29, 3), w.RED, 8, '#9c1f15'));
      });
      w.at(c, 1420 + (1 - slip) * 800, 540, 1, 1.2, () => {
        w.cut(c, w.rect(-420, -130, 840, 340, 5), w.BOND, 12);
        const k = kit.ease(t, 1.4, 2.0);
        c.save(); c.globalAlpha = k;
        w.rule(c, -340, 92, 340, 91, 2);
        w.txt(c, 'JSON in, e-invoice out', 0, 162, 48, { a: 'center', c: w.QUIET });
        c.restore();
      });
    });
  },
};
