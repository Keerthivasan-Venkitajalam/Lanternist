const ROWS = [['Brand identity workshop', '€1,900.00', '€1,900.00'], ['Design books', '€159.96', '€2,059.96'], ['VAT 21 %', '€399.00', '€2,458.96'], ['VAT 6 %', '€9.60', '€2,468.56']];
export default { page: {
  html: () => `<h2 class="title fixed" data-word="0"></h2><div class="inside sheet" data-hero>
  <table>${ROWS.map(([n, v], i) => `<tr class="r r${i}"><td>${n}</td><td class="v">${v}</td></tr>`).join('')}</table>
  <p class="run">added so far <b id="run">€0.00</b></p>
  <div class="pay"><span>To pay</span><span class="big" id="res"><span>€2,4</span><span class="d d8">8</span><span class="d d6">6</span><span>.56</span></span></div></div>
  <div class="tag fixed" data-word="1"></div><p class="said fixed" data-voice></p>`,
  css: (w) => `${w.css} h2.title{position:absolute;left:0;right:0;top:34px;text-align:center;margin:0;font-size:72px}
   .inside{position:absolute;left:260px;top:145px;width:1400px;height:795px;box-sizing:border-box;padding:30px 80px;background:var(--sheet);color:var(--black);border-radius:6px;box-shadow:0 34px 70px rgba(0,0,0,.45)}
   .inside table{width:100%;border-collapse:collapse;font:600 56px/1 var(--head)} .inside td{padding:20px 14px;border-bottom:3px solid #dfe0da} .inside .v{text-align:right;font-variant-numeric:tabular-nums}
   .run{font:500 34px var(--code);text-align:right;margin:24px 14px 18px;color:#47514e} .run .was{color:#c8321e} .run b{font:800 52px var(--head);color:#1d7a47;margin-left:24px}
   .inside .pay{display:flex;justify-content:space-between;align-items:center;border-top:8px solid var(--black);padding-top:44px} .inside .pay>span:first-child{font:800 72px var(--head)}
   .big{font:800 180px/1 var(--head);font-variant-numeric:tabular-nums;color:#646d6a;display:inline-block;white-space:nowrap} .big span{display:inline-block;position:relative}
   .tag{position:absolute;left:260px;top:958px;font:600 34px var(--code)} .said{position:absolute;left:560px;right:260px;top:958px;text-align:right;font-size:36px;margin:0}`,
  play(t, p, w, kit) {
    let sum = '€0.00';
    ROWS.forEach(([, , so], i) => {
      const a = 1.2 + i * 0.6;
      if (t >= a) sum = so;
      p.$('.r' + i).style.background = t >= a ? 'rgba(47,158,98,.16)' : '';
    });
    p.$('#run').textContent = sum;
    if (t >= 5.9) p.$('.run').innerHTML = 'the file still says <b class="was">€2,486.56</b>';
    const res = p.$('#res'), s = kit.ease(t, 4.4, 5.8);
    const e = p.box('.d8'), f = p.box('.d6'), dx = f.x - e.x, arc = Math.sin(s * Math.PI) * 110;
    p.put('.d8', { x: dx * s, y: -arc });
    p.put('.d6', { x: -dx * s, y: arc * 0.45 });
    res.style.color = s > 0.95 ? '#161a19' : s > 0 ? '#c8321e' : '#646d6a';
    p.mood(t, [[0, null], [5.8, '#5fd393']]);
    p.light(t, [[0, {}], [1.2, { at: '.inside table', dim: 0.35 }], [4, { at: '.inside .pay', dim: 0.35 }], [8, {}]]);
    p.camera(t, [[0, {}], [10, {}]]);
  },
} };
