export default { page: {
  css: `.stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} .crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .hl{position:absolute;border:8px solid var(--accent);border-radius:8px;box-shadow:0 0 0 2000px rgba(255,255,255,.88)} .say{position:absolute;left:1030px;width:830px;border-top:3px solid rgba(243,248,244,.22);padding-top:16px} .say i{display:block;font:600 30px var(--code);font-style:normal;color:var(--accent);margin-bottom:8px} .say span{display:block;font:600 46px var(--body);color:#f3f8f4;line-height:1.2} #note{position:absolute;left:1030px;top:1010px;font:500 26px var(--body);color:var(--quiet)}`,
  html: `<div class="crop" style="left:60px;top:390px;width:900px;height:470px"><div id="li" class="a" style="left:0;top:0"><img src="assets/letter-after.png" style="left:-158px;top:-267px;width:2100px"><div class="hl" id="h1" style="left:21px;top:149px;width:648px;height:81px"></div><div class="hl" id="h2" style="left:7px;top:572px;width:823px;height:228px"></div><div class="hl" id="h3" style="left:7px;top:751px;width:823px;height:49px"></div></div></div>
    <div class="say" id="s1" style="top:60px"><i>Heading level 1</i><span>Before your operation</span></div>
    <div class="say" id="s2" style="top:215px"><i>Text</i><span>Your operation is on Thursday 14 January.</span></div>
    <div class="say" id="s3" style="top:425px"><i>Heading level 2</i><span>Food and drink</span></div>
    <div class="say" id="s4" style="top:580px"><i>Table, 4 rows, 2 columns</i><span>Food: Midnight on Wednesday</span><span id="s5">Milk: Midnight on Wednesday</span><span id="s6">Water: 6 in the morning on Thursday</span></div>
    <div id="note">The list ClearTag shows for this letter.</div>
    <h2 class="title a fixed" data-word="0" style="left:70px;top:70px;width:900px;font-size:80px"></h2>`,
  play(t, p, w, kit) {
    const at = { s1: 0.6, s2: 2.2, s3: 3.2, s4: 3.9, s5: 5.4, s6: 7.2 };
    for (const id in at) p.put('#' + id, { fade: t >= at[id] ? 1 : 0, x: t >= at[id] ? 0 : 40 });
    const next = { s1: 2.2, s2: 3.2, s3: 3.9, s4: 99 };
    for (const id in next) if (t >= next[id]) p.put('#' + id, { fade: 0.22 });
    for (const [id, until] of [['s5', 7.2]]) if (t >= until) p.put('#' + id, { fade: 0.22 });
    if (t >= 7.2) p.all('#s4 i, #s4 span:not([id])').forEach((e) => { e.style.opacity = 0.22; }); else p.all('#s4 i, #s4 span:not([id])').forEach((e) => { e.style.opacity = 1; });
    p.put('#h1', { fade: t >= 0.6 && t < 3.9 ? 1 : 0 });
    p.put('#h2', { fade: t >= 3.9 && t < 7.2 ? 1 : 0 });
    p.put('#h3', { fade: t >= 7.2 ? 1 : 0 });
    p.put('#li', { y: -440 * kit.ease(t, 3.2, 4.4) - 40 * kit.ease(t, 8, 13) });
  } } };
