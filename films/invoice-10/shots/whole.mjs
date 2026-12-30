export default { page: {
  html: (w) => `<h2 class="ttl a fixed" data-word="0"></h2><h2 class="ttl b" data-word="1"></h2>
<div class="mini">${w.sheet(['6','8'])}</div>
<div class="parade">${w.files.map(([n, c, l]) => `<div class="card"><h3>${c}</h3><p>${n}</p><pre>${l.join('\n')}</pre></div>`).join('')}</div>
<p class="fine">Real output. Parties and tax rates adapted to each country.</p>
<div class="slot"><span>Peppol access point</span><b>not included</b></div><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.ttl{left:0;right:0;top:50px;text-align:center}.mini .inv{left:50px;top:170px;scale:.85;transform-origin:0 0}
.parade{position:absolute;left:890px;top:300px;width:960px;height:540px}.card{position:absolute;left:0;top:0;width:960px;height:520px;padding:34px 36px;background:#0d1626;border:2px solid #55d39a;border-radius:18px;box-sizing:border-box;--c:#55d39a}
.card h3{margin:0;font:700 72px var(--head);color:var(--ink)}.card p{margin:16px 0 60px;font-size:48px;color:var(--accent)}.card pre{margin:0;font:450 40px/1.6 var(--code);color:var(--ink);white-space:pre}
.fine{position:absolute;right:80px;top:880px;margin:0;font-size:30px;color:var(--ink)}
.slot{position:absolute;left:1010px;top:400px;width:720px;height:300px;border:6px dashed var(--quiet);border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.slot span{font:700 56px var(--head)}.slot b{font:450 38px var(--code);color:#ffd0c7}`,
  play(t, p, w, kit) {
    p.light(t, [[0, {}], [1.6, { at: '.parade', dim: 0.75 }], [9.4, {}]]);
    let at = 0;
    for (let i = 1; i < 6; i++) at += kit.ease(t, 0.3 + i * 1.45 - 0.45, 0.3 + i * 1.45);
    p.all('.card').forEach((c, i) => {
      const d = i - at, gone = Math.max(0, -d), wait = Math.max(0, d);
      c.style.transform = `translate(${wait * 16 - gone * 140}px, ${-wait * 22}px) scale(${1 - wait * 0.04})`;
      c.style.opacity = d < -0.5 ? 0 : wait > 0.6 ? 0 : 1 - gone * 2;
      c.style.zIndex = 10 - i;
      for (const x of c.children) x.style.opacity = Math.max(0, 1 - wait * 3);
    });
    const k = kit.ease(t, 9.0, 9.6);
    p.$('.parade').style.opacity = 1 - k;
    p.$('.fine').style.opacity = 1 - k;
    p.$('.slot').style.opacity = k;
    p.camera(t, [[0, {}], [10.8, { nod: 6, yaw: -8 }], [14.6, {}]]);
  },
}};
