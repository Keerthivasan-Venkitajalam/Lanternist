# Step 8 of 10. One scene at a time

Write `film/shots/<id>.mjs`, then submit. Look at the pictures you get, and only then say what they show ("seen"): a description that comes together with a changed file is not taken. You get six moments of the scene and what was measured.

- The scene must be understood with the sound off.
- One thing changes. First it moves, then it arrives, half a second later the eye is told where to look, then the picture holds for a second or two.
- The camera is told what to look at and how wide, never where to stand. Begin near, end further away, or the other way round. Moves take 1.5 to 4 seconds.
- Every scene stands somewhere else: another side, another height, much closer, one part alone. Two scenes may share a view, a third may not.
- Words and subject do not share a place: `side: 0.2` moves the subject right when words stand left.
- Light tells the story. It is not the same twice: dark where something is wrong or unknown, one colour of light when it is caught, bright and wide when it is solved. Set it per scene: `room: { kind: 'dark', colour: '#5a1210' }` gives the scene a room of another colour, `light` another lamp, and play can move it. A film in one even light looks cheap, however good its things are; a dark ground with one strong light from the side looks expensive at once.
- No empty half. What is behind the subject is the same room, out of focus or in shade, never a bare flat colour.
- Large. The subject fills 40 to 70 % of the picture. Most first tries are too small and too far away. Two or three times in the film go much closer than feels right: one line of the real result from edge to edge. The film that did so was called the more finished one by four judges of four.
- Headlines are not captions. In half of the scenes the words are "display", 150 pixels, two or three short lines beside the thing, as large as the thing itself. One small line at the top left in every scene looks like a slide.
- The way of the look (lens, clock, words) is done by the engine. With a clock of poses, let things jump from place to place instead of gliding.
- Work from `t` only. No Math.random, no Date, no state between pictures.

## What looked unfinished
Nobody has ever called a film of ours the more finished one. What the judges named, and what is measured now:
- Things that take less than a seventh of the picture. In the film that won they take a third. Go near, or make them large. Five small cards on a dark table are not a scene: show one of them, as large as the picture, then the next.
- Words half on a mat and half beside it. A headline stands on one ground. Let the mat reach past every edge of the picture, or have none.
- An empty table while the voice speaks.
- The second half thinner than the first. The scenes after the solution are the ones people remember last: the same thing again, near, with something happening to it.
