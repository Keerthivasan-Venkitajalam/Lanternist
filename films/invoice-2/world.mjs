export default async (kit) => {
  const { group, place, box, rod, ball, ring, sheet, many, surface, chance, colours } = kit;
  const head = kit.fonts?.head ?? 'Big Shoulders';
  const body = kit.fonts?.body ?? 'Hanken Grotesk';
  const code = kit.fonts?.code ?? 'IBM Plex Mono';
  const enamel = surface('lacquer', colours.enamel),
    brass = surface('brass', colours.brass),
    steel = surface('steel', colours.steel),
    iron = surface('iron', '#3b4245'),
    red = surface('lacquer', colours.flag);
  const INK = '#1b2a29';
  const text = (c, s, x, y, size, o = {}) => {
    c.fillStyle = o.colour ?? INK;
    c.textAlign = o.align ?? 'center';
    c.textBaseline = 'middle';
    c.font = `${o.weight ?? 700} ${size}px "${o.font ?? head}"`;
    c.fillText(s, x, y);
  };
  const card = (w, h, draw, opts = {}) => sheet(w, h, draw, { kind: 'card', colour: colours.card, curl: 0.01, ...opts });
  const flat = (mesh, x, y, z, turn = 0) => place(mesh, [x, y, z], [-90, 0, turn]);

  // ---- the weighbridge: painted steel plate, brass edge, bolts
  const bridge = group();
  bridge.add(place(box(1.42, 0.05, 0.74, iron, 0.008), [0, 0.025, 0.1]));
  bridge.add(place(box(1.32, 0.045, 0.64, steel, 0.006), [0, 0.0725, 0.1]));
  for (const [w, d, x, z] of [[1.36, 0.035, 0, 0.43], [1.36, 0.035, 0, -0.23], [0.035, 0.68, -0.665, 0.1], [0.035, 0.68, 0.665, 0.1]])
    bridge.add(place(box(w, 0.035, d, brass, 0.008), [x, 0.085, z]));
  for (let i = 0; i < 14; i++) {
    const x = -0.62 + (i % 7) * 0.2066, z = i < 7 ? 0.43 : -0.23;
    bridge.add(place(rod(0.013, 0.012, iron), [x, 0.107, z]));
  }
  // tread lines, one of them a little out of true
  const wear = group();
  bridge.add(wear);
  for (let i = 0; i < 9; i++) wear.add(place(box(0.008, 0.004, 0.55, iron, 0.001), [-0.56 + i * 0.14, 0.097, 0.1], [0, i === 6 ? 1.6 : 0, 0]));

  // brass name plate on the front edge
  const plateName = group(
    place(box(0.44, 0.085, 0.015, brass, 0.004), [0, 0, 0]),
    place(sheet(0.41, 0.065, (c, W, H) => text(c, 'eu-einvoice', W / 2, H * 0.54, H * 0.86, { weight: 800, colour: '#2a2208' }), { kind: 'card', colour: '#c9a352' }), [0, 0, 0.0095]),
  );
  place(plateName, [0, 0.047, 0.478]);
  for (const x of [-0.195, 0.195]) plateName.add(place(ball(0.007, iron), [x, 0, 0.01]));

  // ---- the dial: enamel face, brass bezel, a needle slightly bent
  const face = sheet(0.46, 0.46, (c, W, H) => {
    c.fillStyle = colours.enamel;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#e9e3cc';
    c.beginPath(); c.arc(W / 2, H / 2, W * 0.49, 0, 7); c.fill();
    c.strokeStyle = INK;
    for (let i = 0; i <= 30; i++) {
      const a = (-225 + i * 9) * Math.PI / 180, big = i % 5 === 0;
      c.lineWidth = W * (big ? 0.012 : 0.005);
      c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * W * (big ? 0.37 : 0.4), H / 2 + Math.sin(a) * W * (big ? 0.37 : 0.4));
      c.lineTo(W / 2 + Math.cos(a) * W * 0.45, H / 2 + Math.sin(a) * W * 0.45); c.stroke();
      if (big) text(c, String(i * 100), W / 2 + Math.cos(a) * W * 0.29, H / 2 + Math.sin(a) * W * 0.29, W * 0.065);
    }
    text(c, 'EUR', W / 2, H * 0.72, W * 0.07);
  }, { kind: 'card', colour: '#17302f' });
  const needle = group(
    place(box(0.009, 0.1, 0.005, red, 0.001), [0, 0.045, 0]),
    place(box(0.006, 0.085, 0.005, red, 0.001), [0.0025, 0.134, 0], [0, 0, -2.2]),
    place(box(0.018, 0.05, 0.006, iron, 0.002), [0, -0.03, 0]),
  );
  place(needle, [0, 0, 0.022]);
  const dial = group(
    place(rod(0.248, 0.07, enamel), [0, 0, -0.036], [90, 0, 0]),
    place(face, [0, 0, 0.003]),
    place(ring(0.238, 0.017, brass), [0, 0, 0.012]),
    needle,
    place(rod(0.022, 0.025, brass), [0, 0, 0.028], [90, 0, 0]),
  );
  dial.add(place(box(0.5, 0.5, 0.05, enamel, 0.03), [0, 0, -0.03]));
  for (const [x, y] of [[-0.215, -0.215], [0.215, -0.215], [-0.215, 0.215], [0.215, 0.215]]) dial.add(place(rod(0.014, 0.014, brass), [x, y, 0.004], [90, 0, 0]));
  place(dial, [0, 0.66, -0.36]);
  // ramps at both ends, and rubbed places where wheels went
  for (const s of [-1, 1]) bridge.add(place(box(0.2, 0.018, 0.66, iron, 0.004), [s * 0.8, 0.033, 0.1], [0, 0, -s * 17]));
  for (let i = 0; i < 26; i++) wear.add(place(box(0.03 + chance(i) * 0.09, 0.001, 0.003, surface('steel', '#aab4b8'), 0), [-0.55 + chance(i, 2) * 1.1, 0.096, -0.15 + chance(i, 3) * 0.5], [0, (chance(i, 4) - 0.5) * 24, 0]));
  bridge.add(place(box(0.09, 0.4, 0.07, enamel, 0.012), [0, 0.2, -0.4]));
  bridge.add(place(box(0.3, 0.04, 0.16, iron, 0.01), [0, 0.02, -0.38]));

  // ---- the counter: one drum card for each figure it passes
  const values = [0, 240, 610, 1080, 1540, 1960, 2299, 2342.5, 2389.1, 2431.8, 2468.56];
  const counterBody = group(place(box(0.6, 0.17, 0.09, enamel, 0.014), [0, 0, -0.035]), place(box(0.55, 0.125, 0.016, brass, 0.004), [0, 0, 0.008]));
  const figures = values.map((v) => {
    const s = sheet(0.52, 0.105, (c, W, H) => {
      text(c, v.toFixed(2), W * 0.93, H * 0.54, H * 0.82, { font: code, align: 'right', weight: 600 });
      text(c, '€', W * 0.08, H * 0.54, H * 0.7, { font: code });
    }, { kind: 'card', colour: '#efe9d4' });
    place(s, [0, 0, 0.0175]);
    counterBody.add(s);
    return s;
  });
  place(counterBody, [0, 0.33, -0.3]);
  bridge.add(dial, counterBody, plateName);

  // ---- two invoice lines as cast weights with their card faces
  const weight = (name, sum, vat) => {
    const g = group(
      place(box(0.5, 0.19, 0.2, iron, 0.022), [0, 0.095, 0]),
      place(ring(0.05, 0.012, brass), [0, 0.205, 0]),
      place(card(0.46, 0.155, (c, W, H) => {
        text(c, name, W / 2, H * 0.2, H * 0.2, { font: body });
        text(c, sum, W / 2, H * 0.53, H * 0.34, { font: code, weight: 600 });
        text(c, vat, W / 2, H * 0.83, H * 0.19, { font: body, weight: 600 });
      }), [0, 0.097, 0.103]),
    );
    return g;
  };
  const line1 = place(weight('Brand identity workshop', '2 × 950.00', 'VAT 21 %'), [-0.29, 0.095, 0.17]);
  const line2 = place(weight('Design books', '4 × 39.99', 'VAT 6 %'), [0.29, 0.095, 0.17], [0, -2, 0]);

  // ---- the slips
  const slipOf = (title, figure, foot) => card(0.44, 0.3, (c, W, H) => {
    text(c, title, W / 2, H * 0.15, H * 0.11, { font: body });
    c.fillStyle = INK; c.fillRect(W * 0.08, H * 0.27, W * 0.84, H * 0.008);
    text(c, 'Amount to pay', W / 2, H * 0.4, H * 0.1, { font: body, weight: 500 });
    text(c, figure, W / 2, H * 0.63, H * 0.25, { font: code, weight: 600 });
    text(c, foot, W / 2, H * 0.86, H * 0.085, { font: code, weight: 500 });
  }, { curl: 0.03 });
  const slip = place(group(slipOf('Invoice INV-2026-0042', '€2486.56', 'received file')), [-0.86, 0.46, 0.2], [-3, 12, -1.4]);
  slip.children[0].position.set(0, 0, 0);
  const slipRight = place(group(slipOf('Invoice INV-2026-0042', '€2468.56', 'adds up')), [-0.86, 0.46, 0.2], [-3, 12, 0]);
  slipRight.visible = false;
  // a clip stand for the slip
  const stand = group(place(box(0.24, 0.03, 0.14, brass, 0.008), [-0.86, 0.015, 0.18], [0, 12, 0]), place(rod(0.012, 0.28, brass), [-0.86, 0.15, 0.18]), place(box(0.1, 0.035, 0.03, brass, 0.008), [-0.86, 0.265, 0.2], [0, 12, 0]));
  slip.scale.setScalar(1.3); slipRight.scale.setScalar(1.3);

  // ---- the red flag on its post
  const arm = group(
    place(box(0.02, 0.23, 0.02, brass, 0.004), [0, 0.115, 0]),
    place(box(0.17, 0.11, 0.012, red, 0.004), [0.09, 0.17, 0]),
    place(sheet(0.15, 0.09, (c, W, H) => text(c, 'STOP', W / 2, H * 0.54, H * 0.62, { colour: '#fff4e4', weight: 800 }), { kind: 'card', colour: colours.flag }), [0.09, 0.17, 0.0075]),
  );
  place(arm, [0.31, 0.4, -0.3]);
  const flagPost = group(place(rod(0.02, 0.4, iron), [0.31, 0.2, -0.31]), place(ball(0.03, brass), [0.31, 0.4, -0.31]));

  // ---- the wrong card
  const badCard = place(card(0.62, 0.22, (c, W, H) => {
    text(c, "Seller's VAT number", W / 2, H * 0.22, H * 0.16, { font: body });
    text(c, 'BE0123456700', W / 2, H * 0.52, H * 0.27, { font: code, weight: 600 });
    text(c, 'This Belgian VAT number fails its check digits.', W / 2, H * 0.82, H * 0.11, { font: body, weight: 600, colour: '#a82a12' });
  }), [0, 0.215, 0.2], [-14, 0, 0]);
  badCard.visible = false;

  // ---- one ticket in, six formats out
  const ticket = place(card(0.62, 0.24, (c, W, H) => {
    text(c, 'invoice.json', W / 2, H * 0.17, H * 0.14, { font: code });
    text(c, '"quantity": 2,  "unitPrice": 950', W / 2, H * 0.47, H * 0.11, { font: code, weight: 500 });
    text(c, '"quantity": 4,  "unitPrice": 39.99', W / 2, H * 0.66, H * 0.11, { font: code, weight: 500 });
    text(c, 'no total', W / 2, H * 0.87, H * 0.11, { font: body, colour: '#a82a12' });
  }), [0, 0.22, 0.17], [-14, 0, 0]);
  ticket.visible = false;
  const names = [['Peppol BIS', 'Belgium · Nordics'], ['XRechnung', 'Germany'], ['Factur-X', 'France · Germany'], ['eRačun', 'Croatia'], ['CIUS-RO', 'Romania'], ['KSeF FA(3)', 'Poland']];
  const formats = names.map(([n, where], i) => {
    const g = group(
      place(box(0.34, 0.012, 0.25, enamel, 0.004), [0, 0, 0]),
      flat(card(0.31, 0.22, (c, W, H) => {
        text(c, n, W / 2, H * 0.4, H * 0.26, { weight: 800 });
        c.fillStyle = colours.flag; c.fillRect(W * 0.3, H * 0.6, W * 0.4, H * 0.025);
        text(c, where, W / 2, H * 0.77, H * 0.13, { font: body, weight: 600 });
      }), 0, 0.0085, 0),
    );
    g.visible = false;
    return g;
  });
  const received = place(card(0.4, 0.22, (c, W, H) => {
    text(c, 'RECEIVED', W / 2, H * 0.25, H * 0.2, { weight: 800, colour: '#a82a12' });
    text(c, 'UBL · CII · Factur-X PDF', W / 2, H * 0.55, H * 0.12, { font: code });
    text(c, 'lines and totals checked', W / 2, H * 0.78, H * 0.11, { font: body });
  }), [0.0, 0.21, 0.2], [-14, 0, 3]);
  received.visible = false;

  // ---- the road off the bridge and its shut gate
  const road = group(place(box(0.8, 0.02, 0.36, surface('stone', '#444b4d'), 0.004), [1.12, 0.01, 0.1]));
  for (let i = 0; i < 4; i++) road.add(place(box(0.09, 0.004, 0.018, surface('paper', '#e8e2cc'), 0.001), [0.85 + i * 0.19, 0.023, 0.1]));
  const gate = group(
    place(rod(0.028, 0.34, brass), [1.3, 0.17, -0.12]),
    place(rod(0.028, 0.22, brass), [1.3, 0.11, 0.33]),
    place(box(0.035, 0.055, 0.56, surface('lacquer', '#e9e3cc'), 0.008), [1.3, 0.23, 0.12]),
  );
  for (let i = 0; i < 4; i++) gate.add(place(box(0.039, 0.059, 0.065, red, 0.006), [1.3, 0.23, -0.06 + i * 0.13]));
  const gateSign = place(card(0.42, 0.17, (c, W, H) => {
    text(c, 'Peppol network', W / 2, H * 0.34, H * 0.27, { weight: 800 });
    text(c, 'needs a certified Access Point', W / 2, H * 0.72, H * 0.14, { font: body });
  }), [1.3, 0.44, -0.1], [0, -14, 0]);
  gate.add(place(rod(0.008, 0.12, iron), [1.3, 0.35, -0.12]));

  // ---- the day leaf
  const leafDraw = (day, month, year) => (c, W, H) => {
    c.fillStyle = colours.flag; c.fillRect(0, 0, W, H * 0.22);
    text(c, month + ' ' + year, W / 2, H * 0.12, H * 0.12, { colour: '#fff4e4', weight: 800 });
    text(c, day, W / 2, H * 0.6, H * 0.55, { weight: 800 });
  };
  const newLeaf = place(card(0.3, 0.32, leafDraw('1', 'January', '2027'), { curl: 0 }), [0, 0.2, 0.0]);
  const oldLeaf = card(0.3, 0.32, leafDraw('31', 'December', '2026'), { curl: 0.02 });
  const hinge = group(place(oldLeaf, [0, -0.16, 0]));
  place(hinge, [0, 0.36, 0.008]);
  const calendar = group(place(box(0.34, 0.38, 0.04, enamel, 0.01), [0, 0.19, -0.03]), newLeaf, hinge);
  for (const x of [-0.08, 0.08]) calendar.add(place(ring(0.022, 0.004, brass), [x, 0.375, 0.0], [0, 90, 0]));
  place(calendar, [-1.05, 0, -0.1], [-6, 18, 0]);

  kit.add(bridge, line1, line2, slip, slipRight, stand, flagPost, arm, badCard, ticket, ...formats, received, road, gate, gateSign, calendar);

  // ---- the proof: the real page and the real file
  const page = await kit.photo('check.png', 1.6);
  place(page, [0, 0.52, 0]);

  const totals = await kit.text('totals.xml');
  const xml = kit.listing(totals.replace(/ currencyID="EUR"/g, ' currencyID="EUR"'), 1.55, { mark: [5], as: 'sheet', ink: '#1b2a29', ground: '#e9e3cc' });
  place(xml, [0, 0.45, 0]);
  kit.set('proof', page, xml);



  // everything a shot needs to say: which figure, and what is on the table
  const stage = (v = 0, o = {}) => {
    let n = 0;
    for (let i = 0; i < values.length; i++) if (v >= values[i] - 0.01) n = i;
    figures.forEach((f, i) => (f.visible = i === n));
    needle.rotation.z = ((135 - (v / 3000) * 270) * Math.PI) / 180;
    line1.visible = !!o.lines; line2.visible = !!o.lines;
    slip.visible = !!o.slip; slipRight.visible = false; stand.visible = !!o.slip;
    arm.visible = false; flagPost.visible = !!o.post;
    badCard.visible = false; ticket.visible = false; received.visible = false;
    formats.forEach((f) => (f.visible = false));
    road.visible = !!o.road; gate.visible = !!o.road; gateSign.visible = !!o.road;
    calendar.visible = !!o.calendar;
  };
  return { wear, stage, stand, hero: bridge, bridge, plateName, dial, needle, counterBody, figures, values, line1, line2, slip, slipRight, flagPost, arm, badCard, ticket, formats, received, road, gate, gateSign, calendar, hinge, page, xml };
};
