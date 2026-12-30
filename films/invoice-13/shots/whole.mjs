// One shot: out of the forme, real results pass by, large, one after another.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      w.forme(c, 215, 545, 0.34, { plain: true, lock: 1, sum: 'cast', turn: -0.05 });
      const starts = [0.1, 2.0, 3.7, 5.8, 8.0, 9.6];
      const W = 1180, H = 640;
      const card = (i, title, body) => {
        const a = starts[i], b = starts[i + 1] ?? 99;
        if (t < a || t > b + 0.55) return;
        const inn = kit.arrive(t, a, a + 0.55), out = i < starts.length - 1 ? kit.ease(t, b, b + 0.5) : 0;
        const x = 215 + (1105 - 215) * inn + out * 1600, s = 0.2 + 0.8 * inn;
        c.save(); c.translate(x, 630); c.scale(s, s); c.translate(-W / 2, -H / 2);
        w.shadow(c, 26); c.fillStyle = w.C.proof; w.rr(c, 0, 0, W, H, 14); c.fill(); w.flat(c);
        w.rr(c, 0, 0, W, H, 14); c.clip();
        body(c, t - a);
        c.fillStyle = '#1b2a42'; c.fillRect(0, 0, W, 92);
        w.text(c, title, 40, 48, 40, '#fff', w.BODY, 'left', 700);
        c.restore();
      };
      const code = (c, rows) => rows.forEach(([s, hot], k) => {
        if (hot) { c.fillStyle = '#ffe3a1'; c.fillRect(24, 140 + k * 70 - 32, W - 48, 64); }
        w.text(c, s, 44, 140 + k * 70, 34, w.C.ink, w.CODE, 'left', 500);
      });
      card(0, 'UBL, written from the invoice', (c) => code(c, [['<cbc:ID>INV-2026-0042</cbc:ID>'], ['<cbc:IssueDate>2026-12-28</cbc:IssueDate>'], ['<cbc:DueDate>2027-01-27</cbc:DueDate>'], ['<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>'], ['<cbc:PayableAmount currencyID="EUR">'], ['    2468.56</cbc:PayableAmount>', 1]]));
      card(1, 'CII from somebody else, read back', (c, u) => {
        code(c, [['<ram:DuePayableAmount>'], ['    2486.56', 1], ['</ram:DuePayableAmount>']]);
        c.fillStyle = w.C.ink; c.fillRect(40, 380, W - 80, 3);
        if (u > 0.6) w.text(c, 'BR-CO-16', 44, 460, 40, '#b3361b', w.CODE, 'left', 700);
        if (u > 0.6) w.text(c, 'The file says 2486.56, its lines add up to 2468.56.', 44, 540, 36, w.C.ink, w.BODY, 'left', 700);
      });
      card(2, 'Factur-X PDF: the page and the data inside', (c, u) => {
        w.proof(c, 340, 380, 0.82, { turn: -0.02 });
        const k = kit.ease(u, 0.25, 0.8);
        c.fillStyle = '#1b2a42'; w.rr(c, 640 - (1 - k) * 300, 180, 540, 400, 10); c.fill();
        ['factur-x.xml', '  INV-2026-0042', '  Brand identity workshop', '  Design books', '  2468.56'].forEach((s, i) => { if (k > 0.3) w.text(c, s, 672, 240 + i * 68, 32, i ? '#dfe8f5' : '#f2c14e', w.CODE); });
      });
      card(3, 'Studio: checked while you type', (c, u) => {
        // built from the real screen (docs/studio-light.png): its labels and words
        const full = '2,468.56';
        w.text(c, 'Business name', 60, 160, 32, '#5a6678');
        c.fillStyle = '#fff'; w.rr(c, 60, 190, 700, 80, 10); c.fill();
        w.text(c, 'Brouwerij De Kroon NV'.slice(0, Math.floor(u * 22)), 86, 232, 40, w.C.ink);
        w.text(c, 'To pay', 60, 370, 40, '#5a6678');
        w.text(c, '€' + full, W - 60, 370, 80, w.C.ink, w.HEAD, 'right');
        if (u > 1.1) { c.fillStyle = '#dcf1e4'; w.rr(c, 60, 450, W - 120, 120, 14); c.fill(); w.text(c, '✓  Every rule passes. This invoice is ready.', 100, 512, 42, '#14743f', w.BODY, 'left', 700); }
      });
      card(4, 'Croatia: product codes found by words', (c, u) => {
        // built from the real screen (docs/studio-croatia.png)
        w.text(c, 'Product code (KPD 2025)', 60, 160, 34, '#5a6678');
        c.fillStyle = '#fff'; w.rr(c, 60, 195, W - 120, 92, 10); c.fill();
        w.text(c, 'strukovno obrazovanje'.slice(0, Math.floor(u * 55)), 90, 243, 46, w.C.ink);
        if (u > 0.55) {
          c.fillStyle = '#dbe9fa'; w.rr(c, 60, 320, W - 120, 110, 10); c.fill();
          w.text(c, '85.59.03', 90, 376, 46, w.C.ink, w.BODY, 'left', 800);
          w.text(c, 'Usluge ostalog strukovnog obrazovanja', 330, 376, 38, w.C.ink);
        }
      });
      card(5, 'The Studio as one file', (c, u) => {
        const z = 1 - 0.34 * kit.clamp((u - 0.6) / 4.6); // goes closer to the screen all the while
        c.drawImage(w.img['studio-light'], 720 * (1 - z) * 1.3, 450 * (1 - z) * 0.6, 1440 * z, 900 * z, 40, 130, 620, 387);
        w.text(c, 'studio-demo.html', 690, 220, 46, w.C.ink, w.CODE, 'left', 700);
        w.text(c, 'about 1 MB', 690, 320, 52, w.C.ink, w.HEAD);
        w.text(c, 'no network requests', 690, 420, 42, w.C.ink, w.BODY, 'left', 700);
        w.text(c, 'PDFs still need the server', 690, 484, 32, '#5a6678');
      });
    });
  },
};
