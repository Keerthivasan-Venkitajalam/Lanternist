const F = [['Peppol', '#7db8ff', 'OpenPeppol, CEN'], ['XRechnung', '#e9c46a', 'KoSIT rules'], ['Factur-X', '#d59bff', 'Mustang'], ['eRačun', '#ff9d8a', 'tax office validator'], ['CIUS-RO', '#8fe0c4', 'ANAF rules'], ['KSeF', '#f3b36b', 'FA(3) schema']];
export default { page: {
  html: () => `<div class="huge n" id="n">415</div><h2 class="title fixed t" data-word="0"></h2><div class="rw">${F.map(([n, c, who]) => `<div class="one" style="--c:${c}"><i>✓</i><h3>${n}</h3><p>${who}</p></div>`).join('')}</div>`,
  css: (w) => `${w.css} .n{position:absolute;left:0;right:0;top:120px;text-align:center;font-size:380px;color:var(--paper)} .t{position:absolute;left:0;right:0;top:560px;text-align:center}
  .rw{position:absolute;left:60px;right:60px;top:730px;display:flex;justify-content:space-between} .one{width:285px;text-align:center;border-top:5px solid var(--c);padding-top:18px} .one i{display:block;font:700 70px/1 var(--head);color:var(--fits);font-style:normal} .one h3{font:700 50px var(--head);margin:10px 0 6px} .one p{font-size:36px;line-height:1.2;margin:0;color:var(--c)}`,
  play(t, p, w, kit) {
    p.mood(t, [[0, null], [4.8, 'var(--fits)']]);
    p.all('.one').forEach((e, i) => {
      const k = kit.ease(t, 4.6 + i * 0.45, 5 + i * 0.45);
            e.querySelector('i').style.opacity = k;
    });
    p.light(t, [[0, {}], [2, { at: '#n', dim: 0.3 }], [4.6, {}]]);
  },
} };
