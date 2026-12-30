export default { page: {
  html: (w) => {
    const l = w._d.lines;
    const j = [`{"lines": [`, ...l.flatMap((x, i) => [` {"name": "${x.name}",`, `  "quantity": ${x.quantity}, "unitPrice": ${x.unitPrice},`, `  "vat": {"category": "${x.vat.category}", "rate": ${x.vat.rate}}}${i ? '' : ','}`]), `]}`];
    return `<div class="bar fixed"><h2 class="title" data-word="0"></h2></div>
    <div class="json"><p class="cap">goes in</p>${j.map((s, i) => `<div class="j j${i}">${s.replace(/ /g, '&nbsp;')}</div>`).join('')}<p class="nt">no total in it</p><div class="adder"><span class="a1">1 900.00</span> <span class="a2">+ 159.96</span><br><span class="a3">= 2 059.96</span></div></div>
    <div class="pdf" data-hero>${w.sheet}</div><div class="ubl">${w.data}</div>
    <div class="vo fixed"><p data-voice></p></div>`;
  },
  css: (w) => `${w.css}
  .bar{position:absolute;left:0;right:0;top:0;height:125px;padding-top:26px;background:#12352f;z-index:3;text-align:center} .bar .title{margin:0}
  .json{position:absolute;left:160px;top:150px;width:700px;height:840px;box-sizing:border-box;padding:34px 40px;background:#0b231f;border-radius:14px;font:25px/2.1 var(--code);color:#e8efe9}
  .cap{margin:0 0 8px;font:600 32px var(--body);color:#c2d5cd} .nt{margin:14px 0 0;font:700 42px var(--head);color:#7ee0a8}
  .j{border-radius:6px}
  .ubl .x-id,.ubl .x-b{display:none} .ubl .blue{height:auto;padding-bottom:40px}
  .pdf .sum,.pdf .to,.pdf .pay,.pdf .row.head,.pdf .top p,.pdf .fold{display:none}
  .pdf .a4{height:auto;padding-bottom:60px} .pdf .top{margin-bottom:50px} .pdf{margin-top:80px}
  .pdf,.ubl{position:absolute;top:140px;width:700px;height:940px;transform-origin:0 0}
  .pdf{left:1020px} .ubl{left:1020px}
  .adder{margin-top:8px;font:700 40px/1.3 var(--head);color:#f2f5f1}
  .vo{position:absolute;left:0;right:0;bottom:0;height:80px;padding-top:6px;background:#12352f;z-index:3;text-align:center} .vo p{margin:0}
  .on{background:#ffd75e!important;color:#17202b!important} .on small{color:#17202b!important}`,
  play(t, p, w, kit) {
    const steps = [[4.6, ['.j1', '.j2', '.j3'], '.l1', '.x-l1', '.a1'], [6.0, ['.j4', '.j5', '.j6'], '.l2', '.x-l2', '.a2'], [7.4, [], '.due', '.x-s1', '.a3'], [11.4, [], '.due', '.x-due', null]];
    let now = -1;
    steps.forEach((s, i) => { if (t > s[0]) now = i; });
    steps.forEach((s, i) => {
      if (i === now) [...s[1], s[2], s[3]].forEach((q) => p.$(q).classList.add('on'));
      if (s[4]) p.$(s[4]).style.opacity = kit.ease(t, s[0], s[0] + 0.4);
    });
    const n = kit.ease(t, 3.6, 4.4);
    p.$('.json').style.transform = `translateX(${430 * (1 - n)}px)`;
    p.$('.pdf').style.opacity = n;
    p.$('.nt').style.opacity = kit.ease(t, 4.2, 4.6);
    const m = kit.ease(t, 8.8, 10.2);
    p.$('.json').style.opacity = 1 - kit.ease(t, 8.6, 9.2);
    p.$('.pdf').style.transform = `translateX(${-860 * m}px) scale(.9)`;
    p.$('.ubl').style.transform = `translateX(${900 * (1 - m)}px) scale(.9)`;
    p.$('.ubl').style.opacity = kit.ease(t, 9.0, 9.6);
    p.camera(t, [[0, {}], [11.6, {}], [13.8, { nod: 14, yaw: -9 }]]);
  },
} };
