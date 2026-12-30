# Why this film looks the way it does

**Count before you pay**, 85 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
The invoice is a sheet that is counted again line by line, because both add the lines again and never trust a total

- the printed invoice: the received file
- each line lifting off the sheet: the engine reading a line
- a second column of figures growing beside it: the recomputed total
- a red ring round two digits: rule BR-CO-16

The rule for the eye: Only what has been added again turns solid black
Where the comparison ends: A real engine does not lift lines, it parses XML

## The rule it shows
It never trusts a total: it adds the lines again with exact decimals and applies the rules See `src/app.ts:311`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | An invoice arrives. It looks fine. |  |
| 0:05 | But add up its own lines. |  |
| 0:10 | Eighteen euros appear from nowhere. | "rule BR-CO-16 reports that the file says 2486.56 while its lines add up to 2468.56" (`README.md`) |
| 0:12 | This is eu-einvoice. It counts again. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:17 | Give it one plain invoice. | "Clients send one simple JSON invoice; the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:20 | It writes six national formats. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:23 | It checks the ones you receive. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:26 | It flags mistakes while you type. | "**Every rule is checked while you type.** Empty fields are listed as "to fill in", mistakes as "to correct"." (`README.md`) |
| 0:29 | Its studio can run offline. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 0:32 | Germany starts issuing in January 2027. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`) |
| 0:40 | French platform rules are not included. | "so neither was implemented" (`README.md`) |
| 0:45 | It adds every line by itself. | "// Exact decimal arithmetic for invoice amounts." (`src/decimal.ts`) |
| 0:49 | Two digits had changed places. | "rule BR-CO-16 reports that the file says 2486.56 while its lines add up to 2468.56" (`README.md`) |
| 0:52 | Its arithmetic gets checked too. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 0:55 | Four hundred fifteen tests, against official rules. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:00 | This is the real thing. |  |
| 1:03 | Drop in a file. It reads it. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 1:06 | And it says which number is wrong. | "message: `The file says ${formatCents(stated)}, but its lines add up to ${formatCents(computed)}.`," (`src/app.ts`) |
| 1:10 | Or write your own, in a form. | "**Every rule is checked while you type.** Empty fields are listed as "to fill in", mistakes as "to correct"." (`README.md`) |
| 1:13 | Sending on Peppol needs a certified provider. | "That requires a certified Access Point" (`README.md`) |
| 1:18 | Count before you pay. |  |

## What it does not do
- It does not send on the real Peppol network by itself; you plug in a certified Access Point (`README.md`)
- The Romanian and Polish clients have never talked to the real services (`README.md`)
- French platform connection and French-specific rules are not implemented (`README.md`)

## The look
One A4 invoice on real bond paper, lying on a sheet of green-bar accounting paper. It was folded in three for an envelope, so two soft creases cross it, one corner is lifted and it sits a degree off straight.
Only what has been added again turns solid ink; red pencil touches only the figure that does not add up.
Materials: bond paper, green-bar accounting paper, blue-black ink, red pencil. Fonts: Archivo, Inter, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **arrives** (open): An A4 invoice on green-bar accounting paper, seen from above, its total 2,486.56 large at the foot. The sheet slides in and settles; the eye is led to the total.
- 0:05 **recount** (break): The four amounts lift off the sheet one by one into a column beside it, a rule is drawn, the sum 2,468.56 appears under them and the printed total gets a red pencil ring. The column grows; the sum lands on another number than the sheet says.
- 0:12 **name** (name): The sheet and its column move left; the name eu-einvoice is typed large on the green-bar paper. The name arrives.
- 0:17 **whole** (whole): A short slip of JSON on the left feeds the sheet; the sheet fans into six national editions; a stranger's sheet is laid on top and counted; one field is underlined in red; a stack of proofs and a closing envelope. One by one the sheet does each job while its label is printed.
- 0:32 **formats** (part): Six sheets, each headed with its format name, arrive one by one with a green tick. The six sheets are stamped one after another.
- 0:40 **limits** (limits): The invoice moves towards a closed grey folder marked France platform and stops in front of it. The sheet stops at the closed folder.
- 0:45 **ring** (part): Very close on the two totals, one above the other: the file says 2,486.56, the lines say 2,468.56. The 8 and 6 are ringed in red and trade places. The two ringed digits swap, and the rule number BR-CO-16 is typed beside them.
- 0:52 **proofs** (part): A stack of proof sheets grows beside the invoice, a counter runs up to 415, each sheet gets a small green tick. The stack grows to 415.
- 1:00 **checkproof** (proof): The real screenshot of Check a file, first whole, then close on 1 problem found: the file says 2486.56 but its lines add up to 2468.56. The view goes close to the finding and a red pencil underlines it.
- 1:10 **studioproof** (proof): The real screenshot of the studio: form on the left, finished invoice on the right, then close on Every rule passes. The view goes close to the green line.
- 1:17 **return** (return): The same sheet on green-bar paper, now every line in solid ink and the total 2,468.56; the name, one line and the address beside it. The total is struck and rewritten as 2,468.56.

## Ideas that lost
- A validator is a typesetter's proofreader, because both add the lines again and never trust a total
- A recount is a quarry weighbridge, because both add the lines again and never trust a total
- The e-invoice file is a tree of lines that the engine opens up, because both add the lines again and never trust a total
- An invoice check is a brass balance, because both add the lines again and never trust a total
- An invoice engine is a piano tuner, because both add the lines again and never trust a total
- An invoice engine is a cookery film, because both add the lines again and never trust a total
- One JSON invoice is a letter at a postal sorter's frame, because both add the lines again and never trust a total
- A recount is a plumb line, because both add the lines again and never trust a total

## Weak places that are left
- formats: Visually close to the six sheets of the whole scene.
- proofs: A stack says many tests, not what they check.
- whole: Five jobs in fifteen seconds go by fast without a voice.

## Let through
- script: No sentence in the limits scene names a limit from facts.json. Reason: Two sentences already carry limit ids from facts.json: 'French platform rules are not included.' (france, scene formats) and 'Sending on Peppol needs a certified provider.' (peppolnet, scene studioproof). The limits are said aloud inside working scenes, as the card asks, so there is no separate limits scene.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
