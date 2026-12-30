const ROWS = [['1,900.00', 'workshop'], ['159.96', 'books'], ['399.00', 'VAT 21 %'], ['9.60', 'VAT 6 %']];
export default { page: {
  html: (w) => `${w.sheet({ cls: 'a', total: '€2,486.56', tag: 'received: amount due changed by hand (test)' })}
  <div class="col">${ROWS.map(([v, n]) => `<div class="row"><span>${n}</span><b>${v}</b></div>`).join('')}<div class="rule"></div>
  <div class="true">2,468.56<em>its lines add up to</em></div><div class="claim"><span>2,4</span><i class="d">86</i><span>.56</span></div><em class="says">the file says</em></div>
  <h2 class="title fixed" data-word="0"></h2><p class="code fixed br" data-word="1"></p><p data-voice></p>`,
  css: (w) => `${w.css} .a{left:810px;top:240px} .a th{font-size:28px} .a td{font-size:34px} .a .to,.a .top,.a .file{font-size:30px}
  .col{position:absolute;left:80px;top:210px;width:640px} .row{display:flex;justify-content:space-between;align-items:baseline;height:74px;font-size:32px;color:#c3cede} .row b{font:700 52px/1 var(--head);color:var(--ink)}
  .rule{height:5px;background:var(--ink);margin:10px 0 20px} .claim,.true{font:700 112px/1.1 var(--head);text-align:right;white-space:nowrap} .claim{color:var(--red);margin-top:10px} .true{color:#4fd694}
  em{display:block;font:normal 30px var(--body);color:var(--quiet)} .claim{display:flex;justify-content:flex-end} .says{text-align:right} .d{font-style:normal;display:inline-block} .br{position:absolute;right:200px;bottom:150px;font-size:34px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    p.mood(t, [[0, null], [4.6, 'var(--red)']]);
    p.mark('.total', kit.ease(t, 1.2, 1.9), { kind: 'ring', colour: '#c92a31' });
    p.arrive(t, '.row', 2.2, { every: 0.45, y: -30 });
    p.$('.rule').style.opacity = kit.ease(t, 4, 4.3);
    p.$('.true').style.opacity = kit.ease(t, 4.3, 4.8);
    p.$('.claim').style.opacity = kit.ease(t, 4.8, 5.3);
    const f = kit.leave(t, 7, 8.2), d = p.$('.d');
    d.style.transform = `translateY(${620 * f}px) rotate(${40 * f}deg)`; d.style.opacity = 1 - kit.ease(t, 7.8, 8.3);
    p.$('.claim').style.opacity = p.$('.says').style.opacity = kit.ease(t, 4.8, 5.3) * (1 - kit.ease(t, 8.3, 9));
    p.$('.total').textContent = t > 7.6 ? '€2,468.56' : '€2,486.56';
    p.$('.total').style.color = t > 7.6 ? '#157a4b' : '#c92a31';
  },
} };
