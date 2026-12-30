export default { page: {
  html: (w) => `${w.hero}<div class="side fixed" style="top:180px"><img class="logo" src="assets/logo.svg"><h1 class="display" data-word="0"></h1><h2 class="line" data-word="1"></h2><p data-voice></p></div><p class="addr fixed" data-word="2"></p>`,
  css: (w) => `${w.css} .stage{background:#10402f} .logo{width:180px;height:180px;display:block;margin:0 0 30px} h1.display{font-size:150px;margin:0 0 10px;line-height:1} h2.line{font-size:46px;line-height:1.25;margin:0 0 60px;font-weight:500} .addr{position:absolute;left:1120px;top:940px;width:780px;margin:0;font:500 26px var(--code);white-space:nowrap;color:var(--ink)} .rn{opacity:1} .letter{top:330px} .ln{border-width:2px}`,
  play(t, p, w, kit) {
    w.lines.forEach((l) => { const e = p.$('.d' + l.d); e.querySelector('.rn').style.opacity = 1; });
    const h = p.$('.d13'), k = kit.ease(t, 0.4, 1.0); h.style.background = `rgba(255,194,71,${0.65 * k})`; h.style.borderColor = `rgba(184,123,0,${k})`;
    p.camera(t, [[0, {}]]);
    p.light(t, [[0, {}], [0.6, { at: '.h', dim: 0.06 }], [3.4, {}]]);
  },
} };
