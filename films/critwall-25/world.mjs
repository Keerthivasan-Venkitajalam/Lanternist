export default async (kit) => {
  const { group, box, rod, ball, surface, place, sheet, cable, many } = kit;
  const brass = surface('brass', '#d1a852', { rough: 0.3 }), oak = surface('wood', '#8a623c'), slate = surface('plastic', '#2b2f36', { rough: 0.5 });
  const INK = '#16181c', RED = '#c92a1b', GREEN = '#1c6b43', SLIP = '#f8f8f4', TAPE = '#f2d24b';
  const head = kit.fonts.head, body = kit.fonts.body, code = kit.fonts.code;

  // The wall: one long cork board, speckled, in an oak frame.
  // The wall: plain cork-coloured board. No printed speckle: it read as detail and as print behind the headlines.
  const cork = box(36, 7, 0.06, surface('felt', '#d6b48f', { rough: 0.95, bump: 0.15 }), 0.01);
  place(cork, [1, 2, -0.08]);
  const rail = place(box(36.4, 0.14, 0.14, oak, 0.03), [1, 0.02, -0.02]);

  const pin = (x, y, z = 0.04, m = brass) => group(place(ball(0.022, m), [x, y, z + 0.012]), place(rod(0.009, 0.04, m), [x, y, z - 0.01], [90, 0, 0]));
  const card = (w, h, draw, colour = SLIP, opt = {}) => sheet(w, h, draw, { kind: 'card', colour, thick: 0.008, ...opt });
  const lines = (c, W, H, rows) => rows.forEach(([t, y, size, font, col, weight]) => { c.fillStyle = col || INK; c.font = `${weight || 600} ${H * size}px ${font || body}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H * y); });

  // The hero: the club's page on a stiff matte sheet with a white margin, four brass pins, one corner lifting.
  // The page as critwall sees it, before and after the one colour: two real photographs of it, printed.
  // The page keeps its own colours, as the browser draws them: the whole film turns on one shade of grey, and a lamp must not change it.
  const printed = async (name) => kit.screen(1.9, 1.1875, await kit.asset(name), { frame: surface('card', '#ffffff'), edge: 0.004, power: 0.9 });
  const margin = card(2.02, 1.31, () => {}, '#ffffff', { curl: 0.015 });
  place(margin, [0, 0, -0.012]);
  const PX = 1.9 / 1280, at = (x, y) => [x * PX - 0.95, 0.59375 - y * PX];
  const old = await printed('club.png'), fresh = await printed('club-fixed.png');
  const [lx, ly] = at(65 + 288, 282 + 39);
  place(old, [0, 0, 0.004]); place(fresh, [0, 0, 0.006]); fresh.visible = false;
  // A red grease pencil ring round the welcome line, drawn piece by piece.
  const ringPts = Array.from({ length: 49 }, (_, i) => { const a = 2.6 + (i / 44) * Math.PI * 2; return [lx + Math.cos(a) * 0.47 * (1 + 0.02 * Math.sin(i)), ly + Math.sin(a) * 0.095 + (i > 44 ? 0.012 : 0), 0.022]; });
  const ring = Array.from({ length: 24 }, (_, i) => cable(ringPts.slice(i * 2, i * 2 + 3), 0.0075, surface('wax', RED, { rough: 0.45 })));
  const pins = [pin(-0.97, 0.62), pin(0.97, 0.62), pin(-0.97, -0.62), pin(0.97, -0.62)];
  const tape = place(card(0.26, 0.085, () => {}, '#e6d9a8', { curl: 0.06 }), [0.04, 0.655, 0.018], [0, 0, -4]);
  const flap = place(kit.cutout([[0, 0], [0.13, 0], [0.13, 0.11]], 0.006, surface('paper', '#e4e2da')), [0.882, -0.66, 0.03], [8, -14, 0]);
  const hero = group(margin, old, fresh, ...ring, ...pins, tape, flap);
  place(hero, [0, 1.75, 0]);
  const tag = place(card(0.62, 0.17, (c, W, H) => lines(c, W, H, [['Sam · rowing club', 0.52, 0.42, head]]), TAPE), [-0.66, 2.5, 0.02], [0, 0, -3]);

  // Four grease pencils in an oak tray.
  const pencil = (col) => { const m = surface('lacquer', col, { rough: 0.3 }); return group(place(rod(0.034, 0.34, m), [0, 0, 0], [0, 0, 90]), place(rod(0.034, 0.09, surface('wood', '#e3c49a'), 0.008), [0.215, 0, 0], [0, 0, -90]), place(rod(0.01, 0.03, m, 0.002), [0.272, 0, 0], [0, 0, -90]), place(rod(0.036, 0.04, brass), [-0.19, 0, 0], [0, 0, 90])); };
  const pencils = ['#2458a8', '#222429', RED, GREEN].map((c, i) => place(pencil(c), [-0.75 + i * 0.5, 0.9, 0.09]));
  const tray = group(place(box(2.1, 0.035, 0.18, oak, 0.01), [0.02, 0.848, 0.07]), place(box(2.1, 0.06, 0.02, oak, 0.006), [0.02, 0.87, 0.165]));

  // Slips. Opinions have no pin and no number; a measured one has both.
  const opinion = (text) => card(0.52, 0.3, (c, W, H) => lines(c, W, H, [[text, 0.5, 0.21, kit.fonts.head, INK, 500]]), TAPE);
  const opinions = [['“Looks fine to me”', -1.42, 1.2, -6], ['“A bit busy?”', -1.45, 2.2, 5], ['“Nice boat!”', 1.45, 2.22, -4], ['“Feels dark”', 1.46, 1.68, 6], ['“I like it”', -1.45, 1.7, -3]].map(([t, x, y, turn]) => { const s = opinion(t); place(s, [x, y, 0.03], [0, 0, turn]); s.userData = { home: [x, y], turn }; return s; });
  const measured = [['2.89 : 1', 'needs 4.5 : 1', 1.46, 1.14, 3], ['no alt text', 'on the picture', -1.47, 2.68 - 0.02, -3], ['link to #trial', 'nothing there', 1.47, 2.7, 4]].map(([a, b, x, y, turn]) => {
    const s = card(0.54, 0.34, (c, W, H) => { c.fillStyle = RED; c.fillRect(0, 0, W, H * 0.09); lines(c, W, H, [[a, 0.42, a.length > 9 ? 0.15 : 0.25, code, INK, 700], [b, 0.74, 0.17, body]]); });
    const g = group(s, pin(0, 0.13)); place(g, [x, y, 0.03], [0, 0, turn]); return g;
  });

  // The slip that survives, alone on an empty stretch of wall, as large as the picture.
  const big = await kit.photo('measured@6x.png', 1.6);
  const bigBack = place(card(1.74, 1.6 * 1038 / 2625 + 0.14, () => {}, '#f9fafb'), [0, 0, -0.012]);
  const bigNote = group(bigBack, big, pin(-0.83, 0.34), pin(0.83, 0.34));
  place(bigNote, [13.5, 1.8, 0.03], [0, 0, -0.6]);

  // The old colour struck out, the new one written under the page.
  const swatch = card(1.04, 0.22, (c, W, H) => { c.fillStyle = '#54647a'; c.fillRect(W * 0.04, H * 0.2, H * 0.6, H * 0.6); c.fillStyle = '#768395'; c.fillRect(W * 0.54, H * 0.2, H * 0.6, H * 0.6); c.font = `700 ${H * 0.27}px ${code}`; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('#54647a', W * 0.19, H * 0.53); c.fillText('#768395', W * 0.69, H * 0.53); c.strokeStyle = RED; c.lineWidth = H * 0.06; c.beginPath(); c.moveTo(W * 0.19, H * 0.6); c.lineTo(W * 0.45, H * 0.42); c.stroke(); });
  place(swatch, [0.35, 0.94, 0.03], [0, 0, 1]); swatch.visible = false;

  // The program itself, hung on the wall.
  const pad = await kit.tablet(['report.png', 'again.png'], 1.7);
  place(pad, [2.7, 1.75, 0.04]);
  // The whole first list: sixteen numbered slips, three red.
  const names = ['Nav too faint', 'Welcome faint', 'No alt text', 'Button faint', 'Dead link', 'No autofill', 'No label', '3× “Read more”', 'No table heads', 'Tiny text', 'Vague link', 'Twin colours', 'Heading skipped', 'Wrong keyboard', 'No <main>', 'Rival buttons'];
  const slips = names.map((name, i) => {
    const col = i < 3 ? RED : i < 9 ? '#d98a1f' : '#7b828c';
    const s = card(0.42, 0.25, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H * 0.16); lines(c, W, H, [[String(i + 1), 0.43, 0.3, head, col, 700], [name, 0.77, 0.17, body]]); });
    const row = i < 3 ? 0 : i < 9 ? 1 : 2, k = i < 3 ? i : i < 9 ? i - 3 : i - 9, n = [3, 6, 7][row];
    const x = 2.7 + (k - (n - 1) / 2) * 0.46, y = [1.0 - 0.02, 0.68, 0.38][row] - 0.02;
    place(s, [x, y, 0.035], [0, 0, (kit.chance(i, 7) - 0.5) * 6]); s.userData.home = [x, y]; return s;
  });
  const done = place(card(0.15, 0.15, (c, W, H) => { c.strokeStyle = GREEN; c.lineWidth = W * 0.14; c.beginPath(); c.moveTo(W * 0.18, H * 0.55); c.lineTo(W * 0.42, H * 0.78); c.lineTo(W * 0.84, H * 0.22); c.stroke(); }), [slips[1].userData.home[0] + 0.15, slips[1].userData.home[1] + 0.09, 0.055]);

  // The test: two sheets of 142 boxes each.
  const tally = (name, n, col) => { const s = card(1.25, 1.35, (c, W, H) => {
    lines(c, W, H, [[name, 0.09, 0.075, head, INK, 700], [`${n} of 142`, 0.2, 0.1, code, col, 700]]);
    for (let i = 0; i < 142; i++) { const x = W * 0.07 + (i % 12) * W * 0.0725, y = H * 0.29 + Math.floor(i / 12) * H * 0.055; c.fillStyle = i < n ? col : '#dcdcd6'; c.fillRect(x, y, W * 0.055, H * 0.04); }
  }); return group(s, pin(0, 0.62)); };
  const ours = place(tally('critwall', 52, GREEN), [-9.7, 1.7, 0.03], [0, 0, -1.5]), theirs = place(tally('axe-core', 35, '#3c4a63'), [-8.3, 1.7, 0.03], [0, 0, 1.5]);

  const mark = kit.logo(await kit.text('icon.svg'), 0.34, 0.05);
  place(mark, [-1.6, 1.75, 0.08]); mark.visible = false;

  kit.set('wall', cork, rail, hero, tag, tray, ...pencils, ...opinions, ...measured, bigNote, swatch, pad, ...slips, done, ours, theirs, mark);
  return { hero, ring, old, fresh, pins, tag, pencils, tray, opinions, measured, bigNote, swatch, pad, slips, done, ours, theirs, mark,
    place: { set: 'wall', thing: hero, light: 'studio', room: { kind: 'cove', colour: '#c9a47c' } } };
};
