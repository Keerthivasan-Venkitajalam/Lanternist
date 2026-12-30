export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .tag{position:absolute;left:1010px;font:600 34px var(--code);color:#14201f;background:var(--accent);padding:6px 18px;border-radius:5px;white-space:nowrap}`,
  html: (w) => { const k = 900 / 410; const names = ['Text', 'Heading 1', 'Text', 'Heading', 'Table, 4 rows', 'Heading', 'List, 3 items', 'Text', 'Text']; return `<div id="p" class="paper" style="left:60px;top:0px">${w.letter({ width: 900, view: "55 0 410 842" })}</div><div id="tags" class="a" style="left:0;top:0">
    ${w.boxes.map((b, i) => `<div class="tag t${i}" style="top:${Math.round((b[2] + b[4] / 2) * k - 30)}px">${names[i]}</div>`).join('')}</div>
    <h2 class="title a fixed" data-word="0" style="left:1420px;top:400px;width:460px;font-size:84px"></h2>`; },
  play(t, p, w, kit) {
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const of = [18-1, 19-1, 16-1, 15-1, 7-1, 6-1, 3-1, 2-1, 1-1];
    const group = [7,8,6,6,6,5,4,4,4,4,4,4,4,4,3,2,2,0,1];
    p.all('#letter span').forEach((e, i) => { const on = t >= 0.8 + group[i] * 0.4; e.style.color = on ? '#14201f' : 'transparent'; e.style.background = on ? 'transparent' : 'linear-gradient(transparent 35%, #d3d9d7 35%, #d3d9d7 70%, transparent 70%)'; });
    for (const i of order) {
      const at = 0.8 + i * 0.4, on = t >= at;
      for (const b of p.all('.b' + i)) b.style.opacity = on ? 1 : 0;
      p.put('.t' + i, { fade: on ? 1 : 0, x: on ? 0 : -30 });
    }
    const down = -(842 * 900 / 410 - 1080) * kit.ease(t, 2.4, 4.4);
    p.put('#p', { y: down });
    p.put('#tags', { y: down });
  } } };
