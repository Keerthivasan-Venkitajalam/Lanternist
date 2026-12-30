// The real screen of the Studio, and its one red sentence brought close.
export default { page: {
  html: () => `<h2 class="title fixed hl" data-word="0"></h2>
    <div class="shot" data-hero><img src="assets/studio-check-light.png" width="1224" height="765"><i class="ring"></i></div>
    <div class="found window" data-title="Invoice Studio · Check a file"><p class="n">1 problem found</p><div class="why"><b>!</b><div><h3>Amount to pay</h3><p>The file says <em class="bad">2486.56</em>, but its lines add up to <em class="good">2468.56</em>. <span>BR-CO-16</span></p></div></div></div>`,
  css: (w) => `${w.css}
    .hl{position:absolute;left:0;right:0;top:44px;text-align:center}
    .shot{position:absolute;left:348px;top:200px;width:1224px;height:765px;box-shadow:0 30px 90px #000c}.shot img{display:block}
    .ring{position:absolute;left:796px;top:158px;width:388px;height:88px;border:6px solid var(--wrong);border-radius:14px}
    .found{position:absolute;left:330px;top:330px;width:1260px;padding:56px 70px;background:#fff;color:#1d1d1f;border-radius:30px;box-shadow:0 40px 110px #000d;box-sizing:border-box}
    .found .n{font-size:44px;font-weight:700;margin:0 0 30px}.why{display:flex;gap:34px}
    .why>b{flex:none;width:70px;height:70px;border-radius:50%;background:#c30019;color:#fff;font:700 46px/70px var(--body);text-align:center}
    .why h3{font-size:56px;margin:0 0 14px}.why p{font-size:62px;line-height:1.3;margin:0}.why span{font-size:36px;color:#6e6e73}.why em{font-style:normal;font-weight:700;border-radius:10px;padding:0 8px}`,
  play(t, p, w, kit) {
    p.$('.ring').style.opacity = kit.ease(t, 1.4, 2);
    const k = kit.ease(t, 2.6, 3.8);
    const f = p.$('.found');
    f.style.opacity = k;
    f.style.transform = `translate(${(1 - k) * 250}px,${(1 - k) * -90}px) scale(${0.35 + 0.65 * k})`;
    p.$('.shot').style.opacity = 1 - 0.85 * k;
    const a = kit.ease(t, 5, 5.6), b = kit.ease(t, 6.4, 7);
    p.$('.bad').style.background = `rgba(255,106,77,${0.45 * a})`;
    p.$('.good').style.background = `rgba(88,214,141,${0.55 * b})`;
    p.camera(t, [[0, {}], [7.6, { at: '.found', fill: 0.76 }]]);
    p.$('.hl').style.color = t > 6.4 ? 'var(--right)' : '';
  },
} };
