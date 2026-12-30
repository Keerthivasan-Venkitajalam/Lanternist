const J = `{ "lines": [
  { "name": "Brand identity workshop",
    "quantity": 2,  "unitPrice": 950,
    "vat": { "rate": 21 } },
  { "name": "Design books",
    "quantity": 4,  "unitPrice": 39.99,
    "vat": { "rate": 6 } }
] }`;
export default { page: {
  html: (w) => `${w.sheet({ cls: 'a' })}<div class="glass data" style="--c:#7db8ff"><p>invoice.json</p><pre class="code">${J}</pre></div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .a{left:440px;top:230px} .data{position:absolute;left:435px;top:240px;width:1050px;height:640px;box-sizing:border-box;padding:40px 50px;background:#101e36}
  .data p{margin:0 0 16px;font:30px var(--code);color:#7db8ff} .data pre{margin:0;font-size:40px;line-height:1.5}`,
  play(t, p) { p.become(t, '.a', '.data', 1.15, { seconds: 0.8 }); p.light(t, [[0, {}], [2.8, { at: '.data pre', dim: 0.3 }]]); },
} };
