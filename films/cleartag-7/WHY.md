# Why this film looks the way it does

**Mill Lane**, 74 seconds, 16:9. The product is ClearTag: keerthivasan-venkitajalam.github.io/cleartag

## The idea
A parent who listens to the screen needs tomorrow's bus time for their child, and the school notice reads as loose words and numbers, because nobody wrote into the file which words head which column.

- the school bus notice: the PDF
- the voice reading line by line: what a screen reader finds
- a blue name tag on each thing: the tags ClearTag writes
- the Mill Lane row read as one: a table with headers

The rule for the eye: Grey words have no name; a word with a blue tag has one. The ink never moves.
Where the comparison ends: A real screen reader may guess more from raw text than the film's plain reading.

## The rule it shows
every drawing on the page gets a name (heading, list, table) and none of it is redrawn See `src/core/autotag.ts:22`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Monday, the school bus times change. |  |
| 0:05 | But one parent listens to it. |  |
| 0:07 | Stop, bus, leaves at, Mill Lane, four, | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |
| 0:12 | seven oh five, Station Road, seven, seven twenty. | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |
| 0:16 | Which bus was theirs? |  |
| 0:19 | ClearTag gives each thing a name. | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |
| 0:25 | Now their reader can walk the table. |  |
| 0:28 | Mill Lane. Bus: four. Leaves at: seven oh five. | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |
| 0:34 | Every word knows its column. | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |
| 0:39 | But the school should not have to redo it. |  |
| 0:42 | It writes the names without changing a byte of the drawing. | "without changing a single byte of what it draws, in a marked-content sequence" (`src/core/autotag.ts`) |
| 0:47 | Pictures still need a person's words. | "It never writes alt text or declares PDF/UA conformance: those need a person." (`README.md`) |
| 0:51 | A scan of it gets read, too. | "**Reads scanned pages** (OCR), on the computer." (`README.md`) |
| 0:54 | It checks, finds faint text, and fixes what it can. | "**Checks** the PDF against PDF/UA-1" (`README.md`); "**Measures text contrast** from the rendered page" (`README.md`); "**Fixes in place** what can be fixed without touching the drawn page" (`README.md`) |
| 0:58 | A whole folder goes through at once. | "**Batch triage and Fix all.**" (`README.md`) |
| 1:01 | And nothing is uploaded. | "Nothing is uploaded." (`README.md`) |
| 1:05 | Mill Lane, bus four, seven oh five. | "Tags an untagged PDF on this computer." (`src/core/autotag.ts`) |

## What it does not do
- It does not describe pictures for you: a person writes the alternative text (`README.md`)
- Passing the automated checks does not make a document accessible or compliant (`README.md`)
- Not yet handwriting or merged-down table cells (`README.md`)

## The look
The one-page school notice: white A4-like sheet, the bus table ruled with thin grey lines, printed black Helvetica, with blue name tags that slide on and never touch the ink.
Grey words have no name; a word with a blue tag has one. The ink never moves.
Materials: school notice paper, black laser print, blue name tags from the interface, school bus yellow. Fonts: Big Shoulders, Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono. Music in D major, 96 beats a minute, played by kalimba, rhodes.

## The scenes
- 0:00 **notice** (open): The school bus notice, a white sheet on school-bus yellow, with its table of stops, buses and times The sheet slides into place and the eye finds the Mill Lane row
- 0:05 **string** (break): The same notice; one grey box jumps from word to word in the order it was drawn, and the words pile into one long grey strip below The strip of loose words grows until nobody can tell which number belongs to which stop
- 0:18 **name** (name): The notice again; blue name tags slide onto the headline, the column heads and the cells, and the ink stays put Grey unnamed boxes turn into blue named ones
- 0:25 **row** (proof): The real screenshot of ClearTag showing the notice tagged, then close on the Mill Lane row lit blue and read as one card: Bus 4, Leaves at 7:05 The row for Mill Lane lifts out whole and is read with its column heads
- 0:38 **ink** (part): The notice before and the notice after laid side by side, then slid onto each other; no dot differs Two sheets become one, with no edge or letter doubled
- 0:51 **whole** (whole): The one notice changes in place: a tilted grey photo of it gets its words; a pale line on it is ringed; its failed checks count down; then a fan of notices gets blue tags, all on one laptop Each ability happens to the notice itself, one after another
- 1:05 **back** (return): The first picture again with its blue tags on, then the logo, the name large, one line and the address The notice moves aside and the name stands

## Ideas that lost
None were compared.

## Weak places that are left
- whole: the scan, faint line and folder are drawn illustrations, not ClearTag output
- string: the drawing order stands for what a screen reader says
- notice: the opening is quiet

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
