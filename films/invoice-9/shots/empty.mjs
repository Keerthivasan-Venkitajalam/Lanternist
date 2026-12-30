export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div>
  <div class="hero" data-hero>${w.sheet}<div class="back"><p>a page,<br>not data</p></div></div>
  <div class="soft"><p class="who">Her customer's software</p>${['Invoice lines', 'VAT', 'Amount to pay'].map((n, i) => `<div class="f f${i}"><span>${n}</span><b>—</b></div>`).join('')}<p class="no">nothing to read</p></div>`,
  css: (w) => `:host{--accent:#ff6a58!important} ${w.css}
  .left{width:520px}
  .hero{position:absolute;left:690px;top:70px;width:700px;height:940px}
  .back{position:absolute;inset:0;background:#dcddd5;opacity:0;display:grid;place-items:center}
  .back p{margin:0;padding:50px 60px;border:6px dashed #7b837a;font:700 60px/1.2 var(--head);color:#3f473f;text-align:center}
  .soft{position:absolute;left:1430px;top:220px;width:430px;box-sizing:border-box;padding:30px;background:#0b231f;border:3px solid #35584f;border-radius:14px}
  .who{margin:0 0 14px;font-size:30px;color:#c2d5cd}
  .f{margin-top:22px;padding:18px 20px;border:3px solid #35584f;border-radius:8px;display:flex;justify-content:space-between;font-size:36px} .f b{font-family:var(--code)}
  .no{margin:34px 0 0;font:700 44px var(--head);color:#ff6a58}`,
  play(t, p, w, kit) {
    const turn = kit.ease(t, 1.4, 2.8);
    p.$('.a4').style.visibility = turn > 0.5 ? 'hidden' : 'visible';
    const sx = Math.abs(Math.cos(turn * Math.PI));
    p.$('.hero').style.transform = `scaleX(${Math.max(sx, 0.02) * 0.94}) scaleY(0.94) rotate(-1.2deg)`;
    p.$('.back').style.opacity = turn > 0.5 ? 1 : 0;
    [3.4, 5.0, 6.4].forEach((a, i) => {
      const e = p.$(`.f${i}`), on = t > a;
      e.style.borderColor = on ? '#ff6a58' : '#35584f';
      e.style.color = on ? '#ff6a58' : '#f2f5f1';
      e.style.transform = `translateX(${kit.pulse(t, a, a + 0.5) * 12}px)`;
    });
    p.$('.no').style.opacity = kit.ease(t, 6.6, 7.1);
    p.camera(t, [[0, {}], [7.6, {}], [11.5, { nod: 2, yaw: -6 }]]);
    p.light(t, [[0, {}], [3.4, { at: '.soft', dim: 0.35 }]]);
  },
} };
