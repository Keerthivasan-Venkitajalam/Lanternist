// The one place of the film: a walnut desk at night, the carbonless invoice pad, and what comes out of it.
export default async (kit) => {
  const { group, box, rod, surface, place, sheet, cable } = kit;
  const C = kit.colours, F = kit.fonts;
  const INK = '#1b2140', GREY = '#6b7085';
  const flat = (o, x, y, z, turn = 0) => place(o, [x, y, z], [-90, 0, turn]);
  const text = (c, s, x, y, size, font = F.body, weight = 600, colour = INK, align = 'left') => { c.fillStyle = colour; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
  const rule = (c, x, y, w, h = 3, colour = '#c3c6d4') => { c.fillStyle = colour; c.fillRect(x, y, w, h); };

  // ---- the top sheet, in the states of writing it
  const PW = 1.0, PH = 1.36;
  const top = (state) => sheet(PW, PH, (c, W, H) => {
    const L = W * 0.07, R = W * 0.93;
    // perforation under the glue
    for (let x = W * 0.02; x < W * 0.98; x += W * 0.028) rule(c, x, H * 0.052, W * 0.012, H * 0.003, '#9a9db0');
    text(c, 'Atelier Lumière BV', L, H * 0.125, W * 0.075, F.head, 700);
    text(c, 'INV-2026-0042', L, H * 0.165, W * 0.038, F.code, 400, GREY);
    text(c, 'to Brouwerij De Kroon NV, Gent', L, H * 0.215, W * 0.043);
    rule(c, L, H * 0.245, R - L, 4, INK);
    [0.34, 0.44, 0.55, 0.62, 0.74].forEach((y) => rule(c, L, H * y + W * 0.03, R - L, 2));
    if (state.line > 0) { text(c, 'Brand identity workshop', L, H * 0.32, W * 0.052); text(c, '2 days × 950.00', L, H * 0.355, W * 0.034, F.body, 500, GREY); text(c, '1,900.00', R, H * 0.355, W * 0.058, F.code, 500, INK, 'right'); }
    if (state.line > 1) { text(c, 'Design books', L, H * 0.42, W * 0.052); text(c, '4 × 39.99', L, H * 0.455, W * 0.034, F.body, 500, GREY); text(c, '159.96', R, H * 0.455, W * 0.058, F.code, 500, INK, 'right'); }
    if (state.line > 1) { text(c, 'without VAT', L, H * 0.55, W * 0.045, F.body, 500, GREY); text(c, '2,059.96', R, H * 0.55, W * 0.055, F.code, 500, INK, 'right'); text(c, 'VAT 21 % and 6 %', L, H * 0.62, W * 0.045, F.body, 500, GREY); text(c, '408.60', R, H * 0.62, W * 0.055, F.code, 500, INK, 'right'); }
    text(c, 'To pay  €', L, H * 0.73, W * 0.07, F.head, 700);
    if (state.total) text(c, state.total, R, H * 0.73, W * 0.11, F.code, 700, state.wrong ? '#d63a1c' : INK, 'right');
    if (state.name) { c.save(); c.translate(W / 2, H * 0.875); c.rotate(-0.04); c.strokeStyle = '#232a52'; c.lineWidth = W * 0.012; c.strokeRect(-W * 0.36, -H * 0.06, W * 0.72, H * 0.1); text(c, 'eu-einvoice', 0, H * 0.018, W * 0.115, F.head, 700, '#232a52', 'center'); c.restore(); }
  }, { colour: C.sheet, curl: 0.012, thick: 0.004 });
  const states = {
    blank: top({ line: 0 }), one: top({ line: 1 }), two: top({ line: 2 }),
    typing: top({ line: 2, total: '2,4', wrong: false }),
    wrong: top({ line: 2, total: '2,486.56', wrong: true }),
    right: top({ line: 2, total: '2,468.56' }),
    name: top({ line: 2, total: '2,468.56', name: true }),
  };
  const tops = group(...Object.values(states));
  Object.values(states).forEach((s, i) => { flat(s, 0, 0.092, 0); s.visible = i === 0; });
  const show = (k) => Object.entries(states).forEach(([n, s]) => { s.visible = n === k; });

  // ---- the pad under it: back board, coloured leaves whose edges show, glue, staples
  const board = place(box(PW + 0.06, 0.02, PH + 0.08, surface('card', '#70737c', { rough: 0.9 }), 0.006), [0, 0.01, 0]);
  const leafColours = ['#a9c8ee', '#f4bccb', '#f6dc7a', '#bfe3c4', '#d8c8ee', '#f7f8f6'];
  const leaves = [];
  for (let i = 0; i < 18; i++) leaves.push(place(box(PW, 0.0035, PH, surface('paper', leafColours[i % 6]), 0.001), [(kit.chance(i, 1) - 0.5) * 0.012, 0.022 + i * 0.0038, (kit.chance(i, 2) - 0.5) * 0.012]));
  const glue = place(box(PW + 0.012, 0.085, 0.06, surface('lacquer', '#232a52', { rough: 0.3 }), 0.012), [0, 0.058, -PH / 2 - 0.012]);
  const staples = [-0.25, 0.25].map((x) => place(box(0.1, 0.006, 0.012, surface('steel', '#d8dce0'), 0.002), [x, 0.103, -PH / 2 - 0.012]));
  // the writing shield of a real invoice book, folded back over the top, and a ribbon mark
  const shield = group(place(box(PW + 0.04, 0.012, 0.5, surface('card', '#3d4a6b', { rough: 0.85 }), 0.004), [0.01, 0.008, -PH / 2 - 0.27]), place(box(PW + 0.04, 0.014, 0.03, surface('cloth', '#232a52'), 0.006), [0.01, 0.012, -PH / 2 - 0.035]));
  const ribbon = place(box(0.045, 0.004, 0.42, surface('cloth', '#b8432f'), 0.001), [0.3, 0.006, PH / 2 + 0.15], [0, 9, 0]);
  const hero = group(board, ...leaves, glue, ...staples, tops, shield, ribbon);

  // ---- a pencil, a bit worn
  const pencil = group(
    place(rod(0.026, 0.82, surface('lacquer', '#e2a52e', { rough: 0.35 })), [0, 0, 0], [0, 0, 90]),
    place(rod(0.027, 0.07, surface('brass')), [-0.445, 0, 0], [0, 0, 90]),
    place(rod(0.024, 0.06, surface('rubber', '#d8766f')), [-0.51, 0, 0], [0, 0, 90]),
    place(rod(0.026, 0.11, surface('wood', '#d7ae79'), 0.006), [0.465, 0, 0], [0, 0, -90]),
    place(rod(0.006, 0.035, surface('iron', '#23262b'), 0.0008), [0.537, 0, 0], [0, 0, -90]));
  place(pencil, [-0.72, 0.028, 0.12], [0, 98, 0]);

  // ---- the six copies: each format with its real identifier
  const formats = [
    ['Peppol', 'BIS Billing 3.0 · UBL', 'Belgium, Netherlands, Nordics', 'urn:fdc:peppol.eu:2017', ':poacc:billing:3.0', '#f7f8f6', 'CEN and Peppol rules'],
    ['XRechnung', '3.0 · UBL or CII', 'Germany', 'urn:xeinkauf.de:kosit', ':xrechnung_3.0', '#f4bccb', 'KoSIT rules'],
    ['Factur-X', 'ZUGFeRD · PDF with data', 'France and Germany', 'factur-x.xml', 'inside a PDF/A-3', '#f6dc7a', 'Mustang + veraPDF'],
    ['eRačun', 'HR CIUS 2025 · UBL', 'Croatia', 'urn:mfin.gov.hr', ':cius-2025:1.0', '#a9c8ee', 'Croatian Tax Admin.'],
    ['CIUS-RO', 'RO e-Factura 1.0.1', 'Romania', 'urn:efactura.mfinante.ro', ':CIUS-RO:1.0.1', '#bfe3c4', 'ANAF rules'],
    ['KSeF', 'FA(3) · schema 1-0E', 'Poland', 'kodSystemowy="FA (3)"', 'wersjaSchemy="1-0E"', '#d8c8ee', 'Ministry schema'],
  ];
  const CW = 0.82, CH = 1.04;
  const copies = formats.map(([name, sub, land, id1, id2, colour], i) => {
    const g = group(flat(sheet(CW, CH, (c, W, H) => {
      for (let x = W * 0.02; x < W * 0.98; x += W * 0.035) rule(c, x, H * 0.045, W * 0.015, H * 0.004, '#6b7085');
      text(c, name, W * 0.07, H * 0.21, W * (name.length > 8 ? 0.165 : 0.19), F.head, 700);
      text(c, land, W * 0.07, H * 0.29, W * 0.058, F.body, 700);
      text(c, sub, W * 0.07, H * 0.355, W * 0.052, F.body, 500, '#232a48');
      rule(c, W * 0.07, H * 0.4, W * 0.86, 5, INK);
      text(c, 'Brand identity workshop', W * 0.07, H * 0.49, W * 0.062);
      text(c, 'Design books', W * 0.07, H * 0.565, W * 0.062);
      text(c, id1, W * 0.07, H * 0.67, W * 0.054, F.code, 500, '#232a48');
      text(c, id2, W * 0.07, H * 0.72, W * 0.054, F.code, 500, '#232a48');
    }, { colour, curl: 0.008, thick: 0.004 }), 0, 0, 0));
    g.position.set(0, 0.03 + i * 0.001, 0);
    g.visible = false;
    return g;
  });
  const spots = copies.map((_, i) => [1.12 + (i % 3) * 0.9, 0.012 + i * 0.001, i < 3 ? -0.57 : 0.55]);
  const turns = [-2.5, 1.2, -1, 1.8, -1.4, 2.2];
  // k 0: hidden under the pad, k 1: lying in its place
  const fan = (i, k) => {
    const g = copies[i], to = spots[i];
    g.visible = k > 0.001;
    g.position.set(kit.mix(0, to[0], k), kit.mix(0.03, to[1], k) + Math.sin(Math.PI * k) * 0.45, kit.mix(0, to[2], k));
    g.rotation.y = kit.degrees(turns[i] * k + (1 - k) * 0);
  };

  // ---- the stamps that say who checked
  const stamps = formats.map((f, i) => {
    const s = sheet(0.76, 0.25, (c, W, H) => {
      c.strokeStyle = '#232a52'; c.lineWidth = 9; c.strokeRect(8, 8, W - 16, H - 16);
      let size = H * 0.4;
      do { c.font = `700 ${size}px ${F.head}`; size -= 2; } while (c.measureText('✓ ' + f[6]).width > W * 0.88);
      text(c, '✓ ' + f[6], W / 2, H * 0.64, size + 2, F.head, 700, '#232a52', 'center');
    }, { colour: '#ffffff', thick: 0.003, curl: 0 });
    flat(s, spots[i][0], 0.03, spots[i][2] + 0.37, turns[i] * 2.5);
    s.visible = false;
    return s;
  });

  // ---- the printed screen of the Studio that checks a received file, and its finding, large
  const checkPage = flat(await kit.photo('studio-check-light.png', 1.9), -1.75, 0.012, -0.05, 2);
  const finding = flat(await kit.photo('studio-check-light.png', 1.1, { crop: [929, 176, 480, 220] }), -1.32, 0.05, 0.36, -2);
  checkPage.visible = false; finding.visible = false;

  // ---- what else leaves the pad, in a row in front
  const Z = 2.5;
  const xml = (await kit.text('out-cii.xml')).split('\n').filter((l) => /ram:(ID|GrandTotalAmount|DuePayableAmount|Name)>/.test(l)).slice(0, 14).map((l) => l.trim());
  const slip = flat(sheet(0.66, 0.9, (c, W, H) => {
    text(c, 'factur-x.xml', W * 0.06, H * 0.09, W * 0.085, F.code, 700);
    xml.slice(0, 12).forEach((l, i) => text(c, l.replace(/<\/.*$/, '').slice(0, 30), W * 0.05, H * (0.18 + i * 0.065), W * 0.046, F.code, 500, '#232a48'));
  }, { colour: '#f6dc7a', thick: 0.004 }), 0, 0.006, 0, -9);
  const page = flat(sheet(0.78, 1.08, (c, W, H) => {
    text(c, 'PDF', W * 0.93, H * 0.11, W * 0.1, F.head, 700, INK, 'right');
    text(c, 'Atelier Lumière BV', W * 0.07, H * 0.11, W * 0.068, F.head, 700);
    text(c, 'INV-2026-0042', W * 0.07, H * 0.16, W * 0.04, F.code, 500, GREY);
    text(c, 'Brand identity workshop', W * 0.07, H * 0.34, W * 0.046); text(c, '1,900.00', W * 0.93, H * 0.34, W * 0.046, F.code, 500, INK, 'right');
    text(c, 'Design books', W * 0.07, H * 0.42, W * 0.055); text(c, '159.96', W * 0.93, H * 0.42, W * 0.055, F.code, 500, INK, 'right');
    rule(c, W * 0.07, H * 0.5, W * 0.86, 5, INK);
    text(c, 'To pay', W * 0.07, H * 0.6, W * 0.08, F.head, 700); text(c, '2,468.56', W * 0.93, H * 0.6, W * 0.09, F.code, 700, INK, 'right');
  }, { colour: C.sheet, thick: 0.005 }), 0, 0.02, 0, 3);
  const pdf = group(place(slip, [0.34, 0.008, 0.1], [-90, 0, -12]), page);
  place(pdf, [-1.3, 0, Z]);
  const studio = flat(await kit.photo('studio-light.png', 1.7), 0.35, 0.014, Z, -1.5);
  const offCard = flat(sheet(0.9, 0.62, (c, W, H) => {
    text(c, 'studio-demo.html', W * 0.07, H * 0.3, W * 0.09, F.code, 700);
    text(c, 'one file, about 1 MB', W * 0.07, H * 0.55, W * 0.075);
    text(c, 'no network requests', W * 0.07, H * 0.75, W * 0.075);
  }, { colour: C.sheet, thick: 0.01 }), 1.85, 0.02, Z - 0.12, 2);
  const wire = surface('rubber', '#3a3f46', { rough: 0.5 });
  const plug = group(cable([[1.3, 0.025, Z + 0.55], [1.75, 0.025, Z + 0.4], [2.05, 0.025, Z + 0.6], [2.3, 0.025, Z + 0.42]], 0.018, wire),
    place(box(0.16, 0.06, 0.1, wire, 0.015), [2.36, 0.035, Z + 0.4], [0, 30, 0]),
    place(box(0.06, 0.012, 0.014, surface('brass'), 0.002), [2.46, 0.035, Z + 0.32], [0, 30, 0]),
    place(box(0.06, 0.012, 0.014, surface('brass'), 0.002), [2.49, 0.035, Z + 0.37], [0, 30, 0]));
  const trayM = surface('wood', '#c69762');
  const tray = group(place(box(1.06, 0.03, 1.0, trayM, 0.008), [0, 0.015, 0]), place(box(1.06, 0.16, 0.04, trayM, 0.012), [0, 0.08, -0.5]), place(box(0.04, 0.16, 1.0, trayM, 0.012), [-0.53, 0.08, 0]), place(box(0.04, 0.16, 1.0, trayM, 0.012), [0.53, 0.08, 0]), place(box(1.06, 0.08, 0.04, trayM, 0.012), [0, 0.04, 0.5]),
    flat(sheet(0.7, 0.16, (c, W, H) => text(c, 'REHEARSAL', W / 2, H * 0.74, H * 0.68, F.head, 700, INK, 'center'), { colour: C.sheet, thick: 0.004 }), 0, 0.09, 0.56, 0));
  place(tray, [3.4, 0, Z - 0.05]);
  const torn = flat(sheet(0.72, 0.7, (c, W, H) => {
    for (let x = 0; x < W; x += W * 0.04) rule(c, x, H * 0.03, W * 0.018, H * 0.012, '#9a9db0');
    text(c, 'INV-2026-0042', W * 0.08, H * 0.24, W * 0.09, F.code, 700);
    text(c, 'Brouwerij De Kroon NV', W * 0.08, H * 0.45, W * 0.072);
    text(c, '€ 2,468.56', W * 0.08, H * 0.7, W * 0.13, F.head, 700);
  }, { colour: C.sheet, curl: 0.03, thick: 0.004 }), 3.4, 0.06, Z - 0.05, -4);

  [pdf, studio, offCard, plug, tray, torn].forEach((o) => { o.visible = false; });
  const desk = place(box(16, 0.2, 10, surface('wood', '#6a4630', { rough: 0.55 }), 0.02), [0.5, -0.098, 0.8]);
  kit.set('desk', desk, hero, pencil, ...copies, ...stamps, checkPage, finding, pdf, studio, offCard, plug, tray, torn);
  return { hero, tops, show, states, pencil, copies, fan, spots, stamps, checkPage, finding, pdf, slip, studio, offCard, plug, tray, torn, desk,
    place: { set: 'desk', thing: hero, light: { from: 'studio', key: { colour: '#ffffff', yaw: -40, pitch: 55, size: 0.5, power: 1 }, sky: { power: 0.45, colour: '#dfe8ff' }, exposure: 0.85 }, room: { kind: 'table', colour: '#0c1c1b', surface: 'wood' } },
    css: `.t{position:absolute;left:100px;top:80px;width:760px;color:var(--ink);text-shadow:0 3px 24px rgba(0,0,0,.85)} .t h2{margin:0;font-size:88px;line-height:1.02;width:max-content;max-width:760px;background:rgba(12,28,27,.88);padding:14px 28px;margin-left:-28px} .t h2:empty{display:none} .v{position:absolute;left:100px;bottom:56px;width:1100px;margin:0;font-size:40px!important;width:max-content;max-width:1500px;background:rgba(12,28,27,.86);padding:8px 24px 8px 0;} .v:empty{display:none;color:var(--ink);text-shadow:0 2px 14px #000}` };
};
