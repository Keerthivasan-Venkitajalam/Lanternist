// Box places are the ones ClearTag drew on the real report (film/research/run.txt), in px of a page 785 wide.
const P1 = [[73.9,103.7,236.3,38.4,'heading'],[73.9,168.3,119.7,23.6,'heading'],[73.9,205.9,445.2,34.7,'text'],[73.9,266.6,70.9,16.3,'heading'],[73.9,290.4,242.2,16.3,'list'],[73.9,311.5,244.7,16.3,'list'],[73.9,332.6,230.9,16.3,'list'],[73.9,372,316.6,184.7,'figure'],[73.9,564.8,263.8,16.3,'text'],[73.9,596.5,456.6,16.3,'text']];
const P2 = [[73.9,115.6,106.8,23.6,'heading'],[73.9,153.2,233.9,16.3,'text'],[73.9,176.9,230.7,16.3,'list'],[73.9,198,304.1,16.3,'list'],[73.9,219.1,230.7,16.3,'list'],[73.9,264.3,75.3,19.2,'heading'],[73.9,293,381.5,16.3,'text']];
for (const y of [345.8,372.2,398.6,425]) for (const [x,w] of [[73.9,62],[290.3,110],[475,55]]) P2.push([x,y,w,16.3,'table']);
P2.push([73.9,477.7,234.7,16.3,'text']);

export default async (kit) => {
  const { group, place, box, sheet, surface, light, colours } = kit;
  const W = 1.2, H = W * 2222 / 1570, S = W / 785;
  const KIND = { heading: colours.heading, list: colours.list, figure: colours.figure, text: '#4052f0', table: '#0f8f74' };
  const matte = (c) => surface('card', c, { rough: 0.6 });

  const frame = ([x, y, w, h, kind], n) => {
    const pad = 0.012, t = 0.0075, d = 0.012, m = matte(KIND[kind]);
    const bw = w * S + pad * 2, bh = h * S + pad * 1.2;
    const g = group(
      place(box(bw, t, d, m, 0.002), [0, bh / 2, 0]), place(box(bw, t, d, m, 0.002), [0, -bh / 2, 0]),
      place(box(t, bh, d, m, 0.002), [-bw / 2, 0, 0]), place(box(t, bh, d, m, 0.002), [bw / 2, 0, 0]));
    const tab = sheet(0.042, 0.032, (c, A, B) => {
      c.fillStyle = KIND[kind]; c.fillRect(0, 0, A, B); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `700 ${B * 0.72}px "Atkinson Hyperlegible Next"`; c.fillText(String(n), A / 2, B * 0.54);
    }, { kind: 'card', colour: KIND[kind] });
    if (kind !== 'table') g.add(place(tab, [-bw / 2 - 0.024, bh / 2 - 0.012, 0.008]));
    const at = [(x + w / 2) * S - W / 2, H / 2 - (y + h / 2) * S, 0.016];
    g.position.set(...at); g.userData.at = at; g.userData.h = bh; g.userData.w = bw;
    return g;
  };

  const leaf = async (file, boxes, first) => {
    const face = await kit.photo(file, W);
    // Three pages, as the report has: the two behind show their edges.
    const back = [2, 1].map((i) => place(box(W, H, 0.006, surface('paper', '#e9e8e2'), 0.001), [i * 0.014, -i * 0.006, -0.008 * i - 0.004]));
    const slab = place(box(W, H, 0.007, surface('paper', '#ffffff'), 0.001), [0, 0, -0.005]);
    const frames = boxes.map((b, i) => frame(b, i + first));
    const page = group(...back, slab, face, ...frames);
    page.position.set(0, H / 2 + 0.008, 0);
    return { page, frames, face };
  };

  const one = await leaf('page-before.png', P1, 1);
  // A dog-ear: nothing from an office printer stays perfect.
  const ear = place(kit.cutout([[0, 0], [0.085, 0], [0, -0.085]], 0.004, surface('paper', '#dddcd4'), 0.002), [W / 2 - 0.086, H / 2 - 0.001, 0.012], [0, -14, 0]);
  one.page.add(ear);

  // The reading line: where a screen reader is.
  const bar = (w) => { const m = place(box(w, 0.05, 0.004, light('#ffc24b', 0.9), 0.002), [0, 0, 0.03]); m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.42; m.material.depthWrite = false; return m; };
  const reader = bar(W * 0.86); one.page.add(reader);

  const caption = (label, words, colour, w = 0.78) => sheet(w, 0.17, (c, A, B) => {
    c.fillStyle = colour; c.fillRect(0, 0, B * 0.09, B);
    c.fillStyle = colour; c.font = `700 ${B * 0.27}px "Atkinson Hyperlegible Next"`; c.fillText(label, B * 0.24, B * 0.39);
    c.fillStyle = '#171a33'; c.font = `450 ${B * 0.29}px "Atkinson Hyperlegible Next"`; c.fillText(words, B * 0.24, B * 0.77);
  }, { kind: 'card', colour: '#fbfbf8' });
  const caps = [
    caption('Heading level 1', 'Annual Report', KIND.heading),
    caption('Heading level 2', '1. Summary', KIND.heading),
    caption('List, 3 items', 'New library branch ...', KIND.list),
    caption('Graphic', 'No alternative text', KIND.figure),
  ];
  caps.forEach((c, i) => { c.position.set(1.06, 1.36 - i * 0.22, 0.02); c.visible = false; });
  // What the untagged file gives: loose text, from the running header on.
  const loose = ['City of Example – Annual Report 2026', 'Annual Report', '1. Summary', 'The city completed forty projects'].map((s, i) => {
    const c = caption('text', s, '#7a7f99', 0.96); c.position.set(1.15, 1.36 - i * 0.22, 0.02); c.visible = false; return c;
  });

  // The logo and name of the project.
  const R = 0.19, r = 0.085, pts = [];
  for (const [cx, cy, a] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let k = 0; k <= 8; k++) { const q = (a + k * 11.25) * Math.PI / 180; pts.push([cx * (R - r) + r * Math.cos(q), cy * (R - r) + r * Math.sin(q)]); }
  const mark = group(kit.cutout(pts, 0.04, surface('lacquer', '#4052f0', { rough: 0.45 }), 0.006), place(await kit.photo('logo.png', 0.27, { crop: [60, 60, 264, 264] }), [0, 0, 0.028]));
  mark.position.set(-1.0, 1.25, 0.05); mark.visible = false;

  kit.set('main', one.page, ...caps, ...loose, mark);

  // Page two, where the parks are.
  const two = await leaf('page2.png', P2, 11);
  const reader2 = bar(W * 0.86); two.page.add(reader2);
  const parks = caption('Heading level 3', '2.1 Parks', KIND.heading, 0.66); parks.position.set(0.98, 1.17, 0.06); parks.visible = false;
  kit.set('p2', two.page, parks);

  // Before and after, to be laid on each other.
  const sheetOf = async (file) => { const g = group(place(box(W, H, 0.007, surface('paper'), 0.001), [0, 0, -0.005]), await kit.photo(file, W)); g.position.y = H / 2 + 0.008; return g; };
  const before = await sheetOf('page-before.png');
  const chip = (s, colour) => sheet(0.46, 0.11, (c, A, B) => { c.fillStyle = '#171a33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${B * 0.46}px "Atkinson Hyperlegible Next"`; c.fillText(s, A / 2, B / 2); }, { kind: 'card', colour });
  const tagBefore = chip('before tagging', '#fbfbf8'), tagAfter = chip('after tagging', '#ffc24b'), equal = chip('identical pixels', '#ffc24b');
  tagBefore.position.set(-0.9, 0.055, 0.1); tagAfter.position.set(0.9, 0.055, 0.1); equal.position.set(0, 0.055, 0.3);
  [before, tagBefore, tagAfter, equal].forEach((o) => (o.visible = false));
  kit.set('main', before, tagBefore, tagAfter, equal);

  // The whole job: the report, a scan, a folder, inside one computer.
  const mini = await sheetOf('page-before.png');
  const miniFrames = P1.map((b, i) => frame(b, i + 1)); mini.add(...miniFrames);
  mini.scale.setScalar(0.72); mini.position.set(0, 0.62, 0);
  const scanSmall = await kit.photo('scan.jpg', 0.82, { crop: [35, 139, 901, 668] });
  scanSmall.position.set(-1.02, 0.62, 0.02);
  const names = ['untagged-rich.pdf', 'untagged.pdf', 'columns.pdf', 'contrast.pdf', 'writer.pdf', 'typst-ua.pdf'];
  const counts = ['10 → 2', '9 → 1', '7 → 1', '7 → 1', '4 → 1', '1 → 0'];
  const folder = names.map((n, i) => {
    const s = sheet(0.68, 0.15, (c, A, B) => {
      c.fillStyle = '#171a33'; c.textBaseline = 'middle'; c.font = `450 ${B * 0.34}px "Atkinson Hyperlegible Next"`; c.fillText(n, B * 0.25, B / 2);
      c.font = `700 ${B * 0.38}px "Atkinson Hyperlegible Next"`; c.textAlign = 'right'; c.fillText(counts[i], A - B * 0.22, B / 2);
    }, { kind: 'card', colour: '#fbfbf8' });
    s.position.set(0.98, 1.08 - i * 0.185, 0.02 + i * 0.004); return s;
  });
  const gold = surface('card', '#ffc24b');
  const rim = group(
    place(box(2.94, 0.024, 0.03, gold, 0.008), [0, 1.27, 0]), place(box(2.94, 0.024, 0.03, gold, 0.008), [0, 0.02, 0]),
    place(box(0.024, 1.27, 0.03, gold, 0.008), [-1.46, 0.645, 0]), place(box(0.024, 1.27, 0.03, gold, 0.008), [1.46, 0.645, 0]));
  const base = place(box(1.0, 0.035, 0.12, gold, 0.01), [0, -0.035, 0.02]);
  rim.add(base); rim.position.y = 0.03;
  kit.set('whole', mini, scanSmall, ...folder, rim);

  // The real thing: the parts of ClearTag's own window that matter, in its own pixels.
  const upright = (o, h) => { o.position.set(0, h / 2 + 0.01, 0); return o; };
  const lit = async (file, wide, high) => upright(kit.screen(wide, high, await kit.asset(file), { power: 0.92 }), high);
  const app = await lit('panel.png', 1.0, 1620 / 934);
  kit.set('app', app);
  const scan = await lit('notice.jpg', 2.0, 2 * 668 / 901);
  kit.set('scan', scan);
  const batch = await lit('counts.png', 0.95, 0.95 * 704 / 450);
  kit.set('batch', batch);

  return { hero: one.page, page: one.page, frames: one.frames, reader, caps, loose, mark, page2: two.page, frames2: two.frames, reader2, parks, before, tagBefore, tagAfter, equal, mini, miniFrames, scanSmall, folder, rim, app, scan, batch, W, H };
};
