// The one thing of the film: the coin slot of a vending machine, in worn brass, with a glass chute and a dented return tray.
function slot(kit) {
  const { group, box, rod, ball, surface, place, light } = kit, s = group();
  const brass = surface('brass', '#c4974a', { rough: 0.32 }), worn = surface('brass', '#f0d493', { rough: 0.12 }),
    iron = surface('iron', '#2b231d', { rough: 0.5 }), black = surface('plastic', '#070504', { rough: 0.6 }),
    steel = surface('steel', '#c9c4ba', { rough: 0.25 }), glass = surface('glass', '#4d6a62', { see: 0.82, rough: 0.05 });
  // the cabinet and its brass face
  s.add(place(box(0.98, 1.62, 0.26, iron, 0.06), [0, 0.87, -0.1]));
  s.add(place(box(1.08, 0.07, 0.4, iron, 0.02), [0, 0.035, -0.06]));
  s.add(place(box(0.86, 1.48, 0.06, brass, 0.028), [0, 0.88, 0.06]));
  for (const x of [-0.385, 0.385]) s.add(place(box(0.02, 1.36, 0.02, worn, 0.008), [x, 0.88, 0.092]));
  // four screws, none turned like another
  [[-0.34, 1.54, 14], [0.34, 1.54, 71], [-0.34, 0.22, -38], [0.34, 0.22, 49]].forEach(([x, y, a]) => {
    s.add(place(rod(0.038, 0.03, steel), [x, y, 0.098], [90, 0, 0]), place(box(0.058, 0.01, 0.008, black, 0.002), [x, y, 0.116], [0, 0, a]));
  });
  // the slot: a raised boss, polished lips, the dark inside
  s.add(place(box(0.2, 0.46, 0.05, brass, 0.03), [0, 1.24, 0.11]));
  s.add(place(box(0.092, 0.36, 0.02, worn, 0.01), [0, 1.24, 0.14]));
  s.add(place(box(0.038, 0.31, 0.022, black, 0.006), [0, 1.24, 0.146]));
  // the plate above the slot that says what goes in here: a euro and an arrow down
  const mark = kit.sheet(0.3, 0.17, (c, W, H) => { c.fillStyle = '#f3eee2'; c.fillRect(0, 0, W, H); c.fillStyle = '#170e08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.78}px ${kit.fonts.head}`; c.fillText('€ ↓', W / 2, H * 0.54); }, { kind: 'card', curl: 0 });
  s.add(place(box(0.34, 0.2, 0.02, steel, 0.008), [0, 1.53, 0.098]), place(mark, [0, 1.53, 0.111]));
  // the lamp that says whether the coin is taken
  const lampM = light('#f0a21c', 1.6), lamp = place(ball(0.048, lampM), [0.245, 1.32, 0.105]);
  s.add(place(rod(0.066, 0.035, steel), [0.245, 1.32, 0.092], [90, 0, 0]), lamp);
  // the coin return button, which moves
  const button = group(place(rod(0.06, 0.07, steel), [0, 0, 0], [90, 0, 0]), place(rod(0.04, 0.02, worn), [0, 0, 0.045], [90, 0, 0]));
  s.add(place(rod(0.085, 0.02, brass), [-0.245, 1.3, 0.095], [90, 0, 0]), place(button, [-0.245, 1.3, 0.12]));
  // the glass chute
  s.add(place(box(0.2, 0.46, 0.1, glass, 0.02), [0, 0.77, 0.14]));
  for (const x of [-0.11, 0.11]) s.add(place(box(0.018, 0.5, 0.11, brass, 0.006), [x, 0.77, 0.14]));
  s.add(place(box(0.25, 0.03, 0.12, brass, 0.008), [0, 1.0, 0.14]), place(box(0.25, 0.03, 0.12, brass, 0.008), [0, 0.53, 0.14]));
  // the return tray, with a dent: its lip is two pieces that do not quite meet straight
  s.add(place(box(0.56, 0.24, 0.02, black, 0.01), [0, 0.36, 0.095]));
  s.add(place(box(0.6, 0.035, 0.2, brass, 0.01), [0, 0.235, 0.18]));
  s.add(place(box(0.36, 0.085, 0.025, brass, 0.008), [-0.12, 0.285, 0.275]), place(box(0.25, 0.08, 0.025, brass, 0.008), [0.175, 0.272, 0.268], [0, 0, -7]));
  for (const x of [-0.305, 0.305]) s.add(place(box(0.025, 0.14, 0.19, brass, 0.008), [x, 0.3, 0.18]));
  s.add(place(box(0.6, 0.05, 0.11, iron, 0.02), [0, 0.5, 0.135]));
  // a coin that goes in, and coins that come back
  const euro = () => group(place(rod(0.072, 0.022, worn), [0, 0, 0], [90, 0, 0]), place(rod(0.048, 0.026, steel), [0, 0, 0], [90, 0, 0]));
  const coin = group(place(rod(0.11, 0.024, light('#f0c860', 0.85)), [0, 0, 0], [90, 0, 0]), place(rod(0.07, 0.03, light('#e8e2d4', 0.7)), [0, 0, 0], [90, 0, 0])); coin.visible = false; s.add(coin);
  const back = Array.from({ length: 18 }, () => { const c = euro(); c.visible = false; s.add(c); return c; });
  const say = (colour) => { lampM.color.set(colour).multiplyScalar(1.7); };
  // k 0..1 per coin: down the chute and into the tray
  const pour = (t, from) => back.forEach((c, i) => {
    const k = kit.clamp((t - from - i * 0.085) / 0.55); c.visible = k > 0;
    const col = i % 6, row = Math.floor(i / 6);
    const endX = -0.22 + col * 0.088 + (kit.chance(i) - 0.5) * 0.03, endY = 0.27 + row * 0.024;
    const fall = k * k;
    c.position.set(endX * kit.ease(k, 0.55, 1), 0.98 + (endY - 0.98) * fall, 0.2 + 0.02 * row * k);
    c.rotation.set(-1.35 * kit.ease(k, 0.75, 1), 0, (1 - k) * (i % 2 ? 5 : -5));
  });
  return Object.assign(s, { coin, back, button, say, pour });
}

const invoice = (total, id = 'inv') => `<div class="sheet inv" id="${id}">
<div class="top"><div><b>Atelier Lumière BV</b><br>Brussel</div><div class="num">Invoice<br><span>INV-2026-0042</span></div></div>
<p class="to">Bill to <b>Brouwerij De Kroon NV</b>, Gent</p>
<div class="row r1"><span>Brand identity workshop, 2 days</span><i>1,900.00</i></div>
<div class="row r2"><span>Design books, 4 pieces</span><i>159.96</i></div>
<div class="row r3"><span>VAT 21 %</span><i>399.00</i></div>
<div class="row r4"><span>VAT 6 %</span><i>9.60</i></div>
<div class="total"><span>To pay</span><strong id="${id}-total">€${total}</strong></div></div>`;

const css = `
.stage{background:var(--malt);color:var(--paper);font-family:var(--body)}
.inv{position:absolute;width:760px;padding:46px 54px;color:#241a12;background:var(--paper)}
.inv .top{display:flex;justify-content:space-between;font-size:30px;line-height:1.3}
.inv .top b{font:700 36px var(--head)}
.inv .num{text-align:right;font:700 36px var(--head)}
.inv .num span{font:400 26px var(--code)}
.inv .to{font-size:28px;margin:22px 0 18px}
.inv .row{display:flex;justify-content:space-between;font-size:32px;padding:13px 0;border-bottom:2px solid #d8cfbc}
.inv .row i{font:500 34px var(--code);font-style:normal}
.inv .total{display:flex;justify-content:space-between;align-items:center;margin-top:22px;font:700 40px var(--head)}
.inv .total strong{font:700 66px var(--code);padding:6px 16px;border-radius:12px;white-space:nowrap}
.claim{background:var(--claim);color:#170e08}
.ok{background:var(--fits);color:#0d1f16}
.obj{position:absolute}
.huge{font:700 190px/1 var(--code);white-space:nowrap}
.card h3{font:700 54px/1.05 var(--head);margin:0 0 10px;color:var(--paper)}
.card .what{font-size:30px;margin:0 0 26px;color:var(--c)}
.card pre{font:500 28px/1.45 var(--code);white-space:pre-wrap;word-break:break-all;margin:0;color:var(--paper)}
`;

export default async (kit) => ({ slot: slot(kit), css, invoice });
