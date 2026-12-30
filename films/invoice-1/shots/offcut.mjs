export default {
  draw(ink, t, w, kit) {
    const red = kit.ease(t, 0.5, 1.1);
    const fall = kit.drop(t, 1.0, 0.7, 0.12);
    const point = kit.arrive(t, 2.8, 3.2);
    w.ground(ink, (c) => {
      const v = w.between({ px: 350, py: 805, x: 960, y: 540, k: 2.75 }, { px: 440, py: 780, x: 960, y: 510, k: 1.75 }, kit.ease(t, 0.2, 2.0));
      w.view(c, v, () => {
        w.sheet(c, { holes: [1, 1], veil: 1 });
        w.column(c);
        w.total(c, 1);
        // only the two totals at first; the sum and the rest of the sheet return as we step back
        const hide = 1 - kit.ease(t, 0.3, 1.6);
        if (hide > 0) { c.fillStyle = `rgba(251,252,253,${0.92 * hide})`; c.fillRect(40, 482, 590, 200); c.fillRect(40, 868, 420, 58); }
        w.at(c, w.LABEL[0], w.LABEL[1], 1, 0, () => w.label(c, { high: 5, red }));
        const [x3, , s] = w.digit(c, 3, 0), [x4] = w.digit(c, 4, 0);
        const gone = 1 - kit.ease(t, 0.4, 1.0);
        if (gone > 0) { c.save(); c.globalAlpha = gone; w.rule(c, x3 + s / 2, 766, x4 + s / 2, 808, 3.5, w.RED); w.rule(c, x4 + s / 2, 766, x3 + s / 2, 808, 3.5, w.RED); c.restore(); }
        if (t > 1.0) w.offcut(c, 735, 832 - (1 - fall) * 260, -6 - (1 - fall) * 40);
        if (point > 0) w.tab(c, 634 + (1 - point) * 500, 735, 3, ['Amount to pay'], 252);
      });
    });
  },
};
