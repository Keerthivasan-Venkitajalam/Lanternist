export default {
  draw(ink, t, w, kit) {
    const inn = kit.arrive(t, 0, 0.9);
    const land = kit.drop(t, 3.6, 0.4, 0.1);
    const swipe = kit.ease(t, 1.2, 2.2);
    w.ground(ink, (c) => {
      const v = w.between({ px: 480, py: 310, x: 960, y: 500, k: 1.42 }, { px: 480, py: 310, x: 930, y: 390, k: 1.23 }, kit.ease(t, 2.4, 3.6));
      v.y += (1 - inn) * 1000;
      w.view(c, v, () => {
        w.cut(c, w.rect(0, 0, 960, 724, 4), w.BOND, 16);
        w.txt(c, 'What you send', 50, 82, 50, { f: 'Archivo', w: 700 });
        w.rule(c, 50, 110, 910, 109, 2);
        // the lines, gone over with a highlighter: they are all the money there is in it
        c.fillStyle = 'rgba(242,211,103,0.75)';
        c.fillRect(80, 232, 778 * swipe, 100);
        const row = (s, y, x = 50) => w.txt(c, s, x, y, 32, { f: 'IBM Plex Mono' });
        row('"seller": { "name": "Atelier Lumière BV", … },', 166);
        row('"lines": [', 216);
        row('{ "quantity": 2, "unitPrice": 950, … }', 270, 90);
        row('{ "quantity": 4, "unitPrice": 39.99, … }', 318, 90);
        row('],', 370);
        row('"buyerReference":', 450);
        c.setLineDash([11, 9]); c.strokeStyle = w.QUIET; c.lineWidth = 3; c.strokeRect(400, 416, 450, 50); c.setLineDash([]);
        // where the file would come out: a slot, and nothing under it
        w.cut(c, w.rect(200, 546, 500, 20), w.INK, 2, '#0b1225');
        const no = kit.ease(t, 4.4, 5.0);
        c.save(); c.globalAlpha = no;
        c.setLineDash([12, 12]); c.strokeStyle = w.QUIET; c.lineWidth = 3; c.strokeRect(280, 594, 340, 100); c.setLineDash([]);
        w.txt(c, 'no file', 450, 658, 44, { f: 'Archivo', w: 700, a: 'center', c: w.QUIET });
        c.restore();
        if (t > 3.6)
          w.at(c, 440, 441 - (1 - land) * 160, 1, -2 - (1 - land) * 10, () => {
            w.cut(c, [[0, 0], [42, -52], [690, -55], [686, 53], [42, 50]], w.RED, 10, '#9c1f15');
            w.txt(c, 'buyerReference', 56, -8, 34, { f: 'IBM Plex Mono', w: 700, c: w.BOND });
            w.txt(c, 'Peppol requires a buyer reference or an order reference.', 56, 30, 24, { w: 600, c: w.BOND });
          });
      });
    });
  },
};
