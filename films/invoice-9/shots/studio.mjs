export default { page: {
  html: () => `<div class="shot"><img src="assets/studio-light.png" width="1360" height="850"><i class="veil"></i></div><div class="card"><p class="h"><span>To pay</span><b>€2,468.56</b></p><p class="ok">✓ Every rule passes. This invoice is ready.</p></div><div class="bar fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div>`,
  css: () => `:host{--accent:#7ee0a8!important} .stage{background:#12352f}
  .shot{position:absolute;left:280px;top:30px;width:1360px;height:850px;box-shadow:0 40px 80px rgba(0,0,0,.5)} .shot img{display:block}
  .veil{position:absolute;inset:0;background:#06140f;opacity:0}
  .card{position:absolute;box-sizing:border-box;background:#fff;color:#1c1c1e;border-radius:28px;box-shadow:0 50px 100px rgba(0,0,0,.55);opacity:0}
  .card{left:420px;top:330px;width:1080px;padding:50px 60px} .card p{margin:0} .h{display:flex;justify-content:space-between;align-items:center;font:600 46px var(--body)} .h b{font:700 100px var(--head)} .ok{margin-top:36px!important;padding:34px 36px;border-radius:18px;background:#e3f2e8;color:#0d5a2e;font:600 46px var(--body);white-space:nowrap}
  .bar{position:absolute;left:0;right:0;bottom:0;height:200px;padding:14px 100px;box-sizing:border-box;text-align:center;background:#12352f} .bar .title{margin:0 0 8px} .bar p{margin:0}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 1.6, 1.6 + 0.7);
    p.$('.veil').style.opacity = 0.8 * k;
    p.$('.card').style.opacity = k;
    p.$('.card').style.transform = `translateY(${90 * (1 - k)}px)`;
    p.light(t, [[0, {}], [0.6 + 0.4, { at: '.card', dim: 0.2 }]]);
  },
} };
