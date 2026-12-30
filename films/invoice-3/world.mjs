// The world of "Count before you pay": one invoice on green-bar paper, a red pencil, and the drawings that reuse them.
export default async (kit) => {
  const K = kit.colours;
  const INK = K.carbon ?? '#17233f', RED = K.pencil ?? '#d92d20', GREEN = K.ledger ?? '#2f6b52', PAPER = K.sheet ?? '#fbfcf8', BAR = K.greenbar ?? '#cfe3d4';
  const PALE = '#8a94a6';
  const HEAD = 'Archivo', BODY = 'Inter', MONO = 'IBM Plex Mono';
  const font = (c, px, fam = BODY, wt = 500) => { c.font = `${wt} ${px}px "${fam}"`; };
  const say = (c, s, x, y, px, o = {}) => {
    font(c, px, o.fam ?? BODY, o.wt ?? 500);
    c.fillStyle = o.col ?? INK; c.textAlign = o.align ?? 'left'; c.textBaseline = 'alphabetic';
    c.fillText(s, x, y); return c.measureText(s).width;
  };
  const rule = (c, x1, y1, x2, y2, col = INK, w = 2) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const clamp = (x) => Math.max(0, Math.min(1, x));

  // Green-bar accounting paper: bands, the holes of the tractor feed at both edges.
  const ground = (c, W = 1920, H = 1080, shift = 0) => {
    c.fillStyle = '#e0ede3'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#dbeadf';
    for (let y = -120 + (shift % 120); y < H; y += 120) c.fillRect(0, y, W, 60);
    for (const x of [34, W - 34]) {
      rule(c, x < W / 2 ? 68 : W - 68, 0, x < W / 2 ? 68 : W - 68, H, 'rgba(47,107,82,.35)', 2);
      for (let y = 30; y < H; y += 60) { c.fillStyle = 'rgba(23,35,63,.16)'; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }
    }
  };

  // A red pencil ring, drawn by hand as far as k.
  const ring = (c, cx, cy, rx, ry, k, w = 7) => {
    if (k <= 0) return;
    c.strokeStyle = RED; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
    const n = Math.ceil(90 * clamp(k));
    for (let i = 0; i <= n; i++) {
      const a = -2.6 + (i / 90) * 6.9, wob = 1 + 0.035 * Math.sin(i * 0.37) + (i / 90) * 0.05;
      const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  };

  // The red pencil: wood, lacquer, point.
  const pencil = (c, x, y, turn, long = 420) => {
    c.save(); c.translate(x, y); c.rotate(turn);
    c.fillStyle = 'rgba(23,35,63,.18)'; c.fillRect(34, 10, long, 30);
    c.fillStyle = '#e6c49a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(62, -17); c.lineTo(62, 17); c.fill();
    c.fillStyle = RED; c.beginPath(); c.moveTo(0, 0); c.lineTo(22, -6); c.lineTo(22, 6); c.fill();
    c.fillStyle = RED; c.fillRect(62, -17, long - 62, 34);
    c.fillStyle = '#b3231a'; c.fillRect(62, 5, long - 62, 12);
    c.fillStyle = '#f0665b'; c.fillRect(62, -11, long - 62, 5);
    c.fillStyle = '#b9bfc6'; c.fillRect(long, -17, 30, 34);
    c.restore();
  };

  const AMOUNTS = [['1,900.00', 'Brand identity workshop'], ['159.96', 'Design books'], ['399.00', 'VAT 21 %'], ['9.60', 'VAT 6 %']];
  // where the four amounts stand on the sheet (its own coordinates, 720 x 1020, centre at 0,0)
  const AT = [[300, -90], [300, -40], [300, 90], [300, 138]];

  // The hero: an A4 invoice, folded in three once, one corner lifted.
  // o: total (text at the foot), added (how many of the four amounts were counted: they turn solid ink), sum (total solid), gone (amounts lifted away)
  const invoice = (c, x, y, s, o = {}) => {
    const { total = '€2,486.56', added = 0, sum = false, turn = -0.017, ringK = 0, label, dim = 0 } = o;
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s);
    const W = 720, H = 1020, l = -W / 2, t = -H / 2, r = W / 2, b = H / 2, f = 74;
    const outline = () => { c.beginPath(); c.moveTo(l, t); c.lineTo(r, t); c.lineTo(r, b - f); c.lineTo(r - f, b); c.lineTo(l, b); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(23,35,63,.28)'; c.shadowBlur = 34; c.shadowOffsetX = 10; c.shadowOffsetY = 18; c.fillStyle = PAPER; outline(); c.fill(); c.restore();
    // two creases from the envelope
    for (const cy of [t + H / 3, t + (2 * H) / 3]) {
      const g = c.createLinearGradient(0, cy - 26, 0, cy + 26);
      g.addColorStop(0, 'rgba(23,35,63,0)'); g.addColorStop(0.48, 'rgba(23,35,63,.045)'); g.addColorStop(0.52, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(23,35,63,0)');
      c.fillStyle = g; c.fillRect(l, cy - 26, W, 52);
    }
    say(c, 'Atelier Lumière BV', l + 54, t + 96, 38, { fam: HEAD, wt: 750 });
    say(c, 'Rue de la Loi 16 · 1000 Brussel', l + 54, t + 132, 21, { col: '#4a5a63' });
    say(c, 'Invoice', r - 54, t + 96, 38, { fam: HEAD, wt: 750, align: 'right' });
    say(c, 'INV-2026-0042', r - 54, t + 132, 21, { fam: MONO, align: 'right' });
    say(c, 'Bill to', l + 54, t + 210, 19, { col: '#4a5a63' });
    say(c, 'Brouwerij De Kroon NV', l + 54, t + 242, 25, { wt: 650 });
    say(c, 'Grote Markt 1 · 9000 Gent', l + 54, t + 274, 21, { col: '#4a5a63' });
    say(c, label ?? '28 Dec 2026', r - 54, t + 242, 21, { align: 'right' });
    rule(c, l + 54, -148, r - 54, -148, INK, 2);
    const col = (i) => (i < added ? INK : PALE);
    const row = (i, name, yy) => { say(c, name, l + 54, yy + 10, 26, {}); say(c, '€' + AMOUNTS[i][0], AT[i][0], AT[i][1] + 10, 30, { align: 'right', col: col(i), wt: i < added ? 750 : 500 }); };
    row(0, 'Brand identity workshop, 2 days', -90); row(1, 'Design books, 4 pieces', -40);
    rule(c, l + 54, -4, r - 54, -4, '#d5dbe2', 2);
    say(c, 'Total without VAT', -100, 48, 23, { col: '#4a5a63' }); say(c, '€2,059.96', 300, 48, 23, { align: 'right', col: '#4a5a63' });
    say(c, 'VAT 21 % on €1,900.00', -100, 98, 23); say(c, '€399.00', 300, 98, 28, { align: 'right', col: col(2), wt: added > 2 ? 750 : 500 });
    say(c, 'VAT 6 % on €159.96', -100, 146, 23); say(c, '€9.60', 300, 146, 28, { align: 'right', col: col(3), wt: added > 3 ? 750 : 500 });
    rule(c, -100, 180, r - 54, 180, INK, 4);
    say(c, 'To pay', l + 54, 254, 32, { fam: HEAD, wt: 750 });
    say(c, total, 300, 258, 68, { fam: HEAD, wt: 800, align: 'right', col: sum ? INK : '#39435a' });
    c.fillStyle = '#eef1f0'; c.fillRect(l + 54, 320, W - 108, 108);
    say(c, 'Account BE68 5390 0754 7034', l + 78, 364, 22, { fam: MONO });
    say(c, 'Reference INV-2026-0042', l + 78, 402, 22, { fam: MONO });
    say(c, 'Atelier Lumière BV · VAT BE0123456749', l + 54, 474, 18, { col: '#4a5a63' });
    if (dim > 0) { c.fillStyle = `rgba(251,252,248,${0.93 * dim})`; c.fillRect(l, t + 4, W, 190 - t); c.fillRect(l, 296, W - 80, 196); }
    ring(c, 134, 234, 200, 60, ringK);
    // the lifted corner
    c.fillStyle = 'rgba(23,35,63,.16)'; c.beginPath(); c.moveTo(r, b - f); c.lineTo(r - f, b); c.lineTo(r - f - 12, b - f - 6); c.closePath(); c.fill();
    c.fillStyle = '#e8ece7'; c.beginPath(); c.moveTo(r, b - f); c.lineTo(r - f, b); c.lineTo(r - f - 4, b - f - 2); c.closePath(); c.fill();
    c.restore();
  };

  // A small sheet of the same invoice in another format: heading, bars for lines.
  const edition = (c, x, y, w, h, name, sub, k = 1, turn = 0) => {
    c.save(); c.translate(x, y); c.rotate(turn);
    c.save(); c.shadowColor = 'rgba(23,35,63,.25)'; c.shadowBlur = 18; c.shadowOffsetY = 10; c.fillStyle = PAPER; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    let px = w * 0.14; font(c, px, HEAD, 800); while (c.measureText(name).width > w * 0.86 && px > 12) { px -= 1; font(c, px, HEAD, 800); }
    say(c, name, 0, -h / 2 + h * 0.17, px, { fam: HEAD, wt: 800, align: 'center' });
    say(c, sub, 0, -h / 2 + h * 0.27, w * 0.085, { fam: MONO, align: 'center', col: GREEN });
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(23,35,63,.16)'; c.fillRect(-w * 0.38, -h * 0.1 + i * h * 0.12, w * (0.4 - 0.06 * i), h * 0.055); c.fillRect(w * 0.18, -h * 0.1 + i * h * 0.12, w * 0.2, h * 0.055); }
    rule(c, -w * 0.38, h * 0.32, w * 0.38, h * 0.32, INK, 3);
    say(c, '€2,468.56', w * 0.38, h * 0.43, w * 0.13, { fam: HEAD, wt: 800, align: 'right' });
    if (k < 1) { c.fillStyle = `rgba(251,252,248,${1 - k})`; c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
  };

  const tick = (c, x, y, s, k = 1) => { if (k <= 0) return; rule(c, x - s, y, x - s * 0.3, y + s * 0.7, GREEN, s * 0.34); if (k > 0.5) rule(c, x - s * 0.3, y + s * 0.7, x + s, y - s * 0.8, GREEN, s * 0.34); };

  const shots = {};
  for (const n of ['studio-check-light.png', 'studio-light.png']) shots[n] = (await kit.asset(n)).image;

  const hero = (c, x = 960, y = 540, s = 0.98) => invoice(c, x, y, s, {});
  return { hero, invoice, ground, ring, pencil, edition, tick, say, rule, font, shots, AMOUNTS, AT, INK, RED, GREEN, PAPER, PALE };
};
