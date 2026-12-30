export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .why{position:absolute;left:90px;display:flex;align-items:center;font:600 46px var(--head);color:#14201f;background:var(--accent);padding:14px 26px;border-radius:6px;width:640px} .why:after{content:"";position:absolute;left:100%;top:50%;height:6px;background:var(--accent);width:var(--len)}`,
  html: (w) => `<div id="p" class="paper" style="left:920px;top:70px">${w.letter({ width: 840, view: '45 95 420 470' })}</div>
    ${[0,1].map((i) => `<div class="a" style="left:${[970,970][i]}px;top:${[300,342][i]}px;width:${[520,380][i]}px;height:18px;background:#dfe4e2;border-radius:4px"></div>`).join("")}
    <div class="why" id="w1" style="top:100px;--len:232px">Larger, bolder type</div>
    <div class="why" id="w2" style="top:584px;--len:224px">Columns that line up</div>
    <div class="why" id="w3" style="top:908px;--len:256px">Bullets in a row</div>
    <h2 class="title a fixed" data-word="0" style="left:90px;top:230px;width:720px;font-size:78px"></h2>`,
  play(t, p, w, kit) {
    const at = [0.5, 3.3, 4.6];
    p.all('.paper ~ .a').forEach((e) => { e.style.visibility = t >= 0.5 ? 'visible' : 'hidden'; });
    ['#w1', '#w2', '#w3'].forEach((s, i) => p.put(s, { fade: t >= at[i] ? 1 : 0, x: t >= at[i] ? 0 : -40 }));
    const show = (i, on) => { for (const b of p.all('.b' + i)) b.style.opacity = on ? 1 : 0; };
    show(1, t >= 0.5); show(3, t >= 0.5); show(4, t >= 3.3); show(6, t >= 4.6);
    const lit = (i) => (i === 17 ? false : t < 0.5 ? true : i === 18 || i === 14 ? true : (i >= 6 && i <= 13) ? t >= 3.3 : (i >= 2 && i <= 5) ? t >= 4.6 : false);
    p.all('h2').forEach((e) => { e.style.visibility = t >= 4.6 ? 'hidden' : 'visible'; });
    p.all('#letter span').forEach((e, i) => { e.style.opacity = !lit(i) ? 0 : (i >= 6 && i <= 13 && t >= 4.6) || (i >= 2 && i <= 5 && t >= 6.4) ? 0.25 : 1; });
  } } };
