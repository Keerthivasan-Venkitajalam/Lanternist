export default { page: {
  html: () => `<h2 class="title fixed" data-word="0"></h2><h2 class="title fixed two" data-word="1"></h2><div class="inside sheet" data-hero>
  <table><tr><td>Total without VAT</td><td class="v">€2,059.96</td></tr><tr><td>VAT 21 %</td><td class="v">€399.00</td></tr><tr><td>VAT 6 %</td><td class="v">€9.60</td></tr></table>
  <div class="pay"><span>To pay</span><span class="big" id="total">€2,486.56</span></div><div class="stamp" id="paid">PAID</div></div><p class="said fixed" data-voice></p><p class="small-print fixed">Example invoice. The wrong total was put there for this film.</p>`,
  css: (w) => `${w.css} h2.title{position:absolute;left:0;right:0;top:40px;text-align:center;margin:0;font-size:92px} .two{color:#ff7a5c}
   .inside{position:absolute;left:210px;top:200px;width:1500px;height:730px;box-sizing:border-box;padding:40px 80px;background:var(--sheet);color:var(--black);border-radius:6px;box-shadow:0 34px 70px rgba(0,0,0,.45)}
   .inside table{width:100%;border-collapse:collapse;font:450 46px var(--body);color:#46504d} .inside td{padding:14px 0;border-bottom:3px solid #dfe0da} .inside .v{text-align:right;font-variant-numeric:tabular-nums}
   .pay{display:flex;justify-content:space-between;align-items:center;border-top:8px solid var(--black);margin-top:40px;padding-top:40px} .pay>span:first-child{font:800 72px var(--head)}
   .big{font:800 180px/1 var(--head);font-variant-numeric:tabular-nums;color:#565e5b;white-space:nowrap}
   #paid{left:520px;top:596px;font-size:110px;padding:2px 36px} .said{position:absolute;left:0;right:0;top:962px;text-align:center;font-size:40px;margin:0} .small-print{position:absolute;left:0;right:0;top:1030px;text-align:center;font:500 26px var(--code);color:var(--quiet);margin:0}`,
  play(t, p, w, kit) {
    const down = kit.leave(t, 5.75, 6.05);
    p.put('#paid', { scale: 1.35 - 0.35 * down, turn: -6, fade: t < 5.75 ? 0 : kit.clamp(down * 2) });
    p.mood(t, [[0, null], [6.1, '#ff7a5c']]);
    p.light(t, [[0, {}], [2.2, { at: '.pay', dim: 0.25 }], [5.2, {}]]);
    p.camera(t, [[0, {}], [3.6, { at: '.pay', fill: 0.86 }], [6, {}]]);
  },
} };
