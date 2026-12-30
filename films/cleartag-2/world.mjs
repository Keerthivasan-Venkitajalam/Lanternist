// The world of "ClearTag: a call that stays connected". A brass jack panel on a wooden desk.
// The proof lines are copied from the project's own table and test (film/assets/proof.txt).
export default async (kit) => {
  const { group, place, box, rod, ball, ring, cable, sheet, listing, surface, colours } = kit;

  const bakelite = surface('plastic', '#5a4d43');
  const brass = surface('brass');
  const cordMat = surface('rubber', colours.cord);
  const litGlass = kit.light(colours.lamp, 3);
  const darkGlass = surface('glass', '#4a4440');
  const wood = surface('wood', '#8a6a4a');

  // The panel: a bakelite face with a real thickness, framed by a brass rim that catches the light.
  const face = place(box(1.0, 0.56, 0.05, bakelite), [0, 0.28, 0]);
  const rim = place(box(1.05, 0.61, 0.025, brass), [0, 0.285, -0.012]);

  // Twelve brass jacks in two rows. The jack under the lit lamp has no ring: a real part missing.
  const jacks = [];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 6; c++) {
      const bits = [rod(0.03, 0.03, brass)];
      if (!(r === 0 && c === 2)) bits.push(place(ring(0.04, 0.007, brass), [0, 0.025, 0], [90, 0, 0]));
      jacks.push(place(group(...bits), [-0.4 + c * 0.16, 0.36 - r * 0.16, 0.03], [90, 0, 0]));
    }

  // Six glass lamps above the jacks. Only the third one is lit.
  const lamps = [];
  for (let c = 0; c < 6; c++) lamps.push(place(ball(0.03, c === 2 ? litGlass : darkGlass), [-0.4 + c * 0.16, 0.5, 0.045]));
  const glow = kit.lamp([-0.08, 0.5, 0.2], colours.lamp, 0.8, 0.2);

  // The cord still plugged into the lit jack, hanging to the desk, and its brass plug.
  const cord = place(cable([[-0.08, 0.34, 0.05], [-0.04, 0.2, 0.16], [0.06, 0.1, 0.24], [0.14, 0.0, 0.2]], 0.011, cordMat));
  const plug = place(group(rod(0.016, 0.06, brass), place(ball(0.02, brass), [0, 0.035, 0])), [0.14, 0.02, 0.2]);

  // The brass plate with the name, engraved in the look's head font.
  const plate = place(
    sheet(
      0.3,
      0.08,
      (c, W, H) => {
        c.fillStyle = colours.bakelite;
        c.font = `700 ${H * 0.6}px "${kit.fonts?.head ?? 'Big Shoulders'}"`;
        c.textAlign = 'center';
        c.fillText('ClearTag', W / 2, H * 0.7);
      },
      { kind: 'card', colour: colours.brass, thick: 0.003 },
    ),
    [0, 0.66, 0.035],
  );

  // The hero: the whole panel, slightly out of true (0.6 degrees, as nothing on a real desk is).
  const hero = place(group(face, rim, plate, ...jacks, ...lamps, cord, plug), [0, 0.04, 0], [0, 0, 0.6]);

  // The desk the panel stands on. Its top is at y = 0.04 and its bottom at y = 0.
  const table = place(box(2.2, 0.04, 1.0, wood), [0, 0.02, 0]);

  // A handwritten note, lying on the desk: no lamp lights for it.
  const note = place(
    sheet(
      0.42,
      0.28,
      (c, W, H) => {
        c.strokeStyle = colours.bakelite;
        c.lineWidth = 9;
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.moveTo(W * 0.1, H * (0.2 + i * 0.12));
          c.bezierCurveTo(W * 0.35, H * (0.12 + i * 0.12), W * 0.6, H * (0.3 + i * 0.12), W * 0.9, H * (0.18 + i * 0.12));
          c.stroke();
        }
      },
      { kind: 'paper', colour: '#efe6d2', curl: 0.02, thick: 0.002 },
    ),
    [0.3, 0.042, 0.4],
    [-90, 8, 0],
  );

  // The real output: the table row and the test line, read from the project's own words.
  const proofText = await kit.text('proof.txt');
  const proof = place(listing(proofText, 1.2, { rows: 4, as: 'sheet', ink: colours.bakelite, ground: '#efe6d2' }), [0, 0.45, -0.3]);

  kit.add(table, hero, note, proof);
  return { hero, panel: face, plate, jacks, lamps, glow, cord, plug, table, note, proof };
};
