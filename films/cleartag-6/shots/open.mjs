export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .made{font:500 30px var(--body);color:var(--quiet)}`,
  html: (w) => `<div id="p" class="paper" style="left:840px;top:60px">${w.letter({ width: 1000, view: "45 20 430 640" })}</div>
    <h2 class="title a fixed" data-word="0" style="left:100px;top:300px;width:640px;font-size:92px"></h2>
    <div class="a made" style="left:100px;top:960px">A letter made up for this film.</div>`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 0, 2.2);
    p.put('#p', { y: 180 - 180 * k + (t > 2.8 ? -30 * kit.ease(t, 2.8, 4.6) : 0) });
  } } };
