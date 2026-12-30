const L = [['1,900.00', 'workshop'], ['159.96', 'books'], ['399.00', 'VAT 21 %'], ['9.60', 'VAT 6 %']];
export default { page: {
  html: (w) => `<div class="obj" data-hero></div>${w.invoice('2,486.56')}
  <div class="sum">${L.map(([a, n], i) => `<div class="glass ln l${i}" style="--c:var(--fits)"><span>${n}</span><b>${a}</b></div>`).join('')}</div>
  <div class="digits"><span>€</span><span>2</span><span>,</span><span>4</span><span id="d8">8</span><span id="d6">6</span><span>.</span><span>5</span><span>6</span></div>
  <div class="back">€18.00<span>too much</span></div><h2 class="title fixed t" data-word="0"></h2>`,
  css: (w) => `${w.css} .inv{left:100px;top:300px} #inv-total{background:var(--claim);color:#170e08} .obj{left:640px;top:0;width:640px;height:660px}
  .t{position:absolute;left:90px;top:120px;width:480px}
  .sum{position:absolute;left:150px;right:150px;top:660px;display:flex;justify-content:space-between} .ln{width:370px;box-sizing:border-box;padding:14px 26px;text-align:center} .ln span{display:block;font:450 32px var(--body);color:var(--paper)} .ln b{font:500 58px var(--code);color:var(--paper)}
  .back{position:absolute;left:1360px;top:300px;font:700 92px/1.1 var(--code);color:var(--claim)} .back span{display:block;font:450 44px var(--body);color:var(--paper)}
  .digits{position:absolute;left:0;right:0;top:810px;text-align:center;font:700 140px/1.1 var(--code);color:var(--claim);white-space:nowrap} .digits span{display:inline-block;position:relative}`,
  play(t, p, w, kit) {
    w.slot.say(t > 7.4 ? '#6fc79a' : '#f0a21c');
    w.slot.pour(t, 6.5);
    w.slot.button.position.z = 0.12 - 0.035 * kit.pulse(t, 6.2, 6.8);
    const at = p.solid(t, '.obj', w.slot, { yaw: -14 + 1.6 * t, pitch: 9 });
    // the page falls into grains, they go into the slot, and come out as its own lines
    p.become(t, '#inv', '.sum', 0.6, { seconds: 2.8, by: at([0, 1.24, 0.16]) });
    L.forEach((_, i) => p.mark('.l' + i, kit.ease(t, 3.5 + i * 0.3, 3.9 + i * 0.3) * (1 - kit.ease(t, 5, 5.4)), { kind: 'frame', colour: 'var(--fits)' }));
    p.$('.digits').style.opacity = kit.ease(t, 4.2, 4.8);
    const s = kit.ease(t, 5.4, 6.7), arc = Math.sin(s * Math.PI);
    p.$('#d8').style.transform = `translate(${s}ch, ${-arc * 90}px)`;
    p.$('#d6').style.transform = `translate(${-s}ch, ${arc * 60}px)`;
    p.$('.digits').style.color = t > 6.8 ? 'var(--fits)' : 'var(--claim)';
    p.light(t, [[0, {}], [3.2, { at: '.sum', dim: 0.3 }], [5.2, { at: '.digits', dim: 0.5 }], [8, {}]]);
    p.$('.back').style.opacity = kit.ease(t, 7.3, 7.9);
    p.mood(t, [[0, '#d9803a'], [6.8, 'var(--fits)']]);
  },
} };
