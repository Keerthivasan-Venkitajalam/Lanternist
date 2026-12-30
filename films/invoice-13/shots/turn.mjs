// The lines go in without a total, the sum is cast from them, and the forme stamps six prints.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const fall = kit.drop(t, 2.95, 0.45, 0.08);
      const move = kit.ease(t, 4.6, 5.45);
      const hits = [0, 1, 2, 3, 4, 5].map((i) => 5.6 + i * 0.7);
      const press = hits.reduce((a, h) => a + kit.pulse(t, h - 0.15, h + 0.2), 0);
      const fx = 960 - 570 * move, fy = 560 + 60 * move, fs = 0.92 - 0.4 * move;
      const lines = [0.5, 0.9, 1.5, 2.1].map((a) => kit.arrive(t, a - 0.4, a + 0.1));
      // the light of the casting
      const glow = kit.pulse(t, 3.35, 4.6);
      if (glow > 0) {
        const g = c.createRadialGradient(960, 700, 10, 960, 700, 620);
        g.addColorStop(0, `rgba(255,214,130,${0.45 * glow})`); g.addColorStop(1, 'rgba(255,214,130,0)');
        c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
      }
      w.forme(c, fx, fy, fs, { plain: t > 5.2, lines, lock: t > 2.4 ? 1 : 0, sum: t > 2.95 ? 'cast' : 'none', sumY: -360 * (1 - fall), press });
      hits.forEach((h, i) => {
        if (t < h) return;
        const k = kit.arrive(t, h, h + 0.55);
        const sx = 900 + (i % 3) * 360, sy = 480 + Math.floor(i / 3) * 385;
        w.pull(c, i, fx + (sx - fx) * k, fy + (sy - fy) * k, 0.55 + 0.4 * k, (kit.chance(i, 5) - 0.5) * 0.07 * k);
      });
    }, ['#261c0e', '255,205,120,.24']);
  },
};
