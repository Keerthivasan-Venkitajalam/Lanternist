export default { room: { kind: 'dark', colour: '#102c3a' }, page: {
  html: (w) => `<div class="big" data-word="0"></div>
    <div class="cal"><div class="page under"><b>1</b><span>January 2027</span></div><div class="page top"><b>31</b><span>December 2026</span></div></div>
    <div class="place" data-hero>${w.till('t')}</div><h3 class="sub" data-word="1"></h3>`,
  css: (w) => `${w.css}
    .big{position:absolute;left:0;right:0;top:60px;text-align:center;font:750 170px/1 var(--head)}
    .place{position:absolute;left:190px;top:300px;width:900px;height:700px;transform:scale(.8);transform-origin:top left}
    .cal{position:absolute;left:1220px;top:330px;width:420px;height:440px}
    .page{position:absolute;inset:0;background:var(--slip);color:#12201a;border-top:60px solid var(--wrong);text-align:center;box-shadow:0 24px 60px #000b;box-sizing:border-box;transform-origin:0 0}
    .page b{display:block;font:750 240px/1.05 var(--head);margin-top:30px}.page span{font-size:40px}
    .sub{position:absolute;left:0;right:0;top:880px;text-align:center;font-size:46px;margin:0}`,
  play(t, p, w, kit) {
    w.roll(p, '.t', '000000', -1);
    const k = kit.leave(t, 2.3, 3.2);
    p.$('.under').style.visibility = t < 2.3 ? 'hidden' : 'visible';
    p.light(t, [[0, {}], [3.2, { at: '.cal', dim: 0.3 }], [5.6, {}]]);
    p.$('.page.top').style.transform = `translate(${k * 240}px,${k * 720}px) rotate(${k * 38}deg)`;
    p.$('.page.top').style.opacity = 1 - kit.ease(t, 2.8, 3.2);
    p.camera(t, [[0, {}], [4.5, { at: '.cal', fill: 0.45, side: 0.12 }], [6.8, {}]]);
  },
} };
