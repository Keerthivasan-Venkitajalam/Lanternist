export default { page: {
  html: (w) => `<h2 class="title fixed" data-word="0"></h2><div class="sheet one"><b>INV-2026-0042</b><p><span>Brand identity workshop</span><span>€1,900.00</span></p><p><span>Design books</span><span>€159.96</span></p><div><span>To pay</span><strong>€2,468.56</strong></div></div><div class="grid" data-hero>${w.cards.join('')}</div><p class="note fixed">each file here is written from its own example invoice</p><p class="said fixed" data-voice></p>`,
  css: (w) => `${w.css} h2.title{position:absolute;left:0;right:0;top:50px;text-align:center;margin:0;font-size:80px}
   .one{position:absolute;left:460px;top:240px;width:1000px;box-sizing:border-box;padding:50px 64px;background:var(--sheet);color:var(--black);border-radius:6px} .one b{font:800 60px var(--head)} .one p{display:flex;justify-content:space-between;font-size:44px;border-bottom:3px solid #dfe0da;margin:0;padding:22px 0} .one div{display:flex;justify-content:space-between;align-items:baseline;margin-top:40px;font:800 50px var(--head)} .one strong{font-size:110px}
   .grid{position:absolute;left:60px;top:185px;width:1800px;height:760px}
   .card{position:absolute;box-sizing:border-box;width:520px;height:320px;padding:22px 30px;background:var(--sheet);color:var(--black);border-radius:6px;border-top:16px solid var(--c);box-shadow:0 22px 44px rgba(0,0,0,.4)}
   .card:nth-child(1){left:0;top:0}.card:nth-child(2){left:640px;top:0}.card:nth-child(3){left:1280px;top:0}.card:nth-child(4){left:0;top:400px}.card:nth-child(5){left:640px;top:400px}.card:nth-child(6){left:1280px;top:400px}
   .card h3{font:800 56px/1.1 var(--head);margin:0} .where{font-size:36px;color:#4c5552;margin:6px 0 30px} .x{font:500 30px/1.4 var(--code);margin:0;white-space:nowrap;overflow:hidden} .id{display:none}
   .num{display:none} .x:not(.id){display:none} .amt{font:500 38px/1.2 var(--code);margin:40px 0 0}
   .note{position:absolute;left:0;right:0;top:962px;text-align:center;font:500 26px var(--code);color:var(--quiet);margin:0}
   .said{position:absolute;left:0;right:0;top:1006px;text-align:center;font-size:36px;margin:0}`,
  play(t, p, w, kit) {
    p.become(t, '.one', p.all('.card'), 0.6, { seconds: 1.8 });
    p.$('.note').style.opacity = kit.ease(t, 5, 5.6);
    p.mood(t, [[0, null], [3, '#8fc3ff']]);
    p.all('.card').forEach((c, i) => { const k = kit.during(t, 4.4 + i * 1.1, 4.8 + i * 1.1, 5.4 + i * 1.1, 5.8 + i * 1.1); c.style.transform = 'translateY(' + -22 * k + 'px) scale(' + (1 + 0.08 * k) + ')'; c.style.boxShadow = k > 0.05 ? '0 0 0 ' + 10 * k + 'px var(--c), 0 30px 60px rgba(0,0,0,.45)' : ''; });
    p.camera(t, [[0, {}], [12.5, {}]]);
  },
} };
