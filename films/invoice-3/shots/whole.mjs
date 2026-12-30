const NAMES = [['Peppol', 'UBL'], ['XRechnung', 'UBL / CII'], ['Factur-X', 'PDF + XML'], ['eRačun', 'UBL'], ['CIUS-RO', 'UBL'], ['KSeF', 'FA(3) XML']];
const JSON_LINES = ['{', '  "number": "INV-2026-0042",', '  "currency": "EUR",', '  "lines": [', '    { "name": "Design books",', '      "quantity": 4,', '      "unitPrice": 39.99 },', '    …', '  ]', '}'];
const slip = (c, w, x, y, s = 1) => {
  c.save(); c.translate(x, y); c.rotate(0.02); c.scale(s, s);
  c.save(); c.shadowColor = 'rgba(23,35,63,.25)'; c.shadowBlur = 24; c.shadowOffsetY = 12; c.fillStyle = w.PAPER; c.fillRect(-270, -260, 540, 520); c.restore();
  JSON_LINES.forEach((l, i) => w.say(c, l, -230, -190 + i * 44, 29, { fam: 'IBM Plex Mono', wt: 500 }));
  c.restore();
};
export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 60);
    if (t < 3.0) {
      // one slip goes in, one sheet comes out
      slip(c, w, 450, 610, 1.3);
      const k = kit.ease(t, 0.5, 1.2);
      w.rule(c, 850, 610, 850 + 180 * k, 610, w.INK, 12);
      if (k > 0.95) { w.rule(c, 990, 570, 1035, 610, w.INK, 12); w.rule(c, 990, 650, 1035, 610, w.INK, 12); }
      if (t > 1.0) w.invoice(c, 1440, 610 + 700 * (1 - kit.arrive(t, 1.0, 1.7)), 0.88, { added: 4, total: '€2,468.56', sum: true });
    } else if (t < 5.8) {
      // the same invoice in six editions
      NAMES.forEach((n, i) => {
        const k = kit.arrive(t, 3.0 + i * 0.1, 3.4 + i * 0.1);
        if (t < 3.0 + i * 0.1) return;
        const col = i % 3, row = Math.floor(i / 3);
        w.edition(c, 440 + col * 520, 410 + row * 440 + 60 * (1 - k), 390, 420, n[0], n[1], 1, (i % 2 ? 0.015 : -0.015));
      });
    } else if (t < 8.6) {
      // a sheet from a stranger is laid down and counted
      const k = kit.arrive(t, 5.8, 6.5);
      w.invoice(c, 640 - 300 * (1 - k), 640, 0.9, { added: t > 6.6 ? (t > 6.9 ? (t > 7.2 ? (t > 7.5 ? 4 : 3) : 2) : 1) : 0, ringK: kit.ease(t, 7.7, 8.2) });
      w.say(c, 'received:', 1100, 400, 40, { fam: 'IBM Plex Mono', col: '#2f6b52', wt: 600 });
      w.say(c, 'INV-2026-0042.xml', 1100, 458, 52, { fam: 'IBM Plex Mono', wt: 700 });
      if (t > 7.6) {
        w.say(c, 'the file says  €2,486.56', 1100, 640, 46, { fam: 'IBM Plex Mono' });
        w.say(c, 'the lines say  €2,468.56', 1100, 720, 46, { fam: 'IBM Plex Mono', wt: 700 });
      }
    } else if (t < 11.6) {
      // a field as it is typed
      c.save(); c.shadowColor = 'rgba(23,35,63,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = w.PAPER; c.fillRect(320, 280, 1280, 620); c.restore();
      c.translate(960, 600); c.scale(1.18, 1.18); c.translate(-960, -600); c.fillStyle = w.PAPER; c.fillRect(320, 280, 1280, 620);
      w.say(c, 'Line 3', 420, 390, 46, { fam: 'Archivo', wt: 750 });
      w.say(c, 'Description', 420, 480, 32, { col: '#4a5a63' });
      const typed = 'Obuka osoblja'.slice(0, Math.floor(Math.max(0, t - 8.9) * 12));
      w.say(c, typed, 420, 540, 52); w.rule(c, 420, 566, 1500, 566, '#c6ced6', 3);
      w.say(c, 'Price', 420, 660, 32, { col: '#4a5a63' }); w.rule(c, 420, 746, 1500, 746, t > 10 ? w.RED : '#c6ced6', t > 10 ? 6 : 3);
      if (t > 10.3) w.say(c, 'Enter the price without VAT.  BR-26', 420, 830, 46, { col: w.RED, wt: 650 });
    } else {
      // the whole studio in one file, and nothing leaves it
      const k = kit.ease(t, 11.7, 12.6);
      c.save(); c.shadowColor = 'rgba(23,35,63,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = w.PAPER; c.fillRect(610, 260 + 80 * (1 - k), 700, 640); c.restore();
      w.say(c, 'studio-demo.html', 960, 420 + 80 * (1 - k), 54, { fam: 'IBM Plex Mono', wt: 700, align: 'center' });
      w.invoice(c, 960, 650 + 80 * (1 - k), 0.4, { added: 4, total: '€2,468.56', sum: true });
      const f = kit.arrive(t, 12.3, 13.1), ey = 690 + 500 * (1 - f);
      c.save(); c.shadowColor = 'rgba(23,35,63,.3)'; c.shadowBlur = 24; c.fillStyle = '#9fbfa9'; c.beginPath(); c.moveTo(560, ey); c.lineTo(960, ey + 130); c.lineTo(1360, ey); c.lineTo(1360, ey + 260); c.lineTo(560, ey + 260); c.closePath(); c.fill(); c.restore();
      w.rule(c, 560, ey + 260, 960, ey + 130, w.INK, 3); w.rule(c, 960, ey + 130, 1360, ey + 260, w.INK, 3);
      if (t > 13.4) w.say(c, 'no network requests', 960, 1010, 44, { fam: 'IBM Plex Mono', align: 'center', col: '#2f6b52', wt: 700 });
    }
  });
} };
