export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .row{display:flex;gap:22px;align-items:baseline;font:500 27px var(--body);color:var(--quiet);height:36px;white-space:nowrap} .row b{width:44px;text-align:right;font-weight:600} .big{font-size:32px;color:#f3f8f4;height:110px;align-items:center;border-bottom:2px solid rgba(243,248,244,.22)} #mid{font:600 40px var(--body);color:var(--quiet);height:190px;display:flex;gap:22px;align-items:center} #mid b{font:600 110px var(--head);width:170px;color:#f3f8f4} .last{font-size:62px;color:#14201f;background:var(--accent);height:88px;align-items:center;padding-right:24px;border-radius:6px;width:max-content;margin-top:8px} .last b{width:70px;margin-left:8px}`,
  html: (w) => `<div class="a" style="left:60px;top:0;width:870px;height:1080px;overflow:hidden"><div id="p" class="paper" style="left:0;top:0;transform-origin:0 0">${w.letter({ width: 830, view: "45 0 420 842" })}</div></div>
    <h2 class="title a fixed" data-word="0" style="left:960px;top:44px;width:930px;font-size:64px"></h2>
    <div class="a" style="left:960px;top:190px;width:930px">${[0,1,2,18].map((i) => `${i === 18 ? '<div id="mid"><b id="n">4</b><span id="nt"></span></div>' : ''}<div class="row r${i + 1} ${i < 3 ? 'big' : 'last'}"><b>${i + 1}</b><span>${w.lines[i][4].replace('• ', '')}</span></div>`).join('')}</div>`,
  play(t, p, w, kit) {
    const when = (i) => (i === 0 ? 0.4 : i === 1 ? 3.2 : i === 2 ? 6.2 : i < 18 ? 7.4 + (i - 3) * 0.13 : 9.7);
    for (let i = 0; i < 19; i++) {
      const on = t >= when(i);
      if (i < 3 || i === 18) p.put('.r' + (i + 1), { fade: on ? 1 : 0, x: on ? 0 : 40 });
      const cur = on && (i === 18 || t < when(i + 1));
      p.put('.m' + (i + 1), { fade: on ? (cur ? 1 : 0.55) : 0 });
      if (i === 18 && on) for (const m of p.all('.m19')) m.style.background = '#ffcf33';
    }
    let cur = 0;
    for (let i = 0; i < 19; i++) if (t >= when(i)) cur = i;
    const k = 830 / 420, at = (i) => Math.min(0, Math.max(1080 - 842 * k, 540 - (842 - w.lines[i][2]) * k));
    const end = kit.ease(t, 10.6, 12.2);
    p.put('#p', { y: kit.mix(t < 0.4 ? 0 : at(cur), 40, end), x: -30 * end, scale: 1 + 0.35 * end });
    p.all('#letter span').forEach((e, i) => { e.style.opacity = i === 18 ? 1 : 1 - 0.85 * end; });
    p.all('#letter .rule').forEach((e) => { e.style.opacity = 1 - end; });
    for (let i = 0; i < 18; i++) if (end > 0) p.put('.m' + (i + 1), { fade: 0.55 * (1 - end) });
    p.put('#mid', { fade: t >= 7.4 ? 1 : 0 });
    for (let i = 0; i < 3; i++) if (t >= (i < 2 ? when(i + 1) : 7.4)) p.put('.r' + (i + 1), { fade: 0.25 });
    if (t >= 0.4 && t < 10.6) p.all('#letter span').forEach((e, i) => { e.style.opacity = t >= when(i) ? 1 : 0.18; });
    const n = Math.max(4, Math.min(18, cur + 1));
    p.$('#n').textContent = n;
    p.$('#nt').textContent = w.lines[n - 1][4].replace('• ', '');
  } } };
