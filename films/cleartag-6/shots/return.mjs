export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .addr{font-family:var(--code)!important}`,
  html: (w) => `<div id="p" class="paper" style="left:100px;top:200px;width:840px;height:940px;background:#fdfdfa">${w.letter({ width: 840, view: "55 85 410 215" })}${[0,1,2,3,4].map((i) => `<div style="margin:${i ? 34 : 46}px 0 0 31px;height:18px;width:${[520,610,470,560,390][i]}px;background:#dfe4e2;border-radius:4px"></div>`).join("")}</div>
    <img id="logo" class="a" src="assets/icon.svg" style="left:1050px;top:200px;width:170px">
    <h2 class="display a fixed" data-word="0" style="left:1050px;top:400px;width:880px;font-size:190px"></h2>
    <h2 class="line a fixed" data-word="1" style="left:1055px;top:640px;width:760px;font-size:54px;line-height:1.25"></h2>
    <h2 class="small a fixed" data-word="2" style="left:1055px;top:900px;width:830px;font-size:32px;color:var(--accent)"></h2>`,
  play(t, p, w, kit) {
    for (let i = 0; i < 9; i++) for (const b of p.all('.b' + i)) b.style.opacity = t >= 0.2 + i * 0.12 ? 1 : 0;
    p.put('#p', { y: -60 * kit.ease(t, 0.5, 6.8) });
    p.all('#letter span').forEach((e, i) => { e.style.display = i < 14 || i === 17 ? 'none' : ''; });
    p.all('.b4').forEach((b) => { b.style.display = 'none'; });
    p.all('#letter .rule').forEach((b) => { b.style.display = 'none'; });
    p.put('#logo', { fade: t >= 0.6 ? 1 : 0 });
  } } };
