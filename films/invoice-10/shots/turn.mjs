export default { page: {
  html: (w) => `${w.sheet(['8','6'])}<h2 class="ttl" data-word="0"></h2>
<div class="col"><div class="t t0"><span>Workshop</span><i>1,900.00</i></div><div class="t t1"><span>Design books</span><i>159.96</i></div><div class="t t2"><span>VAT 21 %</span><i>399.00</i></div><div class="t t3"><span>VAT 6 %</span><i>9.60</i></div><div class="bar"></div><div class="res"><span>To pay</span><i>€2,468.56</i></div></div>
<b class="fly f0">1,900.00</b><b class="fly f1">159.96</b><b class="fly f2">399.00</b><b class="fly f3">9.60</b><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.inv{left:60px;top:30px}.ttl{left:1110px;top:110px;width:760px;color:var(--accent);font-size:64px}
.col{position:absolute;left:1100px;top:250px;width:700px;font-variant-numeric:tabular-nums}
.t{display:flex;justify-content:space-between;align-items:baseline;height:104px}.t span,.res span{font-size:36px;color:#e6ebf7;white-space:nowrap}.t i,.res i{font-style:normal;font-family:var(--head);font-weight:700;color:var(--accent)}.t i{font-size:76px}
.bar{height:7px;background:var(--accent);margin:14px 0 22px;transform-origin:left}.res{display:flex;justify-content:space-between;align-items:baseline}.res i{font-size:118px}
.fly{position:absolute;left:0;top:0;font:700 56px var(--head);color:var(--accent);white-space:nowrap}`,
  play(t, p, w, kit) {
    const from = ['.a1', '.a2', '.v1', '.v2'];
    from.forEach((s, i) => {
      const a = 1.4 + i * 0.55, k = kit.ease(t, a, a + 1.1), src = p.box(s), dst = p.box('.t' + i + ' i');
      const f = p.$('.f' + i);
      f.style.opacity = t > a && k < 1 ? 1 : 0;
      f.style.transform = `translate(${kit.mix(src.x, dst.x, k)}px, ${kit.mix(src.y, dst.y, k) - Math.sin(k * Math.PI) * 130}px) scale(${kit.mix(0.6, 1.3, k)})`;
      p.$('.t' + i + ' i').style.opacity = k >= 1 ? 1 : 0;
      p.$('.t' + i + ' span').style.opacity = kit.ease(t, a + 0.6, a + 1.1);
      p.$(s).style.color = t > a ? '#0a5c39' : '';
    });
    p.$('.bar').style.transform = `scaleX(${kit.ease(t, 4.2, 4.8)})`;
    p.$('.res span').style.opacity = kit.ease(t, 4.7, 5.2);
    p.$('.res i').textContent = t < 4.8 ? '' : '€' + (2468.56 * kit.ease(t, 4.8, 6.0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    p.camera(t, [[0, {}], [8.4, { at: '.pay', fill: 0.72 }], [13.6, {}]]);
    p.light(t, [[0, {}], [1.2, { at: '.inv', dim: 0.15 }], [5.4, { at: '.res', dim: 0.15 }], [8.4, { at: '.pay', dim: 0.2 }], [12.6, {}]]);
    const k = kit.ease(t, 8.6, 10.4), d1 = p.$('.d1'), d2 = p.$('.d2'), dx = p.box('.d2').x - p.box('.d1').x;
    d1.style.transform = `translate(${k * dx}px, ${-Math.sin(k * Math.PI) * 90}px)`;
    d2.style.transform = `translate(${-k * dx}px, ${Math.sin(k * Math.PI) * 70}px)`;
    const col = t < 8.2 ? '' : k < 1 ? '#b53525' : '#0a5c39';
    d1.style.color = d2.style.color = col;
    p.$('.total').style.color = k >= 1 ? '#0a5c39' : '';
  },
}};
