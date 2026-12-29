// A desk bell and the paper roll that counts its strokes. Shows how a thing is built from parts, not what your film should look like.
export default async (kit) => {
  const { group, place, box, rod, ball, ring, turned, sheet, many, surface, chance, colours } = kit;
  const brass = surface('brass'),
    dark = surface('lacquer', colours.base ?? '#23302c'),
    steel = surface('steel');

  // The dome is turned on a lathe: the profile goes from the rim up to the top, and has a thickness.
  const dome = place(
    turned(
      [
        [0.2, 0],
        [0.205, 0.008],
        [0.198, 0.03],
        [0.17, 0.085],
        [0.11, 0.128],
        [0.03, 0.142],
        [0.022, 0.142],
      ],
      brass,
    ),
    [0, 0.05, 0],
  );
  const button = place(group(rod(0.012, 0.05, steel), place(ball(0.026, brass), [0, 0.032, 0])), [0, 0.215, 0]);
  const foot = group(
    place(
      turned(
        [
          [0.23, 0],
          [0.24, 0.012],
          [0.236, 0.03],
          [0.215, 0.042],
          [0, 0.042],
        ],
        dark,
      ),
      [0, 0, 0],
    ),
    place(ring(0.226, 0.004, brass), [0, 0.034, 0], [90, 0, 0]),
  );
  const bell = place(group(foot, dome, button), [0, 0, 0], [0, 0, 0.6]); // 0.6 degrees out of true: nothing on a real desk is perfect

  // Text on paper is drawn on a canvas. It has to be true: here it is read from film/assets.
  const card = place(
    sheet(
      0.42,
      0.26,
      (c, W, H) => {
        c.fillStyle = '#1d1b18';
        c.font = `600 ${H * 0.3}px "${kit.fonts?.head ?? 'Archivo'}"`;
        c.textAlign = 'center';
        c.fillText('ring once', W / 2, H * 0.6);
      },
      { kind: 'card', colour: '#efe7d6', curl: 0.06 },
    ),
    [-0.62, 0.135, 0.1],
    [-8, 16, 0],
  );

  // Many equal things are one thing with places. Those that are not there yet are put far below.
  const strokes = many(box(0.012, 0.006, 0.07, surface('wax', colours.mark ?? '#b5312c'), 0.002), 40);
  const pad = place(box(0.9, 0.02, 0.3, surface('paper'), 0.004), [0.75, 0.01, 0.15]);
  for (let i = 0; i < 40; i++) strokes.set(i, [0.36 + (i % 20) * 0.04, 0.024, 0.07 + Math.floor(i / 20) * 0.13], [0, (chance(i) - 0.5) * 14, 0]);

  kit.add(bell, card, pad, strokes);
  return { hero: bell, bell, dome, button, card, pad, strokes };
};
