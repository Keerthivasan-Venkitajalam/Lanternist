export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div>${w.sheet('nm', '<span class="total claimed">€2,486.56</span>')}`,
  css: (w) => `${w.css} .left{position:absolute;left:110px;top:300px;width:880px} .left h2{font-size:92px;line-height:1.08;margin:0 0 60px} .left [data-voice]{font-size:38px} .inv.nm{left:1040px;top:40px}`,
  play(t, p) {
    p.light(t, [[0, {}], [1.6, { at: '.inv .top' }], [3.2, { at: '.inv .pay', dim: 0.4 }]]);
    p.scan(t, '.inv', 1.2, 3.4);
    p.camera(t, [[0, { at: '.inv', fill: 0.8, side: 0.22, nod: 6, yaw: -16 }], [3, { nod: 0, yaw: 0 }]]);
  },
} };
