// The sender's side: two fields of the real form are typed, and the Studio's own answer appears.
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="fields"><label>VAT number<b class="glass" id="vat"></b></label><label>Quantity<b class="glass" id="qty"></b></label><label>Price<b class="glass" id="price"></b></label></div><div class="win" data-hero><img src="assets/ready.png" width="1560"></div>`,
  css: (w) => `${w.css} .fields{position:absolute;left:180px;top:230px;width:1560px;display:grid;grid-template-columns:2fr 1fr 1fr;gap:36px} label{font:600 46px var(--body);color:var(--ink)} label b{display:block;margin-top:16px;height:136px;line-height:136px;padding:0 36px;border-radius:22px;color:var(--ink);--c:var(--brass);font:600 72px var(--head)} .win{position:absolute;left:180px;top:520px;width:1560px;height:408px;border-radius:52px;overflow:hidden;box-shadow:0 30px 90px #000b} .win img{display:block}`,
  play(t, p, w, kit) {
    const typed = (id, text, a, b) => { p.$(id).textContent = text.slice(0, Math.round(kit.clamp((t - a) / (b - a)) * text.length)); };
    typed('#vat', 'BE0123456749', 0.5, 2.0); typed('#qty', '4', 2.3, 2.5); typed('#price', '39.99', 2.9, 3.6);
    const k = kit.ease(t, 4.0, 4.8);
    p.put('.fields', { y: 200 * (1 - kit.ease(t, 3.7, 4.6)) });
    p.put('.win', { fade: k, y: 50 * (1 - k) });
    p.mood(t, [[0, null], [4.1, 'var(--right)']]);
  },
} };
