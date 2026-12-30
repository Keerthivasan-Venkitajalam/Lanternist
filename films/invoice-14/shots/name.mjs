export default { room: { kind: 'dark', colour: '#170e08' }, page: {
  html: (w) => `<h2 class="title fixed hl" data-word="0"></h2>
    <div class="paper ticket"><div class="tot"><span>To pay</span><b>€2,486.56</b></div></div>
    <div class="place" data-hero>${w.till('t')}</div>`,
  css: (w) => `${w.css}
    .hl{position:absolute;left:0;right:0;top:40px;text-align:center}
    .place{position:absolute;left:510px;top:310px;width:900px;height:700px;transform:scale(.92);transform-origin:50% 30%}
    .ticket{left:680px;top:200px;width:560px;padding:20px 40px;transform-origin:50% 0}.ticket .tot{margin:0}.ticket .tot b{font-size:70px}`,
  play(t, p, w, kit) {
    w.roll(p, '.t', '000000', -1);
    // the bill goes down into the slot of the till
    const k = kit.ease(t, 1.8, 3.6);
    const e = p.$('.ticket');
    e.style.transformOrigin = '50% 100%';
    e.style.transform = `translateY(${k * 300}px) scale(${1 - 0.35 * k},${1 - 0.95 * kit.ease(t, 2.9, 3.6)})`;
    e.style.opacity = 1 - kit.ease(t, 2.6, 2.95);
    p.glow('.win', kit.ease(t, 1, 2));
    p.camera(t, [[0, {}]]);
  },
} };
