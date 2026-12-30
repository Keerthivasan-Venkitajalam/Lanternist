// A proof mark is stamped on each print, with the name of who checks it.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      w.FORMATS.forEach((f, i) => {
        const x = 480 + (i % 3) * 480, y = 390 + Math.floor(i / 3) * 372;
        w.pull(c, i, x - 70, y, 0.87, (kit.chance(i, 5) - 0.5) * 0.06);
        const at = 4.4 + i * 0.6;
        w.tick(c, x + 66, y - 135, kit.arrive(t, at, at + 0.3));
        if (t > at) w.text(c, f.who, x - 70, y + 183, 31, '#f1f4f8', w.BODY, 'center', 700);
        // the brass stamp on its way down
        const d = kit.pulse(t, at - 0.35, at + 0.25);
        if (d > 0.02) {
          c.save(); c.translate(x + 66, y - 135 - (1 - d) * 120); w.shadow(c, 14);
          c.fillStyle = w.C.brass; w.rr(c, -44, -36, 88, 40, 8); c.fill(); c.fillRect(-14, -110, 28, 80); c.beginPath(); c.arc(0, -116, 30, 0, 7); c.fill(); c.restore();
        }
      });
    }, ['#0a2219', '79,192,141,.22']);
  },
};
