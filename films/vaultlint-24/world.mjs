export default async (kit) => {
  const { group, box, rod, ball, ring, turned, cable, surface, sheet, letters, place, light } = kit;
  const PAPER = '#b9c7bb', INK = '#17241f', RED = '#b92f1f', GREEN = '#137a48';
  const wood = surface('wood', '#3a261a', { rough: 0.5 }), brass = surface('brass', '#b08d4a', { rough: 0.3 }), leather = surface('leather', '#123a33', { rough: 0.7 });
  const dark = surface('lacquer', '#14100d', { rough: 0.3 }), gold = surface('gold', '#d4ab55', { rough: 0.28 }), rubber = surface('rubber', '#1a1a1a');
  const flat = (g, x, y, z, turn = 0) => { g.rotation.x = -Math.PI / 2; const o = group(g); o.position.set(x, y, z); o.rotation.y = turn * Math.PI / 180; return o; };
  const at = (thing, x, y, z = 0) => { thing.position.set(x, y, z); return thing; };
  const text = (c, s, x, y, size, font, colour = INK, weight = 600) => { c.fillStyle = colour; c.font = `${weight} ${size}px ${font}`; c.fillText(s, x, y); };
  const H = kit.fonts.head, C = kit.fonts.code, B = kit.fonts.body;

  // The slip: an upper and a lower piece that can part where the check is missing.
  const top = sheet(2.1, 0.86, (c, W, h) => {
    c.strokeStyle = '#7d9c8c'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.16; c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, i * h / 25 + Math.sin(x / 60 + i) * 6); c.stroke(); } c.globalAlpha = 1;
    text(c, 'WITHDRAWAL SLIP', W * 0.04, h * 0.14, h * 0.11, H, INK, 700);
    text(c, 'Vault.sol', W * 0.79, h * 0.13, h * 0.07, C);
    [['AMOUNT', 'assets', 0.04], ['PAY TO', 'receiver', 0.36], ['FROM THE ACCOUNT OF', 'owner', 0.68]].forEach(([a, b, x]) => {
      text(c, a, W * x, h * 0.28, h * 0.055, B, INK, 700); c.fillStyle = INK; c.fillRect(W * x, h * 0.47, W * 0.28, 4); text(c, b, W * x, h * 0.55, h * 0.055, C, '#4d6a5d', 500); });
    text(c, '14  function withdraw(assets, receiver, owner)', W * 0.04, h * 0.76, h * 0.072, C);
    text(c, '15    shares = previewWithdraw(assets);', W * 0.04, h * 0.91, h * 0.072, C);
  }, { colour: PAPER, thick: 0.012 });
  const bottom = sheet(2.1, 0.42, (c, W, h) => {
    text(c, '16    _burn(owner, shares);', W * 0.04, h * 0.32, h * 0.147, C);
    text(c, '17    safeTransfer(receiver, assets);', W * 0.04, h * 0.62, h * 0.147, C);
    text(c, '18  }', W * 0.04, h * 0.9, h * 0.147, C); text(c, 'OWNER SIGNS', W * 0.56, h * 0.9, h * 0.11, B, INK, 700); c.fillStyle = INK; c.fillRect(W * 0.72, h * 0.91, W * 0.24, 3);
  }, { colour: PAPER, thick: 0.012, curl: 0.03 });
  at(top, 0.28, 0.21); at(bottom, 0.28, -0.43);
  const stub = sheet(0.5, 1.28, (c, W, h) => {
    text(c, 'STUB', W * 0.14, h * 0.1, W * 0.2, H, INK, 700); text(c, 'ERC-4626', W * 0.14, h * 0.18, W * 0.13, C); text(c, 'vault', W * 0.14, h * 0.24, W * 0.13, C);
    for (let i = 0; i < 9; i++) { c.fillStyle = '#9db5a7'; c.fillRect(W * 0.14, h * (0.34 + i * 0.065), W * 0.66, 3); }
  }, { colour: '#a9bbae', thick: 0.012 });
  at(stub, -1.02, 0);
  const holes = group(...Array.from({ length: 24 }, (_, i) => at(rod(0.012, 0.004, dark), -0.765, -0.61 + i * 0.053, 0.008)));
  holes.children.forEach((h) => (h.rotation.x = Math.PI / 2));
  const glow = at(box(2.04, 0.2, 0.004, light('#ff4a2e', 1.3), 0.002), 0.28, -0.31, -0.004); glow.visible = false;
  const patch = sheet(2.02, 0.17, (c, W, h) => { c.fillStyle = GREEN; c.fillRect(0, 0, W * 0.014, h); text(c, '+ if (msg.sender != owner) _spendAllowance(owner, msg.sender, shares);', W * 0.025, h * 0.64, h * 0.27, C, '#0d5c35', 700); }, { colour: '#d6d3c6', thick: 0.008 });
  at(patch, 2.8, -0.3, 0.02); patch.visible = false;
  // What a stranger writes in the blanks.
  const written = [['all of it', -0.4], ['a stranger', 0.27], ['Sam', 0.94]].map(([s, x]) => { const w = sheet(0.54, 0.13, (c, W, h) => text(c, s, W * 0.03, h * 0.78, h * 0.62, C, '#1c3fa8', 700), { colour: PAPER, thick: 0.002 }); at(w, x, 0.3, 0.012); w.visible = false; return w; });
  const stampMark = (word, colour, w) => { const m = surface('lacquer', colour, { rough: 0.4 }); const g = group(at(box(w, 0.025, 0.008, m), 0, 0.11), at(box(w, 0.025, 0.008, m), 0, -0.11), at(box(0.025, 0.245, 0.008, m), -w / 2, 0), at(box(0.025, 0.245, 0.008, m), w / 2, 0), at(letters(word, 0.14, m, { weight: 700, thick: 0.008 }), 0, 0)); g.position.set(0.52, 0.52, 0.03); g.rotation.z = 0.12; g.visible = false; return g; };
  const paid = stampMark('PAID', RED, 0.55), asked = stampMark('ASKED', GREEN, 0.68);
  const band = at(box(2.1, 0.035, 0.006, light('#ffe6ac', 1.6), 0.002), 0.28, 0.6, 0.05); band.visible = false;
  const slipFlat = group(stub, holes, glow, top, bottom, patch, ...written, paid, asked, band);
  const hero = flat(slipFlat, 0, 0.04, 0, 4);

  const blotter = at(box(3.5, 0.025, 2.1, leather, 0.01), 0, 0.012, 0);
  const corners = [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]].map(([x, z]) => at(box(0.22, 0.04, 0.22, brass, 0.01), x, 0.015, z));
  const table = at(box(30, 0.16, 14, wood, 0.03), -1, -0.085, 0);
  // The desk lamp.
  const lamp = group(at(turned([[0, 0.001], [0, 0.26], [0.05, 0.24], [0.08, 0.07], [0.12, 0.04]], brass), -1.9, 0, -1.15), cable([[-1.9, 0.08, -1.15], [-1.95, 1.0, -1.25], [-1.25, 1.35, -1.0]], 0.025, brass), at(turned([[0, 0.3], [0.14, 0.24], [0.24, 0.1], [0.28, 0.03]], brass), -1.2, 1.12, -0.95), at(ball(0.07, light('#ffe2a0', 1.5)), -1.2, 1.14, -0.95));
  const bulb = kit.lamp([-1.1, 1.0, -0.7], '#ffd9a0', 0.5, 0.2);
  // Sam's coins.
  const coins = group(...Array.from({ length: 21 }, (_, i) => at(rod(0.11, 0.028, gold), (i % 3) * 0.24 + kit.chance(i) * 0.015, 0.045 + Math.floor(i / 3) * 0.03, (i % 3 === 1 ? 0.1 : 0) + kit.chance(i, 2) * 0.015)));
  coins.position.set(1.95, 0, -0.35);
  // The rubber stamp that pays.
  const tool = group(at(box(0.6, 0.06, 0.26, rubber, 0.015), 0, 0.03, 0), at(box(0.64, 0.09, 0.3, wood, 0.03), 0, 0.1, 0), at(turned([[0, 0.1], [0.08, 0.05], [0.24, 0.06], [0.32, 0.11], [0.4, 0.07], [0.43, 0.001]], wood), 0, 0.14, 0), at(ring(0.075, 0.012, brass), 0, 0.2, 0));
  tool.children[3].rotation.x = Math.PI / 2; tool.position.set(2.25, 0, 0.6);
  const pen = group(at(rod(0.035, 1.0, dark), 0, 0, 0), at(rod(0.037, 0.06, brass), 0, 0.2, 0), at(rod(0.006, 0.14, brass, 0.03), 0, -0.57, 0));
  pen.rotation.set(0, 0, Math.PI / 2 + 0.0); const penHolder = group(pen); penHolder.position.set(-0.3, 0.06, 1.0); penHolder.rotation.y = 0.05;

  // The real report, before and after, printed large, and one finding of it alone.
  const report = await kit.photo('issue@5x.png', 1.75, { crop: [0, 0, 1500, 264] });
  const done = await kit.photo('clean@5x.png', 1.25, { crop: [0, 0, 1100, 264] });
  const detail = await kit.photo('finding-near@4x.png', 2.2, { crop: [150, 290, 2250, 1300] });
  place(report, [3.6, 0.012, 0.1], [-90, 0, 0]); place(done, [3.6, 0.016, 0.1], [-90, 0, 0]); done.visible = false;
  place(detail, [6.6, 0.01, 0.1], [-90, 0, 0]);

  // Everything it reaches: more slips of the same paper.
  const KINDS = [['DEPLOYED', '#2f7fd1', ['vaultlint audit', '  --address 0x317a…', 'from its verified', 'source']], ['CI', '#8a5cd6', ['uses:', ' …/vaultlint', 'only-changed: true', 'on every change']], ['PATCH', GREEN, ['+ function', '+ _decimalsOffset()', '+   return 6;', 'some findings']], ['TESTS', '#c9801c', ['vaultlint', '  invariants', 'forge test', 'Foundry']], ['VAULTS', '#b9436f', ['ERC-4626', 'ERC-7540', 'Zama fhEVM', '']]];
  const kinds = KINDS.map(([name, colour, lines], i) => { const s = sheet(0.92, 1.1, (c, W, h) => { c.fillStyle = colour; c.fillRect(0, 0, W, h * 0.07); text(c, name, W * 0.07, h * 0.24, W * 0.15, H, INK, 700); lines.forEach((l, k) => text(c, l, W * 0.07, h * (0.41 + k * 0.13), W * 0.074, C, INK, 500)); c.fillStyle = '#9db5a7'; c.fillRect(W * 0.07, h * 0.91, W * 0.86, 4); }, { colour: PAPER, thick: 0.01 }); s.rotation.x = -Math.PI / 2; const o = group(s); o.position.set(i * 1.05 - 2.1, 0.03, 2.6); o.visible = false; return o; });

  // Twenty eight robbed vaults: 22 get a green stamp, 6 stay blank.
  const stubs = [], seals = [];
  for (let i = 0; i < 28; i++) {
    const x = -10 + (i % 7) * 0.62, z = -0.9 + Math.floor(i / 7) * 0.5;
    const s = sheet(0.54, 0.4, (c, W, h) => { text(c, 'ROBBED VAULT', W * 0.08, h * 0.24, h * 0.13, H, INK, 700); text(c, `no. ${i + 1}`, W * 0.08, h * 0.45, h * 0.13, C); }, { colour: PAPER, thick: 0.008 });
    s.rotation.x = -Math.PI / 2; const o = group(s); o.position.set(x, 0.02, z); o.rotation.y = (kit.chance(i) - 0.5) * 0.08; stubs.push(o);
    if (i < 22) { const g = surface('lacquer', '#23a064', { rough: 0.35 }); const seal = group(ring(0.085, 0.016, g), at(box(0.09, 0.025, 0.006, g), -0.025, -0.018), at(box(0.13, 0.025, 0.006, g), 0.035, 0.008)); seal.children[1].rotation.z = -0.8; seal.children[2].rotation.z = 0.75; const f = flat(seal, x + 0.13, 0.045, z + 0.07); f.visible = false; seals.push(f); }
  }

  // One state of the slip, used by every shot: filled blanks, the gap, the typed line, the stamps.
  const pose = ({ filled = 0, gap = 0, line = 0, pay = false, ask = false } = {}) => {
    written.forEach((w, i) => { w.visible = filled > i; });
    bottom.position.y = -0.43 - 0.2 * gap; glow.visible = gap > 0.02 && line < 1; glow.scale.y = Math.max(0.01, gap); glow.position.y = -0.22 - 0.1 * gap;
    patch.visible = line > 0; patch.position.x = 0.28 + 2.6 * (1 - line); patch.position.y = -0.32;
    paid.visible = pay; asked.visible = ask;
  };
  kit.set('counter', table, blotter, ...corners, hero, lamp, coins, tool, penHolder, report, done, detail, ...kinds, ...stubs, ...seals);
  return { pose, hero, slipFlat, top, bottom, glow, patch, written, paid, asked, band, lamp, bulb, coins, tool, pen: penHolder, blotter, report, done, detail, kinds, stubs, seals, table,
    place: { set: 'counter', thing: hero, light: { from: 'lamp', exposure: 0.72 }, room: { kind: 'table', colour: '#0c1c1a', surface: 'wood' } },
    css: `.t{position:absolute;left:110px;top:80px;width:1100px;color:#f2f4ee} .say{position:absolute;left:260px;right:260px;bottom:44px;text-align:center;color:#f2f4ee;font:450 44px var(--body)}` };
};
