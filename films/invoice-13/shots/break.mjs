// The hand-set total goes in: too long, two digits swapped, and the forme will not close.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const down = kit.ease(t, 1.9, 3.2);
      const hit = kit.pulse(t, 3.2, 3.55);
      const shake = t > 5 && t < 5.7 ? Math.sin(t * 40) * 9 : 0;
      const lock = 0.55 * kit.ease(t, 4.2, 5.0);
      const z = 0.9 + 0.06 * kit.ease(t, 0.2, 2.0) - 0.06 * kit.ease(t, 6.2, 7.6);
      c.translate(960, 640); c.scale(z, z); c.translate(-960, -640);
      w.forme(c, 730 + shake, 600, 0.83, { lock, sum: t > 1.6 ? 'typed' : 'none', sumY: -330 * (1 - down) - 22 - hit * 14, sumX: -8, turn: -0.012 });
      w.proof(c, 1500, 600, 0.84, { total: t > 3.4 ? '€2,486.56' : '—', red: t > 3.4, note: kit.ease(t, 7.3, 7.8), turn: 0.03 });
    }, ['#220c12', '255,90,54,.22']);
  },
};
