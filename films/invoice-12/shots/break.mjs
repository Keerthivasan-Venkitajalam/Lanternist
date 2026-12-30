export default { page: {
  html: (w) => `${w.sheet({ cls: 'a', stamp: 'Returned<br>a PDF is not an e-invoice' })}<div class="unpaid">€2,468.56<span>unpaid</span></div><h2 class="title fixed" data-word="0"></h2><p class="small fixed ex" data-word="1"></p><p data-voice></p>`,
  css: (w) => `${w.css} .a{left:440px;top:200px} .a .stamp{left:24px;top:545px;font-size:42px;background:#f7f8f6} .unpaid{position:absolute;right:90px;top:480px;font:700 66px/1 var(--head);color:var(--red);text-align:right} .unpaid span{display:block;font-size:44px;margin-top:8px;color:var(--ink)}
  .ex{position:absolute;left:50px;bottom:14px;font-size:24px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    const out = kit.leave(t, 1.3, 1.9), back = kit.arrive(t, 2, 3);
    const x = t < 1.95 ? 1900 * out : -20 + 1900 * (1 - back);
    const shift = t > 4.6 ? -200 * kit.ease(t, 4.6, 5.6) : 0;
    p.$('.a').style.transform = `translateX(${x + shift}px) rotate(${t < 1.95 ? 4 * out : -1.5}deg)`;
    const s = p.$('.stamp'), d = kit.drop(t, 5, 0.25, 0.1);
    s.style.opacity = t > 5 ? 1 : 0; s.style.transform = `rotate(-7deg) scale(${1 + 0.8 * (1 - d)})`;
    const u = p.$('.unpaid'); u.style.opacity = kit.ease(t, 6.6, 7.4);
    p.$('.file').style.opacity = t > 4.9 ? 0 : 1;
    p.mood(t, [[0, null], [5, 'var(--red)']]);
    p.light(t, [[0, {}], [6.4, { at: '.stamp', dim: 0.35 }], [8, {}]]);
  },
} };
