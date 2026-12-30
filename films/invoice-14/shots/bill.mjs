export default { room: { kind: 'dark', colour: '#2a0d10' }, page: {
  html: (w) => `<h2 class="title fixed hl" data-word="0"></h2>
    <div class="paper bill" data-hero><p class="small2">Atelier Lumière BV · INV-2026-0042</p><h3>Invoice to Brouwerij De Kroon</h3>${w.lines}<div class="tot"><span>To pay</span><b>€2,486.56</b></div><p class="note">Example invoice. The amount was changed for this film.</p></div>
    <div class="pay"><p>Payment to Atelier Lumière</p><div class="field"><span class="typed"></span></div></div>
    <svg class="pencil" viewBox="0 0 520 60" width="520" height="60"><polygon points="0,30 70,6 70,54" fill="#e8c9a0"/><polygon points="0,30 24,22 24,38" fill="#222"/><rect x="70" y="6" width="390" height="48" fill="#d2a94f"/><rect x="460" y="6" width="50" height="48" rx="8" fill="#ff6a4d"/></svg>
    `,
  css: (w) => `${w.css}
    .hl{position:absolute;left:0;right:0;top:50px;text-align:center}
    .bill{left:130px;top:210px;width:1030px}
    .small2{font-size:28px;color:#5c6a60;margin:0 0 8px}.note{font-size:24px;color:#5c6a60;margin:22px 0 0}
    .pay{position:absolute;left:1240px;top:420px;width:540px;font-size:34px;color:var(--quiet)}
    .field{height:150px;border:3px solid var(--brass);border-radius:16px;margin-top:10px;font:750 100px/150px var(--head);color:var(--slip);padding-left:28px}
    .pencil{position:absolute;left:1360px;top:590px;transform-origin:0 50%}`,
  play(t, p, w, kit) {
    const full = '€2,486.56';
    const n = Math.floor(kit.clamp((t - 6.6) / 2.2) * full.length + 0.001);
    p.$('.typed').textContent = full.slice(0, n);
    const k = kit.ease(t, 5.4, 6.5);
    p.$('.pencil').style.transform = `translate(${(1 - k) * 600 + n * 40}px,${(1 - k) * 300 + (t > 6.6 && t < 8.8 ? Math.sin(t * 30) * 5 : 0)}px) rotate(32deg)`;
    p.light(t, [[0, {}], [2.4, { at: '.r', dim: 0.35 }], [4, { at: '.tot', dim: 0.35 }], [6.6, { at: '.field', dim: 0.4 }]]);
    p.camera(t, [[0, { at: '.bill', fill: 0.7 }], [3.4, { at: '.bill', fill: 0.8 }], [6.8, {}]]);
  },
} };
