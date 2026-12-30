export default { page: {
  html: (w) => {
    const f = [['Peppol', 'urn:fdc:peppol.eu:2017:<br>poacc:billing:3.0'], ['XRechnung', 'urn:xeinkauf.de:<br>kosit:xrechnung_3.0'], ['Croatia', 'urn:mfin.gov.hr:<br>cius-2025:1.0'], ['Romania', 'urn:efactura.mfinante.ro:<br>CIUS-RO:1.0.1'], ['Poland', 'KodFormularza<br>"FA (3)"']];
    return `<div class="bar fixed"><h2 class="title" data-word="0"></h2></div>
    <div class="st s0">${f.map(([n, u], i) => `<div class="card c${i}"><b>${n}</b><p>${u}</p></div>`).join('')}</div>
    <div class="st s1"><div class="slip"><p class="cap">A file you receive</p><div class="r"><span>Amount to pay in the file</span><b class="bad">2 486.56</b></div></div></div>
    <div class="st s2"><div class="slip"><div class="r a"><span>Workshop, VAT 21%</span><b>2 299.00</b></div><div class="r b"><span>Books, VAT 6%</span><b>169.56</b></div><div class="r c"><span>Lines add up to</span><b class="good">2 468.56</b></div></div></div>
    <div class="st s3"><div class="pdf">${w.sheet}</div><div class="clip">factur-x.xml</div></div>
    <div class="st s4"><div class="slip"><p class="cap">Invoice Studio</p><div class="r"><span>Customer's reference</span><b class="typed"></b></div><div class="ok">✓ Every rule passes. This invoice is ready.</div></div></div>
    <div class="stamp">Send: sandbox only</div>
    <div class="vo fixed"><p data-voice></p></div>`;
  },
  css: (w) => `${w.css}
  .bar{position:absolute;left:0;right:0;top:50px;text-align:center} .bar .title{margin:0}
  .st{position:absolute;left:0;top:0;width:1920px;height:1080px}
  .card{position:absolute;width:560px;height:300px;box-sizing:border-box;padding:34px 36px;background:#2f6bea;box-shadow:0 30px 60px rgba(0,0,0,.45);color:#fff} .card b{font:700 60px var(--head)} .card p{margin-top:28px;font:32px/1.6 var(--code)}
  .slip{position:absolute;left:310px;top:280px;width:1300px;box-sizing:border-box;padding:56px 70px;background:#fbfbf8;color:#17202b;box-shadow:0 40px 70px rgba(0,0,0,.45)}
  .cap{margin:0 0 24px;font:600 36px var(--body);color:#59636e}
  .r{display:flex;justify-content:space-between;align-items:center;padding:26px 0;border-bottom:3px solid #e1e1da;font-size:44px} .r b{font:700 80px var(--head)}
  .bad{color:#c9362a} .good{color:#15803d}
  .pdf{position:absolute;left:400px;top:230px;transform-origin:0 0;transform:scale(1.08)}
  .pdf .to,.pdf .pay,.pdf .row.head,.pdf .top p,.pdf .fold,.pdf .sum{display:none}
  .pdf .a4{height:auto;padding-bottom:60px} .pdf .top{margin-bottom:40px}
  .clip{position:absolute;left:1200px;top:520px;padding:44px 50px;background:#2f6bea;color:#fff;font:600 54px var(--code);box-shadow:0 30px 60px rgba(0,0,0,.45);border-top:14px solid #c9ced6}
  .typed{font-family:var(--code)!important;font-size:60px!important;min-height:80px}
  .ok{margin-top:36px;padding:30px 34px;background:#e3f2e8;color:#15803d;font-size:46px;border-radius:12px}
  .stamp{position:absolute;left:1190px;top:460px;padding:34px 44px;border:8px solid #c9d2cd;border-radius:18px;color:#e8efe9;font:700 56px var(--head);white-space:nowrap;background:#0b231f}
  .vo{position:absolute;left:200px;right:200px;bottom:30px;text-align:center} .vo p{margin:0}`,
  play(t, p, w, kit) {
    const cuts = [0, 3.0, 4.7, 6.2, 8.6, 11.4];
    const show = (q, v) => { p.$(q).style.display = v ? 'block' : 'none'; };
    let k = 0;
    cuts.forEach((a, i) => { if (t >= a) k = i; });
    for (let i = 0; i < 5; i++) show(`.s${i}`, k < 5 ? i === k : i === 3);
    p.$('.clip').style.visibility = k === 5 ? 'hidden' : 'visible';
    p.all('.pdf .row').forEach((e) => { e.style.display = k === 5 ? 'none' : 'grid'; });
    show('.stamp', k === 5);
    const at = [[90, 250], [680, 250], [1270, 250], [385, 590], [975, 590]];
    for (let i = 0; i < 5; i++) {
      const a = kit.arrive(t, 0.1 + i * 0.3, 0.7 + i * 0.3);
      const e = p.$(`.c${i}`);
      e.style.left = `${at[i][0]}px`;
      e.style.top = `${at[i][1]}px`;
      e.style.visibility = t > 0.1 + i * 0.3 ? 'visible' : 'hidden';
      e.style.transform = `translateY(${120 * (1 - a)}px) rotate(${(i % 3 - 1) * 1.2}deg)`;
    }
    p.$('.s1 .slip').style.transform = `translateX(${240 * (1 - kit.arrive(t, 3.0, 3.6))}px) rotate(-1deg)`;
    p.all('.s2 .r b').forEach((e) => { e.style.color = e.classList.contains('good') ? '#15803d' : '#17202b'; });
    p.$('.a').style.opacity = kit.ease(t, 4.75, 4.95);
    p.$('.b').style.opacity = kit.ease(t, 5.0, 5.2);
    p.$('.c').style.opacity = kit.ease(t, 5.3, 5.5);
    p.$('.clip').style.transform = `translateX(${500 * (1 - kit.arrive(t, 6.5, 7.2))}px) rotate(3deg)`;
    p.$('.typed').textContent = 'PO-77881'.slice(0, Math.floor(kit.clamp((t - 8.8) / 1.2) * 8));
    p.$('.ok').style.opacity = kit.ease(t, 10.1, 10.4);
    p.$('.stamp').style.transform = `rotate(-4deg) scale(${1 + 0.4 * (1 - kit.ease(t, 11.4, 11.7))})`;
  },
} };
