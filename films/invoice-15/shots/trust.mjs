// The same seven, checked one after another, each with who checked.
import { FORMATS } from '../formats2.mjs';
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="seven" data-hero>${FORMATS.map(([n, c, col, l, who]) => `<div class="glass chk" style="--c:${col}"><h3>${n}</h3><p>${who}</p></div>`).join('')}</div>`,
  css: (w) => `${w.css} .seven{position:absolute;left:70px;right:70px;top:360px;display:flex;justify-content:space-between} .chk{width:236px;height:440px;box-sizing:border-box;padding:28px 14px;text-align:center} .chk h3{margin:0;font:700 40px/1.2 var(--head);color:var(--c);white-space:nowrap} .chk p{margin:18px 0 0;font-size:27px;line-height:1.35;white-space:pre-line;color:var(--ink)}`,
  play(t, p) { p.mood(t, [[0, null], [4.2, 'var(--right)']]); p.approve(t, '.chk', 4.4, { seconds: 3.4 }); p.camera(t, [[0, { at: '.seven', fill: 0.96 }], [2, {}]]); },
} };
