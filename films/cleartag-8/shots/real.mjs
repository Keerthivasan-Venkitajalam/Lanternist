// The project's own screenshot in a window; the view moves from the whole screen to the page and then to the list.
// The badge of a browser helper at the lower right is covered.
const VIEWS = [[0, 2.6, -2750, -560], [2.2, 1.7, -60, -180], [3.8, 1.7, -60, -180], [5.8, 1.9, -90, -170], [7.4, 1.9, -90, -170], [9.2, 2.2, -2300, -760]];
export default { page: {
  html: () => `<div class="win sheet" data-hero><div class="inner"><img src="assets/autotag.jpg"><i class="cover"></i></div></div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .stage{background:#0f1116} .win{position:absolute;left:100px;top:30px;width:1720px;height:850px;overflow:hidden;background:#111318} .inner{position:absolute;left:0;top:0;width:1720px;height:946px;transform-origin:0 0} .inner img{width:1720px;display:block} .cover{position:absolute;left:1655px;top:775px;width:65px;height:80px;background:#191c24} h2.title{position:absolute;left:100px;top:905px;margin:0;font-size:58px;width:1720px} [data-voice]{position:absolute;left:100px;top:990px;margin:0;width:1720px;font-size:34px}`,
  play(t, p, w, kit) {
    // The first view is close on the list's side so the opening is calm.
    let v = VIEWS[0];
    for (let i = 1; i < VIEWS.length; i++) { const k = kit.ease(t, VIEWS[i][0] - 1.4, VIEWS[i][0]); v = [0, 1, 2, 3].map((j) => kit.mix(v[j], VIEWS[i][j], k)); }
    p.$('.inner').style.transform = `translate(${v[2]}px, ${v[3]}px) scale(${v[1]})`;
    p.camera(t, [[0, {}]]);
    p.light(t, [[0, {}], [9.5, { at: '.win', dim: 0.05 }]]);
  },
} };
