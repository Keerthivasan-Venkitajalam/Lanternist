# Why this film looks the way it does

**Line nineteen**, 79 seconds, 16:9. The product is ClearTag: keerthivasan-venkitajalam.github.io/cleartag

## The idea
A patient who hears letters needs the times in a hospital letter before an operation, and the page that looks finished is heard phone number first and title last, because nobody wrote into the file which line is the heading and which is the table, which type size, weight and spacing can decide.

- the hospital letter, flat and sharp: the PDF the patient is sent
- a numbered list of lines appearing beside it: the order the file draws and a reader hears it
- coloured boxes landing on the lines of the same letter: the tags read off type size, weight and spacing
- the table read row by row: food, milk and water with their times

The rule for the eye: Grey type is drawn; blue boxes are known. Only boxed lines are read in order.
Where the comparison ends: A real screen reader may also guess at an untagged page; we show the drawn order.

## The rule it shows
Type size, weight and spacing on the page decide what each line is: a heading, a paragraph, a list item, a figure. That is written into the file as tags, and no drawn pixel changes. See `src/core/autotag.ts:744`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | A letter arrives before your operation. |  |
| 0:05 | Questions? Ring the ward. | "This PDF has no tags, so a screen reader has no headings, lists or tables to announce" (`film/research/run.txt`) |
| 0:08 | Your operation will be cancelled. |  |
| 0:11 | Stop blood thinners on Monday. |  |
| 0:14 | The title? Line nineteen, of nineteen. |  |
| 0:20 | ClearTag tags the page for you. | "Every drawing operation is wrapped in a marked-content sequence without changing a byte of what it draws, so pages look exactly the same" (`README.md`) |
| 0:26 | Heading one: Before your operation. | "Every drawing operation is wrapped in a marked-content sequence without changing a byte of what it draws, so pages look exactly the same" (`README.md`) |
| 0:30 | Table: what to stop, and when. |  |
| 0:33 | Water gets its own time. |  |
| 0:40 | Big and bold? That's a heading. | "Every drawing operation is wrapped in a marked-content sequence without changing a byte of what it draws, so pages look exactly the same" (`README.md`) |
| 0:43 | Lined up in rows? A table. |  |
| 0:46 | The page itself looks the same. | "Every drawing operation is wrapped in a marked-content sequence without changing a byte of what it draws, so pages look exactly the same" (`README.md`) |
| 0:49 | It fixes what it can, then rechecks. | "**Fixes in place** what can be fixed without touching the drawn page" (`README.md`) |
| 0:52 | Passing checks isn't enough. A person listens. | "Passing every automated check does not make a document accessible or legally compliant." (`README.md`) |
| 0:58 | It tags scans of the letter too. | "**Reads scanned pages** (OCR), on the computer." (`README.md`); "Every drawing operation is wrapped in a marked-content sequence without changing a byte of what it draws, so pages look exactly the same" (`README.md`) |
| 1:01 | Shows what a screen reader says. | "Lists what a screen reader announces, element by element" (`README.md`) |
| 1:04 | Fixes titles, headings, links. | "**Fixes in place** what can be fixed without touching the drawn page" (`README.md`) |
| 1:06 | Does whole folders. Nothing is uploaded. | "Drop a folder's worth of PDFs to sort them by effort" (`README.md`); "in a browser extension and a website. Nothing is uploaded." (`README.md`) |
| 1:12 | Now the letter starts at the top. |  |

## What it does not do
- Passing every automated check does not make a document accessible. (`README.md`)
- It never writes alt text for you in Fix all; a person has to. (`README.md`)
- It does not read handwriting. (`README.md`)

## The look
one A4 hospital letter, flat and sharp: a small surgery name, a large bold title, two paragraphs, a ruled table of stop times, three bullets, and a phone number at the foot.
A line that is only drawn is plain grey type. A line the file has a name for gets a yellow medicine-label box with its name, and only named lines are read in order.
Materials: the printed hospital letter, the screen of the tool, plain type. Fonts: Jost, Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono. Music in F major, 96 beats a minute, played by reed, marimba.

## The scenes
- 0:00 **open** (open): The hospital letter, whole and flat, on the dark green ground: surgery name, large title, times table, medicines, phone number. A small line says the letter is made up. The camera settles on the title.
- 0:05 **break** (break): The same letter on the left, all grey. On the right, lines appear one by one in drawing order: phone number, cancellation, the medicine lines, loose table words, and the title last with the number 19. Each line lights grey on the letter as it lands in the list; the title arrives last.
- 0:20 **name** (name): The letter again; yellow name boxes land on its lines from top to bottom: heading, text, table, list. Grey lines turn into named lines, and no letter of type moves.
- 0:26 **turn** (proof): The real ClearTag window, after tagging: the letter with numbered boxes and the screen reader list: Heading level 1, Before your operation; Table, 4 rows, 2 columns. The view moves from the whole window into the list.
- 0:40 **how** (part): The letter close up: the large bold title, a row of the table lined up, one bullet. A small label beside each says what gave it away. The labels size, rows, bullet appear one after the other.
- 0:48 **checks** (proof): The real ClearTag checks panel for this letter: 15 of 17 checks passed, one failed: fonts are not embedded; five need a person. The view goes from the ring to the line 'Needs a person'.
- 0:57 **whole** (whole): The grey scanned copy of the same letter, and beside it the real list ClearTag read from it. Then short labels for what else it does. The grey scan gets read; then the abilities appear, one line each.
- 1:11 **return** (return): The first letter again, now with its yellow names, beside the ClearTag logo, the name large, one line and the address. The boxes settle; the name arrives.

## Ideas that lost
- A student who listens to exam papers needs question three, and hears the page numbers and the second column first, because the file has no reading order, which the layout can give.
- ClearTag is a tailor sewing name labels inside a garment, because both add what you need without changing how it looks outside.
- An auto tagger is a set of sieves, because both sort by size, and here type size and weight decide what each line is.
- A tenant who listens to letters needs the date on a rent notice, and the table of new charges is heard as loose figures, because the file does not say which figure belongs to which row.
- Untagged text is a sky of stars without constellations, because nothing says which belong together until lines are drawn.
- The list of failed checks is a shopping list, because each heading, list and figure that type size and weight decide strikes one line.
- A tag tree is an auction catalogue, because every lot needs its number and heading before anyone can bid, which type size and weight already say.
- A tagged page is a card index, because type size and weight give each line its tab: heading, paragraph, list item or figure.

## Weak places that are left
- whole: The read list and scan are very faint in the second half.
- checks: Panel text is small for a phone.
- return: Grey bars stand for the lower half of the letter.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
