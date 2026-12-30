# Why this film looks the way it does

**Read it in order**, 88 seconds, 16:9. The product is ClearTag: keerthivasan-venkitajalam.github.io/cleartag

## The idea
A blind patient needs the date of their operation and hears it dead last, because the letter file draws its heading last and ClearTag names every mark in the order it is meant to be read

- the hospital letter page: the PDF
- numbered boxes landing on the page: the tags, in reading order
- a voice line lighting one line at a time: what the screen reader says
- the grey strike over the printed rule: an artifact it skips

The rule for the eye: only what is named is lit; unnamed ink stays grey
Where the comparison ends: a real screen reader may guess an order of its own

## The rule it shows
Every mark drawn on the page is given a name, either something to read or something to skip, without changing a byte of what it draws. See `src/core/autotag.ts:29`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Tomorrow someone has a knee operation. |  |
| 0:05 | They can't see it, so it's read aloud. |  |
| 0:08 | It starts with the footer. |  |
| 0:10 | The date comes last, thirteenth of thirteen. | "13. Your operation: Tuesday 12 January" (`film/research/letter.txt`) |
| 0:17 | ClearTag gives every mark a name. | "headers, footers and page numbers) is marked as an artifact" (`src/core/autotag.ts`); "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:20 | Read this. Skip that. |  |
| 0:25 | Now it starts with the date. | "1. Heading level 1: Your operation: Tuesday 12 January" (`film/research/letter.txt`); "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:28 | Then the night before, as a list. | "1. Heading level 1: Your operation: Tuesday 12 January" (`film/research/letter.txt`); "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:32 | Same ink, same page. Only the order is new. | "without changing a single byte of what it draws" (`src/core/autotag.ts`); "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:40 | Whoever made the file typed the heading last. |  |
| 0:44 | ClearTag writes the order in, without redrawing anything. | "without changing a single byte of what it draws" (`src/core/autotag.ts`); "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:50 | Here is ClearTag on a sample city report. |  |
| 0:53 | Its file arrived with no tags. | "BEFORE a screen reader is given 0 tagged items" (`film/research/run.txt`) |
| 0:57 | Now headings and lists are announced. | "**Tags untagged PDFs automatically,** on the computer." (`README.md`); "AFTER a screen reader is given 42 items:" (`film/research/run.txt`) |
| 1:02 | A scan? It reads the words first. | "**Reads scanned pages** (OCR), on the computer." (`README.md`) |
| 1:06 | On the letter, seven checks failed. | "**Checks** the PDF against PDF/UA-1 (ISO 14289-1) requirements" (`README.md`); "before: 7 failed checks" (`film/research/fix.txt`) |
| 1:09 | It filled in title and language. One is left. | "**Fixes in place** what can be fixed without touching the drawn page" (`README.md`); "after: 1 failed checks" (`film/research/fix.txt`) |
| 1:13 | A whole folder? Fix all. | "**Batch triage and Fix all.**" (`README.md`) |
| 1:15 | Nothing gets uploaded. Alt text still needs a person. | "**No uploads.** Files are read and changed in memory on your computer." (`PRIVACY.md`); "It never writes alt text or declares PDF/UA conformance: those need a person." (`README.md`) |
| 1:20 | Tuesday, the twelfth of January. | "1. Heading level 1: Your operation: Tuesday 12 January" (`film/research/letter.txt`) |

## What it does not do
- Passing the automated checks does not make a document accessible; a person still has to judge things like alt text (`README.md`)
- It never writes alt text or declares conformance by itself (`README.md`)
- Handwriting and some table layouts are not handled (`README.md`)

## The look
An A4 hospital letter, seen flat and sharp at its real proportions, with a faint fold crease a third of the way down, a slightly turned lower corner and a soft shadow under it
Only what has been named gets a box and can be lit; the line being read is amber; unnamed print stays plain grey
Materials: white letter paper with black print, thin blue ink boxes with numbers, an amber reading light over one line. Fonts: Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono. Music in D dorian, 96 beats a minute, played by felt, marimba.

## The scenes
- 0:00 **letter** (open): A made-up hospital letter, flat and sharp on a dark ward-green ground, one question beside it the question appears
- 0:05 **silence** (break): The same letter. A red box jumps from line to line in the order the file draws them, numbered, ending at the headline the thirteen lines are numbered one by one
- 0:17 **name** (name): The same letter; blue boxes with numbers land on every line in the right order, the name large beside it the boxes land
- 0:25 **after** (turn): The same letter with numbered blue boxes; an amber light goes line by line, starting at the headline, while the list of announcements fills beside it the light runs down the letter in the right order
- 0:40 **why** (part): The letter beside the file: the lines in drawing order with the headline at the bottom of the list, then a hidden list of tags appears beside them in reading order; the printed page does not move the order list is rewritten
- 0:50 **real** (proof): The real ClearTag screenshot of a sample city annual report with numbered boxes, large, then close on the screen reader list the view moves from the page to the list
- 1:02 **whole** (whole): The same letter: first as a crooked scan getting words under it, then with a checklist beside it, then with title and language filled in, then as a stack of letters, all inside a laptop frame the letter changes form five times
- 1:20 **end** (return): The letter again with its boxes, the headline lit, and beside it the logo, the name large, one line and the address the headline is lit and the name appears

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A parent who cannot see needs the school trip fee date and hears nothing, because the school sent a photo of the page and ClearTag writes the words under the picture and names them
- A tenant who only listens needs the last day to answer a rent notice and gets it after the small print, because the file was drawn footer first and ClearTag reorders by layout
- A PDF is a chessboard laid without a move list, because both hold pieces in place and ClearTag writes down the order of play without moving one piece, named to read or skip
- A page is a tram depot with no line numbers, because both have everything parked and nobody can say which goes first until ClearTag paints a number on each, named to read or skip
- Tagging is a cellarer labelling bottles without opening them, because both name what is inside while leaving it untouched
- A PDF page is a field guide plate where no bird is captioned, because both show everything and name nothing until ClearTag letters each one
- The page is two sheets, the ink and the hidden list behind it, because both belong to one file and ClearTag writes only the second, named to read or skip
- ClearTag is a clear plastic label sheet laid over the page, because both name everything without covering or changing it

## Weak places that are left
- silence: the whole letter stays in view and is dense
- name: numbers land on the letter again
- why: a second list of the same lines
- film: 41 % of the usual picture is full of small detail
- film: Only 33 % of the usual picture is calm

## Let through
- letter: letter, after, why, real, whole, end all stand on the same ground, rgb(13, 42, 51). Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.
- whole: letter, silence, after, real, whole, end all stand on the same ground, rgb(51, 36, 15). Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.
- silence at 2.6 s: 46 % of it is full of small detail, most of it middle left. Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.
- name at 1.6 s: 44 % of it is full of small detail, most of it top left. Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.
- name at 3.0 s: 46 % of it is full of small detail, most of it middle left. Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.
- why: letter, silence, name, after, why, real, end all stand on the same ground, rgb(42, 28, 58). Reason: The dense text is the letter or the screen itself, the subject of the film; every line has to be there to show its order. The ground of this scene already differs from the others in its own css.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
