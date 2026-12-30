export default async (kit) => {
  const { group, box, rod, surface, place, sheet, thread } = kit;
  const W0 = 1.2, H0 = 1.5, INK = '#1d2a57', RED = '#c93a22', GREEN = '#2f8a62';
  const flat = (t, x, y, z, spin = 0) => place(t, [x, y, z], [-90, 0, spin]);

  // One face of the set. state: empty | typed | ringed | right | done
  const face = (state, paper = '#f4f7f6') => sheet(W0, H0, (c, W, H) => {
    const txt = (s, x, y, size, col = INK, font = kit.fonts.body, w = 600, align = 'left') => { c.fillStyle = col; c.font = `${w} ${W * size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, W * x, H * y); };
    const rule = (y, col = '#9fb0c4', h = 3) => { c.fillStyle = col; c.fillRect(W * 0.07, H * y, W * 0.86, h); };
    c.fillStyle = '#9fb0c4'; for (let i = 0; i < 40; i++) c.fillRect(W * (i / 40) + 4, H * 0.075, W / 80, 3);   // the perforation
    txt('Invoice', 0.07, 0.165, 0.11, INK, kit.fonts.head, 700);
    txt('INV-2026-0042', 0.93, 0.158, 0.056, INK, kit.fonts.code, 500, 'right');
    txt('Atelier Lumière → De Kroon', 0.07, 0.235, 0.056);
    txt('31 Dec 2026', 0.07, 0.29, 0.046, '#4c5d86');
    rule(0.325);
    txt('Workshop, 2 days', 0.07, 0.41, 0.062); txt('1,900.00', 0.93, 0.41, 0.07, INK, kit.fonts.code, 500, 'right');
    txt('Design books, 4', 0.07, 0.5, 0.062); txt('159.96', 0.93, 0.5, 0.07, INK, kit.fonts.code, 500, 'right');
    txt('VAT', 0.07, 0.59, 0.062); txt('408.60', 0.93, 0.59, 0.07, INK, kit.fonts.code, 500, 'right');
    rule(0.63, INK, 5);
    txt('To pay, EUR', 0.07, 0.705, 0.064, INK, kit.fonts.head, 700);
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(W * 0.07, H * 0.735, W * 0.86, H * 0.17);
    if (state === 'typed' || state === 'ringed') txt('2,486.56', 0.5, 0.86, 0.17, INK, kit.fonts.code, 500, 'center');
    if (state === 'ringed') { c.strokeStyle = RED; c.lineWidth = 12; c.beginPath(); c.ellipse(W * 0.5, H * 0.82, W * 0.42, H * 0.072, -0.03, 0.2, Math.PI * 2.1); c.stroke(); }
    if (state === 'sum1' || state === 'sum2') txt(state === 'sum1' ? '1,900.00' : '2,059.96', 0.5, 0.86, 0.17, INK, kit.fonts.code, 500, 'center');
    if (state === 'right' || state === 'done') { txt('2,468.56', 0.5, 0.875, 0.17, INK, kit.fonts.code, 700, 'center'); }
    if (state === 'right') { txt('2,486.56', 0.93, 0.7, 0.062, RED, kit.fonts.code, 500, 'right'); c.fillStyle = RED; c.fillRect(W * 0.62, H * 0.683, W * 0.32, 9); }
    if (state === 'done') { c.strokeStyle = GREEN; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.74, H * 0.69); c.lineTo(W * 0.8, H * 0.715); c.lineTo(W * 0.92, H * 0.65); c.stroke(); }
    txt('copies: one writing', 0.07, 0.965, 0.038, '#7787a8');
  }, { colour: paper, thick: 0.004, curl: 0.025 });
  const faces = Object.fromEntries(['empty', 'typed', 'ringed', 'sum1', 'sum2', 'right', 'done'].map((s) => [s, flat(face(s), 0, 0.075, 0, 0.8)]));

  // A copy: its market large, two or three lines really in that output.
  const copy = (colour, title, sub, lines, amount) => sheet(W0, H0, (c, W, H) => {
    const txt = (s, y, size, font = kit.fonts.body, w = 600) => { c.fillStyle = INK; c.font = `${w} ${W * size}px ${font}`; c.textAlign = 'left'; c.fillText(s, W * 0.07, H * y); };
    c.fillStyle = '#56658c'; for (let i = 0; i < 40; i++) c.fillRect(W * (i / 40) + 4, H * 0.075, W / 80, 3);
    txt(title, 0.2, title.length > 9 ? 0.128 : 0.145, kit.fonts.head, 700);
    txt(sub, 0.29, 0.064);
    c.fillStyle = INK; c.fillRect(W * 0.07, H * 0.34, W * 0.86, 5);
    lines.forEach((l, i) => txt(l, 0.45 + i * 0.095, 0.064, kit.fonts.code, 700));
    if (amount) { txt('To pay, EUR', 0.74, 0.064, kit.fonts.head, 700); txt(amount, 0.88, 0.17, kit.fonts.code, 700); }
    else txt('its own invoice', 0.86, 0.08, kit.fonts.head, 700);
  }, { colour, thick: 0.004 });
  const kinds = [
    copy('#f6dd7a', 'Peppol UBL', 'Belgium and the network', ['<cbc:ID>INV-2026-0042', '<cbc:PayableAmount', '  currencyID="EUR">'], '2,468.56'),
    copy('#efb0bd', 'XRechnung', 'Germany', ['<cbc:CustomizationID>', '  …kosit:xrechnung_3.0', '<cbc:PayableAmount'], '2,468.56'),
    copy('#a9cdea', 'Factur-X', 'France and Germany', ['PDF you can read', 'factur-x.xml inside', 'PDF/A-3'], '2,468.56'),
    copy('#a8d8b9', 'eRačun', 'Croatia', ['needs time of issue', 'needs the issuer’s OIB', 'needs a KPD code']),
    copy('#e8c9a0', 'CIUS-RO', 'Romania', ['needs VAT in RON', 'for a EUR invoice', 'rule BR-RO-030']),
    copy('#cbbbe8', 'KSeF', 'Poland', ['needs a Polish NIP', 'needs VAT in PLN', 'FA(3) XML']),
  ];
  kinds.forEach((s, i) => flat(s, 0, 0.06 - i * 0.008, 0, 0));
  for (const [k, f] of Object.entries(faces)) f.visible = k === 'empty';
  kinds.forEach((s) => (s.visible = false));
  const wrongcopy = flat(face('typed', '#f6dd7a'), 0, 0.02, 0);
  wrongcopy.visible = false;
  // one call sets which face is up and which copies are out
  const show = (state, out = []) => { for (const [k, f] of Object.entries(faces)) f.visible = k === state; out.forEach((i) => { kinds[i].visible = true; kinds[i].position.set(spots[i][0], 0.02 + i * 0.002, spots[i][1]); }); };
  const file = flat(sheet(0.72, 0.9, (c, W, H) => { c.fillStyle = INK; c.textAlign = 'left'; c.font = `700 ${W * 0.11}px ${kit.fonts.head}`; c.fillText('Received file', W * 0.08, H * 0.17); c.font = `700 ${W * 0.078}px ${kit.fonts.code}`; ['INV-2026-0042.xml', '', '<ram:DuePayable', 'Amount>', '2486.56'].forEach((l, i) => c.fillText(l, W * 0.08, H * (0.34 + i * 0.12))); }, { colour: '#f4f7f6', thick: 0.004 }), -2.45, 0.3, 0.05);
  file.visible = false;
  // where each copy ends up
  const spots = [[1.42, 0.0], [2.74, 0.02], [4.06, 0.0], [1.42, -1.72], [2.74, -1.74], [4.06, -1.72]];

  // The stub and the two staples that hold the set together
  const steel = surface('steel', '#c9d2d8', { rough: 0.3 });
  const stub = place(box(W0 + 0.02, 0.05, 0.13, surface('card', '#2b3a66'), 0.012), [-0.01, 0.075, -H0 / 2 + 0.03], [0, 0.8, 0]);
  const staples = [-0.3, 0.34].map((x, i) => place(group(box(0.17, 0.018, 0.02, steel, 0.008), place(box(0.02, 0.02, 0.035, steel, 0.006), [-0.085, -0.006, 0]), place(box(0.02, 0.02, 0.035, steel, 0.006), [0.085, -0.006, 0])), [x, 0.11, -H0 / 2 + 0.035], [0, i ? -5 : 2, 0]));
  // edges of the thin sheets below, not quite square
  const edges = [0, 1, 2, 3].map((i) => place(box(W0, 0.012, H0, surface('paper', ['#f6dd7a', '#efb0bd', '#a9cdea', '#f4f7f6'][i]), 0.003), [[0.035, -0.02, 0.028, -0.012][i], 0.008 + i * 0.012, [0.03, 0.022, 0.012, 0.006][i]], [0, [-2.4, 1.8, -1.1, 0.4][i], 0]));
  const lacquer = surface('lacquer', '#ff6e52', { rough: 0.3 }), wood = surface('wood', '#d8b98a');
  const pencil = group(place(rod(0.028, 0.95, lacquer), [0, 0, 0], [0, 0, 90]), place(rod(0.028, 0.1, wood, 0.004), [-0.525, 0, 0], [0, 0, 90]), place(rod(0.029, 0.07, steel), [0.51, 0, 0], [0, 0, 90]));
  place(pencil, [-1.0, 0.03, 0.35], [0, 72, 0]);
  // the grey back board of the set, a little larger than its sheets, and the punched holes of the stub
  const board = place(box(W0 + 0.07, 0.014, H0 + 0.06, surface('card', '#8d8579', { rough: 0.9 }), 0.004), [0.004, -0.004, 0.012], [0, 0.5, 0]);
  const holes = [-0.5, -0.38, -0.26, -0.14, -0.02, 0.1, 0.22, 0.34, 0.46].map((x) => place(rod(0.013, 0.006, surface('plastic', '#10182f')), [x, 0.103, -H0 / 2 + 0.078]));
  const hero = group(board, ...holes, ...edges, ...Object.values(faces), stub, ...staples);

  // the amounts that lift off their lines
  const chips = ['1,900.00', '159.96', '408.60'].map((v) => flat(sheet(0.7, 0.2, (c, W, H) => { c.fillStyle = INK; c.font = `700 ${H * 0.66}px ${kit.fonts.code}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, W / 2, H * 0.54); }, { colour: '#fff3b8', thick: 0.004 }), 0, 0.2, 0));

  // the printer's list of who checked, with a red tick for each
  const names = [['CEN', 'EN 16931 rules'], ['OpenPeppol', 'Peppol rules'], ['KoSIT', 'XRechnung rules'], ['Mustang', 'Factur-X PDF']];
  const list = flat(sheet(1.15, 1.3, (c, W, H) => {
    c.fillStyle = INK; c.textAlign = 'left'; c.font = `700 ${W * 0.1}px ${kit.fonts.head}`; c.fillText('Checked against', W * 0.08, H * 0.13);
    names.forEach(([a, b], i) => { c.font = `700 ${W * 0.095}px ${kit.fonts.head}`; c.fillText(a, W * 0.08, H * (0.3 + i * 0.185)); c.font = `500 ${W * 0.058}px ${kit.fonts.body}`; c.fillText(b, W * 0.08, H * (0.37 + i * 0.185)); });
  }, { colour: '#f4f7f6', thick: 0.004 }), 0, 0.1, 0);
  const ticks = names.map((_, i) => flat(sheet(0.17, 0.15, (c, W, H) => { c.strokeStyle = RED; c.lineWidth = W * 0.13; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.15, H * 0.55); c.lineTo(W * 0.42, H * 0.82); c.lineTo(W * 0.86, H * 0.16); c.stroke(); }, { colour: '#f4f7f6', thick: 0.002 }), 0.38, 0.11, -0.65 + 1.3 * (0.31 + i * 0.185)));
  const checks = group(list, ...ticks);

  const pad = await kit.tablet(['check-mistyped.png', 'ready.png'], 2.3);
  place(pad, [-2.45, 0.04, 0.05], [-90, 0, 0]);

  const top = place(box(16, 0.2, 11, surface('wood', '#2c4450', { rough: 0.65 }), 0.03), [0.8, -0.1, -0.5]);
  chips.forEach((c) => (c.visible = false)); checks.visible = false; pad.visible = false;
  kit.set('bench', top, hero, wrongcopy, file, ...kinds, ...chips, checks, pencil, pad);
  return { show, file, wrongcopy, hero, faces, kinds, spots, chips, checks, ticks, pencil, pad,
    place: { set: 'bench', thing: hero, light: 'window', room: { kind: 'table', colour: '#0f1a1f' } },
    css: `.head{position:absolute;left:100px;top:70px;width:1100px;color:var(--ink)} .note{position:absolute;left:100px;bottom:40px;color:var(--quiet)} .col{position:absolute;left:100px;top:110px;width:620px;color:var(--ink)} .col .say{margin-top:60px;font-size:38px;line-height:1.35;color:var(--quiet)}
      .top{position:absolute;left:100px;right:100px;top:56px;text-align:center;color:var(--ink)} .foot{position:absolute;left:100px;bottom:44px;color:var(--quiet);font-size:30px}` };
};
