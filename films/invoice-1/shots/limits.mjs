export default {
  draw(ink, t, w, kit) {
    const fold = kit.ease(t, 0.3, 1.5);
    const go = kit.arrive(t, 1.5, 2.4);
    w.ground(ink, (c) => {
      const push = 1 + 0.045 * kit.ease(t, 3, 9);
      w.at(c, 960, 540, push, 0, () => {
        c.translate(-960, -540);
        // the fence of the sandbox
        c.setLineDash([18, 14]); c.strokeStyle = w.INK; c.lineWidth = 4; c.strokeRect(150, 190, 1330, 640); c.setLineDash([]);
        const x = 540 + go * 530;
        // the envelope: a back, the file sliding in, the front pocket, and no address on it
        w.cut(c, w.rect(x - 360, 330, 720, 420, 4), '#dfe7ec', 14);
        const fy = 130 + fold * 260;
        if (fold < 1) {
          w.cut(c, w.rect(x - 320, fy, 660, 320, 3), w.BOND, 8);
          ['<?xml version="1.0" encoding="UTF-8"?>', '<Invoice xmlns="urn:oasis:names:…">', '  <cbc:ID>INV-2026-0042</cbc:ID>', '  …'].forEach((s, i) => w.txt(c, s, x - 262, fy + 60 + i * 44, 27, { f: 'IBM Plex Mono' }));
        }
        w.cut(c, [[x - 360, 440], [x, 610], [x + 360, 440], [x + 360, 750], [x - 360, 752]], '#eef3f6', 3);
        if (fold >= 1) { c.setLineDash([9, 8]); c.strokeStyle = w.QUIET; c.lineWidth = 3; c.strokeRect(x + 225, 640, 96, 84); c.setLineDash([]); w.txt(c, 'To:', x - 230, 690, 56, { f: 'Archivo', w: 700 }); w.rule(c, x - 130, 694, x + 260, 692, 3); }
        // two networks it has never met
        [['ANAF', 'Romania', 6.8], ['KSeF', 'Poland', 7.7]].forEach(([n, land, when], i) => {
          const k = kit.arrive(t, when, when + 0.5);
          if (k <= 0) return;
          w.at(c, 1690 + (1 - k) * 400, 390 + i * 280, 1, i ? 3 : -3, () => {
            w.cut(c, w.rect(-170, -105, 340, 210, 4), w.BOND, 10);
            w.txt(c, n, 0, -8, 72, { f: 'Archivo', w: 700, a: 'center' });
            w.txt(c, land + ' · not tried', 0, 62, 34, { a: 'center', c: w.RED, w: 700 });
          });
        });
      });
      // evening over the desk
      c.fillStyle = `rgba(20,33,61,${0.1 * kit.ease(t, 0, 2)})`; c.fillRect(0, 0, ink.W, 1080);
    });
  },
};
