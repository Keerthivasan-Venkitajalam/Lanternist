// The typed slug is lifted out and set aside; a slot is left for the sum.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const out = kit.ease(t, 0.5, 1.8);
      w.forme(c, 800, 630, 0.86, { lock: 0, sum: 'none', turn: -0.012 });
      // the wrong slug, on the stone
      const x = 682 + out * 750, y = 768 + Math.sin(out * Math.PI) * -260 + out * 60;
      w.slug(c, x, y, 460, 76, { parts: [['€2,4'], ['86', 1], ['.56']], size: 40, turn: -0.04 + out * 0.3, hot: true, high: 8 + Math.sin(out * Math.PI) * 40 });
    }, ['#34496b', '190,215,255,.30']);
  },
};
