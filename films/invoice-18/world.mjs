// One wooden counter, one carbonless duplicate book, and everything that comes out of it.
// Every figure and line on the paper is from film/research (the input and what the built server answered).
export default async (kit) => {
  const { group, box, rod, turned, surface, place, sheet } = kit;
  const C = kit.colours, H = kit.fonts.head, B = kit.fonts.body, M = kit.fonts.code;
  const INK = '#141c2e', CARBON = '#2b3a8c', RED = '#c4001a', GREY = '#5a6372';
  const wood = surface('wood', '#7a4c2a', { rough: 0.6 }), tape = surface('cloth', '#2f4f49', { rough: 0.8 });
  const card = surface('card', '#8a7a5e'), steel = surface('steel', '#c9cdd2', { rough: 0.3 });

  const text = (c, s, x, y, size, font = B, colour = INK, weight = 500, align = 'left') => {
    c.fillStyle = colour; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); c.textAlign = 'left';
  };
  const rule = (c, x, y, w, colour = '#9aa3b5', h = 4) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
  const flat = (s, x, y, z, turn = 0) => place(s, [x, y, z], [-90, 0, turn]);

  // The written sheet. total: '' while nobody has worked it out; ref: '' while the customer's reference is missing.
  const written = ({ total, ref }) => sheet(0.96, 1.28, (c, W, Hh) => {
    const m = W * 0.07;
    c.fillStyle = '#b9b4a4'; for (let x = 8; x < W; x += 26) c.fillRect(x, Hh * 0.075, 14, 4);
    text(c, 'No. 042', W * 0.93, Hh * 0.255, W * 0.05, M, RED, 600, 'right');
    text(c, 'Atelier Lumière BV', m, Hh * 0.19, W * 0.078, H, INK, 700);
    text(c, 'INV-2026-0042', m, Hh * 0.255, W * 0.05, M, GREY);
    text(c, 'to Brouwerij De Kroon NV', m, Hh * 0.32, W * 0.052, B, GREY);
    text(c, 'Their reference', m, Hh * 0.405, W * 0.052, B, GREY);
    c.strokeStyle = ref ? '#9aa3b5' : RED; c.lineWidth = ref ? 3 : 8; c.strokeRect(W * 0.5, Hh * 0.36, W * 0.43, Hh * 0.064);
    if (ref) text(c, ref, W * 0.53, Hh * 0.405, W * 0.06, M, CARBON, 600);
    rule(c, m, Hh * 0.455, W * 0.86);
    [['Design workshop', '2 × 950.00'], ['Design books', '4 × 39.99']].forEach((r, i) => {
      const y = Hh * (0.54 + i * 0.1);
      text(c, r[0], m, y, W * 0.058, B, CARBON, 600); text(c, r[1], W * 0.93, y, W * 0.058, M, CARBON, 600, 'right'); rule(c, m, y + Hh * 0.028, W * 0.86, '#cfd5e2', 3);
    });
    text(c, 'To pay €', m, Hh * 0.82, W * 0.072, H, INK, 700);
    c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(W * 0.46, Hh * 0.73, W * 0.47, Hh * 0.13);
    if (total) text(c, total, W * 0.905, Hh * 0.825, W * 0.1, M, CARBON, 700, 'right');
  }, { colour: '#f7f5ee', curl: 0.015 });

  const sheets = { empty: written({ total: '', ref: 'PO-77881' }), full: written({ total: '2468.56', ref: 'PO-77881' }), noref: written({ total: '', ref: '' }) };
  Object.values(sheets).forEach((s) => flat(s, 0, 0.125, 0.03, 1.2));
  sheets.full.visible = sheets.noref.visible = false;

  // The pad under it: cardboard back, a finger of thin sheets whose coloured edges show, a taped and stapled spine.
  const edges = ['#a9cbe8', '#f0b2ba', '#f4dd6e', '#f7f5ee'];
  const pad = group(place(box(1.04, 0.022, 1.36, card, 0.008), [0, 0.011, 0]));
  for (let i = 0; i < 12; i++) {
    const s = box(0.98 - (i % 3) * 0.004, 0.0075, 1.29, surface('paper', edges[i % 4]), 0.002);
    pad.add(place(s, [(kit.chance(i, 3) - 0.5) * 0.014, 0.027 + i * 0.0078, 0.02 + (kit.chance(i, 7) - 0.5) * 0.012]));
  }
  const spine = place(box(1.06, 0.15, 0.15, tape, 0.02), [0, 0.072, -0.66]);
  const staples = [-0.3, 0.3].map((x) => place(rod(0.008, 0.11, steel), [x, 0.152, -0.695], [0, 0, 90]));
  const label = flat(sheet(0.62, 0.11, (c, W, Hh) => text(c, 'eu-einvoice', W / 2, Hh * 0.74, Hh * 0.72, H, INK, 700, 'center'), { kind: 'card', colour: '#f4efe0' }), 0, 0.156, -0.64);
  label.visible = false;
  const carbon = flat(sheet(0.94, 1.2, (c, W, Hh) => { c.globalAlpha = 0.25; for (let i = 0; i < 6; i++) rule(c, W * 0.08, Hh * (0.3 + i * 0.1), W * 0.84, '#c9d2ff', 6); }, { colour: CARBON, curl: 0.06 }), 0.09, 0.06, 0.12, -6);
  const pencil = group(place(rod(0.026, 0.62, surface('lacquer', '#d9a521')), [0, 0, 0], [0, 0, 90]), place(rod(0.026, 0.08, wood, 0.004), [-0.35, 0, 0], [0, 0, 90]), place(rod(0.028, 0.05, steel), [0.335, 0, 0], [0, 0, 90]), place(rod(0.026, 0.05, surface('rubber', '#d97f86')), [0.385, 0, 0], [0, 0, 90]));
  place(pencil, [-0.78, 0.028, 0.42], [0, 68, 0]);
  const hero = group(pad, spine, ...staples, label, carbon, ...Object.values(sheets));

  // Copies. The same head and the same box on every one.
  const copy = (name, sub, colour, lines, what) => sheet(0.96, 1.28, (c, W, Hh) => {
    const m = W * 0.07;
    text(c, name, m, Hh * 0.16, W * 0.12, H, INK, 700);
    text(c, sub, m, Hh * 0.24, W * 0.058, B, INK);
    rule(c, m, Hh * 0.285, W * 0.86, INK, 5);
    if (lines) {
      text(c, 'INV-2026-0042', m, Hh * 0.39, W * 0.062, M, CARBON, 600);
      text(c, 'Design workshop', m, Hh * 0.5, W * 0.058, B, CARBON); text(c, 'Design books', m, Hh * 0.58, W * 0.058, B, CARBON);
      text(c, lines, m, Hh * 0.69, W * 0.056, M, GREY);
      c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(m, Hh * 0.74, W * 0.86, Hh * 0.15);
      text(c, '2468.56', W * 0.89, Hh * 0.845, W * 0.13, M, CARBON, 700, 'right'); text(c, '€', m * 1.5, Hh * 0.84, W * 0.09, H, INK, 700);
    } else {
      what.forEach((s, i) => text(c, s, m, Hh * (0.46 + i * 0.13), W * 0.1, M, CARBON, 600));
      for (let i = 0; i < 3; i++) rule(c, m, Hh * (0.74 + i * 0.08), W * (i === 2 ? 0.55 : 0.86), '#00000030', 6);
    }
  }, { colour, curl: 0.02 });

  const copies = [
    copy('UBL', 'Peppol e-invoice', '#f4dd6e', '<PayableAmount>'),
    copy('CII', 'XML, the other dialect', '#f0b2ba', '<DuePayableAmount>'),
    copy('Factur-X', 'PDF with the data inside', '#a9cbe8', 'factur-x.xml'),
  ];
  const markets = [
    copy('Peppol', 'Belgium, Nordics and more', '#f4dd6e', null, ['UBL', 'BIS 3.0']), copy('XRechnung', 'Germany', '#f0b2ba', null, ['UBL or CII', '3.0']), copy('Factur-X', 'France and Germany', '#a9cbe8', null, ['PDF/A-3', '+ XML']),
    copy('eRačun', 'Croatia', '#cfe3b4', null, ['UBL', 'KPD codes']), copy('CIUS-RO', 'Romania', '#f3c89b', null, ['UBL', 'to ANAF']), copy('KSeF', 'Poland', '#d8c6ea', null, ['FA(3) XML', 'for KSeF']),
  ];
  [...copies, ...markets].forEach((s) => { flat(s, 0, 0.03, 0); s.visible = false; });

  // Slips typed again by hand, one for each country; one of them has two figures swapped.
  const slip = (to, total, wrong) => sheet(0.66, 0.46, (c, W, Hh) => {
    text(c, to, W * 0.08, Hh * 0.3, W * 0.1, B, GREY);
    text(c, total, W * 0.92, Hh * 0.76, W * 0.19, M, wrong ? RED : INK, 700, 'right');
    rule(c, W * 0.08, Hh * 0.43, W * 0.84);
  }, { colour: '#fffdf6', curl: 0.05 });
  const slips = [slip('for Germany', '2468.56'), slip('for France', '2468.56'), slip('for Croatia', '2468.56'), slip('for Poland', '2486.56', true)];
  slips.forEach((s) => { flat(s, 0, 0.02, 0); s.visible = false; });

  // The bill that came back: printed neatly, and 18 euros too high.
  const back = sheet(0.96, 0.62, (c, W, Hh) => {
    text(c, 'received: INV-2026-0042', W * 0.07, Hh * 0.22, W * 0.056, M, GREY);
    text(c, 'To pay €', W * 0.07, Hh * 0.6, W * 0.072, H, INK, 700);
    text(c, '2486.56', W * 0.94, Hh * 0.62, W * 0.112, M, INK, 700, 'right');
    rule(c, W * 0.07, Hh * 0.74, W * 0.86);
  }, { colour: '#fbfaf5', curl: 0.02 });
  const sum = sheet(0.96, 0.62, (c, W, Hh) => {
    text(c, 'its own lines add up to', W * 0.07, Hh * 0.22, W * 0.056, B, GREY);
    text(c, '2468.56', W * 0.93, Hh * 0.55, W * 0.13, M, CARBON, 700, 'right');
    rule(c, W * 0.07, Hh * 0.66, W * 0.86, RED, 6);
    text(c, '18.00 too much', W * 0.93, Hh * 0.9, W * 0.085, M, RED, 700, 'right');
  }, { colour: '#f4dd6e', curl: 0.02 });
  flat(back, 0, 0.19, 0, -3); flat(sum, 0, 0.17, 0, 1);
  back.visible = sum.visible = false;
  const strike = place(box(0.42, 0.006, 0.022, surface('lacquer', RED), 0.003), [0.2, 0.2, 0.04], [0, -3, 0]);
  strike.visible = false;

  // The real Studio, printed: the part that matters.
  const problem = await kit.photo('studio-check-light.png', 1.7, { crop: [944, 194, 400, 84] });
  const passes = await kit.photo('studio-light.png', 1.5, { crop: [947, 188, 446, 92] });
  flat(problem, 0, 0.02, 0); flat(passes, 0, 0.02, 0);
  problem.visible = passes.visible = false;

  // A rubber stamp with a turned wooden handle.
  const stamp = group(place(box(0.34, 0.07, 0.16, wood, 0.015), [0, 0.065, 0]), place(box(0.33, 0.03, 0.15, surface('rubber', '#3a2a2c'), 0.004), [0, 0.015, 0]), place(turned([[0.05, 0], [0.032, 0.05], [0.03, 0.14], [0.07, 0.19], [0.065, 0.24], [0.0, 0.26]], wood), [0, 0.1, 0]));
  stamp.visible = false;
  const mark = (s, colour, w = 0.8) => { const m = flat(sheet(w, w * 0.2, (c, W, Hh) => { c.strokeStyle = colour; c.lineWidth = Hh * 0.07; c.strokeRect(Hh * 0.08, Hh * 0.08, W - Hh * 0.16, Hh * 0.84); text(c, s, W / 2, Hh * 0.68, Math.min(Hh * 0.46, W * 1.4 / s.length), M, colour, 700, 'center'); }, { colour: '#fbfaf5' }), 0, 0.14, 0); m.visible = false; return m; };
  const refusal = mark('PEPPOL-EN16931-R003', RED, 0.9);
  const checks = [mark('CEN rules ✓', '#126e2e', 0.66), mark('Peppol rules ✓', '#126e2e', 0.66), mark('Mustang ✓', '#126e2e', 0.66)];

  const table = place(box(16, 0.16, 11, wood, 0.03), [0, -0.085, 0]);
  kit.set('counter', table, hero, pencil, ...copies, ...markets, ...slips, back, sum, strike, problem, passes, stamp, refusal, ...checks);

  return {
    hero, sheets, label, carbon, pencil, copies, markets, slips, back, sum, strike, problem, passes, stamp, refusal, checks,
    place: { set: 'counter', thing: hero, light: 'window', room: { kind: 'table', colour: '#c7a27c', surface: 'wood' } },
    css: `.t{position:absolute;left:100px;top:80px;width:760px;margin:0;color:var(--ink)} .b{position:absolute;left:100px;bottom:150px;width:760px;margin:0;color:var(--ink)} .b2{position:absolute;right:100px;bottom:150px;text-align:right;color:var(--ink);margin:0} .voice{position:absolute;left:100px;width:600px;bottom:90px;margin:0;text-align:left;font-size:42px;line-height:1.25;color:var(--ink)}
      .ending{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;color:var(--ink)} .ending .name{position:absolute;top:70px;margin:0;font-size:150px} .ending .line{position:absolute;bottom:190px;margin:0;font-size:56px} .ending .code{position:absolute;bottom:120px;font-size:32px;margin:0}`,
  };
};
