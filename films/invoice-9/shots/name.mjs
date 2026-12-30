export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="title" data-word="0"></h2><p data-voice></p></div><div class="behind">${w.data}</div><div class="hero" data-hero>${w.sheet}</div>`,
  css: (w) => `${w.css} .hero .to,.hero .sum,.hero .meta p,.behind .x-b,.behind .x-id,.hero .top p{display:none} .hero .fold{display:none} .behind,.behind .blue{height:640px!important} .hero .a4{height:auto;padding-bottom:70px} .hero,.behind{top:200px!important} .left{width:520px} .hero,.behind{position:absolute;top:70px;width:700px;height:940px} .hero{left:640px} .behind{left:1280px}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 0.4, 2.0);
    p.$('.hero').style.transform = `rotate(${-1.2 - k}deg) scale(.9)`;
    p.$('.behind').style.transform = `translateX(${700 * (1 - k)}px) rotate(1.5deg) scale(.9)`;
    p.all('.blue .x').forEach((e, i) => { e.style.opacity = kit.ease(t, 1.9 + i * 0.18, 2.2 + i * 0.18); });
    p.light(t, [[0, { at: '.hero', dim: 0.4 }], [2.2, {}]]);
    p.camera(t, [[0, {}], [4.5, { nod: 2, yaw: -7 }]]);
  },
} };
