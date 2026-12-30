// Rows stand in the order the file draws the lines, then travel to the order ClearTag writes in. The letter does not move.
export default { page: {
  html: (w) => {
    const rows = [...w.lines].sort((a, b) => a.d - b.d).filter((l) => l.d !== 11);
    return `${w.hero}<div class="side fixed" style="top:50px"><h3 class="h"><span class="h1">Order in the file</span><span class="h2">Order in the tags</span></h3><ol class="list">${rows.map((l) => `<li class="row q${l.r}" data-d="${l.d > 11 ? l.d - 2 : l.d - 1}" data-r="${l.r - 1}">${l.r === 1 ? 'Your operation: the date' : l.r === 2 ? 'Dear patient…' : l.t.replace('• ', '').replace('St Anne Hospital, Ward 4, made-up letter', 'St Anne Hospital (footer)').replace('If you cannot come, ring 0100 4471 before Friday.', 'If you cannot come, ring…').replace('Arrive at 7.15 am at the main door.', 'Arrive at 7.15 am')}</li>`).join('')}</ol><p data-voice></p></div><p class="chk fixed" data-word="0"></p>`;
  },
  css: (w) => `${w.css} .stage{background:#2a1c3a} .h{font:750 50px var(--head);margin:0 0 14px;position:relative;height:60px} .h span{position:absolute;left:0;top:0} .list{list-style:none;padding:0;margin:0;position:relative;height:660px} .row{position:absolute;left:0;top:0;width:680px;height:50px;font:500 34px/50px var(--body);padding:0 16px;border-radius:6px;background:rgba(255,255,255,.07);box-sizing:border-box;white-space:nowrap} .row.q1{background:#ffc247;color:#1d2226;font-weight:750} [data-voice]{position:absolute;top:750px;left:0;width:700px} .chk{position:absolute;left:1140px;top:990px;margin:0;font-size:34px;color:var(--mist)}`,
  play(t, p, w, kit) {
    // The old order goes, then the rows arrive one by one at their new places: no two rows ever cross.
    const gone = kit.ease(t, 4.1, 4.6);
    p.all('.row').forEach((e) => { const d = +e.dataset.d, r = +e.dataset.r, k = kit.ease(t, 4.7 + r * 0.1, 5.12 + r * 0.1), back = t >= 4.65;
      e.style.transform = `translate(${back ? (1 - k) * 60 : 0}px, ${(back ? r : d) * 55}px)`; e.style.opacity = back ? k : kit.ease(t, 0.15 + d * 0.06, 0.535 + d * 0.06) * (1 - gone); });
    p.$('.h1').style.opacity = 1 - gone; p.$('.h2').style.opacity = kit.ease(t, 4.7, 5.1);
    p.camera(t, [[0, {}]]);
    p.light(t, [[0, {}], [0.8, { at: '.side', dim: 0.45 }], [7.4, {}]]);
  },
} };
// pass 1
// pass 2
// pass 3
// pass 4
