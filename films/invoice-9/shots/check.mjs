export default { page: {
  html: () => `<div class="shot"><img src="assets/studio-check-light.png" width="1360" height="850"><i class="veil"></i></div><div class="card"><p class="h">1 problem found</p><p class="a"><i>!</i> Amount to pay</p><p class="s">The file says <b class="bad">2486.56</b>,<br>but its lines add up to <b class="good">2468.56</b>.</p><p class="r">BR-CO-16</p></div><div class="bar fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div>`,
  css: () => `:host{--accent:#ff6a58!important} .stage{background:#12352f}
  .shot{position:absolute;left:280px;top:30px;width:1360px;height:850px;box-shadow:0 40px 80px rgba(0,0,0,.5)} .shot img{display:block}
  .veil{position:absolute;inset:0;background:#06140f;opacity:0}
  .card{position:absolute;box-sizing:border-box;background:#fff;color:#1c1c1e;border-radius:28px;box-shadow:0 50px 100px rgba(0,0,0,.55);opacity:0}
  .card{left:370px;top:160px;width:1180px;padding:44px 70px;border:8px solid #c4122c} .card p{margin:0} .h{font:700 56px var(--head)} .a{margin-top:22px!important;font:700 48px var(--body)} .a i{display:inline-block;width:56px;height:56px;border-radius:50%;background:#c4122c;color:#fff;font-style:normal;text-align:center;line-height:56px;margin-right:18px} .s{margin-top:18px!important;font:500 54px/1.6 var(--body)} .s b{font:700 100px var(--head)} .bad{color:#c4122c} .good{color:#12703a} .r{margin-top:12px!important;font:500 34px var(--code);color:#4a4a50}
  .bar{position:absolute;left:0;right:0;bottom:0;height:200px;padding:14px 100px;box-sizing:border-box;text-align:center;background:#12352f} .bar .title{margin:0 0 8px} .bar p{margin:0}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 2.4, 2.4 + 0.6);
    p.$('.veil').style.opacity = 0.9 * k;
    p.$('.card').style.opacity = k;
    p.$('.card').style.transform = `translateY(${90 * (1 - k)}px)`;
    p.light(t, [[0, {}], [1.4 + 0.4, { at: '.card', dim: 0.2 }]]);
  },
} };
