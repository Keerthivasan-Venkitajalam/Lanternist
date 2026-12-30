export default { page: {
  html: () => `<h2 class="title fixed" data-word="0" style="position:absolute;left:120px;top:40px;width:1680px;text-align:center"></h2>
    <div class="all"><div class="shot" data-hero><img src="assets/bus-after.png"></div>
    <div class="card">
      <div class="cell"><small>Stop</small><b>Mill Lane</b></div>
      <div class="cell"><small>Bus</small><b>4</b></div>
      <div class="cell"><small>Leaves at</small><b>7:05</b></div>
    </div></div>`,
  css: `.stage{background:#e9ecfb;color:var(--printink)}
    .all{position:absolute;left:0;top:0;width:1920px;height:1080px}
    .shot{position:absolute;left:300px;top:190px;width:1320px;height:835px;box-shadow:0 26px 60px rgba(60,40,0,.3);overflow:hidden;background:#fff}
    .shot img{width:1320px;display:block;transform-origin:0 0}
    .card{position:absolute;left:110px;top:340px;width:1700px;display:flex;gap:26px}
    .cell{flex:1;background:var(--paper);padding:46px 40px 60px;box-shadow:0 26px 60px rgba(60,40,0,.25)}
    .cell:first-child{flex:1.5}
    .cell small{display:block;font:700 54px var(--body);color:#fff;background:var(--tagblue);padding:8px 20px;margin-bottom:46px;width:max-content}
    .cell b{font:800 130px/1 var(--head);white-space:nowrap}`,
  play(t, p, w, kit) {
    const card = t >= 3.5;
    p.$('.shot').style.opacity = card ? 0 : 1;
    // the real page, then closer on the table and the list the reader walks
    const k = kit.ease(t, 1.2, 2.8);
    p.$('.shot img').style.transform = `translate(${-60 - 65 * k}px, ${-250 - 285 * k}px) scale(${1.4 + 0.45 * k})`;
    const at = [3.7, 5.3, 6.9];
    p.all('.cell').forEach((e, i) => {
      e.style.opacity = t >= at[i] ? 1 : 0;
      p.put(e, { y: (1 - kit.settle(t, at[i], 0.6, 0.3)) * 70 });
    });
    // the row is one thing: the view leans and the three come off the page together
    p.lift('.cell', kit.ease(t, 9, 11), { high: 70, step: 0 });
    p.camera(t, [[0, { at: '.all', fill: 1 }], [9, {}], [11, { at: '.card', fill: 0.86, nod: 34, yaw: -16 }]]);
  },
} };
