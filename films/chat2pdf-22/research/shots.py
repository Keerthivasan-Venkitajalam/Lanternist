top = "'<div class=\"head fixed\"><h2 class=\"title\" data-word=\"0\"></h2></div><p class=\"voice fixed\" data-voice></p>'"
def shot(name, views, play, html=top):
    open(f'film/shots/{name}.mjs','w',encoding='utf-8').write(
        "export default { page: {\n  html: %s,\n  css: (w) => w.css,\n  views: (w, kit) => %s,\n  play(t, p, w, kit) {\n%s\n  },\n} };\n" % (html, views, play))

shot('tonight', "[[0, kit.see(w.hero, { fill: 0.46, yaw: -18, pitch: 24, lift: -0.06 })], [6, kit.see(w.hero, { fill: 0.54, yaw: -2, pitch: 19, lift: -0.06 })]]",
"    w.hero.visible = true;",
"'<div class=\"head fixed\"><h2 class=\"title\" data-word=\"0\"></h2></div><p class=\"voice fixed\" data-voice></p><p class=\"note fixed\" style=\"font-size:30px;color:var(--ink)\" data-word=\"1\"></p>'")

shot('torn', "[[0, kit.see(w.hero, { fill: 0.56, yaw: 0, pitch: 34, lift: 0.16 })], [4.8, kit.see([-1.3, 0, 0.85], { wide: 3.1, yaw: 0, pitch: 68, lift: 0.04 })]]",
"""    const k = kit.ease(t, 1, 3);
    const v = p.$('.voice');
    v.style.left = '1340px'; v.style.width = '480px'; v.style.bottom = 'auto'; v.style.top = '640px'; v.style.textAlign = 'left';
    w.torn.visible = t > 0.9;
    w.torn.position.set(kit.mix(-1.65, -1.3, k), 0.002, kit.mix(-0.5, 0.82, k));
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 1 - 0.3 * kit.ease(t, 3.5, 4.5) } });""")

shot('name', "[[0, kit.see(w.hero, { fill: 0.48, yaw: 4, pitch: 36, lift: -0.13 })], [2.6, kit.see([-1.2, 0, 0.75], { wide: 2.6, yaw: 0, pitch: 70, lift: -0.02 })]]",
"""    const k = kit.ease(t, 0.3, 1.8);
    w.torn.visible = k < 1;
    w.torn.position.set(kit.mix(-1.3, -5.5, k), 0.002, 0.82);
    w.torn.rotation.y = -0.6 * k;
    const go = kit.ease(t, 1.8, 3.0), lay = kit.ease(t, 3.0, 4.6), head = -1.56 + 0.63 * lay;
    w.hero.children[7].visible = t < 1.8;
    w.spool.visible = t >= 1.8;
    w.spool.position.set(kit.mix(-0.66, head + 0.1, go), 0, kit.mix(-0.62, 0.75, go));
    const s = w.strip[0];
    s.visible = lay > 0.02;
    s.scale.set(Math.max(0.02, lay), 1, 1);
    s.position.set(-1.56 + 0.315 * lay, 0.002, 0.75);""")

shot('pour', "[[0, kit.see(w.hero, { fill: 0.54, yaw: 4, pitch: 30, lift: -0.06 })], [3.6, kit.see([0.35, 0, 0.95], { wide: 4.6, yaw: 0, pitch: 76, lift: -0.02 })], [8, kit.see([0.35, 0, 0.95], { wide: 4.4, yaw: 0, pitch: 78, lift: -0.02 })], [10.8, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 0, pitch: 80, lift: -0.02 })]]",
"""    const u = kit.ease(t, 1.2, 4.8), head = -0.93 + u * 3.15;
    w.hero.children[7].visible = false;
    w.spool.visible = t < 6.8;
    w.spool.position.set(head + 0.1 + 3 * kit.ease(t, 6.2, 7.4), 0, 0.75);
    w.spool.scale.set(1 - 0.45 * u, 1 - 0.45 * u, 1);
    w.strip.forEach((s, i) => {
      const left = -1.56 + i * 0.63, f = kit.clamp((head - left) / 0.63);
      const cut = kit.ease(t, 6.2, 7.2), go = kit.ease(t, 8 + i * 0.18, 9.4 + i * 0.18);
      const x = left + 0.315 * f + (i - 2.5) * 0.08 * cut;
      s.visible = f > 0.02 && go < 1;
      s.scale.set(Math.max(0.02, f), 1, 1);
      s.position.set(kit.mix(x, 0.3, go), 0.002 + i * 0.002 + 0.5 * Math.sin(Math.PI * go), 0.75);
    });
    if (t > 2.8) w.hero.position.x = -40;
    w.cuts.forEach((c, i) => { c.visible = t > 6.3 + i * 0.12 && t < 8; c.position.set(-1.56 + (i + 1) * 0.63 + (i - 2) * 0.08, 0.02, 0.75); });
    w.out.visible = t > 9.2;
    w.out.position.set(0.3, 0, 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.85 } });""")

shot('page', "[[0, kit.see([0.3, 0, 0.75], { wide: 2.75, yaw: 0, pitch: 80, side: 0.14 })], [3, kit.see([0.3, 0, 0.45], { wide: 2.85, yaw: 0, pitch: 82, side: 0.2 })], [6, kit.see([0.3, 0, 0.45], { wide: 2.85, yaw: 0, pitch: 82, side: 0.2 })], [8.5, kit.see([0.3, 0, 1.0], { wide: 2.75, yaw: 0, pitch: 82, side: 0.2 })]]",
"""    w.hero.position.x = -40;
    w.reader.visible = true; w.reader.position.set(0.3, 0, 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.8 } });""",
"'<div class=\"head fixed\" style=\"width:520px;top:120px\"><h2 class=\"title\" data-word=\"0\"></h2></div><p class=\"voice fixed\" style=\"left:100px;width:480px;bottom:auto;top:560px;text-align:left\" data-voice></p>'")

shot('popup', "[[0, kit.see([0.1, 0, 0.75], { wide: 3.0, yaw: 0, pitch: 80 })], [2.4, kit.see([0.1, 0, 1.15], { wide: 1.6, yaw: 0, pitch: 84, side: -0.17 })], [3.4, kit.see([0.1, 0, 1.15], { wide: 1.6, yaw: 0, pitch: 84, side: -0.17 })], [7.4, kit.see([0.95, 0, 0.75], { wide: 3.9, yaw: -14, pitch: 46, lift: -0.11 })], [10.5, kit.see([1.0, 0, 0.75], { wide: 3.7, yaw: -20, pitch: 42, lift: -0.11 })]]",
"""    w.hero.position.x = -40;
    w.popup.visible = true; w.popup.position.set(0.1, 0, 0.75);
    w.popup.scale.setScalar(1 - 0.04 * kit.pulse(t, 2.4, 2.8));
    const done = t > 6.4;
    w.open.visible = t > 4.2 && !done; w.closed.visible = done;
    w.open.position.set(1.75, 0, 0.75); w.closed.position.set(1.75, 0.12 * (1 - kit.drop(t, 6.4, 0.3)), 0.75);
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.82 } });""",
"'<div class=\"head fixed\"><h2 class=\"title\" data-word=\"0\"></h2></div><p class=\"voice fixed\" style=\"left:1270px;width:560px;bottom:auto;top:760px;text-align:left\" data-voice></p>'")

shot('whole', "[[0, kit.see([-1.04, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [2, kit.see([-1.04, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [7, kit.see([0.9, 0, 1.2], { wide: 2.9, yaw: 0, pitch: 80, lift: -0.03 })], [11.8, kit.see([0, 0, 1.45], { wide: 5.7, yaw: 0, pitch: 70, lift: -0.03 })]]",
"""    w.hero.position.x = -40;
    const v = p.$('.voice');
    if (t < 10) { v.style.bottom = 'auto'; v.style.top = '46px'; }
    w.kinds.forEach((s, i) => {
      const at = i * 0.55, k = i === 0 ? 1 : kit.ease(t, at, at + 1.2);
      s.visible = k > 0;
      s.position.set(-2.08 + i * 1.04, 0.01 + i * 0.002 + 0.14 * (1 - k), 1.3);
    });
    w.tags.forEach((s, i) => {
      const k = kit.ease(t, 5 + i * 0.22, 5.8 + i * 0.22);
      s.visible = t > 5 + i * 0.22;
      s.position.set(-1.9 + i * 0.76, 0.12 * (1 - k), 2.22);
    });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.82 } });""")

shot('checked', "[[0, kit.see([0.3, 0, 0.75], { wide: 2.9, yaw: -8, pitch: 62, lift: -0.02 })], [3, kit.see([0.3, 0, 0.75], { wide: 2.35, yaw: 0, pitch: 76, lift: -0.04 })], [7, kit.see([0.3, 0, 0.75], { wide: 2.3, yaw: 3, pitch: 76, lift: -0.04 })]]",
"""    w.hero.position.x = -40;
    const v = p.$('.voice');
    v.style.bottom = 'auto'; v.style.top = '74px'; v.style.left = '760px'; v.style.width = '1060px'; v.style.textAlign = 'right';
    w.out.visible = true; w.out.position.set(0.3, 0, 0.75);
    const spot = [[-0.95, -0.32], [0.95, -0.32], [-0.95, 0.3], [0.95, 0.3]];
    w.checks.forEach((c, i) => {
      const at = 3.2 + i * 0.35;
      c.visible = t > at;
      c.position.set(0.3 + spot[i][0], 0.08 + 0.6 * (1 - kit.drop(t, at, 0.25)), 0.75 + spot[i][1]);
    });
    p.room(t, this.views(w, kit), { light: { from: 'lamp', key: { colour: '#ffffff' }, exposure: 0.85 } });""")

shot('end', "[[0, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 3, pitch: 76 })], [0.8, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 3, pitch: 76 })], [6.2, kit.see([-1.6, 0.35, 0.1], { wide: 4.8, yaw: -7, pitch: 26, side: 0.23 })]]",
"""    w.out.visible = true; w.out.position.set(kit.mix(0.3, -1.55, kit.ease(t, 1.2, 5.4)), 0, 0.75);
    w.lamp.position.x = -40; w.pencil.position.x = -40;""",
"'<div class=\"fixed\" style=\"position:absolute;left:100px;top:330px;width:760px;display:flex;flex-direction:column;gap:30px\"><h1 class=\"display\" style=\"margin:0\" data-word=\"0\"></h1><p class=\"line\" style=\"margin:0;font-size:40px\" data-word=\"1\"></p><p class=\"code\" style=\"margin:0;font-size:28px\" data-word=\"2\"></p></div><p class=\"voice fixed\" style=\"left:100px;width:640px;bottom:auto;top:800px;text-align:left\" data-voice></p>'")
