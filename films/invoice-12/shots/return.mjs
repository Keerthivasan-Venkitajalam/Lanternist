export default { page: {
  html: (w) => `<div class="first">${w.sheet({ cls: 'a', stamp: '✓ Every rule passes', tag: 'INV-2026-0042.xml' }).replace('class="stamp"', 'class="stamp ok"')}<div class="glass leaf" style="--c:#c9d3de"><b>1 January</b><span>2027</span></div></div>
  <svg class="logo" viewBox="0 0 100 100" width="220" height="220"><rect width="100" height="100" rx="22" fill="#1f9d63"/><path d="M28 18h30l16 16v48H28z" fill="#f7f8f6"/><path d="M38 56l9 9 18-20" fill="none" stroke="#1f9d63" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <h1 class="display" data-word="0"></h1><p class="ln" data-word="1"></p><p class="code ad" data-word="2"></p><p data-voice></p>`,
  css: (w) => `${w.css} .a{left:300px;top:200px} .a .stamp{left:24px;top:545px;font-size:42px;background:#f7f8f6} .leaf{position:absolute;left:1390px;top:140px;width:460px;height:220px;box-sizing:border-box;background:#16243d;text-align:center;padding-top:30px} .leaf b{white-space:nowrap;display:block;font:700 76px/1.1 var(--head)} .leaf span{font:700 60px var(--head)}
  .logo{position:absolute;left:850px;top:150px} h1.display{top:420px;font-size:170px;line-height:1.1} .ln{position:absolute;left:0;right:0;top:650px;margin:0;text-align:center;font-size:52px} .ad{position:absolute;left:0;right:0;top:760px;margin:0;text-align:center;font-size:36px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    p.mood(t, [[0, 'var(--green)']]);
    p.$('.file').style.opacity = t > 1 ? 0 : 1;
    const s = p.$('.stamp'), d = kit.drop(t, 1, 0.25, 0.1);
    s.style.opacity = t > 1 ? 1 : 0; s.style.transform = `rotate(-7deg) scale(${1 + 0.8 * (1 - d)})`;
    p.$('.first').style.opacity = 1 - kit.ease(t, 3.2, 3.8);
    p.$('.logo').style.opacity = t > 3.6 ? 1 : 0;
    if (t > 3.6) p.gather(t, '.logo', 3.6);
    p.$('[data-voice]').style.opacity = 1 - kit.ease(t, 3.2, 3.8);
  },
} };
