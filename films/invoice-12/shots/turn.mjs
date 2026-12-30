const ROWS = [['r1', '1,900.00', 'workshop', '#a1'], ['r2', '159.96', 'books', '#a2'], ['r3', '399.00', 'VAT 21 %', '#v1'], ['r4', '9.60', 'VAT 6 %', '#v2']];
export default { page: {
  html: () => `<div class="sheet two" data-hero><h3>Two lines, typed once</h3>
    <div class="ln"><span>Brand identity workshop</span><em>2 × 950.00 · VAT <i id="v1">21 %</i></em><b id="a1">1,900.00</b></div>
    <div class="ln"><span>Design books</span><em>4 × 39.99 · VAT <i id="v2">6 %</i></em><b id="a2">159.96</b></div></div>
  <div class="col">${ROWS.map(([id, v, n]) => `<div class="row" id="${id}"><span>${n}</span><b>${v}</b></div>`).join('')}<div class="rule"></div><div class="sum">€2,468.56</div></div>
  <div class="glass xml" style="--c:#4fd694"><p>invoice.xml, UBL</p><pre class="code">&lt;cbc:PayableAmount currencyID="EUR"&gt;</pre><div class="big">2468.56</div><div class="ok">✓ Every rule passes</div></div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .two{position:absolute;left:70px;top:290px;width:840px;height:500px;box-sizing:border-box;padding:40px 48px;background:var(--sheet);color:#131a26;box-shadow:0 30px 70px rgba(0,0,0,.55)}
  .two h3{margin:0 0 20px;font:700 44px var(--head)} .ln{border-top:2px solid #c9d3de;padding:26px 0;display:grid;grid-template-columns:1fr auto;row-gap:8px} .ln span{font-size:42px;grid-column:1/3} .ln em{font-style:normal;font-size:34px;color:#414b5c} .ln i{font-style:normal} .ln b{font:700 50px var(--head);text-align:right}
  .col{position:absolute;left:1050px;top:250px;width:760px} .row{display:flex;justify-content:space-between;align-items:baseline;height:100px;font-size:42px;color:#c3cede} .row b{font:700 78px/1 var(--head);color:var(--ink);display:inline-block}
  .rule{height:6px;background:var(--ink);margin:14px 0 28px} .sum{font:700 150px/1 var(--head);text-align:right;white-space:nowrap}
  .xml{position:absolute;left:1020px;top:270px;width:830px;height:560px;box-sizing:border-box;padding:44px 50px;background:#0f2430} .xml p{margin:0 0 30px;font-size:38px;color:var(--quiet)} .xml pre{margin:0;font-size:34px} .xml .big{font:600 170px/1.4 var(--code);color:#4fd694}
  .ok{font:700 56px var(--head);color:#4fd694}`,
  play(t, p, w, kit) {
    p.mood(t, [[0, null], [6.4, 'var(--green)']]);
    ROWS.forEach(([id, , , src], i) => {
      const at = 2.2 + i, k = kit.ease(t, at, at + 0.9), e = p.$('#' + id), n = e.querySelector('b');
      const a = p.box(src), b = p.box('#' + id + ' b');
      n.style.transform = `translate(${(a.x + a.w - b.x - b.w) * (1 - k)}px,${(a.y + a.h / 2 - b.y - b.h / 2) * (1 - k)}px)`;
      n.style.opacity = k > 0.25 ? 1 : 0;
      e.querySelector('span').style.opacity = kit.ease(t, at + 0.7, at + 1.1);
    });
    p.$('.rule').style.opacity = kit.ease(t, 5.8, 6.1);
    const s = p.$('.sum'); s.style.opacity = kit.ease(t, 6.3, 6.7); s.style.color = t > 6.4 ? '#4fd694' : '';
    p.become(t, '.col', '.xml', 8, { seconds: 2.2 });
    p.$('.ok').style.opacity = kit.ease(t, 10.4, 10.9);
    p.light(t, [[0, { at: '.two' }], [2, {}], [10.5, { at: '.xml', dim: 0.4 }]]);
  },
} };
