# Step 3 of 6. The film, stop by stop

Write the whole film at once: 7 to 11 scenes, 50 to 90 seconds. For each scene you choose a ready picture, give it real data, and write what is said. The engine works out every second, every noise and the music. You give no times: "on": 2 means "when sentence 2 begins".

## One picture stays
This comes before everything else. Choose ONE picture that IS the problem, and let the film happen in it: first as it is today, then with the project at work, then what came of it. At least three scenes and 40 % of them. Whoever watches without sound must SEE what goes wrong and SEE the project change it, in the same place, with the same things.

- `queue`: many things that are treated alike and should not be. "jam", "read", "sort".
- `planks`: one thing with a fault in it. "wrong", "found", "mended". Lines of a file, a chat, a form, a page.
- `gate`, `compare`, `city`, `board`, `counter`, `under`, `clock`, `load` may also be the one that stays, with other data each time.

A film of eight fine comparisons explains nothing: a scale, then an hourglass, then a fork in the road is a list with drawings. So there are four other pictures at most, one list at most (`points`, `checks`, `pass`, `wall`), and when the problem is solved the film is nearly over: two short scenes at most, then the end. Leave out what is only true. A viewer who remembers one thing beats one who has heard ten.

## The way of the story
1. `open`: the traveller and the moment it matters. Nobody names the project.
2. `break`: where it is stopped today, and what that costs. The picture that stays, for the first time. Show how many there are, not one.
3. `name`: the project, by name, and in one breath of nine to twenty words what goes in, what is done with it, what comes out.
4. `turn` and `part`: the project at work, in the picture that stays. Each scene is ONE real thing it does there, with its real field, number or name. Two to four of them. This is the heart of the film.
5. `proof`: the real program, and why it can be believed. `counter` with its real window. In the first half, right after the name, while the problem is still open: whoever sees only comparisons does not know what the thing is.
6. `whole`, only if there is something nobody would guess: everything it is good for, in one picture.
7. `return`: `depart`.
A thing it does not do may be said once, honestly, in half a sentence.

One number has one value. If the picture says 41, the voice does not say "about fifty". A number with a condition is said with it: "22 of 28" is another thing when the rules were learnt from those 28.

## How it sounds
A calm person who knows the thing and likes it. Short sentences, and now and then a longer one that joins two thoughts with "so", "but" or "because". The picture is what the sentence is about: a sentence about a coin has a coin, not a magnet. And it acts on it: say "It falls on the word nobody checked", not "The system validates fields". What is on the screen is not read aloud. No advertising, no "we", no exclamation marks. A small joke is welcome if it is true.

## Rules the engine checks
Every number, in the voice and in the pictures, stands in one of your facts. Code and file lines are copied from real files. Only the picture that stays comes back (`queue` and `planks` with another state). Every scene follows from the one before: "link" begins with "but" or "so".

## The pictures
{{PICTURES}}
Every picture also takes "sky": night, dawn, noon or dusk. Let it change along the way: dark where it is stopped, light where it gets through.

"title" is the name at the foot of the poster (one to three words, up to 22 letters), "line" stands under it (up to eight words). Both are what somebody without sound reads, so they say what happens there: "NOBODY ASKED", "FOURTEEN", "THE GAP". Never the place in the film: "STOP TWO", "THE PROOF", "WHY BELIEVE IT". `board`, `points`, `checks`, `pass`, `compare` speak for themselves and need them less.

## One scene, as an example
{ "id": "germany", "job": "part", "picture": "giant", "with": { "thing": "telephone", "note": { "head": "BR-DE-5", "text": "Anna Schmidt" }, "on": 2, "sky": "dusk" }, "title": "GERMANY", "line": "Somebody has to pick up", "says": [ { "text": "Germany wants a name and a number.", "fact": "de-contact" }, "Not a mailbox. A person who picks up." ], "link": "so it stops in Germany first" }

"wait" before a sentence gives a pause: { "text": "…", "wait": 0.8 }. Use it twice or three times in the film, after something surprising. "say" is for words a voice reads wrongly: { "text": "0.4 s", "say": "zero point four seconds" }.

Submit: { "title": "a name for the film", "silent": "what somebody without sound knows at the end: what goes wrong today, what this is, what it does", "scenes": [ … ] }
