export default { page: {
  html: (w) => `<h2 class="title fixed" data-word="0" style="position:absolute;left:120px;top:60px;width:1680px;text-align:center"></h2>
    <div class="a"><div class="crop">${w.sheet('la', 2)}</div><p>before</p></div>
    <div class="b"><div class="crop">${w.sheet('lb', 2)}</div><p>after tagging</p></div>
    <div class="proof code">page canvas pixels identical before and after tagging: true</div>`,
  css: (w) => w.css + `.stage{background:#dcded9}
    .a,.b{position:absolute;top:220px;width:920px}
    .crop{position:relative;width:920px;height:730px;overflow:hidden;box-shadow:0 26px 60px rgba(30,30,40,.25)}
    .crop .sheet{left:-70px;top:0;box-shadow:none}
    .a p,.b p{position:absolute;top:745px;left:0;font:700 46px var(--body);margin:0}
    .proof{position:absolute;left:0;width:1920px;top:985px;text-align:center;font-size:36px;opacity:0}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 3, 5);
    p.$('.b').style.visibility = t > 3 ? 'visible' : 'hidden';
    p.$('.a').style.left = `${25 + k * 475}px`;
    p.$('.b').style.left = `${975 - k * 475}px`;
    p.all('.a p, .b p').forEach((e) => { e.style.opacity = k > 0.05 ? 0 : 1; });
    // while they lie on each other, the top one blinks: nothing moves
    p.$('.b').style.opacity = t > 5.6 && t < 8 && Math.floor((t - 5.6) / 0.4) % 2 === 0 ? 0 : 1;
    p.all('.lb .tg').forEach((e, i) => { e.style.opacity = t > 3 ? 1 : 0; });
    p.$('.proof').style.opacity = t > 5.4 ? 1 : 0;
  },
} };
