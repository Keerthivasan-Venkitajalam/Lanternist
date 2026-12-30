// Inside the real screen: the screenshot fills the picture from edge to edge and moves to the line that matters.
export default { page: {
  html: () => `<div class="shot one" data-hero></div><div class="shot two"></div><h2 class="title fixed" data-word="0"></h2><p data-voice></p>`,
  css: (w) => `${w.css} .shot{position:absolute;left:0;top:190px;width:1920px;height:730px;background-repeat:no-repeat;background-size:1920px 1200px;background-color:#f4f5f7}
  .one{background-image:url(assets/studio-light.png)} .two{background-image:url(assets/studio-check-light.png)}`,
  play(t, p, w, kit) {
    p.$('.one').style.backgroundPosition = `0px ${-200 * kit.ease(t, 0.4, 3)}px`;
    p.$('.two').style.backgroundPosition = `0px ${-120 * kit.ease(t, 5.8, 8)}px`;
    const swap = kit.ease(t, 4.8, 5.4);
    p.$('.one').style.opacity = 1 - swap; p.$('.two').style.opacity = swap;
    p.mood(t, [[0, null], [3, 'var(--green)'], [5.4, 'var(--red)']]);
    p.light(t, [[0, {}], [2.4, { at: { x: 1255, y: 290, w: 600, h: 80 }, dim: 0.45 }], [4.8, {}], [7, { at: { x: 1235, y: 300, w: 650, h: 270 }, dim: 0.45 }]]);
  },
} };
