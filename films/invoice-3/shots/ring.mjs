export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 0);
    const z = 1 + 0.06 * kit.ease(t, 0.2, 2.2);
    c.translate(960, 560); c.scale(z, z); c.translate(-960, -560);
    c.save(); c.shadowColor = 'rgba(23,35,63,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 16; c.fillStyle = w.PAPER; c.fillRect(260, 190, 1400, 690); c.restore();
    const SIZE = 200;
    const cells = (s) => { w.font(c, SIZE, 'Archivo', 800); let x = 0; const out = [...s].map((ch) => { const wd = c.measureText(ch).width; const o = [ch, x]; x += wd; return o; }); return [out, x]; };
    const row = (s, y, swap) => {
      const [list, wide] = cells(s);
      const left = 960 - wide / 2;
      list.forEach(([ch, x], i) => {
        let dx = 0, dy = 0;
        // the digits at places 3 and 4 trade places
        if (swap && (i === 3 || i === 4)) { const other = list[i === 3 ? 4 : 3][1]; dx = (other - x) * swap; dy = (i === 3 ? -1 : 1) * 90 * Math.sin(Math.PI * swap); }
        w.say(c, ch, left + x + dx, y + dy, SIZE, { fam: 'Archivo', wt: 800 });
      });
      return [left, list];
    };
    const swap = kit.ease(t, 4.2, 5.0);
    w.say(c, swap >= 1 ? 'swap them back, and it matches' : 'the file says', 340, 270, 40, { fam: 'IBM Plex Mono', col: w.GREEN, wt: 600 });
    const [l1, a] = row('2,486.56', 465, swap);
    w.say(c, 'its lines add up to', 340, 590, 40, { fam: 'IBM Plex Mono', col: w.GREEN, wt: 600 });
    row('2,468.56', 800, 0);
    const mid = l1 + (a[3][1] + a[5][1]) / 2, half = (a[5][1] - a[3][1]) / 2;
    w.ring(c, mid, 395, half + 36, 112, kit.ease(t, 1.0, 1.7), 10);
    w.ring(c, mid, 730, half + 36, 112, kit.ease(t, 1.7, 2.4), 10);
  });
} };
