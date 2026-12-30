# Why this film looks the way it does

**Add it up again**, 93 seconds, 16:9. The product is eu-einvoice: keerthivasan-venkitajalam.github.io/eu-einvoice

## The idea
Somebody who trusts what is written needs to pay the right amount, because the file states 2486.56 and only the lines, added again, say 2468.56.

- the invoice page: the one JSON invoice
- each line amount: an invoice line
- the sum rising from the lines: computeTotals
- the red ring: rule BR-CO-16
- six copies of the page: the six formats

The picture to remember: two digits, 8 and 6, trade places in a huge total as the lines above it are added again, then that one corrected page fans out into six country files
The rule for the eye: a figure the engine added itself is solid black; a figure only claimed is grey
Where the comparison ends: real files are XML, not pages

## The rule it shows
it adds the lines up again and does not believe the total the file states See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | In Belgium, business invoices already travel as files. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:04 | A brewery has just received one. |  |
| 0:07 | The bookkeeper looks at the bottom line. |  |
| 0:10 | It is printed, so it looks settled. |  |
| 0:13 | So they pay eighteen euros too much. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:18 | eu-einvoice writes e-invoices, and checks them. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`); "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:22 | Same file, before anyone pays. |  |
| 0:29 | Two digits had changed places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:32 | You write one simple kind of invoice. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:38 | And out comes the file each country asks for. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:45 | This is the real screen for received files. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:48 | It shows the invoice, and what is wrong with it. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:52 | Type a mistake and it tells you at once. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:58 | The page beside the form follows every key. | "**The invoice as your customer sees it** is on the right and changes as you type" (`README.md`) |
| 1:03 | It even works as one file with no network. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 1:08 | Sending is only a rehearsal until you connect a certified access point. | "That requires a certified Access Point" (`README.md`) |
| 1:15 | 415 tests check the files it writes. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:19 | They use the official rules, not only its own. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:22 | Now the brewery pays what it owes. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 1:25 | And its own invoices go out as files too. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network: that needs a certified Access Point, only a sandbox ships (`README.md`)
- The ANAF and KSeF clients have not talked to the real services (`README.md`)
- French platform connection and French rules are not implemented (`README.md`)

## The look
One A4 invoice sheet, white, with a soft shadow and a slightly lifted lower right corner; its two line amounts and the large total at the foot.
A figure the engine added itself is solid black; a figure only claimed by a file is grey. Red rings what is wrong, green marks what passed.
Materials: white invoice sheet, black printed figures, one red ring, bottle-green ledger ground. Fonts: Archivo, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by felt, marimba.

## The scenes
- 0:00 **date** (open): On a bottle-green ground a very large date, 1 January 2027. A white invoice sheet from Atelier Lumière slides in beside it, its total 2486.56 printed large in grey. The invoice arrives under the date.
- 0:07 **pay** (break): The same invoice, large. The camera goes close to the total 2486.56 in grey. A PAID stamp comes down on it. The wrong total is stamped paid.
- 0:17 **name** (name): The stamp is gone. The same sheet stands clean and upright; the name eu-einvoice is large beside it. The name appears beside the sheet.
- 0:22 **sum** (proof): The same moment again. The two line amounts 1900.00 and 159.96 and the two VAT amounts 399.00 and 9.60 lift off the sheet and stack into a sum. The sum lands on 2468.56 in solid black beside the grey 2486.56. The digits 8 and 6 trade places. A red ring and BR-CO-16 mark the grey one. The lines add themselves and the digits 6 and 8 swap.
- 0:32 **fan** (turn): The corrected sheet in the middle. It fans out into six white files, one behind another then side by side, each labelled Peppol, XRechnung, Factur-X, eRačun, CIUS-RO, KSeF, each with its own real content. One sheet becomes six files.
- 0:45 **real** (proof): The real screenshot of Check a file, large; the camera goes close to the box: 1 problem found, amount to pay. The camera moves in on the problem box.
- 0:52 **whole** (whole): The invoice sheet stays the hero, four moments one after the other, each filling the picture: a field is mistyped and a red mark appears on it at once, then turns green; the sheet stands beside its form and follows each key; the sheet with a cut network wire, still working; the sheet travels along a line to a gate marked sandbox. The sheet is corrected as typed, follows the form, loses its wire, then travels to the gate.
- 1:15 **tests** (proof): A stack of the real result files; checks land on them one after another, each naming who checked: OASIS schema, CEN rules, OpenPeppol, KoSIT, Mustang. A large 415. Each checker marks the files green.
- 1:22 **end** (return): The first sheet again, total now solid black 2468.56 with a green mark. Then it gives way to the name eu-einvoice set large as the header of an invoice, one line, the address. The grey total is now black and passed; the name takes the page.

## Ideas that lost
- Somebody who has added invoices by hand for twenty years needs a second pair of eyes, because a swapped digit looks exactly like a right one.
- The engine is a paper mill, because both work the lines into sheets and add the total up again before it leaves.
- One invoice is a folded sheet with six faces, because both show lines and a total that must add up again on every face.
- The invoice is a star chart, because both let a reader add the lines up again instead of believing the total.
- Somebody who reads it on an old phone needs to know a received file is right, because the XML shows nothing a person can check.
- A person on their first day needs to send an invoice the law accepts, because every country asks for its own file and they know none of them.
- A file is cargo at a ferry landing, because both are let through only after the lines add up again, not the total the file states.
- The engine is a glassblower, because both make many vessels from one gather and reject the one that does not ring true.

## Weak places that are left
- fan: the six cards carry names rather than the files themselves
- tests: rows of names are read rather than seen
- name: the same sheet again beside words

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
