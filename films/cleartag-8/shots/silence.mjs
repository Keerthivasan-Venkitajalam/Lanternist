export default { page: {
  html: (w) => `${w.hero}<div class="side fixed" style="top:150px"><p data-voice></p><p class="big"><b class="i">0</b><span> of 13</span></p><p class="now"></p><h2 class="title" data-word="0"></h2></div><p class="small note fixed" data-word="1"></p>`,
  css: (w) => `:host{--accent:#ff7a62!important} ${w.css} .stage{background:#3b1d20} [data-voice]{min-height:110px} .big{margin:30px 0 0;color:var(--quiet);font-size:64px;font-family:var(--head)} .big b{font-size:230px;line-height:1;color:#ff7a62} .now{font:500 34px/1.35 var(--code);height:100px;margin:10px 0 30px;color:var(--ink)} h2.title{font-size:62px;line-height:1.1} .now{opacity:.95} .note{position:absolute;left:1140px;top:990px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    const order = [...w.lines].sort((a, b) => a.d - b.d).map((l) => p.$('.d' + l.d));
    const i = Math.min(12, Math.floor((t - 0.7) / 0.5));
    order.forEach((e, k) => { e.querySelector('.dn').style.opacity = k <= i ? 1 : 0; e.style.background = k === i ? 'rgba(255,122,98,.45)' : 'none'; e.style.borderColor = k === i ? '#a5321f' : 'transparent'; });
    p.light(t, i < 0 || t > 7.6 ? [[0, {}]] : [[0, {}], [0.7, { at: '.d' + (i + 1), dim: 0.1 }]]);
    p.$('.i').textContent = Math.max(0, i + 1);
    p.$('.now').textContent = i >= 0 ? '“' + order[i].querySelector('.txt').textContent + '”' : '';
  },
} };
// pass 1
// pass 2
// pass 3
// pass 4
