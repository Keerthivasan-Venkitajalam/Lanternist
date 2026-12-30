// The one invoice falls into light and is every format in turn.
import { FORMATS } from '../formats2.mjs';
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="bill one" data-hero><h3>INV-2026-0042</h3><p class="to">Atelier Lumière BV · Brouwerij De Kroon NV</p><div class="total"><span>To pay</span><b>€2,468.56</b></div></div><div class="parade">${FORMATS.map(([n, c, col, l]) => `<div class="glass fmt" style="--c:${col}"><h3>${n}</h3><p>${c}</p><pre class="code">${l}</pre></div>`).join('')}</div><p class="voice fixed" data-voice></p>`,
  css: (w) => `${w.css} .voice{bottom:24px;font-size:38px} .one{left:600px;top:360px;width:720px;box-sizing:border-box} .fmt{width:620px;height:560px;box-sizing:border-box;padding:36px 40px} .fmt h3{margin:0;font:700 74px/1.1 var(--head);color:var(--c)} .fmt p{margin:4px 0 20px;font-size:40px;color:var(--quiet)} .fmt pre{margin:0;font-size:34px;line-height:1.4;color:var(--ink);white-space:pre-wrap}`,
  play(t, p) { p.mood(t, [[0, 'var(--right)']]); p.spread(t, '.one', '.fmt', 0.8, { every: 1.55 });
    p.camera(t, [[0, {}]]); },
} };
