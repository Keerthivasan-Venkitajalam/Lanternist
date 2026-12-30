// The drawing order, as pdf.js reads it from the made PDF (film/research/bus-run.txt).
const AT = [0.4, 0.8, 1.4, 2.5, 3.2, 3.9, 5.0, 6.0, 6.6, 7.1, 7.9, 8.9, 9.7, 10.4, 11.0, 11.4, 11.8, 12.1, 12.4];
export default { page: {
  html: (w) => `<h2 class="title fixed" data-word="0" style="position:absolute;left:120px;top:45px;width:1680px;text-align:center;color:#fff"></h2>
    <div style="position:absolute;left:60px;top:215px">${w.sheet('two', 2)}</div>
    <div class="strip">${w.items.map((i) => `<span>${i[1]}</span>`).join(' ')}</div>`,
  css: (w) => w.css + `.stage{background:var(--eveningblue)}
    .two .it.on{background:#b9babf;outline:7px solid #b9babf}
    .strip{position:absolute;left:1300px;width:560px;top:215px;font:450 42px/1.45 var(--body);color:#d6d7de}
    .strip span{opacity:0;margin-right:4px}
    .two.dim{opacity:.35}`,
  play(t, p, w) {
    const words = p.all('.two .it'), strip = p.all('.strip span');
    let now = -1;
    AT.forEach((a, i) => { if (t >= a) now = i; });
    words.forEach((e, i) => e.classList.toggle('on', i === now && t < 12.8));
    p.$(".two").classList.toggle("dim", t > 12.6);
    strip.forEach((e, i) => { e.style.opacity = i <= now ? 1 : 0; });
  },
} };
