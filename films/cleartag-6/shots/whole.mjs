export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .can{position:absolute;left:1350px;width:520px;font:600 46px var(--head);padding:16px 0 16px 0;border-top:3px solid rgba(243,248,244,.25)} #bar{position:absolute;left:60px;width:640px;height:10px;background:var(--accent)}`,
  html: `<div id="s" class="crop" style="left:60px;top:220px;width:640px;height:590px"><img src="assets/letter-scan.jpg" style="left:-90px;top:-120px;width:965px"></div>
    <div id="bar"></div>
    <div id="r" class="a" style="left:750px;top:220px;width:540px">${[['Heading level 1','Before your operation'],['Heading level 2','Food and drink'],['Table, 4 rows, 2 columns','Food, Milk, Water'],['List, 3 items','Your medicines']].map(([a, b]) => `<div style="border-top:3px solid rgba(243,248,244,.22);padding:22px 0 26px"><div style="font:600 28px var(--code);color:var(--accent);margin-bottom:8px">${a}</div><div style="font:600 40px var(--body)">${b}</div></div>`).join('')}</div>
    <div class="can" id="c1" style="top:330px">Scanned pages</div>
    <div class="can" id="c2" style="top:440px">Colour contrast check</div>
    <div class="can" id="c3" style="top:550px">Titles, headings, links</div>
    <div class="can" id="c4" style="top:660px">Whole folders at once</div>
    <div class="can" id="c5" style="top:770px">Nothing uploaded</div>
    <h2 class="title a fixed" data-word="0" style="left:1350px;top:60px;width:520px;font-size:64px"></h2>
    <h2 class="line a fixed" data-word="1" style="left:1350px;top:920px;width:520px;font-size:30px;color:var(--quiet)"></h2>`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 0.4, 2.6);
    p.put('#bar', { y: 220 + 580 * k, fade: t < 2.7 ? 1 : 0 });
    p.put('#r', { fade: t >= 1.8 ? 1 : 0, x: t >= 1.8 ? 0 : -60 });
    p.put('#s', { fade: 1 - 0.75 * kit.ease(t, 4.6, 5.4) });
    p.put('#r', { fade: t < 1.8 ? 0 : 1 - 0.8 * kit.ease(t, 4.6, 5.4) });
    const at = [0.6, 3.6, 6.6, 9.4, 10.6];
    at.forEach((a, i) => p.put('#c' + (i + 1), { fade: t >= a ? 1 : 0, x: t >= a ? 0 : 40 }));
  } } };
