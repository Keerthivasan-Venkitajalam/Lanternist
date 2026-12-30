import { readFileSync as r, writeFileSync as w } from 'node:fs';
const ed = (f, list) => { let s = r(f, 'utf8'); for (const [a, b] of list) { if (!s.includes(a)) console.log('MISSING', f, a.slice(0, 60)); s = s.replace(a, () => b); } w(f, s); };
let s = r('film/shots/whole.mjs', 'utf8');
const C = `const C = [
  ['Peppol BIS', 'Belgium and the Nordics', '#7db8ff', '<Invoice>\\nID INV-2026-0042\\n\\nCustomizationID\\n peppol.eu\\n billing:3.0'],
  ['XRechnung', 'Germany', '#e9c46a', '<Invoice>\\nID RE-2026-1001\\n\\nCustomizationID\\n xeinkauf.de\\n xrechnung_3.0'],
  ['Factur-X', 'France and Germany', '#b79bff', '<rsm:CrossIndustry\\n  Invoice>\\nID FX-2026-0001\\n\\nguideline\\n en16931:2017'],
  ['eRačun', 'Croatia', '#5fd3c8', '<Invoice>\\nID 14-P1-1\\n\\nCustomizationID\\n mfin.gov.hr\\n cius-2025'],
  ['CIUS-RO', 'Romania', '#ff9f6b', '<Invoice>\\nID FCJ-2026-0153\\n\\nCustomizationID\\n mfinante.ro\\n CIUS-RO:1.0.1'],
  ['KSeF FA(3)', 'Poland', '#f48fb1', '<Faktura>\\n\\nKodFormularza\\n FA (3)\\n\\nwersjaSchemy\\n 1-0E'],
];
`;
s = C + s.slice(s.indexOf('const esc')); w('film/shots/whole.mjs', s);
ed('film/shots/whole.mjs', [['one JSON\ninvoice', 'JSON\nin'], ['width:600px;height:620px', 'width:600px;height:540px']]);
ed('film/research/s6.mjs', [['One invoice in, the right format out', 'Each country gets its own format'], ['One invoice becomes six.', 'One becomes six.']].slice(0, 1));
ed('film/shots/part.mjs', [
 ['<div class="claim">2,4<i class="d">86</i>.56<em>the file says</em></div><div class="true">2,468.56<em>its lines add up to</em></div>', '<div class="true">2,468.56<em>its lines add up to</em></div><div class="claim"><span>2,4</span><i class="d">86</i><span>.56</span><em>the file says</em></div>'],
 ['.a{left:60px;top:270px;', '.a{left:930px;top:270px;'],
 ['.col{position:absolute;left:1180px;top:230px', '.col{position:absolute;left:120px;top:210px'],
 ['.br{position:absolute;right:120px;bottom:130px;', '.br{position:absolute;right:200px;bottom:150px;'],
 ['color:var(--quiet)} .row b', 'color:#c3cede} .row b'],
 [".claim{color:var(--red)} .true{color:#4fd694;margin-top:14px}", ".claim{color:var(--red);margin-top:10px} .true{color:#4fd694}"],
 ["d.style.opacity = 1 - kit.ease(t, 7.8, 8.3);", "d.style.opacity = 1 - kit.ease(t, 7.8, 8.3);\n    p.$('.claim').style.opacity = kit.ease(t, 4.8, 5.3) * (1 - kit.ease(t, 8.3, 9));"],
]);
