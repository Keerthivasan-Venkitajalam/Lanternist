// The till at rest with the right amount, then the name on a slip of its own paper.
export default { room: { kind: 'dark', colour: '#0d2a1c' }, page: {
  html: (w) => `<div class="place" data-hero>${w.till('t')}</div>
    <div class="ending"><svg class="logo" viewBox="0 0 100 100" width="110" height="110"><rect width="100" height="100" rx="24" fill="#1a8a4c"/><path d="M30 18h28l16 16v48H30z" fill="#fff"/><path d="M39 56l10 10 18-20" fill="none" stroke="#1a8a4c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h1 class="name" data-word="0"></h1><p class="line" data-word="1"></p><p class="code addr" data-word="2"></p></div>`,
  css: (w) => `${w.css}
    .place{position:absolute;left:510px;top:200px;width:900px;height:700px;transform-origin:50% 40%}
    .ending{position:absolute;left:0;right:0;top:425px;text-align:center}
    .ending .name{font:750 190px/1.1 var(--head);margin:6px 0 0}.ending .line{font-size:52px;margin:6px 0 30px}.ending .addr{font-size:34px;color:var(--brass);margin:0}`,
  play(t, p, w, kit) {
    w.roll(p, '.t', '246856', 1);
    const k = kit.ease(t, 2.6, 3.8);
    const place = p.$('.place');
    place.style.transform = `translateY(${-240 * k}px) scale(${1 - 0.52 * k})`;
    p.$('.ending').style.opacity = kit.ease(t, 3, 3.6);
    p.glow('.win', kit.ease(t, 0.3, 1) - kit.ease(t, 2.2, 2.8));
    p.mood(t, [[0, 'var(--right)']]);
    p.gather(t, '.logo', 3.1);
    const s = 1 - 0.52 * k;
    p.object(t, w.glass(), { at: [960, 200 + 280 + (350 - 280) * s - 240 * k], size: s, yaw: -6, nod: -3, colour: 'var(--right)', draw: kit.ease(t, 0, 1), lit: 0.4 });
  },
} };
