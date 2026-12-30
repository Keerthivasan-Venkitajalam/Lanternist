const ROWS = [['Peppol', 'OpenPeppol rules', '#8fc3ff'], ['XRechnung', 'KoSIT rules', '#ffd36e'], ['Factur-X', 'Mustang', '#c7a6ff'], ['eRačun', 'Croatian Tax Administration', '#7fe0c0'], ['CIUS-RO', "ANAF’s Schematron", '#ff9ec4'], ['KSeF', 'Ministry of Finance schema', '#c6e377']];
export default { page: {
  html: () => `<div class="left fixed"><h2 class="display" data-word="0"></h2><h3 class="line" data-word="1"></h3><p data-voice></p></div><div class="list" data-hero>${ROWS.map(([f, who, c], i) => `<div class="r r${i}" style="--c:${c}"><b>${f}</b><span>${who}</span><em>✓</em></div>`).join('')}</div>`,
  css: (w) => `${w.css} .left{position:absolute;left:110px;top:280px;width:720px} .left h2{font-size:170px;margin:0;line-height:1} .left h3{margin:20px 0 90px} .left [data-voice]{font-size:38px}
   .list{position:absolute;left:890px;top:90px;width:930px} .r{display:flex;align-items:center;height:138px;box-sizing:border-box;margin-bottom:14px;padding:0 34px;background:var(--sheet);color:var(--black);border-left:18px solid var(--c);border-radius:6px;box-shadow:0 14px 30px rgba(0,0,0,.35)}
   .r b{font:800 42px var(--head);width:290px} .r span{font-size:31px;flex:1} .r em{font:800 68px var(--head);color:#1d7a47;font-style:normal}`,
  play(t, p, w, kit) {
    ROWS.forEach((_, i) => { const a = 1.3 + i * 0.5, k = kit.arrive(t, a, a + 0.3); p.put(`.r${i} em`, { scale: 2 - k, fade: k }); p.put(`.r${i}`, { x: -46 * kit.pulse(t, a - 0.1, a + 0.5) }); });
    p.camera(t, [[0, { nod: 3, yaw: -8 }], [6, {}]]);
  },
} };
