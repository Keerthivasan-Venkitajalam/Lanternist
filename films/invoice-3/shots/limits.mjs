export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 45);
    const k = kit.ease(t, 0.2, 1.6);
    w.invoice(c, 340 + 390 * k, 520, 0.6, { added: 4, total: '€2,468.56', sum: true, dim: 0.85 });
    const fx = 1320;
    c.save(); c.shadowColor = 'rgba(23,35,63,.3)'; c.shadowBlur = 24; c.shadowOffsetY = 14; c.fillStyle = '#7d8a80'; c.fillRect(fx - 240, 200, 480, 640); c.fillRect(fx - 240, 158, 220, 52); c.restore();
    w.say(c, 'France', fx, 440, 96, { fam: 'Archivo', wt: 800, align: 'center', col: w.PAPER });
    w.say(c, 'platform', fx, 524, 60, { align: 'center', col: w.PAPER });
    w.rule(c, fx - 240, 610, fx + 240, 610, w.INK, 18);
  });
} };
