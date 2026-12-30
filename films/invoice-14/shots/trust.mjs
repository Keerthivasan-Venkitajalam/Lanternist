// The same six, checked one after the other, each by the one who says so.
export default { room: { kind: 'dark', colour: '#04110b' }, page: {
  html: (w) => `<div class="middle"><div class="huge big" data-word="0"></div></div><p class="sub fixed" data-word="1"></p>
    <div class="row">${w.cards.map(([c, n, col, , who]) => `<div class="glass one" style="--c:${col}"><h3>${c}</h3><h4>${n}</h4><p>${who}</p></div>`).join('')}</div>
    <div class="net"><svg viewBox="0 0 520 110" width="520" height="110"><path d="M0 55 C90 55 90 90 170 80 S250 55 300 55" fill="none" stroke="#d2a94f" stroke-width="10"/><rect x="296" y="30" width="62" height="50" rx="10" fill="#d2a94f"/><rect x="358" y="40" width="30" height="8" fill="#f3f4ee"/><rect x="358" y="62" width="30" height="8" fill="#f3f4ee"/><rect x="440" y="18" width="70" height="74" rx="12" fill="none" stroke="#a9bfb1" stroke-width="6"/><circle cx="465" cy="45" r="6" fill="#a9bfb1"/><circle cx="465" cy="67" r="6" fill="#a9bfb1"/></svg><p>Peppol network: needs a certified Access Point</p></div>`,
  css: (w) => `${w.css}
    .big{font:750 260px/1 var(--head);margin-top:-300px}
    .sub{position:absolute;left:0;right:0;top:545px;text-align:center;font-size:44px;margin:0}
    .row{position:absolute;left:70px;right:70px;top:650px;display:flex;justify-content:space-between}
    .one{width:275px;height:370px;box-sizing:border-box;padding:24px 20px;text-align:center}
    .one h3{margin:0;font:750 52px/1 var(--head);color:var(--c)}.one h4{margin:8px 0;font-size:30px}.one p{font-size:25px;margin:0;color:var(--slip)}
    .net{position:absolute;left:560px;top:250px;width:800px;text-align:center;transform:scale(1.5)}.net p{margin:4px 0 0;font-size:32px;color:var(--quiet)}`,
  play(t, p, w, kit) {
    p.approve(t, '.one', 4.4, { seconds: 3.4 });
    p.$('.net').style.opacity = 1 - kit.ease(t, 3.8, 4.3);
    p.light(t, [[0, { at: '.net', dim: 0.4 }], [4.2, {}]]);
  },
} };
