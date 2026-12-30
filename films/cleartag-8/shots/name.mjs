export default { page: {
  html: (w) => `${w.hero}<div class="side fixed" style="top:330px"><h1 class="display" data-word="0"></h1><p data-voice></p></div>`,
  css: (w) => `${w.css} .stage{background:#1c2560} .display{font-size:104px;line-height:1.08;margin:0 0 40px} .ln{position:absolute}`,
  play(t, p, w, kit) {
    [...w.lines].forEach((l) => {
      const e = p.$('.d' + l.d), k = kit.ease(t, 1.2 + (l.r - 1) * 0.30, 1.5 + (l.r - 1) * 0.30), n = e.querySelector('.rn');
      e.style.borderColor = `rgba(68,88,232,${0.4 * k})`; e.style.borderWidth = '2px';
      n.style.opacity = k; n.style.transform = `scale(${1 + 1.2 * (1 - k)})`;
    });
    p.camera(t, [[0, {}], [3, { nod: 6, yaw: -7 }], [6.8, {}]]);
    p.light(t, [[0, {}], [3.4, { at: '.r1', dim: 0.08 }], [5.6, {}]]);
  },
} };
// pass 1
// pass 2
// pass 3
// pass 4
