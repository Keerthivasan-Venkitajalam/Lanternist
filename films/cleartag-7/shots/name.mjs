export default { page: {
  html: (w) => `<h2 class="title fixed" data-word="0" style="position:absolute;left:120px;top:55px;width:1680px;text-align:center"></h2>
    <div class="holder" style="position:absolute;left:305px;top:205px">${w.sheet('three', 2.2)}</div>`,
  css: (w) => w.css,
  play(t, p) {
    const tg = p.all('.three .tg'), ch = p.all('.three .chip');
    tg.forEach((e, i) => { const on = t > 1.2 + i * 0.13; e.style.opacity = on ? 1 : 0; ch[i].style.opacity = on && [1, 3, 4, 5, 6].includes(i) ? 1 : 0; });
  },
} };
