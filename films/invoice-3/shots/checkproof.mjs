export default { draw(ink, t, w, kit) {
  ink.at(0, 0, (c) => {
    w.ground(c, 1920, 1080, 60);
    const img = w.shots['studio-check-light.png'];
    const W = 1520, H = 710, X = 200;
    const k = kit.ease(t, 3.0, 5.2);
    const sx = 920 * k, sy = 165 * k, sw = 1440 + (500 - 1440) * k, sh = sw * H / W;
    const Y = 180 + 60 * (1 - kit.arrive(t, 0, 0.7));
    c.save(); c.shadowColor = 'rgba(23,35,63,.3)'; c.shadowBlur = 36; c.shadowOffsetY = 18; c.fillStyle = '#fff'; c.fillRect(X, Y, W, H); c.restore();
    c.drawImage(img, sx, sy, sw, sh, X, Y, W, H);
    const f = W / sw, line = kit.ease(t, 5.8, 6.8);
    if (line > 0) w.rule(c, X + (983 - sx) * f, Y + (276 - sy) * f, X + (983 - sx + 298 * line) * f, Y + (276 - sy) * f, w.RED, 11);
  });
} };
