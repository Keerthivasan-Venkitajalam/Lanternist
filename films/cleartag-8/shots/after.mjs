// The list is the real output in film/research/letter.txt.
const SAID = [['Heading level 1', 'Your operation: Tuesday 12 January'], ['Text', 'Dear patient, your knee operation has been booked…'], ['Text', 'Arrive at 7.15 am at the main door.'], ['Heading level 2', 'The night before'], ['Item', '• Eat nothing after midnight'], ['Item', '• Water is allowed until 6 am'], ['Item', '• Stop taking warfarin three days before']];
const AT = [0.7, 2.3, 3.4, 4.7, 6, 7.3, 8.6];
export default { page: {
  html: (w) => `${w.hero}<div class="side fixed" style="top:60px"><h2 class="title" data-word="0"></h2><p data-voice></p><ol class="said">${SAID.map((s, i) => `<li class="s${i}"><small>${i + 1} · ${s[0]}</small>${s[1].replace(', your knee operation has been booked…', '…')}</li>`).join('')}</ol></div>`,
  css: (w) => `${w.css} .letter{top:380px} .stage{background:#10402f} h2.title{font-size:58px;margin:0 0 16px} [data-voice]{min-height:130px;margin:0 0 24px} .said{list-style:none;padding:0;margin:0;position:relative;height:600px} .said li{position:absolute;left:0;width:700px;box-sizing:border-box;font-size:40px;line-height:1.2;padding:14px 18px;border-left:8px solid transparent;color:#fff} .said small{display:block;font:500 28px var(--code);color:#d5ece2;margin-bottom:6px} .said li.on{border-color:var(--lamp);background:#1d5a44} .rn{opacity:1} .ln{border-width:2px}`,
  play(t, p, w, kit) {
    let i = -1; AT.forEach((a, k) => { if (t >= a) i = k; });
    // The newest four stay in view, newest at the bottom.
    const first = Math.max(0, i - 3);
    SAID.forEach((s, k) => { const li = p.$('.s' + k); li.style.top = (k - first) * 140 + 'px'; li.style.opacity = k < first || k > i ? 0 : 1; li.classList.toggle('on', k === i); });
    w.lines.forEach((l) => { const e = p.$('.d' + l.d); e.querySelector('.rn').style.opacity = 1; if (i >= 0 && l.r === i + 1) { e.style.background = 'rgba(255,194,71,.6)'; e.style.borderColor = '#b87b00'; } else { e.style.background = 'none'; e.style.borderColor = 'transparent'; } });
    p.light(t, [[0, {}], [0.7, { at: '.side', dim: 0.06 }], [10.5, {}]]);
  },
} };
