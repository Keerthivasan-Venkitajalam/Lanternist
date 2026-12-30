export default { page: {
  html: (w) => `${[0, 1, 2, 3].map((i) => `<h2 class="title fixed" data-word="${i}" style="position:absolute;left:120px;top:50px;width:1680px;text-align:center"></h2>`).join('')}
    <div class="fan">${[0, 1, 2].map((i) => `<div class="copy c${i}">${w.sheet('mini', 0.95)}</div>`).join('')}</div>
    <div class="laptop"><div class="base"></div></div>
    <div class="main" data-hero>${w.sheet('wh', 2, '<div class="faint"><i></i><i></i><i></i><i></i></div>')}
      <div class="ring"><b>Low contrast</b></div></div>
    <div class="count"><b>7 → 5</b> failed checks on this notice</div>`,
  css: (w) => w.css + `.stage{background:#17181c}
    h2.title{color:#fff}
    .count{color:#fff}
    .main{position:absolute;left:365px;top:200px;width:1190px;height:780px;transform-origin:50% 50%}
    .faint{position:absolute;left:100px;top:712px;display:flex;gap:12px}
    .faint i{width:110px;height:20px;background:#d4d4d4}
    .ring{position:absolute;left:76px;top:692px;width:530px;height:60px;border:6px solid var(--tagblue);opacity:0}
    .ring b{position:absolute;left:100%;top:8px;margin-left:16px;font:700 34px var(--body);color:var(--tagblue);white-space:nowrap}
    .count{position:absolute;left:0;width:1920px;top:985px;text-align:center;font:450 40px var(--body);opacity:0}
    .count b{font:800 80px var(--head);margin-right:18px}
    .copy{position:absolute;opacity:0}
    .laptop{position:absolute;left:420px;top:215px;width:1020px;height:690px;border:30px solid #8b8c90;border-radius:30px;opacity:0;box-sizing:content-box}
    .base{position:absolute;left:-140px;width:1300px;top:690px;height:44px;background:#8b8c90;border-radius:6px 6px 40px 40px}`,
  play(t, p, w, kit) {
    const main = p.$('.main');
    const scan = t < 3.1;
    const sheet = p.$('.wh');
    sheet.style.filter = scan ? 'grayscale(1) brightness(.9) contrast(.9)' : 'none';
    const batch = t >= 7.4 && t < 10, local = t >= 10;
    main.style.transform = local ? 'scale(.74)' : scan ? 'rotate(-4deg)' : 'none';
    main.style.opacity = batch ? 0 : 1;
    const tg = p.all('.wh .tg');
    tg.forEach((e, i) => { e.style.opacity = scan ? (t > 1 + i * 0.09 ? 1 : 0) : local ? 1 : 0; });
    p.$('.faint').style.opacity = !scan && !local ? 1 : 0;
    p.$('.ring').style.opacity = t > 3.8 && t < 7.4 ? 1 : 0;
    p.$('.count').style.opacity = t > 5 && t < 7.4 ? 1 : 0;
    p.all('.copy').forEach((e, i) => {
      e.style.opacity = batch ? 1 : 0;
      e.style.left = `${45 + i * 620}px`; e.style.top = '340px';
      const on = t > 7.8 + i * 0.5;
      e.querySelectorAll('.tg').forEach((x) => { x.style.opacity = on ? 1 : 0; x.style.borderWidth = '3px'; });
    });
    p.$('.laptop').style.opacity = local ? 1 : 0;
  },
} };
