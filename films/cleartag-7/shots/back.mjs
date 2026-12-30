export default { page: {
  html: (w) => `<div class="holder" style="position:absolute;top:150px">${w.sheet('end', 2)}<div class="band"></div></div>
    <img class="logo fixed" src="assets/logo.svg">
    <h1 class="display fixed" data-word="0" style="position:absolute;left:110px;top:350px;width:700px"></h1>
    <p class="line fixed" data-word="1" style="position:absolute;left:110px;top:590px;width:520px"></p>
    <p class="code fixed" data-word="2" style="position:absolute;left:110px;top:975px;width:1400px"></p>`,
  css: (w) => w.css + `.end .rule{display:none}
    .logo{position:absolute;left:110px;top:170px;width:150px;height:150px;opacity:0}
    .band{position:absolute;left:84px;width:1030px;top:${(475 - 296 - 12) * 2 - 15}px;height:58px;border:6px solid var(--tagblue);opacity:0}`,
  play(t, p, w, kit) {
    const k = kit.ease(t, 1.6, 2.8);
    p.$('.holder').style.left = `${365 + k * 340}px`;
    p.$('.end').style.transform = `scale(${1 + 0.035 * kit.clamp((t - 2.8) / 5.9)})`;
    p.$('.logo').style.opacity = t > 2.6 ? 1 : 0;
    p.all('.end .tg').forEach((e, i) => { e.style.opacity = [1, 3, 4, 5, 6, 7, 8].includes(i) ? 1 : 0; });
    p.$('.band').style.opacity = t > 0.6 ? 1 : 0;
  },
} };
