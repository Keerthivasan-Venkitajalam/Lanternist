// The real "Check a file" screen; we go close to the red mark.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const img = w.img['studio-check-light'];
      const k = kit.ease(t, 3.0, 6.6);
      const s = 1.35 + (2.75 - 1.35) * k + 0.16 * kit.clamp((t - 6.6) / 4.6); // never quite still
      // the point of the screenshot that stands in the middle of the window
      const px = 920 + (1168 - 920) * k, py = 330 + (262 - 330) * k;
      const box = { x: 130, y: 200, w: 1420, h: 610 };
      c.save();
      w.shadow(c, 24); c.fillStyle = '#f4f4f6'; w.rr(c, box.x, box.y, box.w, box.h, 16); c.fill(); w.flat(c);
      w.rr(c, box.x, box.y, box.w, box.h, 16); c.clip();
      c.drawImage(img, box.x + box.w / 2 - px * s, box.y + box.h / 2 - py * s, 1440 * s, 900 * s);
      const ring = kit.ease(t, 6.7, 7.4);
      if (ring > 0) {
        const X = (u) => box.x + box.w / 2 + (u - px) * s, Y = (v) => box.y + box.h / 2 + (v - py) * s;
        c.strokeStyle = w.C.red; c.lineWidth = 9; c.beginPath();
        c.ellipse(X(1143), Y(258), 240 * s, 32 * s, 0, -2.4, -2.4 + Math.PI * 2 * ring); c.stroke();
      }
      c.restore();
      w.forme(c, 1735, 545, 0.3, { lock: 0.4, sum: 'typed', sumY: -30, turn: 0.04 });
      if (t > 6.8) { c.fillStyle = w.C.red; c.beginPath(); c.arc(1850, 440, 24, 0, 7); c.fill(); w.text(c, '!', 1850, 442, 34, '#fff', w.HEAD, 'center'); }
    });
  },
};
