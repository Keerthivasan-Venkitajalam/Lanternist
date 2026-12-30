// The place of the whole film: Lotte's desk on the last evening of the year.
export default async (kit) => {
  const { group, box, rod, surface, place, sheet, many, chance } = kit;
  const steel = surface('steel', '#9aa4a8', { rough: 0.38 }), dark = surface('steel', '#3d4a4d', { rough: 0.45 }),
    brass = surface('brass'), oak = surface('wood', '#8a5a34'), felt = surface('plastic', '#1f4a45', { rough: 0.92 }),
    paper = surface('paper', '#f4f5f2'), cream = surface('plastic', '#e9ece8', { rough: 0.3 }), red = surface('lacquer', '#d8402a', { rough: 0.3 }),
    ink = '#17221f', mono = kit.fonts.code, head = kit.fonts.head, body = kit.fonts.body;

  // ---- the supplier's invoice, with the lines of the real received file and the raised amount
  const IW = 1.0, IH = 1.4, IX = -0.56, IZ = 0.12;
  const invoice = sheet(IW, IH, (c, W, H) => {
    c.fillStyle = ink; c.font = `750 ${W * 0.062}px ${head}`; c.fillText('Atelier Lumière BV', W * 0.08, H * 0.09);
    c.textAlign = 'right'; c.fillText('Invoice', W * 0.92, H * 0.09);
    c.font = `450 ${W * 0.042}px ${body}`; c.fillStyle = '#55615e'; c.fillText('INV-2026-0042', W * 0.92, H * 0.13); c.textAlign = 'left';
    c.fillText('Bill to  Brouwerij De Kroon NV', W * 0.08, H * 0.2);
    const row = (a, b, v, size = 0.052, weight = 500) => { c.fillStyle = ink; c.font = `${weight} ${W * size}px ${body}`; c.textAlign = 'left'; c.fillText(a, W * 0.08, H * v); c.textAlign = 'right'; c.font = `${weight} ${W * size}px ${mono}`; c.fillText(b, W * 0.92, H * v); c.textAlign = 'left'; };
    c.fillStyle = '#c9cfcc'; c.fillRect(W * 0.08, H * 0.25, W * 0.84, 4);
    row('Brand workshop, 2 days', '1,900.00', 0.33);
    row('Design books, 4', '159.96', 0.41);
    row('VAT 21 %', '399.00', 0.52);
    row('VAT 6 %', '9.60', 0.6);
    c.fillStyle = ink; c.fillRect(W * 0.08, H * 0.69, W * 0.84, 7);
    c.font = `700 ${W * 0.062}px ${body}`; c.fillText('To pay', W * 0.08, H * 0.78);
    c.textAlign = 'right'; c.font = `700 ${W * 0.135}px ${mono}`; c.fillText('€2,486.56', W * 0.93, H * 0.88); c.textAlign = 'left';
    c.font = `450 ${W * 0.036}px ${body}`; c.fillStyle = '#55615e'; c.fillText('BE68 5390 0754 7034 · within 30 days', W * 0.08, H * 0.96);
  }, { colour: '#fbfbf7', curl: 0.015 });
  place(invoice, [IX, 0.022, IZ], [-90, 0, 0]);
  const at = (u, v) => [IX + (u - 0.5) * IW, 0.03, IZ + (v - 0.5) * IH];
  const strike = place(box(0.74, 0.008, 0.03, red, 0.004), at(0.57, 0.855), [0, 4, 0]);
  const rings = [0.655, 0.745].map(() => null);

  // ---- the adding machine: the hero
  const base = place(box(0.86, 0.1, 0.56, dark, 0.035), [0, 0.05, 0]);
  const shell = place(box(0.8, 0.16, 0.5, steel, 0.06), [0, 0.17, -0.01]);
  const hump = place(box(0.8, 0.14, 0.2, steel, 0.06), [0, 0.3, -0.15]);
  const bed = place(box(0.7, 0.02, 0.24, dark, 0.008), [0, 0.262, 0.1]);
  const keys = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) keys.push(place(box(0.07, 0.035, 0.055, i === 5 ? red : cream, 0.012), [-0.27 + i * 0.108, 0.288, 0.035 + r * 0.068], [0, r === 2 && i === 1 ? 9 : 0, 0]));
  const roll = place(rod(0.11, 0.54, paper), [0, 0.48, -0.17], [0, 0, 90]);
  const core = place(rod(0.03, 0.66, brass), [0, 0.48, -0.17], [0, 0, 90]);
  const arms = [-0.32, 0.32].map((x) => place(box(0.028, 0.2, 0.07, steel, 0.008), [x, 0.42, -0.17]));
  const knobs = [-0.35, 0.35].map((x) => place(rod(0.05, 0.035, brass), [x, 0.48, -0.17], [0, 0, 90]));
  const bar = place(box(0.6, 0.014, 0.02, brass, 0.004), [0, 0.378, -0.04]);
  const badge = place(box(0.2, 0.045, 0.012, brass, 0.004), [-0.24, 0.17, 0.245]);
  const lever = group(place(rod(0.014, 0.24, steel), [0, 0.12, 0]), place(rod(0.038, 0.07, red), [0, 0.25, 0]));
  place(lever, [0.43, 0.18, 0], [22, 0, -8]);
  const lead = place(box(0.5, 0.008, 0.19, paper, 0.002), [0, 0.415, -0.075], [28, 0, 0]);
  const machine = group(base, shell, hump, bed, ...keys, roll, core, ...arms, ...knobs, bar, badge, lever, lead);
  const MX = 0.56, MZ = -0.58;
  place(machine, [MX, 0, MZ]);

  // ---- the tape: one slip per printed line, lying flat from the machine towards us
  const slip = (label, sum, z, deep, colour = ink, big = false) => {
    const s = sheet(0.66, deep, (c, W, H) => {
      c.fillStyle = colour; c.textBaseline = 'middle';
      if (big) { c.fillRect(W * 0.06, H * 0.08, W * 0.88, 6); c.font = `700 ${H * 0.4}px ${mono}`; c.textAlign = 'right'; c.fillText(sum, W * 0.8, H * 0.56); c.textAlign = 'left'; c.fillText(label, W * 0.84, H * 0.56); }
      else { c.font = `500 ${H * 0.52}px ${mono}`; c.textAlign = 'right'; c.fillText(sum, W * 0.8, H * 0.52); c.textAlign = 'left'; c.fillText(label, W * 0.86, H * 0.52); }
    }, { colour: '#f4f5f2', thick: 0.003 });
    return place(s, [MX, 0.016, z], [-90, 0, 0]);
  };
  const tz = [-0.16, 0.01, 0.18, 0.35];
  const rows = [slip('+', '1,900.00', tz[0], 0.168), slip('+', '159.96', tz[1], 0.168), slip('+', '399.00', tz[2], 0.168), slip('+', '9.60', tz[3], 0.168)];
  const total = slip('=', '2,468.56', 0.555, 0.235, ink, true);
  const claim = slip('×', '2,486.56', 0.77, 0.17, '#c8321c');
  const blank = place(sheet(0.66, 0.9, () => {}, { colour: '#f4f5f2', thick: 0.002 }), [MX, 0.008, 0.11], [-90, 0, 0]);

  // ---- grains: the lines of the invoice that fly into the tape
  const PER = 140;
  const grains = many(box(0.011, 0.011, 0.011, surface('paper', '#ffffff', { glow: 0.55 }), 0), PER * 4);
  const from = [0.33, 0.41, 0.52, 0.6].map((v) => v - 0.012);
  const fly = (i, k) => {           // line i, progress 0..1
    for (let n = 0; n < PER; n++) {
      const id = i * PER + n, lag = chance(id, 3) * 0.35, q = Math.max(0, Math.min(1, (k - lag) / 0.65));
      if (q <= 0 || q >= 1) { grains.set(id, [0, -999, 0]); continue; }
      const s = q * q * (3 - 2 * q);
      const a = at(0.08 + chance(id, 1) * 0.84, from[i] + (chance(id, 2) - 0.5) * 0.035);
      const b = [MX + (chance(id, 4) - 0.5) * 0.56, 0.03, tz[i] + (chance(id, 5) - 0.5) * 0.11];
      const up = Math.sin(Math.PI * s) * (0.28 + chance(id, 6) * 0.3);
      grains.set(id, [a[0] + (b[0] - a[0]) * s, a[1] + up, a[2] + (b[2] - a[2]) * s], [chance(id, 7) * 360 * s, chance(id, 8) * 360 * s, 0], 0.6 + chance(id, 9) * 0.9, '#ffffff');
    }
  };
  for (let i = 0; i < 4; i++) fly(i, 0);

  // ---- the desk calendar, a pencil, coins
  const leaf = (a, b, c2) => sheet(0.46, 0.4, (c, W, H) => {
    c.fillStyle = '#c8321c'; c.fillRect(0, 0, W, H * 0.24); c.fillStyle = '#fff'; c.font = `750 ${H * 0.14}px ${head}`; c.textAlign = 'center'; c.fillText(a, W / 2, H * 0.17);
    c.fillStyle = ink; c.font = `750 ${H * 0.5}px ${head}`; c.fillText(b, W / 2, H * 0.72); c.font = `500 ${H * 0.11}px ${body}`; c.fillText(c2, W / 2, H * 0.9);
  }, { colour: '#fbfbf7', thick: 0.004 });
  const old = place(leaf('DECEMBER', '31', '2026'), [0, 0.25, 0.062], [-12, 0, 0]);
  const fresh = place(leaf('JANUARY', '1', '2027'), [0, 0.248, 0.052], [-12, 0, 0]);
  const stand = place(box(0.52, 0.05, 0.22, oak, 0.015), [0, 0.025, 0]);
  const back = place(box(0.5, 0.42, 0.025, dark, 0.01), [0, 0.24, 0.02], [-12, 0, 0]);
  const loops = [-0.13, 0.13].map((x) => place(kit.ring(0.028, 0.007, brass), [x, 0.45, 0.028], [0, 90, 0]));
  const calendar = group(stand, back, fresh, old, ...loops);
  place(calendar, [-0.62, 0, -0.82], [0, 8, 0]);
  const pencil = place(kit.made.pencil({ long: 0.75, colour: '#d99b2b' }), [-1.35, 0.022, 0.35], [0, 72, 0]);
  const coins = [0, 1, 2, 3].map((i) => place(rod(0.07, 0.018, brass), [1.2 + chance(i, 1) * 0.012, 0.01 + i * 0.019, -0.35 + chance(i, 2) * 0.012]));

  // ---- the real program, on a tablet beside the invoice
  const tablet = await kit.tablet('studio-problem.png', 1.35, { crop: [20, 30, 1400, 345] });
  place(tablet, [0.55, 0.37, 0.45], [-28, -6, 0]);
  tablet.visible = false;

  const blotter = place(box(2.55, 0.012, 1.95, felt, 0.006), [0.02, 0.002, 0.04]);
  const hero = group(invoice, strike, machine, blank, ...rows, total, claim);
  kit.set('desk', hero, grains, calendar, pencil, ...coins, tablet, blotter);
  return { hero, invoice, strike, machine, lever, roll, blank, rows, total, claim, grains, fly, calendar, old, fresh, pencil, tablet,
    place: { set: 'desk', thing: hero, light: 'lamp', room: { kind: 'table', colour: '#3b2618', surface: 'wood' } },
    css: `.stage{color:var(--ink)} .t{position:absolute;left:100px;top:80px;width:760px;margin:0} .voice{position:absolute;left:100px;top:440px;width:470px;line-height:1.35;color:var(--quiet);font-family:var(--body);font-size:38px}` };
};
