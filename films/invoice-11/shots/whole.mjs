export default { page: {
  html: (w) => `
  <section id="A"><div class="sheet card"><p class="lab">Your VAT number</p><div class="field" id="vat">BE012345674<span id="last">8</span></div><p class="msg bad" id="m1">This Belgian VAT number fails its check digits.</p><p class="msg good" id="m2">✓ Every rule passes. This invoice is ready.</p></div></section>
  <section id="B"><div class="sheet card form"><p class="lab">Business name of your customer</p><div class="field" id="typed"></div></div><div class="sheet mini"><p class="m-h">Atelier Lumière BV</p><p class="m-t">Bill to</p><p class="m-n" id="mirror"></p><p class="m-t">Invoice INV-2026-0042</p><p class="m-s">€2,468.56</p></div></section>
  <section id="C"><div class="sheet card file"><p class="lab">studio-demo.html · one file, about 1 MB</p><div class="big">€2,468.56</div><p class="msg good">✓ Every rule passes.</p></div><svg class="wire" width="1920" height="300" viewBox="0 0 1920 300"><path id="w1" d="M0 150 C 250 150 350 60 640 120"/><path id="w2" d="M1280 120 C 1500 160 1700 150 1920 150"/></svg><p class="net" id="net">network</p></section>
  <section id="D"><div class="rail"></div><div class="rail far"></div><div class="sheet note" id="note"><b>INV-2026-0042</b><br>€2,468.56</div><div class="gate"><b>Sandbox</b><span>rehearsal</span></div><div class="after"><b>Peppol network</b><span>needs a certified Access Point</span></div></section>
  <h2 class="title fixed t0" data-word="0"></h2><h2 class="title fixed t1" data-word="1"></h2><h2 class="title fixed t2" data-word="2"></h2><h2 class="title fixed t3" data-word="3"></h2><p class="said fixed" data-voice></p>`,
  css: (w) => `${w.css} section{position:absolute;inset:0;opacity:0}
   h2.title{position:absolute;left:0;right:0;top:80px;text-align:center;margin:0;font-size:78px} .said{position:absolute;left:60px;right:60px;top:960px;text-align:center;font-size:38px;margin:0}
   .card{position:absolute;box-sizing:border-box;background:var(--sheet);color:var(--black);border-radius:6px;box-shadow:0 30px 60px rgba(0,0,0,.45);padding:60px 70px}
   .lab{font:600 38px var(--body);color:#46504d;margin:0 0 24px} .field{font:500 90px var(--code);border:5px solid #b8beb9;border-radius:14px;padding:30px 36px;min-height:118px;white-space:nowrap}
   #A .card{left:360px;top:260px;width:1200px;height:600px} .msg{font:600 46px var(--body);margin:44px 0 0} .bad{color:#c8321e} .good{color:#1d7a47}
   #m1,#m2{position:absolute;left:70px;top:390px}
   .form{left:100px;top:360px;width:1020px;height:360px} .form .field{font:500 58px var(--code)}
   .mini{position:absolute;left:1230px;top:220px;width:590px;height:700px;box-sizing:border-box;padding:60px 56px;background:var(--sheet);color:var(--black);border-radius:4px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
   .m-h{font:800 46px var(--head);margin:0 0 60px} .m-t{font-size:30px;color:#66706d;margin:0 0 8px} .m-n{font:800 42px/1.2 var(--head);min-height:110px;margin:0 0 60px} .m-s{font:800 90px var(--head);margin:50px 0 0}
   .file{left:640px;top:260px;width:640px;height:580px;padding:50px 56px} .file .big{font:800 92px var(--head);margin:70px 0 0}
   .wire{position:absolute;left:0;top:420px;fill:none;stroke:#d9ded8;stroke-width:12} .net{position:absolute;left:90px;top:470px;font:500 40px var(--code);color:var(--quiet);margin:0}
   .rail{position:absolute;left:120px;top:640px;width:1040px;height:10px;background:#d9ded8;border-radius:5px} .rail.far{left:1310px;width:500px;background:repeating-linear-gradient(90deg,#a9c7bb 0 34px,transparent 34px 60px)}
   .note{position:absolute;left:140px;top:380px;width:400px;box-sizing:border-box;padding:42px;background:var(--sheet);color:var(--black);font:800 56px/1.5 var(--head);border-radius:4px;box-shadow:0 30px 60px rgba(0,0,0,.45)} .note b{font-size:36px}
   .gate{position:absolute;left:1140px;top:300px;width:190px;height:460px;border:12px solid var(--sheet);border-bottom:0;border-radius:18px 18px 0 0} .gate b{position:absolute;left:-60px;right:-60px;top:-90px;text-align:center;font:800 58px var(--head)} .gate span{position:absolute;left:-60px;right:-60px;top:480px;text-align:center;font:500 34px var(--code);color:var(--ink)}
   .after{position:absolute;left:1420px;top:690px;width:440px;text-align:center} .after b{display:block;font:800 44px var(--head);color:var(--quiet)} .after span{font:500 28px var(--code);color:var(--quiet)}`,
  play(t, p, w, kit) {
    const cut = [0, 5.6, 10.8, 15.9, 30];
    ['A', 'B', 'C', 'D'].forEach((id, i) => { p.$('#' + id).style.opacity = t >= cut[i] && t < cut[i + 1] ? 1 : 0; });
    // live: the wrong digit is marked at once, then put right
    const fixed = t >= 3.7;
    p.$('#last').textContent = t < 1.0 ? '' : fixed ? '9' : '8';
    p.$('#last').style.color = fixed ? '#1d7a47' : t > 1.9 ? '#c8321e' : '';
    p.$('#vat').style.borderColor = fixed ? '#2f9e62' : t > 1.9 ? '#c8321e' : '#b8beb9';
    p.$('#m1').style.opacity = t > 2.1 && !fixed ? 1 : 0;
    p.$('#m2').style.opacity = t > 3.9 ? 1 : 0;
    const name = 'Brouwerij De Kroon NV', n = Math.floor(kit.clamp((t - 6.2) / 3.4) * name.length);
    p.$('#typed').textContent = name.slice(0, n) + (n < name.length ? '|' : '');
    p.$('#mirror').textContent = name.slice(0, n);
    const gone = kit.ease(t, 12.0, 13.0);
    p.put('#w1', { x: -150 * gone, y: 70 * gone });
    p.put('#net', { fade: 1 - 0.6 * gone });
    p.$('#net').textContent = gone > 0.5 ? 'no network' : 'network';
    p.put('#note', { x: 780 * kit.ease(t, 16.8, 19.4), scale: 1 - 0.25 * kit.ease(t, 18.4, 19.4) });
    p.camera(t, [[0, { at: '#A .card', fill: 0.62 }], [5.5, {}]]);
  },
} };
