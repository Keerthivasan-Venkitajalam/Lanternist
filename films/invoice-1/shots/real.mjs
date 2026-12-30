export default {
  draw(ink, t, w, kit) {
    // v: the point of the 1440 × 900 screen shown in the middle, and how large.
    const all = { px: 720, py: 450, x: 960, y: 478, k: 0.91 };
    const close = { px: 1150, py: 252, x: 960, y: 500, k: 2.9 };
    const near = kit.ease(t, 3.9, 5.9), back = kit.ease(t, 9.4, 11.6);
    const both = { px: 860, py: 480, x: 960, y: 500, k: 1.36 };
    const v = w.between(w.between(all, close, near), both, back);
    v.turn = -0.6;
    w.ground(ink, (c) => {
      w.view(c, v, () => {
        const inn = kit.arrive(t, 0, 0.8);
        c.translate(0, (1 - inn) * 900);
        w.cut(c, w.rect(-18, -18, 1476, 936), w.BOND, 16);
        c.drawImage(w.photo, 0, 0, 1440, 900);
        for (const [x, y, a] of [[-18, -4, -38], [1458, -2, 36]]) w.at(c, x, y, 1, a, () => { c.save(); c.globalAlpha = 0.8; w.cut(c, w.rect(-62, -20, 124, 40, 3), w.DUP, 2, '#cfae45'); c.restore(); });
        // a red pencil ring round the message
        const k = kit.ease(t, 5.0, 6.4);
        if (k > 0) {
          c.strokeStyle = w.RED; c.lineWidth = 3.2; c.lineCap = 'round';
          c.beginPath(); c.ellipse(1150, 257, 212, 44, -0.012, -2.6, -2.6 + k * Math.PI * 2.08); c.stroke();
        }
      });
      // what stands behind the screen: the size of the test suite, on its own slip
      const n = kit.arrive(t, 10.6, 11.3);
      if (n > 0) w.at(c, 1500 + (1 - n) * 700, 700, 1, -4, () => {
        w.cut(c, w.rect(-260, -130, 520, 260, 5), w.DUP, 18, '#cfae45');
        w.txt(c, 'rule files they use', 0, -66, 30, { a: 'center', c: w.QUIET });
        ['CEN EN 16931', 'OpenPeppol', 'KoSIT XRechnung'].forEach((r, i) => w.txt(c, r, 0, -6 + i * 54, 44, { a: 'center', f: 'Archivo', w: 700 }));
      });
    });
  },
};
