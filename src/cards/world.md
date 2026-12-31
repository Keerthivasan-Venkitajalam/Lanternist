# Step 7 of 10. Build the world

Paper is white: #f6f2e8 or lighter. The engine meters the light so that it neither burns nor turns grey. In the last film every sheet was made grey-green on purpose, and it was called muddy.

`film/world.mjs` makes everything once: `export default (kit) => { … return { ticket, desk, lamp } }`. What you return is what the shots can move. Read `guide("kit")` and `guide("recipes")` first.

Return the main thing as `hero` and build it with the most care. It needs five or more parts, an edge with a thickness, two materials that catch the light in different ways, and one thing that is not perfect. If you can name a part of the real object that is missing, add it.
Use real data from facts.json for sizes, counts and texts. Text that can be read must be true: never invent output.
Things touch the ground (y = 0) or each other. Nothing floats without a reason.
For a page film the world is THE PLACE of the whole film: one table or floor with the hero and everything the scenes need, in one set, given back as `place`. The more of the story really stands there (the real sheet with its real lines, the parts it is made of, the second and the third one), the less has to be said. For a print film the world returns drawing functions and data instead of things.

A thing plays in many scenes. Do not build one thing for each scene.

Submit without data. You get a picture of every thing you returned. (A print film has no things to photograph.)
