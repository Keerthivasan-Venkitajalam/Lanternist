export default { page: {
  html: (w) => `<div class="left fixed"><h2 class="display" data-word="0"></h2><p class="line" data-word="1"></p><p class="code" data-word="2"></p><p data-voice></p></div><div class="behind">${w.data}</div><div class="hero" data-hero>${w.sheet}</div>`,
  css: (w) => `:host{--accent:#7ee0a8!important} ${w.css} .hero,.behind{position:absolute;top:70px;width:700px;height:940px} .hero{left:1040px} .behind{left:1040px} .left{width:820px} .left .display{white-space:nowrap} .left .code{font-size:27px;white-space:nowrap} .hero .pay,.hero .row.head,.hero .to,.hero .sum,.hero .fold,.hero .meta p,.hero .top p{display:none} .hero .a4{height:auto;padding-bottom:60px} .hero .top{margin-bottom:40px} .hero,.behind{height:600px!important;top:220px!important} .behind .blue{height:600px} .behind .blue *{visibility:hidden}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 0.3, 2.0);
    p.put('.hero', { turn: -1.5 });
    p.put('.behind', { x: 150 * k, y: -34 * k, turn: 3 * k });
  },
} };
