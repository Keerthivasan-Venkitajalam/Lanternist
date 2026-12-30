# Why this film looks the way it does

**eu-einvoice: write the lines, never the total**, 85 seconds, 16:9. The product is eu-einvoice: keerthivasan-venkitajalam.github.io/eu-einvoice/

## The idea
The invoice is a carbonless invoice pad, because both let you write the lines once and every sheet under it carries the same sum, and the engine adds the lines up itself

- the top sheet with two written lines: the one JSON invoice
- the coloured sheets under it: Peppol, XRechnung, Factur-X, Croatia, Romania, Poland
- the total that prints by itself: totals are computed, never typed
- a sheet from outside with another total: a received file that is refused

The picture to remember: One written sheet fans open into six coloured sheets that all carry the same two lines and the same sum
The rule for the eye: whatever is written once appears on every sheet
Where the comparison ends: real formats are XML files with different fields, not coloured copies

## The rule it shows
the engine adds the lines up itself; a total in a file that does not equal that sum is refused by its rule number See `src/app.ts:313`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | From January, more companies must send e-invoices. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`); "also for the smallest firms (up to 10,000 zł invoiced a month)" (`README.md`) |
| 0:06 | Lea bills a brewery in Gent. |  |
| 0:09 | The lines go down, then she types the total. |  |
| 0:13 | Digits swap, so the bill asks eighteen euros too much. | "a CII file whose amount due was raised by 18 euros" (`README.md`); "The file says 2486.56, but its lines add up to 2468.56." (`film/research/session.txt`); ""taxInclusive":"2468.56"" (`film/research/session.txt`) |
| 0:18 | So eu-einvoice adds up every line itself. | ""taxInclusive":"2468.56"" (`film/research/session.txt`) |
| 0:23 | She writes the lines just once. |  |
| 0:25 | The total prints itself. | ""taxInclusive":"2468.56"" (`film/research/session.txt`) |
| 0:31 | And one kind of invoice comes out in many formats. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:35 | Peppol and XRechnung, Factur-X and Croatia. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:38 | Romania and Poland too, for sellers there. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:42 | But a file from outside can still be wrong. |  |
| 0:45 | Drop it in, and the lines are added again. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:49 | It names both numbers, and the rule. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/session.txt`); ""rule": "BR-CO-16"" (`film/research/session.txt`) |
| 0:53 | One PDF carries the data inside. | "all five profiles (MINIMUM, BASIC WL, BASIC, EN 16931, EXTENDED): PDF/A-3 with the CII inside" (`README.md`); "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:56 | A form shows what the customer will see. | "**The invoice as your customer sees it** is on the right and changes as you type" (`README.md`) |
| 0:59 | It can even run as one file, offline. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 1:02 | Sending is a rehearsal until you connect a channel. | "Without a real channel it is a rehearsal, and the button says so." (`README.md`) |
| 1:06 | It has not sent over real Peppol. | "Only a sandbox ships." (`README.md`) |
| 1:10 | But 415 tests hold it to the official validators. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself:" (`README.md`) |
| 1:16 | Lea writes the lines, never the total. | ""taxInclusive":"2468.56"" (`film/research/session.txt`) |

## What it does not do
- It does not send over the real Peppol network; only a sandbox ships (`README.md`)
- It has no connection to a French accredited platform and no French-specific rules (`README.md`)
- The Romanian and Polish clients have not talked to the real services (`README.md`)

## The look
A carbonless invoice pad: a stack of thin sheets glued at the top edge, a perforation line just below the glue, a stiff grey back board, the top sheet lifting slightly at its bottom right corner, the edges of the coloured copies showing as thin stripes on the side.
What is written once appears on every sheet; red-orange marks only what does not add up.
Materials: carbonless copy paper in white, pink, yellow and blue, white bond paper, a near-black green desk blotter, walnut. Fonts: Rokkitt, Hanken Grotesk, IBM Plex Mono. Music in F major, 96 beats a minute, played by felt, marimba.

## The scenes
- 0:00 **pad** (open): A walnut desk at night under one lamp, seen from near: the closed carbonless invoice pad at rest, a pencil beside it. The camera comes a little nearer.
- 0:06 **slip** (break): The same desk, close on the top sheet of the pad: Lea Peeters writes two lines of a bill for the brewery, the net and VAT, then types the amount to pay. The last two digits of the total land in the wrong order: 2,486.56.
- 0:18 **name** (name): The pad from a little further, the top sheet clean again, the name of the project pressed on it. The name appears on the sheet.
- 0:23 **fan** (turn): The pad on the desk. Two lines are written on the top sheet, the total prints by itself, then the sheets under it fan out: white, pink, yellow, blue, each headed with a format and its country. One sheet becomes six.
- 0:41 **refuse** (part): Beside the pad lies the printed screen of the Studio checking a received file, very near: 1 problem found, Amount to pay. The camera goes to the red finding and reads it.
- 0:53 **whole** (whole): On the same desk, in a row next to the pad, the same invoice: the PDF page with its data slip, the Studio screen with the form, the pad alone with no cable, a top sheet torn off into a tray marked REHEARSAL. The camera travels along the row; the sheet tears off and drops into the tray.
- 1:06 **checked** (proof): The six coloured sheets lie in two rows. A stamp lands on each and says who checked: CEN and Peppol rules, KoSIT, Mustang, the Croatian Tax Administration, ANAF, the Polish Ministry schema. Six stamps, one after another.
- 1:16 **rest** (return): The first picture again: the pad closed at rest, the pencil beside it, the top sheet now says 2,468.56. Then the name large, one line, the address. The pad closes and the name comes up.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- Lea at Atelier Lumière needs to get paid by the brewery, and a total eighteen euros off stands in the way, because the amount to pay in the file does not equal the lines
- A Cologne joiner needs to send a bill two days before the new year, and the new formats stand in the way, because the engine adds the lines and writes the format the law asks for
- A clerk with a customer on the phone needs to say the right amount, and a wrong total stands in the way, because only the sum of the lines is trusted
- The invoice is a paper fan, because both are one sheet whose folds each show a face, and every face comes from the same added lines
- The check is a plumb line, because both hang from what is really there and show whether what was built agrees, and the engine hangs the total from the lines
- The engine is a railway signaller, because both let through only what is in order, and the total must equal the lines
- The engine is a pharmacy with labelled drawers, because both take one prescription and dispense exactly what adds up, each in its own drawer
- The check is a railway safety poster, because both show the one wrong move and the right one, and here the wrong move is typing the total

## Weak places that are left
- rest: The end of the address touched the pad.
- fan: Small identifier lines on the sheets are faint.
- checked: Stamps are small.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
