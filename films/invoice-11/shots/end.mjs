export default { page: {
  html: (w) => `${w.sheet('e', '<span class="total own" id="total">€2,468.56 <em>✓</em></span>')}<div class="ending" data-hero><div class="logo"><svg viewBox="0 0 32 32" width="190" height="190"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="M19 6.5V11h4.5z" fill="#b9dcc8"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h1 class="name" data-word="0"></h1><p class="line" data-word="1"></p><p class="code" data-word="2"></p></div><p class="said fixed" data-voice></p>`,
  css: (w) => `${w.css} .inv.e{left:580px;top:16px;height:880px;padding-top:44px} .inv.e .acc{display:none} .inv em{font-style:normal;color:#1d7a47}
   .ending{position:absolute;left:260px;top:170px;width:1400px;text-align:center} .rule{height:6px;background:#f4f6f1;margin:30px 0}
   .ending .name{font:800 190px/1.1 var(--head);margin:30px 0 10px} .ending .line{font-size:54px;margin:0 0 40px} .ending .code{font:500 34px var(--code);color:var(--quiet);margin:0}
   .said{position:absolute;left:0;right:0;top:1000px;text-align:center;font-size:36px;margin:0}`,
  play(t, p, w, kit) {
    const gone = kit.ease(t, 5.6, 6.3);
    p.put('.inv', { fade: 1 - gone });
    p.$('.inv').style.visibility = gone >= 1 ? 'hidden' : '';
    p.put('.ending', { fade: kit.ease(t, 6.0, 6.8) });
    p.gather(t, '.logo', 6.2);
    p.mood(t, [[0, '#2f9e62']]);
    p.camera(t, [[0, {}], [10, {}]]);
    p.light(t, [[0, {}], [1, { at: '.inv .pay', dim: 0.1 }], [3.4, {}]]);
  },
} };
