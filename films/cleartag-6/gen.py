import os
def w(n,s): open(f'shots/{n}.mjs','w',encoding='utf8').write(s)
base=".stage{background:var(--scrubs);color:#f3f8f4} h2,h2.title,h2.display,h2.line,h2.small{color:#f3f8f4} .a{position:absolute} .paper{position:absolute;box-shadow:0 30px 70px rgba(0,0,0,.35)} h2{margin:0;line-height:1.08} "
def T(i,x,y,width,role='title',extra=''): return f'<h2 class="{role} a fixed" data-word="{i}" style="left:{x}px;top:{y}px;width:{width}px;{extra}"></h2>'
def css(s=''): return "`"+base+s+"`"

w('open',f"""export default {{ page: {{
  css: {css('.made{font:500 30px var(--body);color:var(--quiet)}')},
  html: (w) => `<div id="p" class="paper" style="left:840px;top:60px">${{w.letter({{ width: 1000, view: "45 20 430 640" }})}}</div>
    {T(0,100,300,640,'title','font-size:92px')}
    <div class="a made" style="left:100px;top:960px">A letter made up for this film.</div>`,
  play(t, p, w, kit) {{
    const k = kit.ease(t, 0, 2.2);
    p.put('#p', {{ y: 180 - 180 * k + (t > 2.8 ? -30 * kit.ease(t, 2.8, 4.6) : 0) }});
  }} }} }};
""")

w('break',f"""export default {{ page: {{
  css: {css('.row{display:flex;gap:22px;align-items:baseline;font:500 27px var(--body);color:var(--quiet);height:36px;white-space:nowrap} .row b{width:44px;text-align:right;font-weight:600} .big{font-size:32px;color:#f3f8f4;height:110px;align-items:center;border-bottom:2px solid rgba(243,248,244,.22)} #mid{font:600 40px var(--body);color:var(--quiet);height:190px;display:flex;gap:22px;align-items:center} #mid b{font:600 110px var(--head);width:170px;color:#f3f8f4} .last{font-size:62px;color:#14201f;background:var(--accent);height:88px;align-items:center;padding-right:24px;border-radius:6px;width:max-content;margin-top:8px} .last b{width:70px;margin-left:8px}')},
  html: (w) => `<div class="a" style="left:60px;top:0;width:870px;height:1080px;overflow:hidden"><div id="p" class="paper" style="left:0;top:0;transform-origin:0 0">${{w.letter({{ width: 830, view: "45 0 420 842" }})}}</div></div>
    {T(0,960,44,930,'title','font-size:64px')}
    <div class="a" style="left:960px;top:190px;width:930px">${{[0,1,2,18].map((i) => `${{i === 18 ? '<div id="mid"><b id="n">4</b><span id="nt"></span></div>' : ''}}<div class="row r${{i + 1}} ${{i < 3 ? 'big' : 'last'}}"><b>${{i + 1}}</b><span>${{w.lines[i][4].replace('• ', '')}}</span></div>`).join('')}}</div>`,
  play(t, p, w, kit) {{
    const when = (i) => (i === 0 ? 0.4 : i === 1 ? 3.2 : i === 2 ? 6.2 : i < 18 ? 7.4 + (i - 3) * 0.13 : 9.7);
    for (let i = 0; i < 19; i++) {{
      const on = t >= when(i);
      if (i < 3 || i === 18) p.put('.r' + (i + 1), {{ fade: on ? 1 : 0, x: on ? 0 : 40 }});
      const cur = on && (i === 18 || t < when(i + 1));
      p.put('.m' + (i + 1), {{ fade: on ? (cur ? 1 : 0.55) : 0 }});
      if (i === 18 && on) for (const m of p.all('.m19')) m.style.background = '#ffcf33';
    }}
    let cur = 0;
    for (let i = 0; i < 19; i++) if (t >= when(i)) cur = i;
    const k = 830 / 420, at = (i) => Math.min(0, Math.max(1080 - 842 * k, 540 - (842 - w.lines[i][2]) * k));
    const end = kit.ease(t, 10.6, 12.2);
    p.put('#p', {{ y: kit.mix(t < 0.4 ? 0 : at(cur), 40, end), x: -30 * end, scale: 1 + 0.35 * end }});
    p.all('#letter span').forEach((e, i) => {{ e.style.opacity = i === 18 ? 1 : 1 - 0.85 * end; }});
    p.all('#letter .rule').forEach((e) => {{ e.style.opacity = 1 - end; }});
    for (let i = 0; i < 18; i++) if (end > 0) p.put('.m' + (i + 1), {{ fade: 0.55 * (1 - end) }});
    p.put('#mid', {{ fade: t >= 7.4 ? 1 : 0 }});
    for (let i = 0; i < 3; i++) if (t >= (i < 2 ? when(i + 1) : 7.4)) p.put('.r' + (i + 1), {{ fade: 0.25 }});
    if (t >= 0.4 && t < 10.6) p.all('#letter span').forEach((e, i) => {{ e.style.opacity = t >= when(i) ? 1 : 0.18; }});
    const n = Math.max(4, Math.min(18, cur + 1));
    p.$('#n').textContent = n;
    p.$('#nt').textContent = w.lines[n - 1][4].replace('• ', '');
  }} }} }};
""")

names=['Text','Heading 1','Text','Heading 2','Table, 4 rows','Heading','List, 3 items','Text','Text']
w('name',f"""export default {{ page: {{
  css: {css('.tag{position:absolute;left:1010px;font:600 34px var(--code);color:#14201f;background:var(--accent);padding:6px 18px;border-radius:5px;white-space:nowrap}')},
  html: (w) => {{ const k = 900 / 410; const names = {names[:3]+['Heading',names[4],'Heading']+names[6:]}; return `<div id="p" class="paper" style="left:60px;top:0px">${{w.letter({{ width: 900, view: "55 0 410 842" }})}}</div><div id="tags" class="a" style="left:0;top:0">
    ${{w.boxes.map((b, i) => `<div class="tag t${{i}}" style="top:${{Math.round((b[2] + b[4] / 2) * k - 30)}}px">${{names[i]}}</div>`).join('')}}</div>
    {T(0,1420,400,460,'title','font-size:84px')}`; }},
  play(t, p, w, kit) {{
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const of = [18-1, 19-1, 16-1, 15-1, 7-1, 6-1, 3-1, 2-1, 1-1];
    const group = [7,8,6,6,6,5,4,4,4,4,4,4,4,4,3,2,2,0,1];
    p.all('#letter span').forEach((e, i) => {{ const on = t >= 0.8 + group[i] * 0.4; e.style.color = on ? '#14201f' : 'transparent'; e.style.background = on ? 'transparent' : 'linear-gradient(transparent 35%, #d3d9d7 35%, #d3d9d7 70%, transparent 70%)'; }});
    for (const i of order) {{
      const at = 0.8 + i * 0.4, on = t >= at;
      for (const b of p.all('.b' + i)) b.style.opacity = on ? 1 : 0;
      p.put('.t' + i, {{ fade: on ? 1 : 0, x: on ? 0 : -30 }});
    }}
    const down = -(842 * 900 / 410 - 1080) * kit.ease(t, 2.4, 4.4);
    p.put('#p', {{ y: down }});
    p.put('#tags', {{ y: down }});
  }} }} }};
""")

w('turn',f"""export default {{ page: {{
  css: {css('.crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .hl{position:absolute;border:8px solid var(--accent);border-radius:8px;box-shadow:0 0 0 2000px rgba(255,255,255,.88)} .say{position:absolute;left:1030px;width:830px;border-top:3px solid rgba(243,248,244,.22);padding-top:16px} .say i{display:block;font:600 30px var(--code);font-style:normal;color:var(--accent);margin-bottom:8px} .say span{display:block;font:600 46px var(--body);color:#f3f8f4;line-height:1.2} #note{position:absolute;left:1030px;top:1010px;font:500 26px var(--body);color:var(--quiet)}')},
  html: `<div class="crop" style="left:60px;top:390px;width:900px;height:470px"><div id="li" class="a" style="left:0;top:0"><img src="assets/letter-after.png" style="left:-158px;top:-267px;width:2100px"><div class="hl" id="h1" style="left:21px;top:149px;width:648px;height:81px"></div><div class="hl" id="h2" style="left:7px;top:572px;width:823px;height:228px"></div><div class="hl" id="h3" style="left:7px;top:751px;width:823px;height:49px"></div></div></div>
    <div class="say" id="s1" style="top:60px"><i>Heading level 1</i><span>Before your operation</span></div>
    <div class="say" id="s2" style="top:215px"><i>Text</i><span>Your operation is on Thursday 14 January.</span></div>
    <div class="say" id="s3" style="top:425px"><i>Heading level 2</i><span>Food and drink</span></div>
    <div class="say" id="s4" style="top:580px"><i>Table, 4 rows, 2 columns</i><span>Food: Midnight on Wednesday</span><span id="s5">Milk: Midnight on Wednesday</span><span id="s6">Water: 6 in the morning on Thursday</span></div>
    <div id="note">The list ClearTag shows for this letter.</div>
    {T(0,70,70,900,'title','font-size:80px')}`,
  play(t, p, w, kit) {{
    const at = {{ s1: 0.6, s2: 2.2, s3: 3.2, s4: 3.9, s5: 5.4, s6: 7.2 }};
    for (const id in at) p.put('#' + id, {{ fade: t >= at[id] ? 1 : 0, x: t >= at[id] ? 0 : 40 }});
    const next = {{ s1: 2.2, s2: 3.2, s3: 3.9, s4: 99 }};
    for (const id in next) if (t >= next[id]) p.put('#' + id, {{ fade: 0.22 }});
    for (const [id, until] of [['s5', 7.2]]) if (t >= until) p.put('#' + id, {{ fade: 0.22 }});
    if (t >= 7.2) p.all('#s4 i, #s4 span:not([id])').forEach((e) => {{ e.style.opacity = 0.22; }}); else p.all('#s4 i, #s4 span:not([id])').forEach((e) => {{ e.style.opacity = 1; }});
    p.put('#h1', {{ fade: t >= 0.6 && t < 3.9 ? 1 : 0 }});
    p.put('#h2', {{ fade: t >= 3.9 && t < 7.2 ? 1 : 0 }});
    p.put('#h3', {{ fade: t >= 7.2 ? 1 : 0 }});
    p.put('#li', {{ y: -440 * kit.ease(t, 3.2, 4.4) - 40 * kit.ease(t, 8, 13) }});
  }} }} }};
""")

w('how',f"""export default {{ page: {{
  css: {css('.why{position:absolute;left:90px;display:flex;align-items:center;font:600 46px var(--head);color:#14201f;background:var(--accent);padding:14px 26px;border-radius:6px;width:640px} .why:after{content:"";position:absolute;left:100%;top:50%;height:6px;background:var(--accent);width:var(--len)}')},
  html: (w) => `<div id="p" class="paper" style="left:920px;top:70px">${{w.letter({{ width: 840, view: '45 95 420 470' }})}}</div>
    ${{[0,1].map((i) => `<div class="a" style="left:${{[970,970][i]}}px;top:${{[300,342][i]}}px;width:${{[520,380][i]}}px;height:18px;background:#dfe4e2;border-radius:4px"></div>`).join("")}}
    <div class="why" id="w1" style="top:100px;--len:232px">Larger, bolder type</div>
    <div class="why" id="w2" style="top:584px;--len:224px">Columns that line up</div>
    <div class="why" id="w3" style="top:908px;--len:256px">Bullets in a row</div>
    {T(0,90,230,720,'title','font-size:78px')}`,
  play(t, p, w, kit) {{
    const at = [0.5, 3.3, 4.6];
    p.all('.paper ~ .a').forEach((e) => {{ e.style.visibility = t >= 0.5 ? 'visible' : 'hidden'; }});
    ['#w1', '#w2', '#w3'].forEach((s, i) => p.put(s, {{ fade: t >= at[i] ? 1 : 0, x: t >= at[i] ? 0 : -40 }}));
    const show = (i, on) => {{ for (const b of p.all('.b' + i)) b.style.opacity = on ? 1 : 0; }};
    show(1, t >= 0.5); show(3, t >= 0.5); show(4, t >= 3.3); show(6, t >= 4.6);
    const lit = (i) => (i === 17 ? false : t < 0.5 ? true : i === 18 || i === 14 ? true : (i >= 6 && i <= 13) ? t >= 3.3 : (i >= 2 && i <= 5) ? t >= 4.6 : false);
    p.all('h2').forEach((e) => {{ e.style.visibility = t >= 4.6 ? 'hidden' : 'visible'; }});
    p.all('#letter span').forEach((e, i) => {{ e.style.opacity = !lit(i) ? 0 : (i >= 6 && i <= 13 && t >= 4.6) || (i >= 2 && i <= 5 && t >= 6.4) ? 0.25 : 1; }});
  }} }} }};
""")

w('checks',f"""export default {{ page: {{
  css: {css('.crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .hl{position:absolute;border:8px solid var(--accent);border-radius:8px}')},
  html: `<div class="crop" id="r" style="left:880px;top:40px;width:960px;height:1000px"><div id="in" class="a" style="left:0;top:0;width:960px;height:1700px"><img src="assets/letter-checks.png" style="left:-2000px;top:-171px;width:3040px;opacity:.999"><div class="a" style="left:0;top:790px;width:960px;height:330px;background:rgba(255,255,255,.85)"></div><div class="hl" id="h1" style="left:14px;top:482px;width:900px;height:276px"></div><div class="hl" id="h2" style="left:14px;top:1165px;width:900px;height:262px"></div></div></div>
    {T(0,100,360,690,'title','font-size:86px')}`,
  play(t, p, w, kit) {{
    const k = kit.ease(t, 3.2, 4.6);
    p.put('#in', {{ y: -480 * k }});
    p.put('#h1', {{ fade: t >= 1.6 && t < 3.6 ? 1 : 0 }});
    p.put('#h2', {{ fade: t >= 4.6 ? 1 : 0 }});
  }} }} }};
""")

w('whole',f"""export default {{ page: {{
  css: {css('.crop{position:absolute;overflow:hidden;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.35)} .crop img{position:absolute;max-width:none} .can{position:absolute;left:1350px;width:520px;font:600 46px var(--head);padding:16px 0 16px 0;border-top:3px solid rgba(243,248,244,.25)} #bar{position:absolute;left:60px;width:640px;height:10px;background:var(--accent)}')},
  html: `<div id="s" class="crop" style="left:60px;top:220px;width:640px;height:590px"><img src="assets/letter-scan.jpg" style="left:-90px;top:-120px;width:965px"></div>
    <div id="bar"></div>
    <div id="r" class="a" style="left:750px;top:220px;width:540px">${{[['Heading level 1','Before your operation'],['Heading level 2','Food and drink'],['Table, 4 rows, 2 columns','Food, Milk, Water'],['List, 3 items','Your medicines']].map(([a, b]) => `<div style="border-top:3px solid rgba(243,248,244,.22);padding:22px 0 26px"><div style="font:600 28px var(--code);color:var(--accent);margin-bottom:8px">${{a}}</div><div style="font:600 40px var(--body)">${{b}}</div></div>`).join('')}}</div>
    <div class="can" id="c1" style="top:330px">Scanned pages</div>
    <div class="can" id="c2" style="top:440px">Colour contrast check</div>
    <div class="can" id="c3" style="top:550px">Titles, headings, links</div>
    <div class="can" id="c4" style="top:660px">Whole folders at once</div>
    <div class="can" id="c5" style="top:770px">Nothing uploaded</div>
    {T(0,1350,60,520,'title','font-size:64px')}
    {T(1,1350,920,520,'line','font-size:30px;color:var(--quiet)')}`,
  play(t, p, w, kit) {{
    const k = kit.ease(t, 0.4, 2.6);
    p.put('#bar', {{ y: 220 + 580 * k, fade: t < 2.7 ? 1 : 0 }});
    p.put('#r', {{ fade: t >= 1.8 ? 1 : 0, x: t >= 1.8 ? 0 : -60 }});
    p.put('#s', {{ fade: 1 - 0.75 * kit.ease(t, 4.6, 5.4) }});
    p.put('#r', {{ fade: t < 1.8 ? 0 : 1 - 0.8 * kit.ease(t, 4.6, 5.4) }});
    const at = [0.6, 3.6, 6.6, 9.4, 10.6];
    at.forEach((a, i) => p.put('#c' + (i + 1), {{ fade: t >= a ? 1 : 0, x: t >= a ? 0 : 40 }}));
  }} }} }};
""")

w('return',f"""export default {{ page: {{
  css: {css('.addr{font-family:var(--code)!important}')},
  html: (w) => `<div id="p" class="paper" style="left:100px;top:200px;width:840px;height:940px;background:#fdfdfa">${{w.letter({{ width: 840, view: "55 85 410 215" }})}}${{[0,1,2,3,4].map((i) => `<div style="margin:${{i ? 34 : 46}}px 0 0 31px;height:18px;width:${{[520,610,470,560,390][i]}}px;background:#dfe4e2;border-radius:4px"></div>`).join("")}}</div>
    <img id="logo" class="a" src="assets/icon.svg" style="left:1050px;top:200px;width:170px">
    {T(0,1050,400,880,'display','font-size:190px')}
    {T(1,1055,640,760,'line','font-size:54px;line-height:1.25')}
    {T(2,1055,900,830,'small','font-size:32px;color:var(--accent)')}`,
  play(t, p, w, kit) {{
    for (let i = 0; i < 9; i++) for (const b of p.all('.b' + i)) b.style.opacity = t >= 0.2 + i * 0.12 ? 1 : 0;
    p.put('#p', {{ y: -60 * kit.ease(t, 0.5, 6.8) }});
    p.all('#letter span').forEach((e, i) => {{ e.style.display = i < 14 || i === 17 ? 'none' : ''; }});
    p.all('.b4').forEach((b) => {{ b.style.display = 'none'; }});
    p.all('#letter .rule').forEach((b) => {{ b.style.display = 'none'; }});
    p.put('#logo', {{ fade: t >= 0.6 ? 1 : 0 }});
  }} }} }};
""")
