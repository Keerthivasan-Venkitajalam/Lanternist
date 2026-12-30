# Step 5 of 10. The look

Everything comes from the material of the concept. Ask what the things are made of, what light falls on them in that place, and what was printed there. Then take colours from that, not from a palette you like.

The engine refuses the looks every model falls into: cream paper with a serif and a rust accent; near black with one neon colour. It also refuses a look that shares more than two of seven properties with an earlier film.

One accent, and it does one job: it points at the thing that matters. If it also decorates, it no longer points.

Describe the hero: the one object this film is about. How is it built, how thick is it, where is it worn, bent or not quite straight? Perfect things look like plastic.

Shape: 4:5 for feeds on phones, 16:9 for websites and YouTube, 9:16 for stories.

With the medium "page" the film stands in ONE real place, which you build in the next step: solid things on a table or a floor, one light, and the words in front of it. "room" is that place: { "kind": "cove" (no horizon, bright or coloured), "table", "wet" (dark, with reflections), "colour" }, and "light" its lamp: window, studio, stage, lamp. "ground" is the colour the words stand on, so take the colour of the room, and an "ink" that can be read on it. Choose bright or dark from the case: a kitchen in the morning, a desk at night. Both have won. One coloured thing among pale ones is the strongest picture there is, and that colour is the accent. The same place, the same light and the same colours from the first second to the last; the light only goes down while something is wrong. The care goes into type (a head with character that is not the body font too, a calm body, one code font for what a machine says), one accent for what is wrong and one for what is right. Name all of them under "colours". Pages with a white sheet, a grey shadow and a sans-serif look like a slide: take the real paper, the real form, the real screen, at its real proportions.

look.json:
{ "aspect": "16:9", "fps": 30, "medium": "studio | print | page",
  "colours": { "tin": "#8d959c", "wick": "#ffb347", "soot": "#2a2623" },   // 3 to 6, named after things
  "ink": "#…", "quiet": "#…", "accent": "#…", "ground": "#…",              // words, small words, the pointing colour, what words stand on
  "fonts": { "head": "…", "body": "…", "code": "…" }, "weights": { "head": 600, "body": 450 },
  "light": "window" or { "from": "window", "key": { "yaw": -50, "pitch": 30, "size": 0.3, "power": 1.4, "colour": "#fff0dc" }, "sky": { "power": 0.4 }, "exposure": 1 },
  "room": { "kind": "cove | table | wet | dark | none", "colour": "#…", "surface": "wood", "wall": "#…" },
  "way": { "lens": "long", "clock": "twelves", "camera": "still", "words": "stamped", "music": "canon", "size": "miniature" },   // see below
  "finish": { "grain": 0, "vignette": 0, "bloom": 0.25, "contrast": 1, "colour": 1 },   // leave it out unless the material asks for more
  "materials": ["…"], "hero": "…", "rule": "…", "instruments": ["…", "…"], "key": { "root": "D", "mode": "dorian" } }
