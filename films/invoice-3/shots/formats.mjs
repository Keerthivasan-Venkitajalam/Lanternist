const NAMES = [['Peppol', 'Belgium'], ['XRechnung', 'Germany'], ['Factur-X', 'France · Germany'], ['eRačun', 'Croatia'], ['CIUS-RO', 'Romania'], ['KSeF', 'Poland']];
export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 90);
    NAMES.forEach((n, i) => {
      const a = 0.2 + i * 0.3;
      const k = kit.arrive(t, a - 0.2, a + 0.3);
      const x = 530 + (i % 3) * 430, y = 370 + Math.floor(i / 3) * 370 + 60 * (1 - k);
      if (i > 0 && k <= 0) return;
      c.save(); c.shadowColor = 'rgba(23,35,63,.28)'; c.shadowBlur = 20; c.shadowOffsetY = 12; c.fillStyle = w.PAPER; c.fillRect(x - 190, y - 165, 380, 330); c.restore();
      w.say(c, n[0], x, y - 55, 62, { fam: 'Archivo', wt: 800, align: 'center' });
      w.say(c, n[1], x, y + 10, 40, { fam: 'IBM Plex Mono', col: w.GREEN, align: 'center' });
      if (t > a + 0.3) w.tick(c, x, y + 92, 46);
    });
  });
} };
