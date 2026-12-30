# Why this film looks the way it does

**Eighteen euros**, 80 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
Lea needs to pay and be paid correctly and a total typed by hand stands in the way, because both depend on whether the lines really add up

- the invoice page: the e-invoice
- the two lines: what was sold
- a column that adds itself: the engine's own totals
- two digits trading places: the wrong total 2486.56 against 2468.56
- the page breaking into files: each country's format

The picture to remember: The figures climb out of the lines of an invoice, add themselves up in mid-air, and two digits of the printed total swap places.
The rule for the eye: black ink was typed by a person, green was worked out by the engine
Where the comparison ends: a real file is XML, not a page

## The rule it shows
the engine adds up every total itself and writes the file the buyer's country asks for See `src/calc.ts:89`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea bills a brewery in Gent. |  |
| 0:03 | The page she sends looks perfectly fine. |  |
| 0:07 | But Lea typed that total by hand, |  |
| 0:10 | and the lines above it were not added again. |  |
| 0:15 | So it asks eighteen euros more than the work and tax come to. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/output.txt`) |
| 0:20 | eu-einvoice takes the invoice as plain data, and adds up every line itself. | "### One JSON invoice, every format the EU mandates" (`README.md`); "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:26 | Give it the same lines. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:36 | Two digits of her total had changed places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/output.txt`) |
| 0:40 | A file somebody else sent you is checked the same way, | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:44 | and it says what is wrong. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:47 | There is a studio page, where you watch it build, | "**The invoice as your customer sees it** is on the right and changes as you type" (`README.md`) |
| 0:51 | and a missing field is named in plain words. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:57 | One invoice, added and checked, becomes each country's file. | "### One JSON invoice, every format the EU mandates" (`README.md`); "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`); "**Every rule is checked while you type.**" (`README.md`) |
| 1:02 | It reads theirs, and sends yours once from the studio, | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`); "**Send** goes through the configured channel with an idempotency key." (`README.md`); "**The invoice as your customer sees it** is on the right and changes as you type" (`README.md`) |
| 1:06 | but Peppol delivery needs a certified provider. | "That requires a certified Access Point" (`README.md`) |
| 1:13 | Lea's page now says exactly what its own lines say. |  |

## What it does not do
- It does not send on the real Peppol network by itself; a certified access point does (`README.md`)
- The Romanian and Polish clients have never talked to the real services (`README.md`)
- France's platform connection is not included (`README.md`)

## The look
an A4 invoice from Atelier Lumière BV to Brouwerij De Kroon NV: a thin white sheet with its own printed table, two lines, a heavy rule and the total, casting a soft shadow, lying a fraction off straight
black ink was typed by a person, green was worked out by the engine
Materials: white paper, black print, green ink. Fonts: Bricolage Grotesque, Hanken Grotesk, IBM Plex Mono. Music in D major, 96 beats a minute, played by felt, marimba.

## The scenes
- 0:00 **open** (open): A white A4 invoice from Atelier Lumière to Brouwerij De Kroon on a deep night blue, its total 2,486.56 large at the foot. The camera comes down the sheet to the total.
- 0:07 **break** (break): Close on the foot of the invoice: the lines of work and tax, and under them the total typed in black, 2,486.56. Each line is ticked through while the typed total stays, until it is marked red.
- 0:20 **name** (name): The name eu-einvoice large above the two lines of the invoice, which arrive as one piece of JSON. The typed page is left behind and the lines stand as data.
- 0:26 **turn** (turn): The invoice with its two lines. The figures of each line lift out, fall into a column in green, a rule draws itself, the sum 2,468.56 writes itself; then in the old typed total the digits 8 and 6 change places. The digits of the typed total swap and turn green.
- 0:40 **inbound** (part): The real Studio screen for a received file: 1 problem found, the file says 2486.56, its lines add up to 2468.56. The camera goes from the whole screen close to the problem.
- 0:47 **studio** (proof): The real Invoice Studio screen: the form on the left, the finished invoice on the right, Every rule passes, to pay 2,468.56; then one box empties and turns red with its sentence. The camera goes from the form to the total and the green line.
- 0:57 **whole** (whole): The same invoice sheet; from it come, one after the other, six real files: Peppol UBL, XRechnung CII, Factur-X PDF, eRačun, CIUS-RO, KSeF FA(3). Last, the sent file waits before an empty stamp slot for the access point. Each country's file passes through the whole picture.
- 1:12 **return** (return): The first invoice again, its total now 2,468.56 in green; beside it the name large, one line and the address. The name arrives beside the corrected page.

## Ideas that lost
- The one who gets the blame needs a payment to match and a swapped pair of digits stands in the way, because both show only when the lines are added again
- The engine's own UBL file is the invoice taken apart, because both list the lines that add up to the total
- A new office hand needs to make a lawful invoice and unknown rules stand in the way, because both depend on which country the buyer is in
- The engine is a card index, because both file the same facts under the heading each reader asks for
- The invoice is a page with its data folded inside, because both are written from the same lines
- The engine is a pharmacy with drawers, because both add up each dose and write what the prescription asks for
- The engine is a tailor, because both add up every measure before they write anything down
- The engine is an abacus, because both reach the total only from the beads that were counted

## Weak places that are left
- whole: six similar dark cards
- studio: the screenshot's small text cannot be read
- inbound: the screen behind the card is only texture

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
