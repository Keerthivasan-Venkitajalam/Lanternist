export default async (kit) => {
  const { group, place, box, rod, ball, ring, sheet, many, surface, chance, colours, made } = kit;
  const INK = colours.inkwell, GREEN = '#0a7a42', BOND = colours.bond;
  const HEAD = kit.fonts?.head ?? 'Bricolage Grotesque', CODE = kit.fonts?.code ?? 'DM Mono', BODY = kit.fonts?.body ?? 'Atkinson Hyperlegible Next';
  const brass = surface('brass'), steel = surface('steel'), dark = surface('lacquer', '#1c262c');

  const T = (c, text, x, y, size, { font = BODY, weight = 500, align = 'left', colour = INK } = {}) => {
    c.font = `${weight} ${size}px "${font}"`; c.textAlign = align; c.fillStyle = colour; c.fillText(text, x, y);
  };
  const flat = (w, h, draw, x, y, z, turn = 0, extra = {}) =>
    place(sheet(w, h, draw, { kind: 'paper', colour: BOND, curl: 0, thick: 0.004, ...extra }), [x, y, z], [-90, 0, turn]);

  // ── the received invoice, as the Studio shows it ──
  const invoice = flat(0.8, 1.06, (c, W, H) => {
    const u = W / 800;
    const t = (s, x, y, z, o) => T(c, s, x * u, y * u, z * u, o);
    const rule = (y, a = 60, h = 2) => { c.fillStyle = '#b9bcbe'; c.fillRect(a * u, y * u, (740 - a) * u, h * u); };
    t('Atelier Lumière BV', 60, 90, 40, { weight: 700 });
    t('Rue de la Loi 16, 1000 Brussel', 60, 128, 25, { colour: '#555b60' });
    t('Invoice', 740, 90, 40, { weight: 700, align: 'right' });
    t('INV-2026-0042', 740, 128, 25, { align: 'right', colour: '#555b60' });
    t('Bill to', 60, 205, 23, { colour: '#555b60' });
    t('Brouwerij De Kroon NV', 60, 242, 31, { weight: 700 });
    t('Grote Markt 1, 9000 Gent', 60, 278, 25, { colour: '#555b60' });
    rule(330);
    t('Brand identity workshop', 60, 385, 29); t('2 × €950.00', 740, 385, 29, { align: 'right' });
    rule(415);
    t('Design books', 60, 470, 29); t('4 × €39.99', 740, 470, 29, { align: 'right' });
    rule(500);
    t('VAT 21 % and 6 %', 60, 560, 29, { colour: '#555b60' }); t('€408.60', 740, 560, 29, { align: 'right', colour: '#555b60' });
    rule(610, 60, 6);
    t('To pay', 60, 690, 40, { weight: 700 });
    t('€2,486.56', 740, 830, 132, { font: HEAD, weight: 800, align: 'right' });
    t('Account BE68 5390 0754 7034', 60, 940, 27);
    t('Pay by 27 Jan 2027', 60, 982, 27, { colour: '#555b60' });
  }, -0.62, 0.006, 0.02, 2);

  // ── the payment slip, one sheet for each state ──
  const slipDraw = (amount, { paid = false, green = false } = {}) => (c, W, H) => {
    const u = W / 700;
    const t = (s, x, y, z, o) => T(c, s, x * u, y * u, z * u, o);
    c.fillStyle = '#dfe8ec'; c.fillRect(0, 0, W, 74 * u);
    t('Bank transfer', 34, 50, 34, { weight: 700 });
    t('To  Atelier Lumière BV', 34, 130, 30);
    t('BE68 5390 0754 7034', 34, 172, 30, { font: CODE });
    t('Amount', 34, 232, 26, { colour: '#555b60' });
    c.strokeStyle = '#8b949a'; c.lineWidth = 3 * u; c.strokeRect(34 * u, 250 * u, 632 * u, 130 * u);
    if (amount) t('€' + amount, 646, 348, 96, { font: HEAD, weight: 800, align: 'right', colour: green ? GREEN : INK });
    if (paid) {
      c.save(); c.translate(230 * u, 190 * u); c.rotate(-0.2); c.globalAlpha = 0.82;
      c.strokeStyle = '#a3251d'; c.lineWidth = 9 * u; c.strokeRect(150 * u, -62 * u, 250 * u, 108 * u);
      c.font = `800 ${86 * u}px "${HEAD}"`; c.textAlign = 'center'; c.fillStyle = '#a3251d'; c.fillText('PAID', 275 * u, 24 * u); c.restore();
    }
  };
  const slipAt = [0.72, 0.008, 0.28];
  const full = '2,486.56';
  const typed = [];
  for (let i = 0; i <= full.length; i++) typed.push(flat(0.7, 0.42, slipDraw(full.slice(0, i)), ...slipAt, -3));
  const paid = flat(0.7, 0.42, slipDraw(full, { paid: true }), ...slipAt, -3);
  const right = flat(0.7, 0.42, slipDraw('2,468.56', { green: true }), ...slipAt, -3);
  const stamper = place(made.stamper({ h: 0.26, w: 0.2, ink: '#a3251d' }), [1.25, 0, 0.0]);
  const pen = place(made.pencil({ long: 0.55, colour: colours.bottle }), [0.72, 0.022, 0.62], [0, 8, 0]);

  // five o'clock, and a cup that has gone cold
  const clock = place(made.clock({ r: 0.2, colour: '#efe9da', hand: '#15181c' }), [0.82, 0, -0.5], [0, -14, 0]);
  clock.time?.(5);
  const cup = place(group(
    kit.turned([[0.085, 0], [0.11, 0.02], [0.125, 0.17], [0.11, 0.17], [0.1, 0.04], [0, 0.04]], surface('ceramic', '#b9d0da')),
    place(ring(0.05, 0.014, surface('ceramic', '#b9d0da')), [0.14, 0.095, 0]),
    place(rod(0.102, 0.004, surface('wax', '#4a2c17')), [0, 0.12, 0]),
  ), [-0.02, 0, -0.42], [0, 20, 0]);

  // ── the adding machine ──
  const keys = many(rod(0.028, 0.035, surface('lacquer', '#efe9da'), 0.024), 16);
  for (let i = 0; i < 16; i++) keys.set(i, [-0.12 + (i % 4) * 0.08, 0.215, -0.04 + Math.floor(i / 4) * 0.075]);
  const bar = place(box(0.06, 0.03, 0.2, surface('lacquer', GREEN), 0.008), [0.23, 0.215, 0.07]);
  const roll = place(rod(0.075, 0.3, surface('paper', BOND)), [0, 0.265, -0.17], [0, 0, 90]);
  const axle = place(rod(0.014, 0.4, brass), [0, 0.265, -0.17], [0, 0, 90]);
  const crank = group(place(rod(0.012, 0.1, steel), [0, 0, 0], [0, 0, 90]), place(rod(0.014, 0.12, steel), [0.05, 0.06, 0]), place(ball(0.032, brass), [0.05, 0.13, 0]));
  place(crank, [0.33, 0.13, -0.05]);
  const machine = group(
    place(box(0.56, 0.06, 0.5, dark, 0.025), [0, 0.03, 0]),
    place(box(0.52, 0.13, 0.46, brass, 0.03), [0, 0.125, 0]),
    place(box(0.44, 0.02, 0.34, dark, 0.008), [0.0, 0.19, 0.06]),
    place(box(0.34, 0.03, 0.03, steel, 0.006), [0, 0.205, 0.245]),
    place(box(0.5, 0.014, 0.012, dark, 0.003), [0, 0.072, 0.249]),
    place(box(0.03, 0.14, 0.09, brass, 0.008), [-0.19, 0.24, -0.17]),
    place(box(0.03, 0.14, 0.09, brass, 0.008), [0.19, 0.24, -0.17]),
    keys, bar, roll, axle, crank,
    // figures on the key caps, a serrated cutter, four screws and the maker's plate
    ...Array.from({ length: 16 }, (_, i) => flat(0.034, 0.034, (c, W, H) => T(c, '789+456-123×0.,='[i], W / 2, H * 0.74, H * 0.7, { font: CODE, weight: 500, align: 'center' }), -0.12 + (i % 4) * 0.08, 0.2345, -0.04 + Math.floor(i / 4) * 0.075, 0, { thick: 0.001 })),
    place(kit.cutout([[-0.24, 0], ...Array.from({ length: 33 }, (_, i) => [-0.24 + i * 0.015, i % 2 ? 0.028 : 0.014]), [0.24, 0]], 0.006, steel), [0, 0.19, 0.25]),
    ...[[-0.22, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]].map(([x, zz]) => place(rod(0.011, 0.008, steel), [x, 0.194, zz])),
    place(sheet(0.3, 0.055, (c, W, H) => T(c, 'ADDS LINE BY LINE', W / 2, H * 0.7, H * 0.55, { font: HEAD, weight: 800, align: 'center' }), { kind: 'card', colour: '#d9bd86', curl: 0, thick: 0.004 }), [0, 0.11, 0.236]),
  );
  place(machine, [0.04, 0, -0.72], [0, 0, 0]);

  // ── the tape: what the lines make, in green ──
  const row = (h, draw, z) => flat(0.46, h, (c, W) => { const u = W / 460; draw((s, x, y, size, o) => T(c, s, x * u, y * u, size * u, { font: BODY, weight: 700, colour: GREEN, ...o }), c, u, W); }, 0.04, 0.01, z, 0, { thick: 0.002 });
  const specs = [
    [0.09, (t) => t('eu-einvoice', 230, 58, 36, { align: 'center' })],
    [0.11, (t) => { t('2 × 950.00', 24, 36, 34); t('1,900.00', 436, 76, 40, { align: 'right', weight: 500 }); }],
    [0.11, (t) => { t('4 × 39.99', 24, 36, 34); t('159.96', 436, 76, 40, { align: 'right' }); }],
    [0.08, (t) => { t('VAT 21 %', 24, 52, 34); t('399.00', 436, 52, 40, { align: 'right' }); }],
    [0.08, (t) => { t('VAT 6 %', 24, 52, 34); t('9.60', 436, 52, 40, { align: 'right' }); }],
    [0.17, (t, c, u, W) => { c.fillStyle = GREEN; c.fillRect(20 * u, 8 * u, 420 * u, 5 * u); t('to pay', 24, 56, 36); t('2,468.56', 436, 140, 88, { align: 'right', font: HEAD, weight: 800 }); }],
  ];
  let z = -0.43;
  const rows = specs.map(([h, d]) => { const r = row(h, d, z + h / 2); z += h; return r; });
  // the torn end, and its curl up off the desk
  const tear = [];
  for (let i = 0; i <= 12; i++) tear.push([-0.23 + (i * 0.46) / 12, i % 2 ? -0.025 : -0.004 - 0.012 * chance(i)]);
  const torn = place(kit.cutout([[-0.23, 0.02], ...tear, [0.23, 0.02]], 0.002, surface('paper', BOND)), [0.04, 0.01, z + 0.02], [-90, 0, 0]);
  // one unbroken strip from the roll down to the desk
  const feed = [[0.066, -0.468], [0.036, -0.458], [0.018, -0.445], [0.011, -0.425]];
  const mouth = group(...feed.slice(0, -1).map(([y, zz], i) => {
    const [y2, z2] = feed[i + 1];
    const piece = box(0.46, 0.003, Math.hypot(y2 - y, z2 - zz) + 0.006, surface('paper', BOND), 0);
    piece.position.set(0.04, (y + y2) / 2, (zz + z2) / 2);
    piece.rotation.x = Math.atan2(y - y2, z2 - zz);
    return piece;
  }));
  const blank = place(box(0.001, 0.001, 0.001, surface('paper', BOND), 0), [0.04, 0.02, -0.45]);

  // ── six envelopes, one for each country format ──
  const names = [['Peppol', 'Belgium and more'], ['XRechnung', 'Germany'], ['Factur-X', 'France'], ['eRačun', 'Croatia'], ['CIUS-RO', 'Romania'], ['KSeF', 'Poland']];
  const envelopes = names.map(([n, where], i) => {
    const e = made.envelope({ w: 0.44, colour: '#e7ddc4', seal: GREEN });
    e.rotation.x = -Math.PI / 2;
    const label = flat(0.4, 0.21, (c, W, H) => {
      T(c, n, W / 2, H * 0.52, H * 0.33, { font: BODY, weight: 700, align: 'center' });
      T(c, where, W / 2, H * 0.84, H * 0.2, { align: 'center', colour: '#1d282e' });
    }, 0, 0.048, 0.07);
    return group(e, label);
  });

  const tick = place(kit.cutout([[-0.1, 0.01], [-0.055, 0.055], [-0.02, 0.02], [0.08, 0.12], [0.125, 0.075], [-0.02, -0.07]], 0.03, surface('lacquer', '#17a35c')), [0, -9, 0], [-90, 0, 0]);

  // ── the official tests: 415 marks, counted ──
  const ticks = flat(0.55, 0.62, (c, W, H) => {
    const u = W / 550;
    T(c, '415 tests', W / 2, 68 * u, 84 * u, { font: HEAD, weight: 800, align: 'center' });
    c.strokeStyle = GREEN; c.lineWidth = 4.6 * u;
    for (let i = 0; i < 415; i++) {
      const x = (44 + (i % 21) * 22.5) * u, y = (108 + Math.floor(i / 21) * 25) * u;
      c.beginPath(); c.moveTo(x, y + 8 * u); c.lineTo(x + 5 * u, y + 13 * u); c.lineTo(x + 14 * u, y); c.stroke();
    }
  }, -1.3, 0.006, -0.3, 6);

  const lamp = place(made.lamp({ h: 0.75, colour: '#1c262c', metal: 'brass' }), [-1.25, 0, -1.05], [0, 30, 0]);
  lamp.glow?.(0.7);

  // ── the real screens ──
  const frame = (tex) => kit.screen(2.0, 1.25, tex, { frame: dark, edge: 0.03, power: 0.82 });
  const scrCheck = place(frame(await kit.asset('studio-check-light.png')), [0, 0.68, -1.55]);
  const scrWrite = place(frame(await kit.asset('studio-light.png')), [0, 0.68, -1.55]);

  // the same pixels, the part that matters, brought forward
  const finding = place(await kit.photo('studio-check-light.png', 1.5, { crop: [929, 176, 479, 220] }), [0.05, 0.66, -0.7]);
  const passes = place(await kit.photo('studio-light.png', 1.5, { crop: [929, 172, 479, 124] }), [0.05, 0.66, -0.7]);

  // ── the two numbers, as solid figures lying on the desk ──
  const xs = [-0.82, -0.63, -0.44, -0.2, 0.06, 0.285, 0.47, 0.71];
  const figures = (text, m, zz) => [...text].map((ch, i) => place(kit.letters(ch, 0.3, m, { weight: 800, thick: 0.05 }), [3 + xs[i], 0.03, zz], [-90, 0, 0]));
  const black = figures('2,486.56', surface('lacquer', INK), -0.24);
  const moving = figures('2,486.56', surface('lacquer', INK), 0.24);
  const greened = figures('2,486.56', surface('lacquer', GREEN), 0.24);
  const tagFile = flat(0.72, 0.15, (c, W, H) => T(c, 'the file says', W / 2, H * 0.68, H * 0.52, { weight: 700, align: 'center' }), 2.45, 0.006, -0.64);
  const tagLines = flat(0.9, 0.15, (c, W, H) => T(c, 'the lines make', W / 2, H * 0.68, H * 0.52, { weight: 700, align: 'center', colour: GREEN }), 2.52, 0.006, 0.34);
  const numbers = group(...black, ...moving, ...greened, tagFile, tagLines);

  kit.add(finding, passes, tick, clock, cup, invoice, ...typed, paid, right, stamper, pen, machine, ...rows, torn, mouth, blank, ...envelopes, ticks, lamp, scrCheck, scrWrite, numbers);
  kit.lamp([-1.1, 0.9, -0.7], '#ffcf8f', 0.5, 0.15);
  return { hero: machine, finding, passes, tick, clock, cup, machine, keys, bar, crank, roll, invoice, typed, paid, right, stamper, pen, rows, torn, mouth, blank, envelopes, ticks, lamp, scrCheck, scrWrite, numbers, black, moving, greened, tagFile, tagLines, xs };
};
