// The slip of the pharmacy IS the box: every hour of the table is a chamber, and the pills lie in it. Nothing in the picture is "like" something.
export default (kit) => {
  const { group, box, rod, ball, surface, place, sheet } = kit;
  const white = surface('plastic', '#f3f4f2', { rough: 0.35 }), clear = surface('glass', '#dff0ff'), wood = surface('wood', '#b98a5a');
  const pills = { Warfarin: '#c8352b', Metformin: '#f4efe2', Atenolol: '#f1c84b', Zopiclone: '#5b7fc7' };
  // One chamber: a tray with four walls, a lid on a hinge, and the hour printed on it.
  const chamber = (hour, i) => {
    const w = 0.62, d = 0.8, h = 0.3, x = (i - 1) * 0.66;
    const lid = place(box(w - 0.02, 0.03, d - 0.02, clear, 0.012), [0, 0, (d - 0.02) / 2]), hinge = group(lid);
    const label = sheet(0.42, 0.17, (c, W, H) => { c.fillStyle = '#17323a'; c.font = `700 ${H * 0.72}px ${kit.fonts.head}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(hour, W / 2, H * 0.53); }, { kind: 'card', colour: '#fbfaf6', thick: 0.004 });
    const g = group(place(box(w, 0.04, d, white, 0.02), [0, 0.02, 0]), place(box(w, h, 0.03, white, 0.012), [0, h / 2, d / 2]), place(box(w, h, 0.03, white, 0.012), [0, h / 2, -d / 2]), place(box(0.03, h, d, white, 0.012), [-w / 2, h / 2, 0]), place(box(0.03, h, d, white, 0.012), [w / 2, h / 2, 0]), place(hinge, [0, h + 0.02, -d / 2]), place(label, [0, h / 2, d / 2 + 0.018]));
    g.position.x = x;
    return Object.assign(g, { lid: hinge });
  };
  // Built by a function, because a second and a third one stand on the shelf when the film shows everything.
  const week = () => { const c = ['08:00', '18:00', '22:00'].map(chamber); return Object.assign(group(...c, place(rod(0.012, 2.0, white), [0, 0.32, -0.4], [0, 0, 90])), { chambers: c }); };
  const hero = week(), chambers = hero.chambers, others = [1, 2, 3].map((i) => place(week(), [0, 0, -1.15 * i]));
  // Four pills, four colours, the same in every scene.
  const pill = (name) => { const c = surface('lacquer', pills[name], { rough: 0.25 }); return group(place(rod(0.075, 0.17, c), [0, 0.075, 0], [0, 0, 90]), place(ball(0.075, c), [-0.085, 0.075, 0]), place(ball(0.075, c), [0.085, 0.075, 0])); };
  const red = pill('Warfarin'), rest = [place(pill('Metformin'), [-0.76, 0.04, 0.1], [0, 30, 0]), place(pill('Atenolol'), [-0.56, 0.04, -0.12], [0, -40, 0]), place(pill('Zopiclone'), [0.66, 0.04, 0.05], [0, 15, 0])];
  // The real slip, with its real lines, lies beside it.
  const rows = [['Warfarin', '3 mg', '18:00'], ['Metformin', '500 mg', '08:00'], ['Atenolol', '50 mg', '08:00'], ['Zopiclone', '7.5 mg', '22:00']];
  const slip = sheet(0.95, 1.3, (c, W, H) => {
    c.fillStyle = '#17323a'; c.font = `700 ${W * 0.075}px ${kit.fonts.head}`; c.fillText('Harbour Pharmacy', W * 0.08, H * 0.12);
    rows.forEach((r, i) => { const y = H * (0.3 + i * 0.14); c.fillStyle = i ? '#17323a' : '#c8352b'; c.font = `600 ${W * 0.062}px ${kit.fonts.body}`; c.fillText(r[0], W * 0.08, y); c.fillText(r[1], W * 0.47, y); c.textAlign = 'right'; c.fillText(r[2], W * 0.92, y); c.textAlign = 'left'; c.fillStyle = '#d9d6cc'; c.fillRect(W * 0.08, y + H * 0.035, W * 0.84, 3); });
  }, { colour: '#fffdf7', curl: 0.05 });
  place(slip, [-1.72, 0.03, 0.12], [-90, 0, 12]);
  const shelf = place(box(12, 0.16, 8, wood, 0.03), [0, -0.08, -1.5]);
  kit.set('shelf', hero, ...others, red, ...rest, slip, shelf);
  return { hero, others, chambers, red, rest, slip, shelf,
    place: { set: 'shelf', thing: hero, light: 'window', room: { kind: 'cove', colour: '#cfe0dc' } },
    css: `.t{position:absolute;left:110px;top:90px;width:900px;color:#17323a} .end{position:absolute;left:110px;top:300px;width:820px;color:#17323a} .end .logo{width:150px;height:150px} .end .code{font-size:34px;margin-top:26px;color:#3b5a60}` };
};
