// The first picture again, now locked; then the stone goes dark and only the name stands.
export default {
  draw(ink, t, w, kit) {
    w.paint(ink, (c) => {
      const lock = kit.ease(t, 0.7, 1.4);
      w.forme(c, 720, 560, 0.84, { lock, sum: 'cast', turn: -0.025 });
      w.proof(c, 1525, 560, 0.82, { turn: 0.045 });
      const dark = kit.ease(t, 4.2, 5.5);
      if (dark > 0) {
        c.fillStyle = `rgba(3,6,12,${dark})`; c.fillRect(0, 0, ink.W, 1080);
        const g = c.createRadialGradient(960, 500, 20, 960, 500, 600 + 260 * kit.clamp((t - 5.5) / 5.7));
        g.addColorStop(0, `rgba(201,163,86,${0.42 * dark})`); g.addColorStop(1, 'rgba(201,163,86,0)');
        c.fillStyle = g; c.fillRect(0, 0, ink.W, 1080);
        c.globalAlpha = dark; w.forme(c, 960, 250, 0.32 + 0.05 * kit.clamp((t - 5.5) / 5.7), { lock: 1, sum: 'cast', turn: 0 }); c.globalAlpha = 1;
      }
    });
  },
};
