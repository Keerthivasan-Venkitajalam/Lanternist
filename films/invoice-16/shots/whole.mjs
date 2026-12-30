const F = [['Peppol', 'Belgium, cross-border', '#7db8ff', 'billing:3.0'], ['XRechnung', 'Germany', '#e9c46a', 'xrechnung_3.0'], ['Factur-X', 'France, Germany', '#d59bff', 'PDF + factur-x.xml'],
  ['eRačun', 'Croatia', '#ff9d8a', 'cius-2025:1.0'], ['CIUS-RO', 'Romania', '#8fe0c4', 'CIUS-RO:1.0.1'], ['KSeF', 'Poland', '#f3b36b', 'FA (3), 1-0E']];
export default { page: {
  html: (w) => `<div class="obj" data-hero></div>${w.invoice('2,468.56')}<div class="grid">${F.map(([n, m, c, x], i) => `<div class="glass card p${i}" style="--c:${c}"><h3>${n}</h3><p class="what">${m}</p><pre>${x}</pre></div>`).join('')}</div><h2 class="title fixed t" data-word="0"></h2>`,
  css: (w) => `${w.css} .inv{left:40px;top:220px} #inv-total{background:var(--fits);color:#0d1f16} .obj{left:760px;top:300px;width:400px;height:620px}
  .card{position:absolute;width:600px;height:240px;box-sizing:border-box;padding:24px 34px} .card h3{font-size:58px} .card pre{font-size:36px} .card .what{font-size:36px;margin:0 0 14px}
  ${[0, 1, 2, 3, 4, 5].map((i) => `.p${i}{left:${i < 3 ? 110 : 1250}px;top:${210 + (i % 3) * 270}px}`).join('')} .t{position:absolute;left:0;right:0;top:60px;text-align:center}`,
  play(t, p, w, kit) {
    w.slot.say('#6fc79a');
    const at = p.solid(t, '.obj', w.slot, { yaw: -12 + 1.4 * t, pitch: 8 });
    p.mood(t, [[0, 'var(--fits)']]);
    p.become(t, '#inv', '.card', 0.1, { seconds: 2.7, by: at([0, 1.24, 0.16]) });
    const i = Math.floor((t - 4) / 1.6);
    if (i >= 0 && i < 6) p.mark(p.all('.card')[i], 1, { kind: 'frame', colour: 'var(--paper)' });
    p.light(t, [[0, {}]]);
  },
} };
