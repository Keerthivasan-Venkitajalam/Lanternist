# Step 8 of 10. One scene at a time

Write `film/shots/<id>.mjs`, then submit. Look at the pictures you get, and only then say what they show ("seen"): a description that comes together with a changed file is not taken. You get six moments of the scene and what was measured.

- The scene must be understood with the sound off.
- One thing changes. First it moves, then it arrives, half a second later the eye is told where to look, then the picture holds for a second or two.
- The camera is told what to look at and how wide, never where to stand. Begin near, end further away, or the other way round. Moves take 1.5 to 4 seconds.
- Every scene stands somewhere else: another side, another height, much closer, one part alone. Two scenes may share a view, a third may not.
- Words and subject do not share a place: `side: 0.2` moves the subject right when words stand left.
- Large. The subject fills 40 to 70 % of the picture. Most first tries are too small and too far away.
- The way of the look (lens, clock, words) is done by the engine. With a clock of poses, let things jump from place to place instead of gliding.
- Work from `t` only. No Math.random, no Date, no state between pictures.
