export default { page: {
  html: (w) => `${w.sheet(['8','6'])}<h2 class="ttl fixed" data-word="0"></h2><div class="gap fixed"><b>€18.00</b><span>more than work and tax</span></div><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.inv{left:100px;top:30px}.ttl{left:1130px;top:220px;width:720px;font-size:84px}
.gap{position:absolute;left:1110px;top:700px}.gap b{display:block;font:700 150px var(--head);color:#ff7a66}.gap span{font-size:38px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    const on = (s, a) => p.mark(s, kit.ease(t, a, a + 0.5), { kind: 'under', colour: '#55d39a' });
    on('.a1', 2.8); on('.a2', 3.8); on('.v1', 4.8); on('.v2', 5.8);
    p.light(t, [[0, {}], [1.4, { at: '.inv', dim: 0.3 }], [3, { at: 'table', dim: 0.3 }], [5.4, { at: '.inv', dim: 0.3 }], [8.4, { at: '.pay', dim: 0.3 }]]);
    const bad = t > 8.2;
    p.$('.total').style.color = bad ? 'var(--wrong)' : '';
    p.mark('.total', kit.ease(t, 8.2, 8.8), { kind: 'ring', colour: '#c8402f' });
    p.put('.gap', { fade: kit.ease(t, 8.6, 9.2), y: 30 * (1 - kit.ease(t, 8.6, 9.2)) });
  },
}};
