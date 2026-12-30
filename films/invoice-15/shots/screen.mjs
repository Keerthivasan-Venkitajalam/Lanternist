// The real "Check a file" result, photographed from the built Studio at five times the size (film/research/shot.mjs),
// then pushed in until its one sentence fills the picture.
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="win" data-hero><img src="assets/problem.png" width="1760"><div id="line"></div></div><p class="eg fixed">Invoice Studio · Check a file · the same invoice, amount due raised</p>`,
  css: (w) => `${w.css} .win{position:absolute;left:80px;top:220px;width:1760px;height:560px;overflow:hidden;border-radius:56px;box-shadow:0 30px 90px #000b} .win img{display:block} #line{position:absolute;left:96px;top:236px;width:1420px;height:128px} .eg{left:0;right:0;top:960px;text-align:center;font-size:32px}`,
  play(t, p, w, kit) {
    p.camera(t, [[0, { at: '.win', fill: 0.78 }], [3, { at: '#line', fill: 0.85 }]]);
    p.mark('#line', kit.ease(t, 3.6, 4.5), { kind: 'frame', colour: 'var(--wrong)' });
  },
} };
