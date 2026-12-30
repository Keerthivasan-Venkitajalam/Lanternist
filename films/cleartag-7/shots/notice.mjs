export default { page: {
  html: (w) => `<div class="holder" style="position:absolute;left:590px;top:100px">${w.sheet('one', 2.2, '<div class="band"></div>')}</div>
    <h2 class="title fixed" data-word="0" style="position:absolute;left:90px;top:340px;width:460px"></h2>
    <p class="small fixed" data-word="1" style="position:absolute;left:90px;top:970px;width:520px"></p>`,
  css: (w) => w.css + `.band{position:absolute;left:100px;width:1110px;top:${(475 - 296 - 12 - 9) * 2.2}px;height:70px;border:6px solid var(--tagblue);opacity:0}`,
  play(t, p, w, kit) {
    const k = kit.arrive(t, 0.1, 1.1);
    p.$('.holder').style.transform = `translate(${(1 - k) * 900}px, ${(1 - k) * 60}px) rotate(${(1 - k) * 6 - 0.7}deg)`;
    p.$('.band').style.opacity = t > 3 ? 1 : 0;
  },
} };
