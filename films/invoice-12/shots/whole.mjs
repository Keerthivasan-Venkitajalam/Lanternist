const C = [
  ['Peppol BIS', 'Belgium and the Nordics', '#7db8ff', '<Invoice>\nID INV-2026-0042\n\nCustomizationID\n peppol.eu\n billing:3.0'],
  ['XRechnung', 'Germany', '#e9c46a', '<Invoice>\nID RE-2026-1001\n\nCustomizationID\n xeinkauf.de\n xrechnung_3.0'],
  ['Factur-X', 'France and Germany', '#b79bff', '<rsm:CrossIndustry\n  Invoice>\nID FX-2026-0001\n\nguideline\n en16931:2017'],
  ['eRačun', 'Croatia', '#5fd3c8', '<Invoice>\nID 14-P1-1\n\nCustomizationID\n mfin.gov.hr\n cius-2025'],
  ['CIUS-RO', 'Romania', '#ff9f6b', '<Invoice>\nID FCJ-2026-0153\n\nCustomizationID\n mfinante.ro\n CIUS-RO:1.0.1'],
  ['KSeF FA(3)', 'Poland', '#f48fb1', '<Faktura>\n\nKodFormularza\n FA (3)\n\nschema 1-0E'],
];
const esc = (s) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
export default { page: {
  html: () => `<div class="glass src" data-hero style="--c:#c9d3de"><pre class="code">JSON
in</pre></div><div class="parade">${C.map(([n, m, c, x]) => `<div class="glass card" style="--c:${c};width:600px;height:540px"><b>${n}</b><h3>${m}</h3><pre class="code">${esc(x)}</pre></div>`).join('')}</div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .src{position:absolute;left:660px;top:350px;width:600px;height:380px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#101e36} .src pre{margin:0;font-size:76px;line-height:1.3}
  .card{box-sizing:border-box;padding:34px 36px;background:#101e36} .card b{font:700 66px/1.1 var(--head);color:var(--c)} .card h3{font:600 34px/1.3 var(--body);margin:8px 0 26px;color:var(--quiet)} .card pre{margin:0;font-size:34px;line-height:1.55}`,
  play(t, p) { p.spread(t, '.src', '.card', 0.3, { every: 1.2 }); },
} };
