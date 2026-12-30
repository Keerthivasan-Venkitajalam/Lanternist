export default {
  draw(ink, t, w, kit) {
    w.ground(ink, (c) => {
      const v = w.between({ px: 340, py: 595, x: 640, y: 540, k: 1.86 }, { px: 350, py: 790, x: 960, y: 560, k: 2.35, turn: -0.7 }, kit.ease(t, 3.9, 5.6));
      w.view(c, v, () => {
        w.sheet(c, { holes: [1, 1], veil: 1 });
        w.column(c);
        w.total(c, kit.clamp((t - 0.8) / 2.6));
        w.at(c, w.LABEL[0], w.LABEL[1], 1, 0, () => w.label(c, { high: 5 }));
        // The two digits that changed places: framed on both, then joined crosswise, like with like.
        const k = kit.ease(t, 5.4, 6.0), j = kit.ease(t, 6.6, 7.6);
        if (k > 0) for (const i of [3, 4]) for (const y of [758, 850]) {
          const [x, , s] = w.digit(c, i, y);
          c.save(); c.globalAlpha = k; c.strokeStyle = w.RED; c.lineWidth = 3; c.strokeRect(x + 1, y - 41, s - 2, 48); c.restore();
        }
        if (j > 0) {
          const [x3, , s] = w.digit(c, 3, 0), [x4] = w.digit(c, 4, 0);
          w.rule(c, x3 + s / 2, 766, x4 + s / 2, 808, 3.5, w.RED, j);
          w.rule(c, x4 + s / 2, 766, x3 + s / 2, 808, 3.5, w.RED, j);
        }
      });
    });
  },
};
