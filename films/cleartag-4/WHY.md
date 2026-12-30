# Why this film looks the way it does

**The report with no headings**, 85 seconds, 16:9. The product is ClearTag: keerthivasan-venkitajalam.github.io/cleartag

## The idea
A resident who uses a screen reader needs the city's annual report, and the page that looks finished has no names for a machine to read, because ClearTag has not yet written them under the drawing without moving a dot.

- the real first page of the report: the PDF
- a plain strip of captions saying what the voice can say: what a screen reader announces
- a box appearing around a thing: a tag written for it
- the old page laid on the new one, no difference: the drawing was not changed

The rule for the eye: What has a box can be named; what has none is silent.
Where the comparison ends: A real screen reader still reads loose text; the film shows structure, not silence of letters.

## The rule it shows
ClearTag writes a name around every piece of the drawing (heading, list, figure, decoration) without changing a byte of what it draws See `src/core/autotag.ts:28`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Here is a city's annual report. |  |
| 0:02 | It looks finished. |  |
| 0:05 | Now hear it through a screen reader. |  |
| 0:08 | Find the part about parks. |  |
| 0:11 | No headings. Start at the top. |  |
| 0:15 | ClearTag writes those names in. |  |
| 0:20 | It checks and tags your PDFs. | "**Tags untagged PDFs automatically,** on the computer." (`README.md`) |
| 0:22 | It reads scans. | "**Reads scanned pages** (OCR), on the computer." (`README.md`) |
| 0:24 | It fixes one file, or a folder. | "to every file, shows failed checks before and after, and downloads the fixed files as one ZIP" (`README.md`) |
| 0:27 | Nothing is uploaded. | "**No uploads.** Files are read and changed in memory on your computer. ClearTag has no server." (`PRIVACY.md`) |
| 0:30 | Now hear the same page again. | "Lists what a screen reader announces, element by element" (`README.md`) |
| 0:32 | Heading level one. Annual Report. |  |
| 0:35 | Heading level two. Summary. | "Fixed copy: 10 → 1 failed checks. 7 changes applied." (`film/research/run.txt`) |
| 0:37 | List, three items. | "Fixed copy: 10 → 1 failed checks. 7 changes applied." (`film/research/run.txt`) |
| 0:39 | Graphic. A person must describe it. | "Passing every automated check does not make a document accessible or legally compliant." (`README.md`) |
| 0:42 | Find the part about parks. |  |
| 0:45 | Heading level three. Parks. | "Fixed copy: 10 → 1 failed checks. 7 changes applied." (`film/research/run.txt`) |
| 0:48 | One jump. |  |
| 0:50 | And the page itself? |  |
| 0:51 | Not one byte of drawing changes. | "without changing a single byte of what it draws, in a marked-content sequence" (`src/core/autotag.ts`) |
| 0:54 | Tried on eighty real PDFs. | "On 80 real untagged PDFs (papers, theses, slides, forms, a 352-page textbook), every file came out with all content tagged or marked as an artifact" (`README.md`) |
| 0:57 | This is ClearTag itself. |  |
| 0:59 | You see what gets read aloud. | "Lists what a screen reader announces, element by element" (`README.md`) |
| 1:02 | Here, ten failures become one. | "Fixed copy: 10 → 1 failed checks. 7 changes applied." (`film/research/run.txt`) |
| 1:05 | But some pages are photographs. |  |
| 1:07 | It reads those too. | "**Reads scanned pages** (OCR), on the computer." (`README.md`) |
| 1:10 | And there is rarely just one file. |  |
| 1:12 | Fix all does the whole folder. | "to every file, shows failed checks before and after, and downloads the fixed files as one ZIP" (`README.md`) |
| 1:14 | Some deadlines are April 2027. | "by **April 26, 2027** for entities serving 50,000 people or more" (`README.md`) |
| 1:18 | ClearTag. So people can find the parks. |  |

## What it does not do
- Passing the automated checks does not make a document accessible; a person still has to judge (`README.md`)
- No handwriting, no cells merged down several rows (`README.md`)

## The look
The first page of a city's annual report, a real sheet of office paper with a slight curl at one corner, printed with the project's own test report, on a deep blue sweep. Thin raised frames of coloured card, 3 mm thick, settle onto its headings, lists and chart.
What has a frame has a name and is spoken; what has no frame is silent.
Materials: white report paper, coloured card tags, a deep blue studio sweep. Fonts: Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono. Music in D major, 96 beats a minute, played by felt, glass.

## The scenes
- 0:00 **open** (open): The first page of a city's annual report, a real sheet on a deep blue sweep, large and finished. The camera settles on the page.
- 0:05 **break** (break): The same page. A grey reading line starts at the very top and creeps down line by line; no part of the page gets a frame. The grey line crawls from the running header and never reaches the parks.
- 0:15 **name** (name): The logo and name stand beside the page; the first coloured card frame drops onto the title. One frame lands on the title.
- 0:20 **whole** (whole): The framed page in the middle; a scanned page on the left, a stack of report sheets on the right, and one thin frame drawn around all of them: your computer. The other things arrive one by one and the outline closes round them.
- 0:30 **tags** (part): The page, straight on. Coloured frames drop onto the heading, the summary, the list and the chart, one after another, and a strip of caption names what each is. Frames land in reading order as the voice says each name.
- 0:42 **parks** (proof): Page two of the report as ClearTag renders it, frames on every part. The grey line jumps straight to the heading Parks, which lifts. The reading line jumps over everything above Parks in one move.
- 0:50 **same** (part): The page before and the page after slide together from two sides and lie exactly on each other; the difference between them is empty. Two pages become one, and nothing differs.
- 0:57 **app** (proof): A screenshot of ClearTag itself after tagging: numbered frames on the report, and the list of announcements at the right. The camera moves from the framed page to the list of announcements.
- 1:05 **scan** (proof): The real screenshot of a tilted, shadowed library notice read by ClearTag, with frames on its title, list and timetable. The camera closes on the framed scan.
- 1:10 **batch** (proof): The real table after Fix all: six files, failed checks struck out and replaced by smaller ones. The camera moves down the column of failed checks.
- 1:17 **return** (return): The first page again, now wearing its coloured frames, beside the logo, the name, one line and the address. The frames light up on the page from the beginning.

## Ideas that lost
None were compared.

## Weak places that are left
- batch: plain
- scan: the notice has much small detail
- same: the page's small print is faint when both pages are far off

## Let through
- scan at 3.0 s: 44 % of it is full of small detail. Reason: none was given

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
