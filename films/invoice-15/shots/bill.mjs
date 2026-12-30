// The invoice line by line: each amount becomes a weight, then the printed total lands in the other pan.
const ROWS = [['Brand identity workshop', '1,900.00'], ['Design books', '159.96'], ['VAT 21 %', '399.00'], ['VAT 6 %', '9.60']];
const AT = [1.6, 2.7, 3.8, 4.9];
export default { page: {
  html: () => `<p class="who fixed">Jonas pays the bills at this brewery</p><div class="bill" id="bill"><h3>Atelier Lumière BV</h3><p class="to">INV-2026-0042 · to Brouwerij De Kroon NV</p>${ROWS.map((r, i) => `<div class="row r${i}"><span>${r[0]}</span><b>€${r[1]}</b></div>`).join('')}<div class="total"><span>To pay</span><b id="pay">€2,486.56</b></div></div><div class="obj" data-hero></div><p class="eg fixed">example invoice from the project</p><h2 class="head low fixed" data-word="0"></h2>`,
  css: (w) => `${w.css} .bill{left:100px;top:220px;width:780px;box-sizing:border-box} .obj{left:910px;top:250px;width:960px;height:620px} .eg{left:100px;top:900px} .who{position:absolute;left:100px;top:90px;margin:0;font:700 56px var(--head);color:var(--ink)} .head.low{top:930px;font-size:76px;left:800px;right:0} #pay{display:inline-block;padding:0 10px}`,
  play(t, p, w, kit) {
    const h = w.hero;
    h.weights.forEach((g, i) => { g.visible = t >= AT[i] - 0.3; g.position.y = 0.03 + 0.5 * (1 - kit.drop(t, AT[i] - 0.3, 0.35, 0.1)); });
    h.card.visible = t >= 6.3; h.card.position.y = 0.14 + 0.6 * (1 - kit.drop(t, 6.3, 0.4, 0.1)); h.tag.show(0);
    const loaded = AT.reduce((n, a) => n + kit.ease(t, a, a + 0.5), 0) / 4;
    h.tip(-0.8 * loaded + 1.6 * kit.settle(t, 6.65, 1.2, 0.4));
    p.solid(t, '.obj', h, { yaw: -14 + 1.2 * t, pitch: 14 });
    p.mood(t, [[0, null], [7.2, 'var(--wrong)']]);
    p.light(t, [[0, {}], [AT[0], { at: '.r0' }], [AT[1], { at: '.r1' }], [AT[2], { at: '.r2' }], [AT[3], { at: '.r3' }], [6.2, { at: '.total' }], [8, {}]]);
    p.mark('#pay', kit.ease(t, 8.2, 9), { kind: 'ring', colour: 'var(--wrong)' });
  },
} };
