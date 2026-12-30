export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 30);
    w.invoice(c, 370, 570, 0.66, { added: 4, total: '€2,468.56', sum: true, dim: 0.85 });
    const n = Math.round(415 * kit.ease(t, 0.4, 3.4));
    // one edge for every test
    for (let i = 0; i < n; i++) {
      const y = 990 - i * 1.75, j = (kit.chance(i, 3) - 0.5) * 14;
      c.fillStyle = i % 5 === 0 ? '#3d4a66' : i % 2 ? '#fbfcf8' : '#d9dfe2'; c.fillRect(640 + j, y, 480, 1.75);
      c.fillStyle = 'rgba(23,35,63,.28)'; c.fillRect(1090 + j, y, 30, 1.75);
    }
    const top = 990 - n * 1.75;
    c.fillStyle = '#fbfcf8'; c.beginPath(); c.moveTo(640, top); c.lineTo(700, top - 56); c.lineTo(1170, top - 56); c.lineTo(1120, top); c.closePath(); c.fill();
    w.rule(c, 640, top, 1120, top, w.INK, 3);
    if (n > 0 && t < 3.4) w.say(c, String(n), 900, top - 82, 72, { fam: 'IBM Plex Mono', wt: 700, align: 'center' });
    if (t > 3.4) w.tick(c, 900, top - 34, 56);
  });
} };
