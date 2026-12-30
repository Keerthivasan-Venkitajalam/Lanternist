# Why this film looks the way it does

**ClearTag: the tall stamp goes up**, 73 seconds, 16:9. The product is ClearTag: Chrome and Firefox extension, and a website; PDF accessibility on your own computer

## The idea
ClearTag is a stamp dealer sorting a tray, because both pull out whatever stands taller than the common size

- a tray of common stamps, all the same height: body text, the size most characters are set in
- one tall stamp lifted out and set on a velvet row: a block at least 1.15 times the body size, a heading
- the tallest stamps moved to the front row: the bigger headings ranked first, up to six rows
- the tray itself left exactly as it was: the drawing is not changed, only tags are added

The rule for the eye: A stamp taller than the tray's common height goes to the velvet row
Where the comparison ends: Stamps of one size have no tall one; a film set in one big type gets no headings

## The rule it shows
A block of text becomes a heading when its type is at least 1.15 times the size most characters are set in, and its rank is set by how big it is See `src/core/autotag.ts:657`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Stamps in a row, one of them not like the rest. |  |
| 0:05 | To make a PDF readable, people think it must be redrawn. |  |
| 0:10 | Redrawing is the usual way. |  |
| 0:13 | ClearTag tags the page. |  |
| 0:15 | Only labels are added. |  |
| 0:18 | Taller than 1.15 times the common height, it goes up. | "b.size >= body * 1.15" (`src/core/autotag.ts`) |
| 0:28 | Six rows at most, tallest in front. | "slice(0, 6)" (`src/core/autotag.ts`) |
| 0:38 | The tray is never touched. | "without changing a single byte of what it draws" (`src/core/autotag.ts`) |
| 0:43 | This is the line that decides it. |  |
| 0:50 | A test checks what each page draws, before and after. |  |
| 0:55 | Passing every check does not make a document compliant. | "Passing every automated check does not make a document accessible or legally compliant." (`README.md`) |
| 1:01 | Handwriting stays in the tray. | "handwriting, scanned pages inside a PDF that already has tags" (`README.md`) |
| 1:05 | ClearTag. For Chrome, Firefox and the web. |  |

## What it does not do
- A passing automated check does not make a document accessible or legally compliant (`README.md`)
- Tables with cells merged down several rows or several header rows are not yet handled (`README.md`)
- Handwriting is not yet handled (`README.md`)

## The look
one tall stamp, perforated edges, a slight curl at one corner, lifted from a tray of level stamps
A stamp taller than the tray's common height goes to the velvet row
Materials: brass tray, stamps, velvet. Fonts: Fraunces, Newsreader, DM Mono. Music in Bb major, 96 beats a minute, played by felt, musicbox.

## The scenes
- 0:00 **tray** (open): A wooden tray of plain stamps under a lamp, seen from the front, with one stamp standing taller The light moves slowly along the row
- 0:05 **belief** (break): The usual answer: a whole new stamp is printed over each old one, the tray is emptied and filled again The old stamp under the pen is pushed off the tray
- 0:12 **name** (name): The same tray, and a small brass label slid under each stamp, not a stamp moved Labels appear, no stamp is moved
- 0:17 **lift** (part): A brass pincer lifts one stamp that stands 1.15 times the common height, and it rises above the rest The stamp settles into the velvet row
- 0:27 **rows** (part): The velvet row fills with stamps in ranks, the tallest in front, one rank per height The tallest stamps move forward
- 0:37 **untouched** (part): The tray itself, left exactly where it was, with the same lamp on it Only a thin label is left on each stamp
- 0:42 **code** (proof): The real line of the source file on a dark page, with its file name and line number The number 1.15 lights up in the line
- 0:50 **test** (proof): The real test line in the test file, comparing the drawing before and after tagging The word true stays on the line
- 0:55 **limits** (limits): The tray dims. One stamp stays on the table, a note cut from paper, its writing too faint to read The lamp goes down, slowly
- 1:05 **return** (return): The first picture again, the same tray under the lamp, now with one tall stamp resting on the velvet row The velvet row has one stamp in it

## Ideas that lost
- ClearTag is a page of this document with its headings cut out and laid on card, because both lift the bigger type off the body
- ClearTag is a spirit level laid on a page, because both show a mark only when the surface tilts past a set angle
- ClearTag is a family tree of the page on paper, because both give each block a rank by how big it is
- ClearTag is an archaeologist clearing a dig, because both measure the layer most found and call the bigger finds headings
- ClearTag is a shoe last, a foot-shaped mould, because both fit each block to the usual size and mark the ones that spill over
- ClearTag is a sewing pattern whose size chart marks the body piece, because both cut every piece against one standard size
- ClearTag is a salt works grading crystals, because both sort by size against the grain that is most common

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
