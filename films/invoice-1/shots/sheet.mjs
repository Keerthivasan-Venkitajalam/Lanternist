export default {
  draw(ink, t, w, kit) {
    const inn = kit.arrive(t, 0.1, 1.2);
    const press = kit.ease(t, 1.1, 1.6);
    w.ground(ink, (c) => {
      w.envelope(c, 1480 + 200 * (1 - kit.ease(t, 0, 1.6)), 560, 11 - 3 * inn, 1.05);
      const v = w.between({ px: 330, py: 620, x: 860, y: 560, k: 1.4 }, { px: 330, py: 465, x: 800, y: 548, k: 1.12 }, kit.ease(t, 2.0, 4.4));
      v.y += (1 - inn) * 900;
      w.view(c, v, () => {
        w.sheet(c);
        if (t > 1.1) w.at(c, w.LABEL[0] + 260, w.LABEL[1] - 10 - (1 - press) * 90, 1 + (1 - press) * 0.18, -1.6 - (1 - press) * 4, () => {
          c.translate(-260, 10);
          w.label(c, { high: 5 + (1 - press) * 40 });
        });
      });
    });
  },
};
