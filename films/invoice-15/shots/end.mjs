// The first picture again: the balance, now loaded and level, and the name.
const LOGO = '<svg class="logo" viewBox="0 0 32 32" width="150" height="150"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="M19 6.5V11h4.5z" fill="#b9dcc8"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export default { page: {
  html: () => `<div class="top">${LOGO}<h1 class="name" data-word="0"></h1></div><div class="obj" data-hero></div><p class="line" data-word="1"></p><p class="addr" data-word="2"></p>`,
  css: (w) => `${w.css} .top{position:absolute;left:0;right:0;top:80px;display:flex;justify-content:center;align-items:center;gap:40px} .name{margin:0;font:700 170px/1 var(--head)} .obj{left:560px;top:290px;width:800px;height:500px} .line{position:absolute;left:0;right:0;top:820px;margin:0;text-align:center;font:500 56px var(--body)} .addr{position:absolute;left:0;right:0;top:930px;margin:0;text-align:center;font:400 34px var(--code);color:var(--quiet)}`,
  play(t, p, w, kit) {
    const h = w.hero; h.weights.forEach((g) => { g.visible = true; g.position.y = 0.03; }); h.card.visible = true; h.card.position.y = 0.14; h.tag.show(1); h.tip(0);
    p.mood(t, [[0, 'var(--right)']]);
    p.gather(t, '.logo', 0.2);
    p.solid(t, '.obj', h, { yaw: -26 + 2 * t, pitch: 13 });
  },
} };
