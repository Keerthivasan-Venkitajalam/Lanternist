// An empty balance, level. The date stands over it.
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="obj" data-hero></div><p class="who fixed">Germany · firms above €800,000 turnover</p>`,
  css: (w) => `${w.css} .head{font-size:136px;top:70px} .who{position:absolute;left:0;right:0;top:956px;margin:0;text-align:center;font:600 44px var(--code);color:var(--ink)} .obj{left:360px;top:260px;width:1200px;height:640px}`,
  play(t, p, w, kit, length) {
    w.hero.tip(0.45 * Math.sin(t * 3.2) * Math.exp(-t * 0.6)); w.hero.weights.forEach((g) => { g.visible = false; }); w.hero.card.visible = false;
    p.put('.who', { fade: kit.ease(t, 1.6, 2.4) });
    p.solid(t, '.obj', w.hero, { yaw: -10 + 1.5 * t, pitch: 14 });
    p.mood(t, [[0, 'var(--brass)']]);
  },
} };
