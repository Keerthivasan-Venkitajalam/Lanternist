# Step 7 of 10. Build the world

`film/world.mjs` makes everything once: `export default (kit) => { … return { ticket, desk, lamp } }`. What you return is what the shots can move. Read `guide("kit")` and `guide("recipes")` first.

Return the main thing as `hero` and build it with the most care. It needs five or more parts, an edge with a thickness, two materials that catch the light in different ways, and one thing that is not perfect. If you can name a part of the real object that is missing, add it.
Use real data from facts.json for sizes, counts and texts. Text that can be read must be true: never invent output.
Things touch the ground (y = 0) or each other. Nothing floats without a reason.
For a print film the world returns drawing functions and data instead of things.

A thing plays in many scenes. Do not build one thing for each scene.

Submit without data. You get a picture of every thing you returned. (A print or a page film has no things to photograph: it is only checked that the file can be built, and you see everything in the shots.)
