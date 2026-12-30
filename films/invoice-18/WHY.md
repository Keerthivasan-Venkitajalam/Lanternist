# Why this film looks the way it does

**One book, every copy**, 88 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
eu-einvoice is a carbonless duplicate book, because both take one writing and hand out every copy with the same figures, and nobody can change one copy without the others telling on it

- the top white sheet with two written lines: the one JSON invoice
- coloured sheets under it: the formats each country demands
- the total box nobody writes in: totals computed by the engine
- a figure overwritten on a returned sheet: a received file whose amount due was altered

The picture to remember: One bill written once lifts and fans into a staircase of coloured copies, each another country's format, all with the same total
The rule for the eye: every sheet holds the same figures in the same boxes
Where the comparison ends: a real carbon copy cannot add up; the engine does, so the total box fills by itself

## The rule it shows
the engine works out every total itself and lets nothing out that breaks a rule See `src/calc.ts:45`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea runs a design studio in Brussels. |  |
| 0:03 | Country by country, bills must become data. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`) |
| 0:08 | Every country wants its own kind of file. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:11 | Type it again for each, and one slip |  |
| 0:14 | asks a customer for eighteen euros too much. | "Below, a CII file whose amount due was raised by 18 euros." (`README.md`) |
| 0:17 | So she uses eu-einvoice, which writes it once. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:23 | She writes two lines, and no total. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:25 | The engine adds them up itself. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:33 | Every copy says the same. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`); ""payable": "2468.56"" (`film/research/validate.txt`) |
| 0:36 | But a copy comes back eighteen euros richer. | "Below, a CII file whose amount due was raised by 18 euros." (`README.md`) |
| 0:40 | It adds the lines again and names the difference. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/tampered.txt`) |
| 0:48 | And if her customer's reference is missing, |  |
| 0:50 | nothing leaves until she writes it in. | ""rule": "PEPPOL-EN16931-R003"" (`film/research/refused.txt`) |
| 0:56 | Other countries are just other sheets. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 1:00 | Germany, France, Croatia, Romania, Poland. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 1:05 | And bills sent to her get checked too. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 1:08 | Sending over Peppol still needs a certified access point. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:12 | But four hundred and fifteen tests check the files | "The test suite (415 tests) checks generated invoices against the official artefacts" (`README.md`) |
| 1:16 | against the official validators. | "The test suite (415 tests) checks generated invoices against the official artefacts" (`README.md`) |
| 1:19 | Lea writes it once. |  |
| 1:21 | The sums are not her job. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- Sending on the real Peppol network requires a certified Access Point; it has only a sandbox (`README.md`)
- The Romanian and Polish clients have never talked to the real services (`README.md`)

## The look
A carbonless duplicate book about the size of a hand and a half: a stapled and cloth-taped spine at the top, a stack of thin sheets a finger thick, white on top, then yellow, pink and blue copies, a dark blue sheet of carbon paper loose between them, lower corners curled, the top sheet slightly askew
every sheet holds the same figures in the same boxes; red is only ever the figure that is wrong
Materials: paper, carbon paper, ink, wood, cloth tape binding. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next, IBM Plex Mono. Music in F major, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **open** (open): The wooden counter in window light. The carbonless duplicate book lies at rest, white top sheet with two written lines, the total box empty, copies underneath The date is pressed large beside the book
- 0:07 **break** (break): The same book closer. Beside the top sheet, loose hand-copied slips pile up, one for each country; on one of them two digits of the total swap A retyped slip says 2486.56 instead of 2468.56
- 0:17 **name** (name): The book alone again in the middle of the counter; its cloth spine carries the name eu-einvoice The name is stamped on the spine tape
- 0:22 **turn** (turn): The book large. Two lines on the top sheet, the total box empty; the box fills; then the sheets lift and fan into a staircase of coloured copies marked UBL, CII and Factur-X, each with 2468.56 One sheet becomes a staircase of copies with the same total
- 0:36 **check** (part): The same counter. A returned sheet saying To pay 2486.56 is laid over the book; the sheet below shows 2468.56; then the real Studio picture of the check, printed, very close on its one red problem The printed total is struck in red and the lines' own total stands beside it
- 0:47 **refused** (part): The book again, the customer's reference box on the top sheet empty; the copies stay flat and shut; a rule number is stamped beside the box; then the reference is written and the real Studio page saying every rule passes lies beside it The empty box is stamped with its rule number, then filled
- 0:56 **whole** (whole): The same book fans wide into six coloured sheets in one staircase, each headed with its format and country: Peppol, XRechnung, Factur-X, eRacun, CIUS-RO, KSeF Sheet after sheet lifts out of the one book
- 1:07 **trust** (proof): The fanned copies on the counter; over each in turn a validator's stamp lands, and the real Studio page lies large beside them with its green line Check stamps land on the real results one after another
- 1:18 **end** (return): The first picture again: the book at rest, the total box now filled with 2468.56; then the name large out of light, what it is, and the address The total box is full

## Ideas that lost
- eu-einvoice is a woodcut printing block, because both cut the text once and print it in as many inks as there are countries
- A bookkeeper needs to know the received bill before signing, because the printed total is not trusted: the engine works out every total itself from the lines
- A small supplier needs a big customer to take their bill on 1 January, because the law changes and the eighteen euro slip would be bounced
- eu-einvoice is a blueprint, because both draw every part with its measure and reject a drawing whose measures do not add up
- eu-einvoice is a child's shape sorter, because both let a piece through only the hole whose shape it fits
- eu-einvoice is the adding machine's paper roll under every bill, because both show how the total was made from the lines and will not accept a total from outside
- A clerk who cannot see the bill needs it read to them as data, because a picture of a bill says nothing to a screen reader or a machine
- eu-einvoice is a tram depot, because both send one passenger list out along the line that leads to the right country and hold the car with a fault

## Weak places that are left
- whole: The six sheets carry little and read as a list.
- trust: A still row for five seconds, and small stamps.
- name: Little happens after the stamp.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
