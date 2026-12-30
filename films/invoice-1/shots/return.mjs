export default {
  draw(ink, t, w, kit) {
    const peel = kit.ease(t, 0.5, 1.9);
    w.ground(ink, (c) => {
      const v = w.between({ px: 330, py: 650, x: 760, y: 540, k: 1.4 }, { px: 330, py: 465, x: 700, y: 468, k: 0.86 }, kit.ease(t, 1.4, 3.4));
      // the envelope of the first picture, now behind it
      const back = kit.arrive(t, 2.0, 3.2);
      if (back > 0) w.envelope(c, 330 - 700 * (1 - back), 560, -9, 0.86);
      w.view(c, v, () => {
        w.sheet(c, { holes: [1, 1] });
        w.column(c);
        // the pasted slip comes off whole, is carried aside and laid face down on the blotter
        const up = Math.sin(peel * Math.PI);
        w.at(c, w.LABEL[0] - 515 * peel, w.LABEL[1] + 165 * peel - 70 * up, 1, -9 * peel, () => w.label(c, { high: 5 + 40 * up, red: 1 }));
        // and the figure the lines give takes its place
        const rise = kit.ease(t, 1.6, 2.6);
        w.total(c, 1, 84 * rise, rise > 0.5 ? 'To pay' : 'Lines say');
        w.offcut(c, 735, 832, -6);
      });
    });
  },
};
