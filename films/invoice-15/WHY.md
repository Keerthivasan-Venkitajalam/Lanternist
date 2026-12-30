# Why this film looks the way it does

**Level means passes**, 90 seconds, 16:9. The product is eu-einvoice: keerthivasan-venkitajalam.github.io/eu-einvoice

## The idea
eu-einvoice is a two-pan balance, because both work out every total again from the lines and take no written figure on trust.

- the lines as weights in one pan: line amounts
- the printed total as a tag in the other pan: stated total
- the beam tipping: BR-CO-16
- wrapped parcels coming off the level scale: formats

The picture to remember: The beam tips, the tag's digits swap, the beam settles and parcels rise off it.
The rule for the eye: Level means passes.
Where the comparison ends: Money is not weight.

## The rule it shows
every total is worked out again from the lines; no total is taken on trust See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | From New Year, bigger German firms send e-invoices. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`) |
| 0:07 | Jonas pays the bills at a brewery. |  |
| 0:10 | Today's bill looks perfectly fine. |  |
| 0:13 | So he would pay the printed 2486.56 euros. | "rule BR-CO-16 reports that the file says 2486.56 while its lines add up to 2468.56" (`README.md`) |
| 0:20 | eu-einvoice adds up every line again. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:25 | Work, books, and the tax on both. |  |
| 0:30 | Its lines add up to 2468.56 euros. | "rule BR-CO-16 reports that the file says 2486.56 while its lines add up to 2468.56" (`README.md`) |
| 0:35 | Written again, its total is right. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`); "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:38 | The file is checked, and the fault is named in plain words. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself" (`README.md`) |
| 0:45 | Lea, who sends the bill, types it with every rule checked. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:52 | And the one invoice leaves in the format each country asks for. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:57 | Peppol, Germany, and a PDF that carries its data inside. | "PDF/A-3 with the CII inside" (`README.md`) |
| 1:02 | Croatia, Romania and Poland have their own. | "For Croatia, product codes are found by number or by Croatian words" (`README.md`) |
| 1:10 | It does not send on the real network itself. | "Only a sandbox ships." (`README.md`) |
| 1:14 | But official validators check what it writes, in 415 tests. | "Poland's KSeF FA(3), checked against the official validators, with an Invoice Studio front end." (`README.md`); "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:21 | Every total gets added up again. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network; only a sandbox ships (`README.md`)
- The Romanian and Polish clients have not talked to the real services (`README.md`)
- French invoices must travel through an accredited platform, which this is not (`README.md`)

## The look
A two-pan counter balance drawn in light and glass with a brass beam, a slightly worn post and shallow round pans hung on three thin chains; it stands level only when the stamped total equals the sum of the lines.
Level means passes: the beam is tilted while the written total differs from the sum of the lines.
Materials: paper, glass, light. Fonts: Rokkitt, Hanken Grotesk, JetBrains Mono. Music in D dorian, 96 beats a minute, played by marimba, bells.

## The scenes
- 0:00 **date** (open): A level, empty two-pan balance on a deep walnut ground, a large date beside it. The date is stamped on.
- 0:07 **bill** (break): The real invoice of a brewery: its four line amounts as small weights in one pan, the printed total as a tag in the other. The tag lands and the beam tips to its side.
- 0:20 **name** (name): The tilted balance, the name stamped above it. The name is stamped.
- 0:25 **turn** (turn): The four line amounts add into one sum; the tag's digits 86 swap to 68; the beam swings level and the invoice rises off it. Two digits trade places and the beam levels.
- 0:37 **screen** (part): The real Check a file page of the Studio, close on the problem panel. The view moves in on the sentence with the two totals.
- 0:45 **type** (part): The real Studio form with the finished invoice beside it and the line that every rule passes. The view moves to the green line.
- 0:52 **formats** (whole): From the level balance the same invoice comes out as sheets, one per format, each with two real lines of its file, passing by large. Sheets rise off the balance one after another.
- 1:10 **trust** (proof): The sheets get a green check one after another, each with the name of who checked. Checks are stamped onto the results.
- 1:20 **end** (return): The balance, level and still, with the name large, one line and the address. The name comes out of light.

## Ideas that lost
- A shop owner in Gent needs to believe the amount at the bottom of a bill, and what stands in the way is that nobody adds the lines again.
- eu-einvoice is a customs gate, because both count the lines again and take no total on trust.
- eu-einvoice is its own XML file unrolled, because both set every total beside the lines it was worked out from.
- A bookkeeper needs one bill to satisfy Germany, Belgium and Croatia, and what stands in the way is that each law wants another file.
- eu-einvoice is a school abacus, because both work every total out again from the lines, bead by bead.
- eu-einvoice is an airline safety card, because both show in numbered panels what must be right before anything moves.
- eu-einvoice is a tailor, because both measure the body again instead of trusting the number on the old label.
- eu-einvoice is a print shop, because both set one text once and print it in every edition, recounting the columns each time.

## Weak places that are left
- trust: The cards stand empty while the limit is spoken.
- formats: The row of all seven is too small to read.
- date: The balance has little to do.

## Let through
- screen: problem.png is a picture of a whole window: its letters are about 9 pixels high here. Reason: problem.png is a tight crop of one result card, photographed at five times the size from the built Studio. Its sentence stands more than 30 pixels high in the film, as the returned pictures show.
- type: ready.png is a picture of a whole window: its letters are about 13 pixels high here. Reason: ready.png is a tight crop of one Studio card photographed from the built Studio, not a whole window; its amount and green sentence are readable in the returned pictures.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
