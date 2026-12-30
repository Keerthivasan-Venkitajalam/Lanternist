// The world of the ClearTag film. One metre per unit; the floor is y = 0.
// The tray is a real stock tray; its stamps stand upright, all the same height, except one.
// The heights are the 1.15 rule: the hero stamp is 0.115 m, the plain ones 0.100 m.
export default async (kit) => {
  const { group, place, box, rod, many, surface, chance, colours } = kit;

  const wood = surface('wood', '#6b4a2b');
  const paper = surface('paper', colours.stamp);
  const brass = surface('brass', colours.brass);
  const velvet = surface('cloth', colours.velvet);
  const steel = surface('steel');

  // The tray and the velvet row at its front edge.
  const tray = place(box(0.9, 0.03, 0.4, wood, 0.004), [0, 0.015, 0]);
  const velvetRow = place(box(0.9, 0.006, 0.12, velvet, 0.002), [0, 0.033, 0.14]);

  // Plain stamps in one row at the back. Slot 8 (x = 0.15) belongs to the hero stamp.
  const plainStamps = [];
  for (let i = 0; i < 12; i++) {
    if (i === 8) continue;
    const x = -0.33 + i * 0.06;
    plainStamps.push(place(box(0.04, 0.1, 0.004, paper, 0.001), [x, 0.08, -0.12], [0, (chance(i) - 0.5) * 3, 0]));
  }
  const plain = group(...plainStamps);

  // The hero stamp: a stamp 1.15 times the common height, with perforated edges, a printed block,
  // paper that takes no shine and brass jaws that catch it. It is 1.5 degrees out of true.
  const body = place(box(0.04, 0.115, 0.004, paper, 0.0008), [0, 0, 0]);
  const printed = place(
    kit.sheet(
      0.03,
      0.09,
      (c, W, H) => {
        c.fillStyle = colours.velvet;
        c.fillRect(0, 0, W, H);
      },
      { kind: 'paper', colour: colours.velvet, thick: 0.001 },
    ),
    [0, 0, 0.0025],
  );
  const teeth = many(box(0.0045, 0.0045, 0.006, paper, 0), 20);
  for (let k = 0; k < 10; k++) {
    const y = -0.0517 + k * 0.0115;
    teeth.set(k, [-0.02, y, 0], [0, 0, 0]);
    teeth.set(k + 10, [0.02, y, 0], [0, 0, 0]);
  }
  // A brass rim round the printed block, the one part that catches the light differently from the paper.
  const rimTop = place(box(0.026, 0.002, 0.0035, brass, 0), [0, 0.0425, 0]);
  const rimBottom = place(box(0.026, 0.002, 0.0035, brass, 0), [0, -0.0425, 0]);
  const rimLeft = place(box(0.002, 0.083, 0.0035, brass, 0), [-0.012, 0, 0]);
  const rimRight = place(box(0.002, 0.083, 0.0035, brass, 0), [0.012, 0, 0]);
  const hero = group(body, printed, teeth, rimTop, rimBottom, rimLeft, rimRight);
  const heroPlaced = place(hero, [0.15, 0.0875, -0.12], [0, 0, 1.5]);

  // Brass jaws that the lift scene closes on the top of the stamp.
  const jawL = place(rod(0.003, 0.05, brass), [-0.03, 0.17, -0.12]);
  const jawR = place(rod(0.003, 0.05, brass), [0.03, 0.17, -0.12]);
  const bar = place(box(0.07, 0.008, 0.012, brass, 0.002), [0.15, 0.2, -0.12]);
  const pincer = group(jawL, jawR, bar);
  pincer.visible = false;

  // Labels slid under each stamp (name scene). Hidden until the shot shows them.
  const labels = many(box(0.03, 0.004, 0.002, brass, 0), 12);
  for (let i = 0; i < 12; i++) labels.set(i, [-0.33 + i * 0.06, 0.032, -0.12 + 0.003], [0, 0, 0]);
  labels.visible = false;

  // Belief scene: a pen and a sheet laid over the old stamp.
  const pen = place(rod(0.005, 0.14, steel), [0.3, 0.035, -0.1], [0, 0, 90]);
  const overprint = place(
    kit.sheet(0.05, 0.1, (c, W, H) => { c.fillStyle = colours.velvet; c.fillRect(0, 0, W, H); }, { kind: 'paper', colour: colours.velvet, thick: 0.001 }),
    [0.15, 0.0875, -0.1],
  );
  const belief = group(pen, overprint);

  // Rows scene: six stamps in ranks on the velvet, heights set by size (the rule).
  const rankStamps = [];
  for (let i = 0; i < 6; i++) rankStamps.push(place(box(0.04, 0.1 + i * 0.008, 0.004, paper, 0.001), [-0.3 + i * 0.12, 0.036 + (0.05 + i * 0.004), 0.14]));
  // The rows have their own base under them, so nothing floats: the same velvet as the tray's front row.
  const rowsBase = place(box(0.9, 0.006, 0.12, velvet, 0.002), [0, 0.033, 0.14]);
  const rows = group(rowsBase, ...rankStamps);
  rows.visible = false;

  // Proof scenes: the real code line, and the real test line, as printed sheets.
  const codeListing = kit.listing(
    "  const big = content.filter((b) => (b.role === 'P' || b.role === 'LI')\n    && b.size >= body * 1.15\n    && headingLike(b));",
    0.8,
    { mark: [0], rows: 1, as: 'sheet' },
  );
  const code = place(codeListing, [0, 0.6, -0.4]);
  code.visible = false;
  const testListing = kit.listing("    expect(await sameDrawing(fixture('untagged.pdf'), out.bytes))\n      .toBe(true);", 0.8, { mark: [0], rows: 1, as: 'sheet' });
  const test = place(testListing, [0, 0.6, -0.5]);
  test.visible = false;

  // Limits scene: a note cut from paper, with faint strokes where writing would be.
  const note = place(
    kit.sheet(
      0.22,
      0.16,
      (c, W, H) => {
        c.strokeStyle = '#8a8478';
        c.lineWidth = 2;
        for (let y = 0.2; y < 0.9; y += 0.14) {
          c.beginPath();
          for (let x = 0.1; x < 0.9; x += 0.02) c.lineTo(x * W, y * H + Math.sin(x * 9) * 4);
          c.stroke();
        }
      },
      { kind: 'paper', colour: '#efe7d6', curl: 0.06 },
    ),
    [-0.45, 0.1, 0.2],
    [-8, 16, 0],
  );
  note.visible = false;

  // Each object is grouped once and added once: group() moves its children, so a thing used in two
  // groups disappears from the room.
  const trayPart = group(tray, plain, velvetRow);
  const heroPart = heroPlaced;
  kit.add(trayPart, heroPart, pincer, labels, belief, rows, code, test, note);

  const lamp = kit.lamp([0.2, 1.3, 0.3], '#ffd9a0', 1.2, 0.25);

  return {
    tray: trayPart,
    hero: heroPart,
    belief,
    name: labels,
    lift: pincer,
    rows,
    untouched: trayPart,
    code,
    test,
    limits: note,
    return: trayPart,
    velvet: rowsBase,
    lamp,
  };
};
