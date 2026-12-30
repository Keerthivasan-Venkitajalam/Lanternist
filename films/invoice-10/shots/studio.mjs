export default { page: {
  html: `<h2 class="ttl fixed" data-word="0"></h2><div class="sheet shot" data-hero><img src="assets/studio-light.png"></div><div class="spot"></div>
<div class="ok"><b>€2,468.56</b><span>✓ Every rule passes. This invoice is ready.</span></div><div class="msg"><i></i><div><small>Leave the buyer reference out, and it answers:</small><b>Peppol requires a buyer reference or an order reference.</b><code>PEPPOL-EN16931-R003</code></div></div><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.ttl{left:0;right:0;top:40px;text-align:center}.shot{position:absolute;left:340px;top:135px;width:1240px;height:775px;padding:0;overflow:hidden}.shot img{width:1440px;margin-left:-200px;display:block}.spot{position:absolute;left:1070px;top:300px;width:490px;height:130px}
.ok{position:absolute;left:700px;top:430px;width:1100px;box-sizing:border-box;background:#e9f4ee;color:#0a5c39;border-radius:20px;padding:30px 50px;box-shadow:0 30px 60px #0008;font-family:var(--body)}.ok b{display:block;font:700 120px var(--head);color:var(--print)}.ok span{font-size:44px}
.msg{position:absolute;left:360px;top:680px;width:1200px;background:var(--paper);color:var(--print);border-left:18px solid var(--wrong);border-radius:8px;padding:34px 46px;box-shadow:0 30px 60px #0008;font-family:var(--body)}.msg small{display:block;font-size:32px;color:#4b5160;margin-bottom:8px}.msg b{display:block;font-size:42px}.msg code{font:450 30px var(--code);color:var(--wrong)}`,
  play(t, p, w, kit) {
    p.light(t, [[0, {}], [2.4, { at: '.spot', dim: 0.55 }], [4.2, {}]]);
    const o = kit.ease(t, 1.2, 1.9), k = kit.ease(t, 4.6, 5.2);
    p.put('.ok', { fade: o * (1 - kit.ease(t, 4.2, 4.6)), scale: 0.7 + 0.3 * o, x: 160 * (1 - o), y: -90 * (1 - o) });
    p.put('.msg', { fade: k, y: 50 * (1 - k) });
  },
}};
