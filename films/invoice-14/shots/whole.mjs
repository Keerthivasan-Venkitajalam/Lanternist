// One invoice goes through the till and every format comes out, each with what the engine really wrote.
export default { room: { kind: 'dark', colour: '#0b1d15' }, page: {
  html: (w) => `<h2 class="title fixed hl" data-word="0"></h2>
    <div class="paper sheet"><p class="k">a JSON invoice</p><pre>"number": "INV-2026-0042",\n"lines": [ … ]</pre></div>
    <div class="place" data-hero>${w.till('t')}</div>
    <div class="parade">${w.cards.map(([c, n, col, l]) => `<div class="glass card" style="--c:${col}"><h3>${c}</h3><h4>${n}</h4><p class="num">${l[0]}</p><p class="amt">${l[1]}</p><p class="cur">${l[2]}</p></div>`).join('')}</div>
    <p class="own fixed">each from its own sample invoice</p>`,
  css: (w) => `${w.css}
    .hl{position:absolute;left:0;right:0;top:36px;text-align:center}
    .place{position:absolute;left:798px;top:124px;width:900px;height:700px;transform:scale(.36);transform-origin:0 0}
    .sheet{left:150px;top:210px;width:520px;opacity:1;padding:26px 32px}.sheet .k{margin:0 0 8px;font-size:30px}.sheet pre{margin:0;font:26px/1.5 var(--code)}
    .card{width:560px;height:570px;box-sizing:border-box;padding:30px 30px}
    .card h3{margin:0;font:750 70px/1 var(--head);color:var(--c)}.card h4{margin:6px 0 18px;font-size:40px}
    .card .num{margin:30px 0 20px;font:32px var(--code);color:var(--quiet)}.card .amt{margin:0;font:750 150px/1 var(--head);color:var(--slip)}.card .cur{margin:6px 0 0;font-size:40px;color:var(--slip)}
    .own{position:absolute;right:80px;top:250px;font-size:30px;color:var(--quiet);margin:0}`,
  play(t, p, w, kit) {
    w.roll(p, '.t', '246856', 1);
    p.spread(t, '.sheet', '.card', 1.1, { every: 1.55, by: { x: 960, y: 225 } });
  },
} };
