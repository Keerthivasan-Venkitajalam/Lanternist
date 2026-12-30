// The four lines are added again, two digits of the printed total trade places, and the beam comes level.
const ROWS = [['', '1,900.00'], ['+', '159.96'], ['+', '399.00'], ['+', '9.60']];
export default { page: {
  html: () => `<h2 class="head fixed" data-word="0"></h2><div class="sum"><div class="rows">${ROWS.map((r, i) => `<div class="row r${i}"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div><div class="result" id="res">€2,468.56</div></div><p class="lab l1">the sum of the lines</p><p class="lab l2" id="lab2">the total in the file</p><div class="big" id="big"><span>€2,4</span><span class="d" id="d8">8</span><span class="d" id="d6">6</span><span>.56</span></div><div class="obj" data-hero></div><div class="leaf" id="leaf"><b>INV-2026-0042</b><i></i><i></i><i></i><em>€2,468.56</em></div>`,
  css: (w) => `${w.css} .sum{position:absolute;left:110px;top:300px;width:520px} .sum .row{font-size:56px;border-color:#f6f1e633} .sum .row b{color:var(--ink)} .result{position:absolute;left:0;top:70px;width:520px;text-align:right;font:700 120px/1 var(--head);color:var(--right)} .lab{position:absolute;margin:0;font:600 34px var(--code);color:var(--ink);text-align:center} .l1{left:110px;width:520px;top:520px} .l2{left:760px;width:1060px;top:490px} .big{position:absolute;left:760px;width:1060px;top:260px;text-align:center;font:700 190px/1.1 var(--head);white-space:nowrap} .big span{display:inline-block} .d{width:.52em;text-align:center} .obj{left:760px;top:520px;width:1060px;height:480px} .leaf{position:absolute;left:1660px;top:0;width:200px;height:250px;background:#f6f3ec;color:#1b1410;padding:18px 20px;box-sizing:border-box;box-shadow:0 20px 50px #000a} .leaf b{font:700 24px var(--head);display:block} .leaf i{display:block;height:8px;background:#cfc6b6;margin-top:18px} .leaf em{display:block;margin-top:40px;font:700 40px var(--head);font-style:normal;text-align:right}`,
  play(t, p, w, kit) {
    const h = w.hero; h.weights.forEach((g) => { g.visible = true; g.position.y = 0.03; }); h.card.visible = true; h.card.position.y = 0.14;
    ROWS.forEach((r, i) => { const k = kit.ease(t, 0.8 + i, 1.3 + i); p.put(`.r${i}`, { fade: 0.18 + 0.82 * k, x: -30 * (1 - k) }); h.weights[i].position.y = 0.03 + 0.14 * kit.pulse(t, 0.8 + i, 1.5 + i); });
    p.light(t, [[0, {}], [0.8, { at: '.r0' }], [1.8, { at: '.r1' }], [2.8, { at: '.r2' }], [3.8, { at: '.r3' }], [4.3, {}]]);
    // 86 becomes 68: the two digits go round each other
    const s = kit.ease(t, 7.7, 8.8), arc = Math.sin(s * Math.PI), step = p.box('#d6').w;
    p.put('#d8', { x: step * s, y: -125 * arc }); p.put('#d6', { x: -step * s, y: 80 * arc });
    const solved = t > 8.8;
    // the engine does not rewrite the received file: what turns over here is the total of the invoice written again
    p.$('#big').style.color = solved ? 'var(--right)' : '';
    h.tag.show(solved ? 1 : 0);
    p.$('#lab2').textContent = solved ? 'written again from the lines' : 'the total in the file';
    p.put('.l1', { fade: kit.ease(t, 6.2, 6.8) });
    h.tip(0.8 * (1 - kit.settle(t, 8.8, 1.3, 0.35)));
    const at = p.solid(t, '.obj', h, { yaw: -8 + 0.8 * t, pitch: 13 });
    // the four lines fall into grains, go through the balance, and are one sum
    p.become(t, '.rows', '#res', 5.1, { seconds: 1.8, by: at([0, 1.2, 0]) });
    p.mood(t, [[0, null], [6.4, 'var(--wrong)'], [8.9, 'var(--right)']]);
    const up = kit.ease(t, 9.8, 11.6);
    p.put('#leaf', { y: 820 - 190 * up, fade: kit.ease(t, 9.8, 10.3), turn: -5 * up, scale: 0.8 + 0.2 * up });
  },
} };
