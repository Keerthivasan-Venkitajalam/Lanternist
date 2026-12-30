const C = [['Peppol BIS', 'OpenPeppol rules', '#7db8ff'], ['XRechnung', 'KoSIT rules', '#e9c46a'], ['Factur-X', 'Mustang validator', '#b79bff'], ['eRačun', 'Croatian Tax Administration', '#5fd3c8'], ['CIUS-RO', 'ANAF rules', '#ff9f6b'], ['KSeF FA(3)', 'Ministry of Finance schema', '#f48fb1']];
export default { page: {
  html: () => `<div class="row" data-hero>${C.map(([n, who, c]) => `<div class="glass one" style="--c:${c}"><h3>${n}</h3><p>${who}</p></div>`).join('')}</div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .row{position:absolute;left:60px;right:60px;top:330px;display:flex;justify-content:space-between} .one{width:284px;height:440px;box-sizing:border-box;padding:30px 24px;background:#101e36} .one h3{margin:0 0 20px;font:700 42px/1.15 var(--head);color:var(--c)} .one p{margin:0;font-size:32px;line-height:1.3}`,
  play(t, p) { p.mood(t, [[0, null], [2.4, 'var(--green)']]); p.approve(t, '.one', 0.5, { seconds: 3.4 }); },
} };
