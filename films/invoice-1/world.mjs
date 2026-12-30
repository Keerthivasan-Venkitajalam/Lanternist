// The invoice of the film: two lines of tests/fixtures.ts `domestic`, as in docs/studio-check-light.png.
export default async (kit) => {
  const C = kit.colours;
  const BOND = C.bond, INK = C.blueblack, DUP = C.duplicate, RED = C.correction;
  const QUIET = '#5a6b8a';
  const shot = await kit.asset('check.png');
  const photo = shot.image ?? shot;

  const font = (c, size, family = 'Hanken Grotesk', weight = 500) => { c.font = `${weight} ${size}px "${family}"`; };
  const txt = (c, s, x, y, size, o = {}) => {
    font(c, size, o.f, o.w);
    c.fillStyle = o.c ?? INK;
    c.textAlign = o.a ?? 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(s, x, y);
  };
  const path = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };

  // A piece of cut paper: its cast shadow, its visible edge (the thickness of the card), its face.
  const cut = (c, pts, fill, high = 10, edge = '#c3ced6') => {
    c.save();
    c.shadowColor = 'rgba(20,33,61,0.30)';
    c.shadowBlur = 6 + high * 1.6;
    c.shadowOffsetX = high * 0.5;
    c.shadowOffsetY = high;
    path(c, pts.map(([x, y]) => [x + 2.5, y + 3.5]));
    c.fillStyle = edge;
    c.fill();
    c.restore();
    path(c, pts);
    c.fillStyle = fill;
    c.fill();
  };
  const rect = (x, y, w, h, skew = 0) => [[x, y + skew], [x + w, y], [x + w - skew, y + h], [x + skew * 0.6, y + h - skew]];
  const rule = (c, x0, y0, x1, y1, width = 1.6, colour = INK, k = 1) => {
    if (k <= 0) return;
    c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); c.stroke();
  };
  const at = (c, x, y, scale, turn, fn) => { c.save(); c.translate(x, y); c.rotate((turn * Math.PI) / 180); c.scale(scale, scale); fn(c); c.restore(); };

  // Sheet coordinates: 660 wide, 930 high. The amount column ends at x = 610.
  const W = 660, H = 930, RIGHT = 610;
  const ROWS = { line1: 378, line2: 436 };
  const AMOUNTS = [
    { id: 'l1', s: '1,900.00', from: [RIGHT, ROWS.line1], to: 522, w: 150 },
    { id: 'l2', s: '159.96', from: [RIGHT, ROWS.line2], to: 567, w: 120 },
    { id: 'v1', s: '399.00', from: [412, ROWS.line1], to: 612, w: 120, note: 'VAT 21 %' },
    { id: 'v2', s: '9.60', from: [412, ROWS.line2], to: 657, w: 90, note: 'VAT 6 %' },
  ];

  // The amount strip itself, cut a little out of square. (x, y) is the right end of its baseline.
  const strip = (c, a, x, y, high = 6, turn = 0) =>
    at(c, x, y, 1, turn, () => {
      cut(c, [[-a.w - 8, -31], [10, -33], [8, 10], [-a.w - 5, 8]], BOND, high);
      txt(c, a.s, 0, 0, 33, { f: 'IBM Plex Mono', w: 500, a: 'right' });
    });

  // The hero. o.holes: 0..1 for each amount cut out of it; the blotter shows through.
  const sheet = (c, o = {}) => {
    const outline = [[0, 0], [W, 3], [W - 2, H - 62], [W - 16, H - 24], [W - 52, H + 2], [3, H]];
    cut(c, outline, BOND, 16);
    // the corner that does not lie flat
    const g = c.createLinearGradient(W - 70, H - 70, W, H);
    g.addColorStop(0, 'rgba(20,33,61,0)'); g.addColorStop(1, 'rgba(20,33,61,0.14)');
    path(c, [[W - 2, H - 62], [W - 16, H - 24], [W - 52, H + 2], [W - 90, H - 70]]); c.fillStyle = g; c.fill();
    // posted once, folded across
    const f = c.createLinearGradient(0, 474, 0, 504);
    f.addColorStop(0, 'rgba(20,33,61,0)'); f.addColorStop(0.45, 'rgba(20,33,61,0.07)'); f.addColorStop(0.55, 'rgba(255,255,255,0.9)'); f.addColorStop(1, 'rgba(20,33,61,0)');
    c.fillStyle = f; c.fillRect(1, 474, W - 3, 30);
    // two punch holes, the part a real invoice gets in a binder
    for (const y of [250, 680]) { c.beginPath(); c.arc(22, y, 9, 0, 7); c.fillStyle = C.blotter; c.fill(); c.strokeStyle = 'rgba(20,33,61,0.25)'; c.lineWidth = 1.5; c.stroke(); }

    txt(c, 'Atelier Lumière BV', 50, 78, 32, { f: 'Archivo', w: 700 });
    txt(c, 'Rue de la Loi 16, 1000 Brussel', 50, 108, 19, { c: QUIET });
    txt(c, 'Invoice', RIGHT, 78, 32, { f: 'Archivo', w: 700, a: 'right' });
    txt(c, 'INV-2026-0042', RIGHT, 108, 19, { f: 'IBM Plex Mono', a: 'right', c: QUIET });
    txt(c, 'Bill to', 50, 176, 17, { c: QUIET });
    txt(c, 'Brouwerij De Kroon NV', 50, 204, 23, { w: 700 });
    txt(c, 'Grote Markt 1, 9000 Gent', 50, 232, 19, { c: QUIET });

    txt(c, 'Description', 50, 318, 17, { c: QUIET });
    txt(c, 'VAT', 412, 318, 17, { c: QUIET, a: 'right' });
    txt(c, 'Amount', RIGHT, 318, 17, { c: QUIET, a: 'right' });
    rule(c, 50, 334, RIGHT, 334, 1.8);
    txt(c, 'Brand identity workshop', 50, ROWS.line1 - 4, 24, { w: 600 });
    txt(c, '2 days × 950.00', 50, ROWS.line1 + 20, 17, { c: QUIET, f: 'IBM Plex Mono' });
    txt(c, 'Design books', 50, ROWS.line2 + 8, 24, { w: 600 });
    txt(c, '4 × 39.99', 50, ROWS.line2 + 32, 17, { c: QUIET, f: 'IBM Plex Mono' });
    txt(c, '21 %', 412, ROWS.line1, 23, { f: 'IBM Plex Mono', a: 'right' });
    txt(c, '6 %', 412, ROWS.line2 + 10, 23, { f: 'IBM Plex Mono', a: 'right' });
    rule(c, 50, 405, RIGHT, 404, 1, '#b9c4d6');

    AMOUNTS.slice(0, 2).forEach((a, i) => {
      const gone = o.holes?.[i] ?? 0;
      const y = a.from[1] + i * 8;
      if (gone > 0) { path(c, [[RIGHT - a.w - 8, y - 31], [RIGHT + 10, y - 33], [RIGHT + 8, y + 10], [RIGHT - a.w - 5, y + 8]]); c.fillStyle = C.blotter; c.fill(); c.fillStyle = 'rgba(20,33,61,0.10)'; c.fillRect(RIGHT - a.w - 7, y - 31, a.w + 16, 5); }
      else txt(c, a.s, RIGHT, y, 33, { f: 'IBM Plex Mono', a: 'right' });
    });

    // what has been read steps back, so that the sum stands out
    if (o.veil > 0) { c.fillStyle = `rgba(251,252,253,${0.72 * o.veil})`; c.fillRect(40, 40, 588, 431); }
    rule(c, 340, 690, RIGHT, 689, 2.4); rule(c, 340, 697, RIGHT, 696, 2.4);
    txt(c, 'Account', 50, 890, 17, { c: QUIET });
    txt(c, 'BE68 5390 0754 7034', 50, 916, 22, { f: 'IBM Plex Mono' });
  };

  // The total somebody pasted on: a slip of yellow duplicate paper. red: 0..1 turns it to correction paper.
  const label = (c, o = {}) => {
    const red = o.red ?? 0;
    cut(c, [[-6, -44], [524, -48], [521, 24], [-2, 27]], DUP, o.high ?? 7, '#cfae45');
    if (red > 0) { c.save(); path(c, [[-6, -44], [524, -48], [521, 24], [-2, 27]]); c.clip(); c.fillStyle = RED; c.fillRect(-10, -52, 540 * red, 84); c.restore(); }
    const col = red > 0.6 ? BOND : INK;
    txt(c, 'To pay', 26, 4, 32, { f: 'Archivo', w: 700, c: col });
    txt(c, '2,486.56', 505, 8, 52, { f: 'IBM Plex Mono', w: 700, a: 'right', c: col });
  };
  const LABEL = [90, 750];

  // The computed figure, digit by digit, under the pasted one, in the same columns.
  const total = (c, k = 1, lift = 0, word = 'Lines say') => {
    const s = '2,468.56';
    font(c, 52, 'IBM Plex Mono', 700);
    const step = c.measureText('0').width;
    const x0 = LABEL[0] + 505 - step * s.length;
    if (k > 0) txt(c, word, LABEL[0] + 26, 846 - lift, 32, { f: 'Archivo', w: 700, c: word === 'To pay' ? INK : QUIET });
    [...s].forEach((d, i) => {
      const t = Math.max(0, Math.min(1, k * s.length - i));
      if (t <= 0) return;
      c.save(); c.globalAlpha = Math.min(1, t * 2);
      txt(c, d, x0 + i * step, 850 - (1 - t * t) * 120 - lift, 52, { f: 'IBM Plex Mono', w: 700 });
      c.restore();
    });
  };
  // Where the two digits that changed places sit, on the pasted slip and in the sum.
  const digit = (c, i, baseline) => {
    font(c, 52, 'IBM Plex Mono', 700);
    const step = c.measureText('0').width;
    return [LABEL[0] + 505 - step * 8 + i * step, baseline, step];
  };

  const offcut = (c, x, y, turn = -5, scale = 1) =>
    at(c, x, y, scale, turn, () => {
      cut(c, [[-62, -40], [66, -46], [58, 38], [-55, 34]], RED, 9, '#9c1f15');
      txt(c, '18', 2, 16, 58, { f: 'IBM Plex Mono', w: 700, a: 'center', c: BOND });
    });

  const tab = (c, x, y, turn, words, width) =>
    at(c, x, y, 1, turn, () => {
      cut(c, [[0, 0], [34, -28], [width, -30], [width - 3, 29], [34, 27]], RED, 8, '#9c1f15');
      words.forEach((s, i) => txt(c, s, 46, words.length === 1 ? 8 : -5 + i * 24, i ? 18 : 22, { f: i ? 'Hanken Grotesk' : 'IBM Plex Mono', w: 600, c: BOND }));
    });

  // The blue desk blotter everything lies on: the same soft blots in every picture.
  const ground = (ink, draw) => {
    ink.ground(C.blotter);
    ink.at(0, 0, (c) => {
      for (let i = 0; i < 26; i++) {
        const x = kit.chance(i, 1) * ink.W, y = kit.chance(i, 2) * 1080, r = 14 + kit.chance(i, 3) * 90;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(20,33,61,0.07)'); g.addColorStop(1, 'rgba(20,33,61,0)');
        c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      draw(c);
    });
    ink.fibres(0.45);
  };
  // The camera: the point (px, py) of a sheet is shown at (x, y) of the picture, k times as large.
  const view = (c, v, fn) => { c.save(); c.translate(v.x, v.y); c.rotate(((v.turn ?? -0.7) * Math.PI) / 180); c.scale(v.k, v.k); c.translate(-v.px, -v.py); fn(c); c.restore(); };
  const between = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n] + (b[n] - a[n]) * k]));

  // The amounts that have arrived in the column, each 0..1 of its way down from where it was.
  const column = (c, way = [1, 1, 1, 1]) => {
    AMOUNTS.forEach((a, i) => {
      const k = way[i];
      if (k <= 0) return;
      const up = Math.sin(Math.min(1, k) * Math.PI);
      const x = a.from[0] + (RIGHT - a.from[0]) * (i < 2 ? k : k * k * k);
      const kk = i < 2 ? k : 1 - (1 - k) * (1 - k);
      const y = a.from[1] + (i < 2 ? i * 8 : (i - 2) * 10) + (a.to - a.from[1] - (i < 2 ? i * 8 : (i - 2) * 10)) * kk - up * 26;
      if (a.note) { c.save(); c.globalAlpha = Math.max(0, k * 3 - 2); txt(c, a.note, RIGHT - 190, a.to, 19, { f: 'IBM Plex Mono', a: 'right', c: QUIET }); c.restore(); }
      strip(c, a, x, y, 3 + up * 22, [-0.8, 0.9, -0.5, 1.1][i] * k);
    });
    if (way[2] >= 1) txt(c, '+', 282, 668, 40, { f: 'IBM Plex Mono', c: QUIET });
  };
  const tick = (c, k) => {
    rule(c, 626, 744, 642, 766, 5, '#4d5560', Math.min(1, k * 2));
    rule(c, 642, 766, 684, 710, 5, '#4d5560', Math.max(0, k * 2 - 1));
  };

  // The envelope it came in, torn open. (x, y) is its middle.
  const envelope = (c, x, y, turn, k = 1) =>
    at(c, x, y, k, turn, () => {
      cut(c, rect(-350, -215, 700, 430, 4), '#dfe7ec', 12);
      cut(c, [[-350, -215], [-240, -196], [-130, -222], [-10, -190], [110, -218], [230, -192], [350, -215], [0, 25]], '#ccd7de', 3);
      cut(c, [[-350, -120], [0, 55], [350, -122], [350, 215], [-350, 213]], '#eef3f6', 4);
      // a stamp and a postmark, and the address block
      cut(c, rect(214, 92, 96, 84, 3), '#8fb3cf', 3);
      c.strokeStyle = 'rgba(20,33,61,0.45)'; c.lineWidth = 3;
      for (const r of [34, 46]) { c.beginPath(); c.arc(214, 98, r, 0, 7); c.stroke(); }
      for (let i = 0; i < 3; i++) rule(c, -270, 100 + i * 30, -60 + i * 10, 99 + i * 30, 3, '#8796ab');
    });
  const pencil = (c, x, y, turn) =>
    at(c, x, y, 1, turn, () => {
      cut(c, rect(-230, -14, 400, 28, 1), '#2d4a7a', 8, '#1b2f52');
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(-228, -8, 396, 5);
      cut(c, [[170, -14], [236, 0], [170, 14]], '#e6c9a0', 6, '#b99a70');
      path(c, [[218, -5], [236, 0], [218, 5]]); c.fillStyle = '#4d5560'; c.fill();
      cut(c, rect(-262, -14, 34, 28, 1), '#c9d0d8', 6, '#8c96a2');
    });

  // What was sold, as things: a leaf of a day calendar, and a paper-bound book seen from the front.
  const day = (c, x, y, n, turn) =>
    at(c, x, y, 1, turn, () => {
      cut(c, rect(-95, -110, 190, 220, 3), BOND, 12);
      cut(c, rect(-95, -110, 190, 52, 2), INK, 1, '#0b1225');
      for (const hx of [-48, 48]) { c.beginPath(); c.arc(hx, -96, 7, 0, 7); c.fillStyle = C.blotter; c.fill(); }
      txt(c, 'day ' + n, 0, -70, 24, { a: 'center', c: BOND, f: 'Archivo', w: 700 });
      txt(c, 'workshop', 0, -8, 27, { a: 'center', c: QUIET });
      txt(c, '950.00', 0, 62, 44, { a: 'center', f: 'IBM Plex Mono', w: 700 });
    });
  const book = (c, x, y, turn) =>
    at(c, x, y, 1, turn, () => {
      cut(c, rect(-62, -86, 132, 182, 2), BOND, 14, '#9fb0bd');
      for (let i = 0; i < 3; i++) rule(c, 64 + i * 2.5, -80, 64 + i * 2.5, 90, 1, '#9fb0bd');
      cut(c, rect(-70, -92, 128, 184, 2), '#3f6b8f', 2, '#27486a');
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-58, -90, 7, 180);
      cut(c, rect(-38, -52, 82, 40, 2), DUP, 2, '#cfae45');
      txt(c, 'design', 3, -26, 19, { a: 'center', f: 'Archivo', w: 700 });
      txt(c, '39.99', -6, 56, 30, { a: 'center', f: 'IBM Plex Mono', w: 700, c: BOND });
    });

  return { day, book, envelope, pencil, ground, view, between, column, tick, W, H, RIGHT, AMOUNTS, LABEL, photo, BOND, INK, DUP, RED, QUIET, font, txt, path, cut, rect, rule, at, strip, sheet, label, total, digit, offcut, tab };
};
