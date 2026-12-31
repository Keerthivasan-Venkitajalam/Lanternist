# Step 3 of 6. The film, stop by stop

Write the whole film at once: 9 to 14 scenes, 60 to 120 seconds. For each scene you choose a ready picture, give it real data, and write what is said. The engine works out every second, every noise and the music. You give no times: "on": 2 means "when sentence 2 begins".

## The way of the story
1. `open`: the traveller and the moment it matters. Nobody names the project.
2. `break`: where it is stopped today, and what that costs. `queue` with "jam", `planks` with "wrong", `gate`, or `compare`. Show how many there are, not one.
3. `name`: the project, by name, and in one breath of nine to twenty words what goes in, what is done with it, what comes out.
4. `turn` and `part`: the same thing goes on, stop after stop. Each stop is ONE real demand or ability, with its real field, number or name. Three to six of them. This is the heart of the film: the main thing the project does gets a quarter of it at least.
5. `whole`: everything it is good for, in one picture. `points` or `wall`.
6. `proof`: the real program, and why it can be believed. `counter`, `checks`, `under`.
7. `return`: `depart`.
A thing it does not do may be said once, honestly, in passing (`pass`).

**The thing itself has to be seen happening.** A film of eight fine comparisons explains nothing: a scale, then an hourglass, then an envelope is a list with drawings. Whoever watches without sound must SEE what goes wrong, with many of them, and SEE the project change it. So choose ONE picture of the problem and come back to it: first as it is today (`break`), then with the project at work (`turn`), then what came of it. Two pictures are made for that and may stand in the film up to three times. `queue`, for many things that are treated differently: "jam", "read", "sort". `planks`, for one thing with a fault in it: "wrong", "found", "mended". Where neither is true of your project, take `compare` or `gate` and let `city` with "bars" show before and after. Everything else in the film is a side road, so keep it short.

One number has one value. If the picture says 41, the voice does not say "about fifty". A number with a condition is said with it: "22 of 28" is another thing when the rules were learnt from those 28.

## How it sounds
A calm person who knows the thing and likes it. Short sentences, and now and then a longer one that joins two thoughts with "so", "but" or "because". The picture is what the sentence is about: a sentence about a coin has a coin, not a magnet. And it acts on it: say "It falls on the word nobody checked", not "The system validates fields". What is on the screen is not read aloud. No advertising, no "we", no exclamation marks. A small joke is welcome if it is true.

## Rules the engine checks
Every number, in the voice and in the pictures, stands in one of your facts. Code and file lines are copied from real files. No picture twice (`giant` counts by its thing, `queue` and `planks` by their state). Every scene follows from the one before: "link" begins with "but" or "so".

## The pictures
{{PICTURES}}
Every picture also takes "sky": night, dawn, noon or dusk. Let it change along the way: dark where it is stopped, light where it gets through.

"title" is the name at the foot of the poster (one to three words, up to 22 letters), "line" stands under it (up to eight words). Both are what somebody without sound reads, so they say what happens there: "NOBODY ASKED", "FOURTEEN", "THE GAP". Never the place in the film: "STOP TWO", "THE PROOF", "WHY BELIEVE IT". `board`, `points`, `checks`, `pass`, `compare` speak for themselves and need them less.

## One scene, as an example
{ "id": "germany", "job": "part", "picture": "giant", "with": { "thing": "telephone", "note": { "head": "BR-DE-5", "text": "Anna Schmidt" }, "on": 2, "sky": "dusk" }, "title": "GERMANY", "line": "Somebody has to pick up", "says": [ { "text": "Germany wants a name and a number.", "fact": "de-contact" }, "Not a mailbox. A person who picks up." ], "link": "so it stops in Germany first" }

"wait" before a sentence gives a pause: { "text": "…", "wait": 0.8 }. Use it twice or three times in the film, after something surprising. "say" is for words a voice reads wrongly: { "text": "0.4 s", "say": "zero point four seconds" }.

Submit: { "title": "a name for the film", "silent": "what somebody without sound knows at the end: what goes wrong today, what this is, what it does", "scenes": [ … ] }
