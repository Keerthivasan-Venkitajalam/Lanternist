export default { page: {
  html: () => `<h2 class="title fixed t" data-word="0"></h2><div class="win" data-hero><img src="assets/studio-problem.png" width="1421"><i class="ring r1"></i><i class="ring r2"></i></div><p class="cap fixed">The real Studio, given the changed CII file</p>`,
  css: (w) => `${w.css} .win{position:absolute;left:219px;top:340px;width:1481px;box-sizing:border-box;padding:30px;background:#fff;border-radius:22px;box-shadow:0 40px 90px rgba(0,0,0,.6)} .win img{display:block} .ring{position:absolute;top:278px;height:52px;border:6px solid;border-radius:12px;box-sizing:border-box} .r1{left:420px;width:158px;border-color:#d98a00} .r2{left:1026px;width:158px;border-color:#1f8f5a} .cap{position:absolute;left:0;right:0;top:860px;text-align:center;font-size:38px;color:var(--paper)} .t{position:absolute;left:0;right:0;top:150px;text-align:center}`,
  play(t, p, w, kit) {
    const k = kit.settle(t, 0.1, 1.2, 0.25);
    p.$('.win').style.transform = `translateY(${(1 - k) * 700}px)`;
    p.camera(t, [[0, {}]]);
    p.mark('.win', kit.ease(t, 5.4, 6.2), { kind: 'under', colour: 'var(--claim)' });
    p.$('.r1').style.opacity = kit.ease(t, 2, 2.4);
    p.$('.r2').style.opacity = kit.ease(t, 4.6, 5);
    p.mood(t, [[0, '#b8321f']]);
  },
} };
