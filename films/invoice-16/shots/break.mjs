export default { page: {
  html: (w) => `<div class="huge" id="sum">€2,486.56</div><div class="obj" data-hero></div><div id="paid">PAID</div>${Array.from({ length: 18 }, (_, i) => `<div class="eur" id="c${i}"></div>`).join('')}<h2 class="title fixed t" data-word="0"></h2>`,
  css: (w) => `${w.css} #sum{position:absolute;left:0;right:0;top:230px;text-align:center;color:var(--claim);font-size:210px} .obj{left:760px;top:520px;width:400px;height:540px} .t{position:absolute;left:0;right:0;top:80px;text-align:center}
  #paid{position:absolute;left:1340px;top:640px;font:700 100px var(--head);color:var(--paper);border:10px solid var(--paper);border-radius:18px;padding:4px 34px}
  .eur{position:absolute;width:70px;height:70px;border-radius:50%;background:var(--brass);border:5px solid #f0d493;box-shadow:inset 0 0 0 10px #c4974a,inset 0 0 0 13px #f0d493}`,
  play(t, p, w, kit) {
    w.slot.say('#3a2a18');
    p.solid(t, '.obj', w.slot, { yaw: -18, pitch: 8 });
    const stamp = kit.drop(t, 5.0, 0.22, 0.05), e = p.$('#paid');
    e.style.opacity = t > 5.0 ? 1 : 0;
    e.style.transform = `rotate(-7deg) scale(${1 + (1 - stamp) * 0.8})`;
    // the money goes past the slot, not through it
    for (let i = 0; i < 18; i++) {
      const k = kit.clamp((t - 6.0 - i * 0.12) / 1.7), c = p.$('#c' + i);
      c.style.opacity = k > 0 && k < 1 ? 1 : 0;
      c.style.left = `${640 - k * (180 + kit.chance(i) * 420)}px`;
      c.style.top = `${480 - Math.sin(k * 2.6) * (40 + kit.chance(i, 2) * 80) + k * k * 640}px`;
    }
    p.light(t, [[0, {}], [1.6, { at: '#sum', dim: 0.45 }], [5, {}]]);
    p.mood(t, [[0, null], [5.0, '#b8321f']]);
  },
} };
