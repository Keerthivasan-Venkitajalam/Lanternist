export default async (kit) => {
  const { group, box, rod, ball, ring, surface, place, turned, cable } = kit;
  const brass = surface('brass', '#d8a648', { rough: 0.28 }), worn = surface('brass', '#9c7430', { rough: 0.5 }),
    steel = surface('steel', '#cfd3da', { rough: 0.2 }), wood = surface('wood', '#6a3d20', { rough: 0.45 }), glass = surface('glass', '#bfe0ea', { see: 0.55, rough: 0.08 });

  // The balance: built by hand, so that the post can be worn and the pans can hang on three chains.
  const hero = group();
  hero.add(place(box(1.5, 0.12, 0.6, wood, 0.04), [0, 0.06, 0]), place(box(1.3, 0.04, 0.5, brass, 0.015), [0, 0.14, 0]));
  hero.add(turned([[0.17, 0.16], [0.12, 0.2], [0.055, 0.26], [0.045, 0.6], [0.062, 0.66], [0.04, 0.72], [0.035, 1.18], [0.06, 1.22]], brass));
  hero.add(place(ring(0.052, 0.012, worn), [0, 0.5, 0], [90, 0, 0]), place(ring(0.047, 0.008, worn), [0.003, 0.82, 0], [87, 0, 0]));
  // the dial behind the needle
  const dial = kit.face(0.42, 0.22, (c, W, H) => { c.fillStyle = '#f3eee0'; c.beginPath(); c.moveTo(W / 2, H); c.arc(W / 2, H, H * 0.97, Math.PI, 0); c.fill(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 5; for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * 0.13; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * H * 0.8, H + Math.sin(a) * H * 0.8); c.lineTo(W / 2 + Math.cos(a) * H * (i ? 0.89 : 0.95), H + Math.sin(a) * H * (i ? 0.89 : 0.95)); c.stroke(); } c.fillStyle = '#2f8f57'; c.fillRect(W / 2 - 7, H * 0.02, 14, H * 0.2); }, { px: 512 });
  hero.add(place(dial, [0, 0.94, 0.075]));
  const beam = group();
  beam.add(box(1.5, 0.05, 0.05, brass, 0.02), place(ball(0.045, steel), [-0.75, 0, 0]), place(ball(0.045, steel), [0.75, 0, 0]), place(rod(0.03, 0.14, steel), [0, 0, 0.02], [90, 0, 0]));
  const needle = group(place(box(0.014, 0.3, 0.008, surface('plastic', '#1b1410'), 0.003), [0, -0.15, 0]));
  needle.add(place(ball(0.016, surface('plastic', '#ff5a4f')), [0, -0.29, 0]));
  needle.rotation.z = Math.PI; needle.position.set(0, 0, 0.1); beam.add(needle);
  beam.position.set(0, 1.24, 0); hero.add(beam);
  hero.add(place(ball(0.05, brass), [0, 1.3, 0]));
  const pan = () => {
    const p = group();
    const dish = turned([[0.02, 0], [0.24, 0.005], [0.31, 0.05], [0.33, 0.07], [0.3, 0.06], [0.2, 0.025], [0.02, 0.02]], brass);
    p.add(dish);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; p.add(cable([[Math.cos(a) * 0.31, 0.065, Math.sin(a) * 0.31], [Math.cos(a) * 0.15, 0.34, Math.sin(a) * 0.15], [0, 0.6, 0]], 0.006, steel)); }
    p.add(place(ring(0.03, 0.008, steel), [0, 0.62, 0]));
    return p;
  };
  const left = pan(), right = pan(); hero.add(left, right);

  // One weight for each line of the invoice; its amount is painted on it.
  const lines = [['1,900.00', 0.1, 0.2], ['159.96', 0.075, 0.13], ['399.00', 0.08, 0.16], ['9.60', 0.055, 0.09]];
  const spots = [[-0.11, -0.04], [0.12, -0.08], [0.1, 0.11], [-0.07, 0.15]];
  const weights = lines.map(([text, r, h], i) => {
    const g = group(turned([[r, 0], [r, h], [r * 0.35, h + 0.012], [r * 0.3, h + 0.04], [r * 0.45, h + 0.055]], glass), place(rod(r * 1.03, 0.016, brass), [0, 0.01, 0]));
    g.position.set(spots[i][0], 0.03, spots[i][1]); left.add(g); return g;
  });
  // The total as it is printed: a paper tag standing in the other pan.
  const tag = kit.face(0.46, 0.2, (c, W, H, v) => { c.fillStyle = '#f6f3ec'; c.fillRect(0, 0, W, H); c.strokeStyle = v ? '#2f8f57' : '#c8372d'; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18); c.fillStyle = '#1b1410'; c.font = `700 ${H * 0.46}px ${kit.fonts.head}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v ? '2468.56' : '2486.56', W / 2, H * 0.54); }, { px: 512 });
  const card = group(place(box(0.47, 0.21, 0.012, surface('paper'), 0.004), [0, 0, -0.008]), tag);
  card.position.set(0, 0.14, 0.06); card.rotation.x = -0.12; right.add(card);

  // k from -1 to 1: above 0 the pan with the printed total hangs low
  const tip = (k) => {
    const a = k * 0.2; beam.rotation.z = -a;
    left.position.set(-0.75 * Math.cos(a), 1.24 + 0.75 * Math.sin(a) - 0.62, 0);
    right.position.set(0.75 * Math.cos(a), 1.24 - 0.75 * Math.sin(a) - 0.62, 0);
  };
  tip(0);
  Object.assign(hero, { tip, weights, card, tag });

  return {
    hero,
    css: `.stage{background:var(--ground);color:var(--ink);font-family:var(--body)}
.head{position:absolute;left:0;right:0;top:56px;text-align:center;margin:0;font:700 104px/1.05 var(--head)}
.voice{position:absolute;left:160px;right:160px;bottom:52px;text-align:center;margin:0;font:500 42px/1.3 var(--body);color:var(--quiet)}
.obj{position:absolute}
.bill{position:absolute;background:#f6f3ec;color:#1b1410;padding:44px 52px;font-family:var(--body);box-shadow:0 30px 80px #0009}
.bill h3{margin:0;font:700 50px/1.1 var(--head)} .bill .to{margin:4px 0 22px;font-size:28px;color:#6b6259}
.row{display:flex;justify-content:space-between;gap:30px;padding:14px 0;border-bottom:2px solid #ddd6c8;font-size:36px}
.row b{font-family:var(--code);font-weight:600}
.total{display:flex;justify-content:space-between;align-items:baseline;margin-top:20px;font:700 44px var(--head)}
.total b{font-size:68px;font-family:var(--head)}
.eg{position:absolute;margin:0;font:500 26px var(--code);color:var(--quiet)}`,
  };
};
