# Why this film looks the way it does

**ClearTag: a call that stays connected**, 84 seconds, 16:9. The product is ClearTag: keerthivasan-venkitajalam.github.io/cleartag

## The idea
ClearTag is a telephone switchboard, because both keep a doubtful call connected and light a lamp until a person answers.

- a call put through to the board: a word the reader saw
- a lamp lit beside a call: a word under 80% sure, kept for a person
- the operator's chair: the person who checks the lit lamps
- a call cut off with no lamp: what a tool does when it silently drops a word

The rule for the eye: A lit lamp beside every unsure word, and nothing cut off.
Where the comparison ends: An operator hears the caller; the board does not read the page, it only keeps the lines open.

## The rule it shows
each word the reader is less than 80% sure of is kept and marked for a person to check See `src/core/ocr.ts:65`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Each call has to land somewhere. |  |
| 0:07 | To a screen reader, a scan is silence. | "A scan is a picture, so a screen reader finds nothing in it." (`README.md`) |
| 0:15 | ClearTag keeps the line open. |  |
| 0:22 | It checks PDFs on your own computer. | "Nothing is uploaded." (`README.md`) |
| 0:25 | It tags untagged pages, and reads scans. | "writes the text invisibly under the print, word on word" (`README.md`) |
| 0:29 | Eighty real PDFs came out fully tagged. | "On 80 real untagged PDFs" (`film/research/source-quotes.txt`) |
| 0:32 | It reads scans a screen cannot. | "A scan is a picture, so a screen reader finds nothing in it." (`README.md`) |
| 0:35 | Doubt is flagged for a person. | "Words it was more than 90% sure of were right 99% of the time" (`film/research/source-quotes.txt`) |
| 0:40 | Each doubtful word gets its own lamp. | "Words the engine was this sure of or less are shown to a person." (`src/core/ocr.ts`) |
| 0:44 | Under 80% sure, the lamp lights. | "Words the engine was this sure of or less are shown to a person." (`src/core/ocr.ts`) |
| 0:49 | Above 90% sure, a word is right 99 times in 100. | "Words it was more than 90% sure of were right 99% of the time" (`film/research/source-quotes.txt`) |
| 0:57 | It does not read handwriting yet. | "handwriting, scanned pages inside a PDF that already has tags" (`README.md`) |
| 0:59 | Passing checks is not legal compliance. | "Passing every automated check does not make a document accessible or legally compliant." (`README.md`) |
| 1:02 | On a clean 300 dpi scan, 98.0% found. | "\| Clean, 300 dpi \| 98.0% \| 97.3% \|" (`film/research/source-quotes.txt`) |
| 1:07 | The test expects the word Online flagged. | "expect(doubtful).toContain('Online');" (`film/research/source-quotes.txt`) |
| 1:13 | These are 40 simulated scans, not paper. | "On 40 simulated scans (10 English pages" (`README.md`) |
| 1:19 | A PDF checker that keeps each doubtful call. |  |

## What it does not do
- Handwriting is not yet handled, and neither are scanned pages inside a PDF that already has tags. (`README.md`)
- The OCR accuracy table comes from 40 simulated scans, not real paper. (`README.md`)
- Passing every automated check does not make a document accessible or legally compliant. (`README.md`)

## The look
a brass jack panel with one glass lamp lit over a cord still plugged in
A lit lamp beside every unsure word, and nothing cut off.
Materials: brass plugs, cords, glass lamps. Fonts: Big Shoulders, Atkinson Hyperlegible Next, DM Mono. Music in D dorian, 96 beats a minute, played by felt, bells.

## The scenes
- 0:00 **open** (open): A hand pushes a cord into a brass jack on a dark switchboard. The lamps are all dark. The cord goes home into the jack.
- 0:06 **break** (break): A call that cannot be placed. The cord is pulled out and the line goes silent, with no lamp lit. The call drops and the jack goes dark.
- 0:15 **name** (name): The switchboard panel with its brass plate. The plate is engraved as the film speaks. A lamp lights beside the open line.
- 0:22 **whole** (whole): The whole board: calls come in, each is checked on the panel, and everything stays on this one computer. The panel lights one row at a time, all in the same room.
- 0:38 **part-lamp** (part): A scanned page on the board. One word is read as under 80% sure, and only its lamp lights beside it. A single lamp lights beside a single word.
- 0:48 **part-number** (part): A clean scan on the board. The count fills, and the lamps stay dark where the words are sure. The count fills and the dark lamps stay dark.
- 0:56 **limits** (limits): A handwritten note is laid on the board, and no lamp lights for it. The note stays dark.
- 1:01 **proof** (proof): The real output on the page: the OCR table row for a clean scan, and the test line that expects the doubtful word Online. The table row and the test line are read in turn.
- 1:18 **return** (return): The first picture again: the same brass jack, but now the lamp is lit over a call still connected, under the plate. The call stays connected, and the plate reads ClearTag.

## Ideas that lost
- ClearTag is a pencil-lettered comic, because both keep each guessed word in pencil so a reader can check it.
- ClearTag is a catalogue clerk's slip file, because both keep every unsure item and clip a red flag on it.
- ClearTag is a museum store accession book, because both record every object and mark for a person to check each word the reader is less than 80% sure of.
- ClearTag is a tea blender's sample tins, because both keep the doubtful leaves in a labelled tin rather than throwing them out.
- ClearTag is a clear parcel tag, because both say plainly what is inside, and mark for a person to check each word the reader is less than 80% sure of.
- ClearTag is a dyer's swatch card, because both pin each unsure shade beside the cloth for a person to match.
- ClearTag is a lost-property office, because both keep every item and tag the ones whose owner is not yet certain.
- ClearTag is a foundry inspector's stamp, because both pass the sound castings and mark the doubtful ones instead of scrapping them.

## Weak places that are left
- return: The panel is cropped at the right edge and the lit lamp is small.
- proof: The proof sheet runs long and repeats the same frame.
- open: The panel is seen from almost the same angle as the break and the name, so the film repeats one picture.

## Let through
- limits at 1.0 s, "not yet:": Something runs behind it: an edge, a line or other letters. Reason: A handwritten note on the desk with no lamp lit. Known weakness: the words still measure as running over something behind them, and the note is small and shows little handwriting. Kept as it is.
- limits at 1.0 s, "handwriting": Something runs behind it: an edge, a line or other letters. Reason: A handwritten note on the desk with no lamp lit. Known weakness: the words still measure as running over something behind them, and the note is small and shows little handwriting. Kept as it is.
- limits at 2.9 s, "not yet:": It stands on the thing the scene is about. Reason: A handwritten note on the desk with no lamp lit. Known weakness: the words still measure as running over something behind them, and the note is small and shows little handwriting. Kept as it is.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
