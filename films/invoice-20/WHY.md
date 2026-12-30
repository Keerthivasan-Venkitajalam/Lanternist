# Why this film looks the way it does

**Add it up again**, 90 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
A bookkeeper about to pay a design studio is like a shopper checking a long receipt, because both trust the last number until someone recounts the lines.

- the printed invoice: the received CII file
- the two invoice lines: the data the totals come from
- the till roll feeding out: the engine recounting
- the torn-off total: the stated amount that is wrong

The picture to remember: The two amounts stand one above the other and the 8 and the 6 cross over while 18 euros drops out between them
The rule for the eye: Only what was recounted is printed in black; what was merely claimed is grey
Where the comparison ends: A till does not know laws of countries

## The rule it shows
nobody's total is taken on trust: every total is worked out again from the lines, to the cent See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea does the books for a brewery in Gent. |  |
| 0:03 | Since January, Belgian invoices must arrive as data. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:08 | A design studio sends Lea its invoice. |  |
| 0:11 | It asks for 2486.56 euros. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:15 | It looks fine, so Lea gets ready to pay. |  |
| 0:20 | So eu-einvoice adds the lines up again. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:25 | The workshop, the books, then the tax. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:33 | A pair of digits had swapped places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:36 | Written from these lines, it is valid Peppol. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:40 | Drop the file in, and it says what is wrong. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`); "Each is written in plain words, links to its field, and shows the official rule number" (`README.md`) |
| 0:48 | Writing one, you type lines and never a total. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:51 | It works from one file, with no network. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 0:55 | One plain invoice goes in. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:58 | Out comes the format each country asks for. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 1:02 | Germany, France, Croatia, Romania, Poland, and Peppol. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 1:06 | For France and Germany, a PDF with data inside. | "PDF/A-3 with the CII inside" (`README.md`) |
| 1:10 | It cannot send over Peppol by itself. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:14 | But 415 tests check it against the official rules. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:20 | Lea pays 2468.56, not a cent more. | ""payable":"2468.56"" (`film/research/totals.txt`) |
| 1:26 | Every total gets added up again. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network by itself: that takes a certified Access Point (`README.md`)
- The Romanian and Polish clients have not talked to the real services (`README.md`)
- French invoices still travel through an accredited platform (`README.md`)

## The look
A long till roll of thermal paper, 8 cm wide, curling where it leaves the printer, its edge torn in small teeth, the print slightly uneven
Only what was recounted is printed in black; what was merely claimed is grey; what is wrong is red
Materials: thermal paper, dark counter wood, black and red printing ribbon. Fonts: Oswald, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, glass.

## The scenes
- 0:00 **open** (open): A dark wooden counter under one lamp. A small till printer, a short end of thermal paper hanging out of it, at rest. The paper feeds out a little and prints the head of the invoice.
- 0:07 **claim** (break): The same till roll, nearer. The two lines of the received invoice, then TO PAY 2486.56 printed large in faded grey. The claimed total prints and stands there, looking fine.
- 0:20 **name** (name): The roll and the printer; the name printed on the paper below the grey total. The name prints.
- 0:25 **turn** (proof): The same roll, near. Each line prints again in black with its VAT, and a sum 2468.56 lands in black under the grey 2486.56. The 8 and the 6 cross over in red, and 18.00 drops out from between the two amounts. The wrong total is struck and torn off; the recounted one stays.
- 0:40 **screen** (proof): A tablet lies on the counter beside the torn roll, showing the real Check a file page with the problem found. The camera goes close to the problem panel. The camera moves from the whole screen to the sentence.
- 0:47 **work** (part): The same tablet: the form with the price of the books missing and the rule asking for it; then the price typed, 2468.56 and every rule passes. The second picture replaces the first: the price is typed and the total appears.
- 0:55 **whole** (whole): Six strips, one per format, each with its real identifier and the countries it is for. One strip becomes six.
- 1:10 **trust** (proof): Six format strips; a stamp lands on each, saying it is tested and by whose rules. Stamps land one after another.
- 1:20 **return** (return): The first picture again: the counter, lamp and till roll at rest, now ending in 2468.56 in black with a green check. Beside it the name, one line and the address. The last strip settles.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- Somebody with a deadline tonight is like a traveller at a closing counter, because both must get the form the other side accepts.
- A small shop on a Friday evening is like a baker counting the till, because both cannot go home until the sum is right.
- Somebody who has done it by hand for twenty years is like a proofreader, because both believe their eye until digits swap.
- An invoice is a page of a chemistry-set manual, because both accept a result only when the measured amounts add up, with every total worked out again from the lines.
- The validator is a sieve, because both let through only what has the right shape, with every total worked out again from the lines.
- The recount is a plumb line, because both hang their own truth beside what was built by others, with every total worked out again from the lines.
- The engine is a cloakroom, because both hand back exactly what the ticket adds up to, not what the guest claims, with every total worked out again from the lines.
- The engine is a railway signaller, because both change no signal until their own count of the train is right, with every total worked out again from the lines.

## Weak places that are left
- whole: the identifiers on the strips are too small for a phone
- work: the real screen is pale and passes quickly
- screen: the whole tablet is unreadable until the panel lifts

## Let through
- trust: The object of the film (the invoice printed on a till roll) is not in the main scene. Reason: This is the proof scene, where the card for the script says the hero need not play; what lies here are the six strips that came off the till roll in the scene before. Keeping the printer in put it under the headline.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
