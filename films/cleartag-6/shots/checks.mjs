export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .hl{position:absolute;border:8px solid var(--accent);border-radius:8px}`,
  html: `<div class="crop" id="r" style="left:880px;top:40px;width:960px;height:1000px"><div id="in" class="a" style="left:0;top:0;width:960px;height:1700px"><img src="assets/letter-checks.png" style="left:-2000px;top:-171px;width:3040px;opacity:.999"><div class="a" style="left:0;top:790px;width:960px;height:330px;background:rgba(255,255,255,.85)"></div><div class="hl" id="h1" style="left:14px;top:482px;width:900px;height:276px"></div><div class="hl" id="h2" style="left:14px;top:1165px;width:900px;height:262px"></div></div></div>
    <h2 class="title a fixed" data-word="0" style="left:100px;top:360px;width:690px;font-size:86px"></h2>`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 3.2, 4.6);
    p.put('#in', { y: -480 * k });
    p.put('#h1', { fade: t >= 1.6 && t < 3.6 ? 1 : 0 });
    p.put('#h2', { fade: t >= 4.6 ? 1 : 0 });
  } } };
