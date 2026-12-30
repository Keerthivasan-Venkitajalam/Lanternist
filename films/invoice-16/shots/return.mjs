const MARK = `<svg class="logo" viewBox="0 0 32 32" width="230" height="230"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="M19 6.5V11h4.5z" fill="#b9dcc8"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export default { page: {
  html: (w) => `<div class="a">${w.invoice('2,468.56')}</div><div class="obj" data-hero></div><p class="v fixed" data-voice></p><div class="end">${MARK}</div><h1 class="display n" data-word="0"></h1><p class="line l" data-word="1"></p><p class="code u" data-word="2"></p>`,
  css: (w) => `${w.css} .inv{left:190px;top:200px} #inv-total{background:var(--fits);color:#0d1f16} .obj{left:1140px;top:170px;width:620px;height:780px}
  .v{position:absolute;left:190px;bottom:50px;width:900px;font-size:44px}
  .end{position:absolute;left:505px;top:190px} .n{position:absolute;left:0;right:680px;top:450px;text-align:center} .l{position:absolute;left:0;right:680px;top:690px;text-align:center;font-size:50px} .u{position:absolute;left:0;right:680px;top:790px;text-align:center;font-size:36px;color:var(--paper)}`,
  play(t, p, w, kit) {
    w.slot.say('#6fc79a');
    const k = kit.clamp((t - 0.6) / 0.8);
    w.slot.coin.visible = k > 0 && k < 1;
    w.slot.coin.position.set(0, 1.24 + 0.34 * (1 - kit.ease(k, 0, 0.6)), 0.44 - 0.3 * kit.ease(k, 0.55, 1));
    w.slot.coin.rotation.set(0, Math.PI / 2, 0);
    p.solid(t, '.obj', w.slot, { yaw: -26 + 1.5 * t, pitch: 10 });
    const out = 1 - kit.ease(t, 3.7, 4.5);
    p.$('.v').style.left = t > 5 ? '0px' : '190px'; p.$('.v').style.width = t > 5 ? '1240px' : '900px'; p.$('.v').style.textAlign = t > 5 ? 'center' : 'left';
    p.$('.a').style.opacity = out;
    p.$('.v').style.opacity = t < 4.4 ? 1 : kit.ease(t, 5.4, 5.7);
    p.$('.end').style.opacity = t > 4.1 ? 1 : 0;
    p.gather(t, '.logo', 4.1);
    p.mood(t, [[0, 'var(--fits)']]);
  },
} };
