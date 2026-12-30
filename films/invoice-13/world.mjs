// The composing stone: a forme of lead type, slugs, proof sheets. Drawing functions for a print film.
export default async (kit) => {
  const C = { stone: '#0f1b2b', lead: '#8d97a5', proof: '#e9eef3', brass: '#c9a356', red: '#ff5a36', green: '#4fc08d', ink: '#152033' };
  const HEAD = '"Alfa Slab One"', BODY = '"Hanken Grotesk"', CODE = '"IBM Plex Mono"';
  const img = {};
  for (const n of ['studio-check-light', 'studio-light', 'studio-croatia']) {
    const a = await kit.asset(n + '.png');
    img[n] = a.image ?? a;
  }
  const ch = (i, s = 0) => kit.chance(i, s);

  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const text = (c, s, x, y, size, colour, font = BODY, align = 'left', weight = 500) => {
    c.font = `${font === HEAD ? 400 : weight} ${size}px ${font}`;
    c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
  };
  const shadow = (c, high) => { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = high * 2.2; c.shadowOffsetX = high * 0.6; c.shadowOffsetY = high; };
  const flat = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };

  // The stone under everything: slate with a pool of lamp light and old ink specks.
  const stone = (ink, c, [base, pool] = [C.stone, '120,150,190,.20']) => {
    c.fillStyle = base; c.fillRect(0, 0, ink.W, 1080);
    const g = c.createRadialGradient(ink.W * 0.4, 380, 60, ink.W * 0.45, 500, 1200);
    g.addColorStop(0, `rgba(${pool})`); g.addColorStop(1, 'rgba(0,0,0,.25)');
    c.fillStyle = g; c.fillRect(0, 0, ink.W, 1080);
    for (let i = 0; i < 0; i++) {
      c.fillStyle = i % 3 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)';
      c.fillRect(ch(i) * ink.W, ch(i, 1) * 1080, 1 + ch(i, 2) * 3, 1 + ch(i, 3) * 2);
    }
  };

  // One lead slug: a face with its words, and the body of the metal under it.
  const slug = (c, x, y, w, h, { left = '', right = '', brass = false, hot = false, size = h * 0.42, turn = 0, high = 8, parts = null } = {}) => {
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(turn); c.translate(-w / 2, -h / 2);
    shadow(c, high);
    c.fillStyle = brass ? '#7d6230' : '#4d5663'; rr(c, 0, 0, w, h + 10, 4); c.fill(); flat(c);
    const g = c.createLinearGradient(0, 0, w * 0.2, h);
    if (brass) { g.addColorStop(0, '#f0d492'); g.addColorStop(1, C.brass); } else { g.addColorStop(0, '#c3ccd8'); g.addColorStop(1, C.lead); }
    c.fillStyle = g; rr(c, 0, 0, w, h, 4); c.fill();
    
    if (left) text(c, left, 18, h / 2 + 2, size, C.ink, BODY, 'left', 700);
    if (parts) {
      c.font = `400 ${size * 1.25}px ${HEAD}`;
      let px = w - 18 - parts.reduce((s, p) => s + c.measureText(p[0]).width, 0);
      for (const [s, col] of parts) {
        const wd = c.measureText(s).width;
        if (col) { c.fillStyle = C.red; rr(c, px - 2, 6, wd + 4, h - 12, 4); c.fill(); }
        text(c, s, px, h / 2 + 2, size * 1.25, col ? '#fff' : C.ink, HEAD);
        px += wd;
      }
    } else if (right) text(c, right, w - 18, h / 2 + 2, size * 1.2, C.ink, HEAD, 'right');
    if (hot) { c.strokeStyle = C.red; c.lineWidth = 5; rr(c, -3, -3, w + 6, h + 16, 6); c.stroke(); }
    c.restore();
  };

  // Small loose type of uneven height, to fill a row.
  const filler = (c, x, y, w, h, seed) => {
    c.fillStyle = '#3f4854'; rr(c, x, y, w - 8, h, 4); c.fill();
    c.fillStyle = ch(seed) > 0.5 ? '#6f7987' : '#687280'; rr(c, x, y, w - 8, h - 7, 4); c.fill();
  };

  // The forme: a steel frame 1000 x 700 around the type, two wooden wedges and a brass screw key.
  // o.lines: how far each of the four slugs has slid in; o.sum: 'none' | 'typed' | 'cast'; o.lock 0..1.
  const forme = (c, x, y, s, o = {}) => {
    const { plain = false, lines = [1, 1, 1, 1], sum = 'none', lock = 1, sumY = 0, sumX = 0, turn = -0.012, press = 0 } = o;
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s * (1 - press * 0.04), s * (1 - press * 0.04)); c.translate(-500, -350);
    shadow(c, 30 - press * 22);
    const f = c.createLinearGradient(0, 0, 1000, 700);
    f.addColorStop(0, '#aab3bf'); f.addColorStop(0.45, '#5b6572'); f.addColorStop(1, '#39424f');
    c.fillStyle = f; rr(c, 0, 0, 1000, 700, 18); c.fill(); flat(c);
    c.fillStyle = '#121a26'; rr(c, 52, 52, 896, 596, 6); c.fill();
    
    for (let i = 0; i < 0; i++) { // scratches on the frame
      const top = i % 2 === 0, px = 20 + ch(i, 7) * 950, py = top ? 8 + ch(i, 8) * 36 : 656 + ch(i, 8) * 36;
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 10 + ch(i, 9) * 40, py + (ch(i, 10) - 0.5) * 9); c.stroke();
    }
    
    const rows = [
      { y: 124, left: 'INV-2026-0042', right: 'Lumière → De Kroon' },
      { y: 210, left: 'Brand identity workshop', right: '1,900.00' },
      { y: 296, left: 'Design books', right: '159.96' },
      { y: 382, left: 'VAT 21 %  399.00', right: 'VAT 6 %  9.60' },
    ];
    rows.forEach((r, i) => {
      const k = lines[i];
      if (k <= 0) return;
      slug(c, 70 - (1 - k) * 1100, r.y, 790, 68, { left: plain ? '' : r.left, right: plain ? '' : r.right, size: 31, high: 5 + (1 - k) * 20 });
    });
    
    c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, 374, 478, 486, 96, 6); c.fill();
    
    if (!plain) text(c, 'To pay', 350, 528, 36, C.proof, BODY, 'right', 700);
    if (sum === 'cast') slug(c, 378 + sumX, 484 + sumY, 478, 80, { parts: [['€2,468.56']], brass: true, size: 46, high: 6 + Math.abs(sumY) * 0.08 });
    if (sum === 'typed') slug(c, 378 + sumX, 484 + sumY, 560, 80, { parts: [['€2,4'], ['86', 1], ['.56']], size: 46, turn: -0.045, hot: true, high: 16 });
    // wedges and screw: they close only as far as `lock`
    const gap = (1 - lock) * 46;
    for (const [wx, wy, ww, wh] of [[876 + gap, 76, 56, 500], [70, 640 - 2 + gap * 0.4, 760, 0]]) {
      if (!wh) continue;
      shadow(c, 6);
      c.fillStyle = '#9c6b3f'; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + ww, wy); c.lineTo(wx + ww - 22, wy + wh); c.lineTo(wx, wy + wh); c.closePath(); c.fill(); flat(c);
      c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 2;
      for (let i = 0; i < 0; i++) { c.beginPath(); c.moveTo(wx + 6 + i * 6, wy + 8); c.quadraticCurveTo(wx + 14 + i * 5, wy + wh / 2, wx + 5 + i * 4, wy + wh - 8); c.stroke(); }
    }
    c.save(); c.translate(905 + gap * 0.3, 620); c.rotate(lock * 2.4);
    shadow(c, 8); c.fillStyle = C.brass; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); flat(c);
    c.fillStyle = '#6d5326'; c.fillRect(-22, -5, 44, 10); c.restore();
    c.restore();
  };

  // A proof sheet pulled from the forme.
  const proof = (c, x, y, s, { total = '€2,468.56', red = false, turn = 0.03, note = 0 } = {}) => {
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.translate(-240, -320);
    shadow(c, 18); c.fillStyle = C.proof; c.fillRect(0, 0, 480, 640); flat(c);
    text(c, 'Atelier Lumière BV', 36, 56, 30, C.ink, BODY, 'left', 700);
    c.fillStyle = '#b9c3d0';
    for (let k = 0; k < 2; k++) { c.fillRect(36, 150 + k * 120, 190 + ch(k, 4) * 80, 16); c.fillRect(340, 118 + k * 74, 104, 16); }
    c.fillStyle = C.ink; c.fillRect(36, 418, 408, 4);
    text(c, 'To pay', 36, 476, 30, C.ink, BODY, 'left', 700);
    if (red) { c.fillStyle = C.red; c.fillRect(228, 446, 228, 62); }
    text(c, total, 444, 478, 40, red ? '#fff' : C.ink, HEAD, 'right');
    if (note > 0) {
      c.globalAlpha = note;
      text(c, 'the lines: €2,468.56', 444, 552, 28, '#b3361b', CODE, 'right', 700);
      c.globalAlpha = 1;
    }
    c.restore();
  };

  // The six pulls. What each one says about itself is from its real output (film/research/fmt-*.xml).
  const FORMATS = [
    { name: 'Peppol', where: 'Belgium, Nordics', id: 'billing:3.0', who: 'OpenPeppol rules', colour: '#6fb3ff' },
    { name: 'XRechnung', where: 'Germany', id: 'xrechnung_3.0', who: 'KoSIT rules', colour: '#f2c14e' },
    { name: 'Factur-X', where: 'France, Germany', id: 'PDF/A-3 + XML', who: 'Mustang', colour: '#c79bff' },
    { name: 'eRačun', where: 'Croatia', id: 'cius-2025:1.0', who: 'Croatian validators', colour: '#ff9fb0' },
    { name: 'CIUS-RO', where: 'Romania', id: 'CIUS-RO:1.0.1', who: 'ANAF Schematron', colour: '#8fdc8a' },
    { name: 'KSeF', where: 'Poland', id: 'FA (3)', who: 'Ministry schema', colour: '#5fd8d0' },
  ];
  const pull = (c, i, x, y, s, turn = 0) => {
    const f = FORMATS[i];
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.translate(-140, -180);
    shadow(c, 14); c.fillStyle = C.proof; c.fillRect(0, 0, 280, 360); flat(c);
    c.fillStyle = f.colour; c.fillRect(0, 0, 280, 18);
    text(c, f.name, 140, 68, f.name.length > 8 ? 38 : 44, C.ink, BODY, 'center', 800);
    text(c, f.where, 140, 116, 25, C.ink, BODY, 'center', 700);
    c.fillStyle = '#b9c3d0';
    for (let k = 0; k < 1; k++) c.fillRect(28, 205 + k * 60, 130 + ch(k, i) * 90, 14);
    c.fillStyle = C.ink; c.fillRect(20, 296, 240, 40);
    text(c, f.id, 140, 317, 22, '#fff', CODE, 'center');
    c.restore();
  };
  const tick = (c, x, y, k) => {
    if (k <= 0) return;
    c.save(); c.translate(x, y); c.scale(1 + (1 - k) * 0.8, 1 + (1 - k) * 0.8);
    shadow(c, 6); c.fillStyle = C.green; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); flat(c);
    c.strokeStyle = '#0b2a1d'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-17, 1); c.lineTo(-5, 14); c.lineTo(19, -12); c.stroke(); c.restore();
  };

  // Everything is painted through one call, so that the ground is under it.
  const paint = (ink, fn, light) => ink.at(0, 0, (c) => { c.save(); stone(ink, c, light); fn(c); c.restore(); });

  return { C, HEAD, BODY, CODE, img, text, shadow, flat, rr, slug, forme, proof, pull, tick, paint, FORMATS };
};
