export default async (kit) => {
  const { group, box, rod, surface, place, sheet, cable } = kit;
  const wood = surface('wood', '#4a3424'), body = surface('plastic', '#2b3338', { rough: 0.35 }), dark = surface('plastic', '#0d1012', { rough: 0.6 }),
    steel = surface('steel', '#b9c2c6'), paper = surface('paper', '#f4f2ec'), green = surface('lacquer', '#4cc38a', { rough: 0.3 }), rubber = surface('rubber', '#1e7a52');
  const INK = '#1b1b1d', FADED = '#8d8f91', RED = '#d8361c', GREEN = '#128a4b', WHITE = '#f4f2ec';
  const mono = (c, W, k, bold = 500) => { c.font = `${bold} ${W * k}px ${kit.fonts.code}`; };
  const print = (w, d, draw, o = {}) => { const s = sheet(w, d, draw, { kind: 'paper', colour: WHITE, thick: 0.004, ...o }); s.rotation.x = -Math.PI / 2; return s; };
  const row = (c, W, y, a, b, k = 0.06, col = INK, bold = 500) => { c.fillStyle = col; mono(c, W, k, bold); c.textAlign = 'left'; c.fillText(a, W * 0.07, y); c.textAlign = 'right'; c.fillText(b, W * 0.93, y); c.textAlign = 'left'; };
  const dashes = (c, W, y, col = FADED) => { c.fillStyle = col; for (let x = 0.07; x < 0.92; x += 0.045) c.fillRect(W * x, y, W * 0.025, 4); };
  const teeth = (w) => { const g = group(); for (let i = 0; i < 24; i++) g.add(place(kit.cutout([[-w / 48, 0], [w / 48, 0], [0, 0.028]], 0.004, paper), [-w / 2 + w / 48 + i * w / 24, 0, 0], [90, 0, 0])); return g; };

  // The till printer at the back of the counter. No cable: it works by itself.
  const printer = group(
    place(box(1.34, 0.34, 0.62, body, 0.09), [0, 0.17, 0]),
    place(box(1.18, 0.1, 0.4, body, 0.05), [0, 0.37, -0.06]),
    place(box(1.08, 0.015, 0.07, dark, 0.004), [0, 0.345, 0.22]),
    place(box(1.1, 0.012, 0.025, steel, 0.003), [0, 0.358, 0.265]),
    place(rod(0.035, 0.03, green), [0.52, 0.43, -0.02]),
    place(box(0.2, 0.02, 0.09, steel, 0.006), [-0.42, 0.43, 0.02]),
  );
  place(printer, [0, 0, -1.02]);

  // The strip of paper, in the pieces it comes out in. z runs towards the reader.
  const W = 1.04;
  const head = print(W, 0.46, (c, w, h) => {
    row(c, w, h * 0.24, 'Atelier Lumière BV', '', 0.072, INK, 700);
    row(c, w, h * 0.45, 'INVOICE INV-2026-0042', '', 0.055);
    row(c, w, h * 0.63, 'to Brouwerij De Kroon NV', '', 0.055);
    dashes(c, w, h * 0.8);
  });
  const lines = print(W, 0.34, (c, w, h) => {
    row(c, w, h * 0.34, '2 × workshop 950.00', '1,900.00', 0.046);
    row(c, w, h * 0.67, '4 × books     39.99', '159.96', 0.046);
    dashes(c, w, h * 0.87);
  });
  // The claimed total: grey, and its two middle digits are tiles of their own.
  const claim = print(W, 0.34, (c, w, h) => {
    row(c, w, h * 0.26, 'TO PAY', '', 0.055, FADED);
    mono(c, w, 0.13, 600); c.fillStyle = FADED; c.textAlign = 'center';
    ['€', '2', '4', '', '', '.', '5', '6'].forEach((ch, i) => c.fillText(ch, w * (0.17 + i * 0.095), h * 0.78));
  });
  const tile = (ch) => {
    const face = (col) => { const s = sheet(0.092, 0.15, (c, w, h) => { c.fillStyle = col; c.font = `600 ${w * 1.4}px ${kit.fonts.code}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, w / 2, h * 0.55); }, { kind: 'card', colour: WHITE, thick: 0.002 }); s.rotation.x = -Math.PI / 2; return s; };
    const grey = face(FADED), red = face(RED); red.visible = false;
    return Object.assign(group(grey, red), { grey, red });
  };
  const eight = tile('8'), six = tile('6');
  const dx = (i) => W * (0.17 + i * 0.095 - 0.5);
  const tileZ = 0.047;
  place(eight, [dx(3), 0.014, tileZ]); place(six, [dx(4), 0.014, tileZ]);
  const tear = teeth(W); place(tear, [0, 0.004, -0.17]); tear.visible = false;
  const claimed = group(claim, eight, six, tear);

  const total = print(W, 0.42, (c, w, h) => {
    row(c, w, h * 0.2, 'ADDED UP AGAIN', '', 0.055, INK, 700);
    row(c, w, h * 0.4, 'VAT 399.00 + 9.60', '408.60', 0.05);
    dashes(c, w, h * 0.49, INK);
    mono(c, w, 0.13, 700); c.fillStyle = INK; c.textAlign = 'center';
    ['€', '2', '4', '6', '8', '.', '5', '6'].forEach((ch, i) => c.fillText(ch, w * (0.17 + i * 0.095), h * 0.83));
  });
  const nameSlip = print(W, 0.24, (c, w, h) => { c.fillStyle = INK; c.textAlign = 'center'; mono(c, w, 0.09, 700); c.fillText('eu-einvoice', w / 2, h * 0.5); mono(c, w, 0.042); c.fillText('adds every line again', w / 2, h * 0.82); });
  const peppol = print(W, 0.22, (c, w, h) => { c.fillStyle = '#0a5cc2'; c.fillRect(0, 0, w, h * 0.1); row(c, w, h * 0.52, 'PEPPOL INVOICE', '✓', 0.072, INK, 700); row(c, w, h * 0.82, '…peppol.eu:2017:poacc:billing:3.0', '', 0.038); });
  const diff = sheet(0.5, 0.2, (c, w, h) => { c.fillStyle = WHITE; c.font = `700 ${w * 0.19}px ${kit.fonts.code}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€18.00', w / 2, h * 0.55); }, { kind: 'card', colour: '#c8341d', thick: 0.012 });
  diff.rotation.x = -Math.PI / 2; diff.visible = false;
  const okTick = group(place(rod(0.075, 0.016, green), [0, 0.008, 0]), place(box(0.03, 0.006, 0.018, paper, 0.002), [-0.026, 0.019, 0.006], [0, -45, 0]), place(box(0.072, 0.006, 0.018, paper, 0.002), [0.014, 0.019, -0.006], [0, 45, 0]));

  // Where each piece lies.
  const Z = { head: -0.47, lines: -0.07, claim: 0.27, total: 0.67, name: 0.59, peppol: 1.0 };
  place(head, [0, 0.008, Z.head]); place(lines, [0, 0.009, Z.lines]); claimed.position.set(0, 0.012, Z.claim);
  place(total, [0, 0.011, Z.total]); place(nameSlip, [0, 0.01, Z.name]); place(peppol, [0, 0.012, Z.peppol]);
  place(diff, [-0.82, 0.03, 0.56]); place(okTick, [0.47, 0.02, 0.4]);
  const lead = print(W, 0.04, () => {}); place(lead, [0, 0.008, -0.72]);
  const rise = place(box(W, 0.004, 0.14, paper, 0.001), [0, 0.19, -0.755], [70, 0, 0]);
  [total, nameSlip, peppol, okTick].forEach((s) => { s.visible = false; });
  claimed.visible = false; lines.visible = false;
  const roll = place(rod(0.11, 1.02, paper), [0, 0.5, -1.14], [0, 0, 90]);
  const core = surface('card', '#8a6a48');
  const ends = [-0.512, 0.512].map((x) => group(place(rod(0.045, 0.012, core), [x, 0.5, -1.14], [0, 0, 90]), place(rod(0.022, 0.016, dark), [x, 0.5, -1.14], [0, 0, 90]), place(box(0.035, 0.36, 0.06, body, 0.01), [x * 1.09, 0.38, -1.14])));
  const cutter = group(); for (let i = 0; i < 40; i++) cutter.add(place(kit.cutout([[-0.0135, 0], [0.0135, 0], [0, 0.028]], 0.006, steel), [-0.53 + i * 0.027, 0.362, -0.755]));
  const key = group(place(box(0.13, 0.05, 0.09, steel, 0.02), [-0.5, 0.36, -0.76]), place(box(0.11, 0.008, 0.003, dark), [0.3, 0.2, -0.708]), place(box(0.11, 0.008, 0.003, dark), [0.3, 0.16, -0.708]), place(box(0.11, 0.008, 0.003, dark), [0.3, 0.12, -0.708]));
  const hero = group(...ends, cutter, key, printer, roll, rise, lead, head, lines, total, nameSlip, peppol, claimed, okTick);

  // Six strips for six formats. One colour each, the same in every scene.
  const KINDS = [
    ['Peppol', '#4c8dff', ['peppol.eu:2017', 'poacc:billing:3.0'], 'OpenPeppol'],
    ['XRechnung', '#f2b33d', ['urn:xeinkauf.de:', 'xrechnung_3.0'], 'KoSIT rules'],
    ['Factur-X', '#b78bff', ['PDF/A-3 page', 'factur-x.xml inside'], 'Mustang'],
    ['eRačun', '#ff7d6b', ['urn:mfin.gov.hr:', 'cius-2025:1.0'], 'Tax office'],
    ['CIUS-RO', '#46c6c9', ['efactura.mfinante', '.ro:CIUS-RO:1.0.1'], 'ANAF rules'],
    ['KSeF', '#d6d66a', ['crd.gov.pl/wzor/', '2025/06/25/13775'], 'FA(3) schema'],
  ];
  const WHERE = [['Belgium', 'Nordics'], ['Germany'], ['France', 'Germany'], ['Croatia'], ['Romania'], ['Poland']];
  const strips = KINDS.map(([name, col, id], n) => {
    const where = WHERE[n];
    const s = print(0.56, 1.36, (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h * 0.045);
      c.fillStyle = INK; c.textAlign = 'center';
      c.font = `700 ${w * 0.2}px ${kit.fonts.head}`; c.fillText(name, w / 2, h * 0.14, w * 0.94);
      c.font = `700 ${w * 0.094}px ${kit.fonts.code}`; id.forEach((l, i) => c.fillText(l, w / 2, h * (0.23 + i * 0.05), w * 0.94));
      dashes(c, w, h * 0.32);
      c.fillStyle = INK; c.textAlign = 'center'; c.font = `700 ${w * 0.19}px ${kit.fonts.head}`; where.forEach((l, i) => c.fillText(l, w / 2, h * (0.46 + i * 0.09), w * 0.9));
    }, { curl: 0.01 });
    s.visible = false; return s;
  });
  // Factur-X is a page you can read with its data file lying under it.
  const xml = print(0.56, 0.4, (c, w, h) => { c.fillStyle = '#6b4bb5'; mono(c, w, 0.075, 600); ['<rsm:CrossIndustry', 'Invoice …>', ' 2468.56'].forEach((l, i) => c.fillText(l, w * 0.07, h * (0.45 + i * 0.2))); });
  xml.visible = false;
  const spot = (i) => [(i - 2.5) * 0.62, 0.02 + i * 0.001, 0.5];
  const marks = KINDS.map(([, , , who], i) => {
    const m = sheet(0.52, 0.3, (c, w, h) => { c.strokeStyle = GREEN; c.lineWidth = w * 0.025; c.strokeRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88); c.fillStyle = GREEN; c.textAlign = 'center'; c.font = `700 ${w * 0.17}px ${kit.fonts.head}`; c.fillText('✓ TESTED', w / 2, h * 0.45); c.font = `600 ${w * 0.082}px ${kit.fonts.code}`; c.fillText(who, w / 2, h * 0.76); }, { kind: 'paper', colour: '#e3f4ea', thick: 0.002 });
    m.rotation.set(-Math.PI / 2, 0, (i % 2 ? 1 : -1) * 0.05); m.position.set(spot(i)[0], 0.035, 0.98); m.visible = false; return m;
  });
  const stamp = group(place(box(0.46, 0.07, 0.24, rubber, 0.02), [0, 0.035, 0]), place(box(0.5, 0.07, 0.28, wood, 0.03), [0, 0.1, 0]), place(rod(0.05, 0.24, wood), [0, 0.25, 0]), place(kit.ball(0.085, wood), [0, 0.4, 0]));
  stamp.visible = false;

  const padA = await kit.tablet(['wrong-total.png'], 1.6), padB = await kit.tablet(['work-empty.png', 'work-ready.png'], 1.6);
  place(padA, [2.3, 0.035, 0.1], [-90, 0, 0]); place(padB, [2.3, 0.035, 0.1], [-90, 0, 0]);
  padA.visible = false; padB.visible = false;

  // The parts of the real screens that matter, lifted off as cards.
  const card = async (file, width, crop, x, z) => { const s = await kit.photo(file, width, { crop }); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.1, z); s.visible = false; return s; };
  const fault = await card('wrong-total.png', 1.2, [2460, 450, 1320, 640], 2.3, 0.1);
  const priceEmpty = await card('work-empty.png', 1.0, [880, 620, 1500, 520], 2.3, -0.12), priceTyped = await card('work-ready.png', 1.0, [880, 620, 1500, 520], 2.3, -0.12);
  const payEmpty = await card('work-empty.png', 0.84, [2500, 40, 1280, 440], 2.3, 0.33), payDone = await card('work-ready.png', 0.84, [2500, 40, 1280, 440], 2.3, 0.33);
  const table = place(box(14, 0.16, 9, wood, 0.03), [0, -0.08, 0]);
  // A pencil and two coins, left where Lea works.
  const pencil = group(place(rod(0.028, 0.8, surface('lacquer', '#3a4a52')), [0, 0.028, 0], [0, 0, 90]), place(rod(0.028, 0.09, surface('wood', '#c99b6a'), 0.004), [-0.445, 0.028, 0], [0, 0, 90]));
  place(pencil, [-1.3, 0, 0.1], [0, 68, 0]);
  const brass = surface('brass'); const coins = [place(rod(0.09, 0.025, brass), [-0.82, 0.013, -0.5]), place(rod(0.075, 0.022, brass), [-0.98, 0.012, -0.34])];
  kit.set('desk', hero, diff, ...strips, xml, ...marks, stamp, padA, padB, fault, priceEmpty, priceTyped, payEmpty, payDone, pencil, ...coins, table);
  // What lies on the counter in a scene: every shot starts here.
  const lay = (...on) => { [head, lines, claimed, total, nameSlip, peppol, diff, okTick, tear, padA, padB, fault, priceEmpty, priceTyped, payEmpty, payDone, stamp, xml, ...strips, ...marks].forEach((o) => { o.visible = on.includes(o); }); };
  // The machine itself can be taken out of a picture; its paper stays.
  const machine = (on) => { hero.children.filter((o) => ![head, lines, claimed, total, nameSlip, peppol, okTick].includes(o)).forEach((o) => { o.visible = on; }); };
  return { machine, lay, fault, priceEmpty, priceTyped, payEmpty, payDone, hero, printer, head, lines, claimed, eight, six, tear, total, nameSlip, peppol, diff, okTick, strips, xml, marks, stamp, spot, padA, padB, pencil, coins, dx, tileZ, Z,
    place: { set: 'desk', thing: hero, light: { from: 'lamp', exposure: 0.85, key: { colour: '#fff4e6' } }, room: { kind: 'table', colour: '#111a1e', surface: 'wood', wall: '#0b1114' } },
    css: `.t{position:absolute;left:100px;top:110px;width:640px}.s{position:absolute;left:100px;bottom:64px;width:900px;color:var(--quiet)}.top{position:absolute;left:0;right:0;top:64px;text-align:center}.bottom{position:absolute;left:0;right:0;bottom:120px;text-align:center}.t{line-height:1.15}[data-voice]{position:absolute;left:100px;bottom:170px;width:600px}[data-voice].wide{left:360px;width:1200px;bottom:50px;text-align:center}[data-voice].wide.low{bottom:28px}.end+[data-voice]{bottom:90px}.end{position:absolute;left:110px;top:210px;width:800px}.end svg{width:130px;height:130px}.end .display{margin:26px 0 8px}.end .code{margin-top:28px;font-size:25px;white-space:nowrap}.end .line{width:820px;font-size:36px}.num{position:absolute;left:0;right:0;top:168px;text-align:center;color:var(--quiet);line-height:1;font-size:58px}` };
};
