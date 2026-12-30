// The two lines fall into grains, go through the till and are the sum. Then the claimed 8 and 6 trade places.
export default { room: { kind: 'dark', colour: '#06261a' }, page: {
  html: (w) => `<h2 class="title fixed hl" data-word="0"></h2>
    <div class="place" data-hero>${w.till('t')}</div>
    <div class="paper lines"><div class="r"><span>Brand identity workshop</span><span>2 × €950.00 · 21 %</span></div><div class="r"><span>Design books</span><span>4 × €39.99 · 6 %</span></div></div>
    <div class="sum"><p class="lab">its lines, added up</p><div class="num">€2,468.56</div></div>
    <div class="claimrow"><div class="claim">${['€','2',',','4','8','6','.','5','6'].map((c, i) => `<span class="c c${i}">${c}</span>`).join('')}</div><p class="lab">the file claims</p></div>
    <p class="code rule fixed" data-word="1"></p>`,
  css: (w) => `${w.css}
    .hl{position:absolute;left:0;right:0;top:50px;text-align:center}
    .place{position:absolute;left:60px;top:300px;width:900px;height:700px;transform:scale(.9);transform-origin:0 0}
    .lines{left:1000px;top:380px;width:840px;padding:30px 40px}
    .sum{position:absolute;left:990px;top:250px;width:870px;text-align:center}
    .claimrow{position:absolute;left:990px;top:680px;width:870px;text-align:center}
    .lab{font-size:34px;color:var(--ink);margin:0}.claimrow .lab{margin-top:100px}
    .num{font:750 220px/1.05 var(--head)}
    .claim{display:flex;justify-content:center;font:750 190px/1.05 var(--head)}
    .claim .c{display:inline-block;width:112px;text-align:center}.claim .c2,.claim .c6{width:60px}
    .rule{position:absolute;left:330px;top:980px;font-size:44px;color:var(--brass)}`,
  play(t, p, w, kit) {
    p.become(t, '.lines', '.sum', 1.2, { seconds: 2.8, by: { x: 465, y: 470 } });
    w.roll(p, '.t', '246856', t < 1.2 ? -1 : kit.clamp((t - 1.2) / 1.8));
    p.$('.claimrow').style.opacity = kit.ease(t, 5.8, 6.6);
    const s = kit.ease(t, 7.6, 9.8), right = t > 9.8;
    p.$('.c4').style.transform = `translate(${112 * s}px,${-Math.sin(Math.PI * s) * 115}px)`;
    p.$('.c5').style.transform = `translate(${-112 * s}px,${Math.sin(Math.PI * s) * 115}px)`;
    const col = right ? 'var(--right)' : t > 6.3 ? 'var(--wrong)' : 'var(--slip)';
    p.all('.claim .c').forEach((c, i) => { c.style.color = i === 4 || i === 5 ? col : right ? 'var(--right)' : 'var(--slip)'; });
    p.$('.claimrow .lab').textContent = right ? 'what it should claim' : 'the file claims';
    p.mood(t, [[0, null], [6.3, 'var(--wrong)'], [9.8, 'var(--right)']]);
    p.glow('.win', kit.ease(t, 4.8, 5.4));
    p.light(t, [[0, {}], [5.4, { at: '.sum', dim: 0.35 }], [6.4, { at: '.claimrow', dim: 0.35 }], [11, {}]]);
  },
} };
