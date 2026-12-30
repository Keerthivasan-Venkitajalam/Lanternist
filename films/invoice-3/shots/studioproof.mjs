export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 90);
    const img = w.shots['studio-light.png'];
    const W = 1520, H = 710, X = 200;
    const k = kit.ease(t, 1.1, 2.8);
    const sx = 920 * k, sy = 165 * k, sw = 1440 + (500 - 1440) * k, sh = sw * H / W;
    const Y = 180;
    c.save(); c.shadowColor = 'rgba(23,35,63,.3)'; c.shadowBlur = 36; c.shadowOffsetY = 18; c.fillStyle = '#fff'; c.fillRect(X, Y, W, H); c.restore();
    c.drawImage(img, sx, sy, sw, sh, X, Y, W, H);
    const f = W / sw, line = kit.ease(t, 4.0, 4.8);
    if (line > 0) w.rule(c, X + (989 - sx) * f, Y + (268 - sy) * f, X + (989 - sx + 224 * line) * f, Y + (268 - sy) * f, w.GREEN, 11);
  });
} };
