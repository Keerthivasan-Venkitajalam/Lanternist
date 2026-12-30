export default { page: {
  html: () => `<h2 class="title fixed" data-word="0"></h2><div class="window" data-title="Invoice Studio · Check a file" data-hero><img src="assets/studio-check-light.png" width="1200" height="750"></div>
  <div class="sheet found" id="found"><h3>1 problem found</h3><p class="what"><i>!</i>Amount to pay</p><p class="msg">The file says <b>2486.56</b>, but its lines add up to <b>2468.56</b>.</p><p class="rule">BR-CO-16 · written as CII</p></div><p class="said fixed" data-voice></p>`,
  css: (w) => `${w.css} .window{position:absolute;left:360px;top:110px;width:1200px} .window img{display:block}
   h2.title{position:absolute;left:0;right:0;top:20px;text-align:center;margin:0;font-size:62px}
   .found{position:absolute;left:600px;top:330px;width:1160px;box-sizing:border-box;padding:44px 60px;background:var(--sheet);color:var(--black);border-radius:16px;border:8px solid #c8321e;box-shadow:0 40px 90px rgba(0,0,0,.55)}
   .found h3{font:800 68px var(--head);margin:0 0 26px} .what{font:800 46px var(--head);margin:0 0 14px} .what i{display:inline-block;width:52px;height:52px;line-height:52px;border-radius:50%;background:#c8321e;color:#fff;text-align:center;font-style:normal;margin-right:20px;font-size:36px}
   .msg{font:450 50px/1.35 var(--body);margin:0 0 24px} .msg b{font-weight:800} .rule{font:500 34px var(--code);color:#47514e;margin:0}
   .said{position:absolute;left:0;right:0;top:962px;text-align:center;font-size:38px;margin:0}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 2.8, 4.0);
    // the small box of the real screen comes out of it, with its own words, large
    p.put('#found', { x: 120 * (1 - k), y: -110 * (1 - k), scale: 0.35 + 0.65 * k, fade: kit.clamp(k * 3) });
    p.put('.window', { x: -200 * k, fade: 1 - 0.45 * k });
    p.camera(t, [[0, {}], [7.5, {}]]);
  },
} };
