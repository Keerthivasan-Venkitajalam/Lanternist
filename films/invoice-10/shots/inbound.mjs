export default { page: {
  html: `<h2 class="ttl fixed" data-word="0"></h2><div class="sheet shot" data-hero><img src="assets/studio-check-light.png"></div>
<div class="found"><small>1 problem found</small><b>Amount to pay</b><p>The file says <em>2486.56</em>, but its lines add up to <strong>2468.56</strong>.</p><code>BR-CO-16</code></div><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.ttl{left:0;right:0;top:36px;text-align:center}.shot{position:absolute;left:300px;top:140px;width:1320px;height:825px;padding:0;overflow:hidden}.shot img{width:1320px;display:block}
.found{position:absolute;left:720px;top:360px;width:1060px;box-sizing:border-box;padding:40px 56px;background:#fff;color:var(--print);border-radius:22px;border-left:18px solid var(--wrong);box-shadow:0 40px 90px #000a;font-family:var(--body)}
.found small{display:block;font-size:34px;color:#4b5160}.found b{display:block;font:700 66px var(--head);margin:6px 0}.found p{margin:0;font-size:52px;line-height:1.35}.found em{font-style:normal;font-weight:700;color:#a93022}.found strong{color:#0a5c39}.found code{display:block;margin-top:16px;font:450 34px var(--code);color:#4b5160}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 2.2, 3.0);
    p.put('.found', { fade: k, scale: 0.6 + 0.4 * k, x: 200 * (1 - k), y: -120 * (1 - k) });
    p.light(t, [[0, {}], [2.4, { at: '.found', dim: 0.5 }]]);
  },
}};
