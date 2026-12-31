export default async (kit) => {
  const { group, box, rod, surface, place, sheet, cutout } = kit;
  const brass = surface('brass', '#b8955a', { rough: 0.3 }), grey = surface('plastic', '#8d8f8c', { rough: 0.45 }),
    dark = surface('plastic', '#2b2a28', { rough: 0.5 }), steel = surface('steel', '#c9cbcc', { rough: 0.25 }),
    wood = surface('wood', '#5a3d28'), thermal = surface('paper', '#f3f1ea');
  const INK = '#1d1b18', BLUE = '#2a6fd0', RED = '#c2442f';
  const D = 0.24, PER = 400; // one metre of paper is 400 ms of server time

  // A slip of till paper that unrolls, built of short pieces so that the print is never stretched.
  const strip = (len, draw) => {
    const n = Math.max(1, Math.round(len / 0.14)), seg = len / n;
    const parts = Array.from({ length: n }, (_, i) => {
      const s = sheet(seg + 0.002, D, (c, W, H) => { const full = W * len / (seg + 0.002); c.translate(-i * W * seg / (seg + 0.002), 0); draw(c, full, H); }, { colour: '#dcd8cc', thick: 0.004 });
      place(s, [i * seg + seg / 2, 0.006, 0], [-90, 0, 0]);
      return s;
    });
    const curl = place(rod(0.035, D, thermal), [0, 0.035, 0], [90, 0, 0]);
    const g = group(...parts, curl);
    g.reveal = (k) => { const x = kit.clamp(k) * len; parts.forEach((p, i) => { p.visible = i * seg < x - 0.001; }); curl.visible = k > 0 && k < 0.995; curl.position.x = x; };
    g.len = len; g.reveal(1);
    return g;
  };
  const teeth = (c, W, H) => { c.fillStyle = '#c9c4b6'; for (let y = 0; y < H; y += H / 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(H * 0.05, y + H / 18); c.lineTo(0, y + H / 9); c.fill(); } };
  const printed = (path, ms, label) => (c, W, H) => {
    teeth(c, W, H); c.fillStyle = INK; c.textBaseline = 'middle';
    if (W < H * 2) { c.textAlign = 'center'; c.font = `700 ${H * 0.34}px ${kit.fonts.code}`; c.fillText('/', W / 2, H * 0.3); c.font = `600 ${Math.min(H * 0.2, W * 0.26)}px ${kit.fonts.code}`; c.fillText('34 ms', W / 2, H * 0.72); return; }
    c.textAlign = 'left'; c.font = `600 ${H * 0.25}px ${kit.fonts.code}`; c.fillText(path, H * 0.18, H * 0.32);
    c.fillStyle = BLUE; c.fillRect(H * 0.18, H * 0.56, W - H * 0.36, H * 0.07);
    c.fillStyle = INK; c.textAlign = 'right'; c.font = `700 ${H * 0.25}px ${kit.fonts.code}`; c.fillText(label || ms, W - H * 0.18, H * 0.8);
  };
  const KINDS = [['/', '34 ms', 34], ['/ada/kernel/commit/9f3c41…', '367 ms', 367], ['/ada/notes/blame/77ab02…/src/main.rs', '522 ms', 522], ['/linus/orbit/archive/5f3a9c….tar.gz', '1.5 s', 1500]];
  const four = KINDS.map(([p, t, ms], i) => place(strip(ms / PER, printed(p, t)), [-1.9, 0.004, 0.42 + i * 0.3]));
  four.forEach((s) => { s.visible = false; });
  // The same four while they are only a line each: all alike.
  const lineSlip = (path, ip, w = 1.05) => sheet(w, D, (c, W, H) => { teeth(c, W, H); c.fillStyle = INK; c.textBaseline = 'middle'; c.font = `600 ${H * 0.23}px ${kit.fonts.code}`; c.fillText(path, H * 0.2, H * 0.34); c.fillStyle = '#6d675c'; c.font = `500 ${H * 0.2}px ${kit.fonts.code}`; c.fillText('from ' + ip, H * 0.2, H * 0.72); }, { colour: '#dcd8cc', thick: 0.004, curl: 0.03 });
  const alike = ['/ada/kernel/commit/9f3c41…', '/bob/atlas/commit/03be7d…', '/ada/notes/blame/77ab02…', '/linus/orbit/archive/5f…'].map((p, i) => { const s = lineSlip(p, ['203.0.113.7', '198.51.100.24', '192.0.2.91', '203.0.113.180'][i]); place(s, [-1.375, 0.012, 0.42 + i * 0.3], [-90, 0, 0]); s.visible = false; return s; });

  // The heap: one line each, each from another address.
  const OWN = ['ada', 'grace', 'linus', 'margaret', 'dennis', 'barbara'], REP = ['compiler', 'kernel', 'atlas', 'weather', 'notes', 'orbit'];
  const heap = Array.from({ length: 28 }, (_, i) => {
    const hex = Math.floor(kit.chance(i, 3) * 0xffffff).toString(16).padStart(6, '0');
    const s = lineSlip(`/${OWN[i % 6]}/${REP[(i * 5 + 2) % 6]}/commit/${hex}…`, `${['203.0.113', '198.51.100', '192.0.2'][i % 3]}.${3 + (i * 37) % 250}`);
    const x = (kit.chance(i, 1) - 0.5) * 4.4, z = 0.25 + kit.chance(i, 2) * 1.2;
    s.userData.at = [x, 0.012 + i * 0.0016, z, (kit.chance(i, 4) - 0.5) * 70];
    place(s, [x, s.userData.at[1], z], [-90, 0, s.userData.at[3]]); s.visible = false; return s;
  });
  const first = heap[27]; place(first, [-0.2, 0.11, 1.0], [-90, 0, -6]); first.userData.at = [-0.2, 0.11, 1.0, -6];

  // The brass rail: all the server time there is in one second, 1.4 s of work on two cores at 70 %.
  const R = 1400 / PER;
  const marks = Array.from({ length: 15 }, (_, i) => place(box(0.012, 0.012, i % 5 ? 0.05 : 0.09, dark), [-1.9 + i * R / 14, 0.052, -0.2]));
  const plate = place(sheet(1.5, 0.17, (c, W, H) => { c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.52}px ${kit.fonts.code}`; c.fillText('1.4 s of work a second', W / 2, H / 2); }, { kind: 'card', colour: '#c9a86a', thick: 0.012 }), [-0.15, 0.012, -0.47], [-90, 0, 0]);
  const rail = group(place(box(R, 0.04, 0.1, brass, 0.012), [-1.9 + R / 2, 0.022, -0.2]), place(box(R, 0.035, 0.035, brass, 0.012), [-1.9 + R / 2, 0.02, 0.17]),
    place(box(0.07, 0.12, 0.48, brass, 0.02), [-1.94, 0.06, -0.01]), place(box(0.07, 0.12, 0.48, brass, 0.02), [-1.9 + R + 0.04, 0.06, -0.01]),
    ...[[-1.94, -0.19], [-1.94, 0.17], [-1.86 + R, -0.19], [-1.86 + R, 0.17]].map(([x, z]) => place(rod(0.022, 0.012, steel), [x, 0.126, z])), ...marks, plate);
  const onRail = place(strip(34 / PER * 1, printed('/', '34 ms')), [-1.88, 0.045, 0]);
  const running = [0, 1, 2, 3, 4].map(() => { const s = place(strip(34 / PER, printed('/', '34 ms')), [-1.88, 0.05, 0]); s.visible = false; return s; });
  const long1 = place(strip(367 / PER, printed('/ada/kernel/commit/9f3c41…', '367 ms')), [-1.75, 0.05, 0]); long1.visible = false;
  const long2 = place(strip(522 / PER, printed('/ada/notes/blame/77ab02…', '522 ms')), [-0.75, 0.05, 0]); long2.visible = false;
  const waiter = place(strip(1500 / PER, printed('/linus/orbit/archive/5f3a9c….tar.gz', '1.5 s')), [-1.6, 0.012, 0.52]); waiter.visible = false;

  // The gate itself: a small grey slip printer with a brass name plate.
  const arch = []; for (let i = 0; i <= 20; i++) { const a = Math.PI - i * Math.PI / 20; arch.push([Math.cos(a) * 0.11, 0.09 + Math.sin(a) * 0.11]); }
  const door = []; for (let i = 0; i <= 12; i++) { const a = Math.PI - i * Math.PI / 12; door.push([Math.cos(a) * 0.045, 0.05 + Math.sin(a) * 0.045]); }
  const name = place(sheet(0.62, 0.11, (c, W, H) => { c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.66}px ${kit.fonts.head}`; c.fillText('wicketgate', W / 2, H * 0.52); }, { kind: 'card', colour: '#c9a86a', thick: 0.008 }), [0, 0.11, 0.376]);
  const printer = group(
    place(box(0.82, 0.4, 0.74, grey, 0.07), [0, 0.23, 0]), place(box(0.86, 0.05, 0.78, dark, 0.02), [0, 0.028, 0]),
    place(box(0.66, 0.11, 0.42, dark, 0.04), [0, 0.47, -0.08]), place(box(0.5, 0.012, 0.05, surface('plastic', '#0d0d0c'), 0.004), [0, 0.528, -0.04]),
    place(box(0.46, 0.14, 0.006, thermal, 0.002), [0, 0.59, -0.06], [-12, 0, 2]),
    place(rod(0.035, 0.035, surface('lacquer', '#3f8be8')), [0.3, 0.44, 0.24]), place(rod(0.022, 0.03, steel), [0.18, 0.44, 0.27]),
    place(cutout([[-0.11, 0], [-0.11, 0.09], ...arch, [0.11, 0], [0.085, 0], ...arch.slice().reverse().map(([x, y]) => [x * 0.77, y * 0.9]), [-0.085, 0]], 0.02, brass), [-0.27, 0.19, 0.38]),
    place(cutout([[-0.045, 0], ...door, [0.045, 0]], 0.016, surface('lacquer', '#3f8be8')), [-0.27, 0.19, 0.38]), name);
  place(printer, [2.3, 0, -0.25], [0, -14, 0]); printer.visible = false;

  // The real program, as prints of its own screens.
  const waiting = await kit.photo('waiting.png', 1.9, { crop: [600, 500, 1500, 850] }); place(waiting, [0, 0.012, 4.2], [-90, 0, -1]); waiting.visible = false;
  const headline = await kit.photo('headline@3x.png', 2.6, { crop: [0, 150, 2350, 400] }); place(headline, [-4.6, 0.012, -3], [-90, 0, 0]); headline.visible = false;
  const costs = await kit.photo('costs@3x.png', 2.6, { crop: [60, 0, 2420, 860] }); place(costs, [-4.6, 0.012, -0.9], [-90, 0, 0]); costs.visible = false;

  // The one detail: what a stranger is told, alone on the table.
  const moment = await kit.photo('moment@5x.png', 1.4); place(moment, [4.6, 0.012, 4.2], [-90, 0, 0]); moment.visible = false;

  // Each address comes once or twice: a brass tally beside each.
  const tally = [1, 2, 1, 1].map((n, i) => { const s = lineSlip(['/ada/kernel/commit/9f3c41…', '/bob/atlas/commit/03be7d…', '/grace/orbit/commit/8d1ea0…', '/linus/notes/commit/77ab02…'][i], ['203.0.113.7', '198.51.100.24', '192.0.2.91', '203.0.113.180'][i]); place(s, [-7.4, 0.012, i * 0.34], [-90, 0, 0]); const t = sheet(0.5, 0.22, (c, W, H) => { c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.42}px ${kit.fonts.code}`; c.fillText(`seen ${n}×`, W / 2, H / 2); }, { kind: 'card', colour: '#c9a86a', thick: 0.02 }); place(t, [-6.55, 0.014, i * 0.34], [-90, 0, 0]); return group(s, t); });
  // For the scene with everything: an old access log, and a slip that lies about who it is.
  const log = sheet(1.05, 1.5, (c, W, H) => { c.fillStyle = INK; c.font = `700 ${W * 0.085}px ${kit.fonts.code}`; c.fillText('access.log', W * 0.07, H * 0.09); c.font = `500 ${W * 0.052}px ${kit.fonts.code}`; for (let i = 0; i < 15; i++) c.fillText(`GET /${OWN[i % 6]}/${REP[i % 6]}${['', '/commit/8d1e…', '/blame/40ac…'][i % 3]}`, W * 0.07, H * (0.17 + i * 0.053)); }, { colour: '#e6dfcc', curl: 0.04 });
  place(log, [-3.4, 0.016, 3.3], [-90, 0, 4]); log.visible = false;
  const fromLog = [34, 367, 522, 367].map((ms, i) => { const s = place(strip(ms / PER, printed(['/', '/ada/kernel/commit/8d1e…', '/bob/notes/blame/40ac…', '/grace/atlas/commit/8d1e…'][i], ms + ' ms')), [-2.6, 0.01, 2.8 + i * 0.32]); s.visible = false; return s; });
  const half = (left) => sheet(0.62, 0.36, (c, W, H) => { c.translate(left ? 0 : -W, 0); c.fillStyle = INK; c.font = `700 ${H * 0.2}px ${kit.fonts.code}`; c.fillText('“I am Googlebot”', W * 0.16, H * 0.34); c.font = `500 ${H * 0.15}px ${kit.fonts.code}`; c.fillText('from 203.0.113.66', W * 0.16, H * 0.6); c.fillStyle = RED; c.font = `700 ${H * 0.17}px ${kit.fonts.code}`; c.fillText("not this bot's address", W * 0.16, H * 0.87); }, { colour: '#dcd8cc', thick: 0.005 });
  const bot = [half(true), half(false)]; bot.forEach((s, i) => { place(s, [0.6 + i * 0.62, 0.016, 3.3], [-90, 0, 0]); s.visible = false; });

  // The siege: two lengths of paper, to scale.
  const long = (len, label, text, colour) => { const g = strip(len, (c, W, H) => { teeth(c, W, H); c.textBaseline = 'middle'; c.fillStyle = colour; c.fillRect(0, H * 0.82, W, H * 0.1); c.fillStyle = INK; if (W < H * 3) { c.textAlign = 'center'; c.font = `700 ${H * 0.2}px ${kit.fonts.code}`; c.fillText('0.4 s', W / 2, H * 0.45); return; } c.textAlign = 'left'; c.font = `700 ${H * 0.48}px ${kit.fonts.code}`; c.fillText(label + '  ' + text, H * 0.25, H * 0.45); }); g.visible = false; return g; };
  const before = place(long(11.1 * 0.36, 'without the gate', '11.1 s', RED), [-2, 0.01, 6]), after = place(long(0.4 * 0.36, 'with', '0.4 s', BLUE), [-2, 0.01, 6.4]);

  // The paper roll the slips come off.
  const roll = group(place(rod(0.2, 0.3, thermal), [0, 0.2, 0], [90, 0, 0]), place(rod(0.06, 0.31, surface('card', '#8a6b47')), [0, 0.2, 0], [90, 0, 0]));
  place(roll, [-2.6, 0, -0.5]);

  const table = place(box(46, 0.16, 26, wood, 0.03), [6, -0.08, 2]);
  kit.set('counter', rail, onRail, ...running, long1, long2, waiter, ...four, ...alike, ...heap, printer, waiting, headline, costs, moment, ...tally, log, ...fromLog, ...bot, before, after, roll, table);
  return { hero: rail, rail, onRail, running, long1, long2, waiter, four, alike, heap, first, printer, waiting, headline, costs, moment, tally, log, fromLog, bot, before, after, roll,
    place: { set: 'counter', thing: rail, light: { from: 'lamp', exposure: 0.8 }, room: { kind: 'table', colour: '#201710', surface: 'wood' } },
    css: `.t{position:absolute;left:0;right:0;top:56px;text-align:center;color:var(--ink);font-size:76px} .big{position:absolute;left:0;right:0;top:40px;text-align:center;color:var(--ink);font-size:170px} .foot{position:absolute;left:0;right:0;top:250px;text-align:center;color:var(--quiet)} .corner{position:absolute;right:70px;bottom:44px;color:var(--quiet);font-size:26px}
      [data-voice]{position:absolute;left:160px;right:160px;bottom:44px;text-align:center;font-size:40px;color:var(--ink)}` };
};
