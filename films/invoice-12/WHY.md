# Why this film looks the way it does

**The lines add up**, 83 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
A small maker needs to be paid and cannot, because the customer only takes a file whose total the machine can add up from the lines of the invoice, with every rule checked

- an invoice as PDF: what the maker always sent
- a rejection note: the new rule
- the lines of the invoice: the input
- the XML invoice: what arrives

The picture to remember: the lines of an invoice jump out of the page and stand in a column that adds itself to a different number than the one printed
The rule for the eye: a total is only black once the lines reach it
Where the comparison ends: she does not send on the real network herself

## The rule it shows
the engine works out every total itself and checks the business rules of the format asked for See `src/calc.ts:45`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | In Belgium, a PDF no longer counts. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:03 | More countries move on the first of January. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`); "From [1 January 2027](https://ksef.podatki.gov.pl/etapy-wdrozenia-ksef/) also for the smallest firms" (`README.md`); "Domestic invoices over Peppol [from 1 January 2027]" (`README.md`) |
| 0:07 | She typed the totals and sent a PDF. |  |
| 0:10 | Her customer wants data, not a picture of it, | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:14 | so it comes back, and the rent waits. |  |
| 0:18 | eu-einvoice turns those lines into the file. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:22 | She writes the lines once. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:25 | It works out every total itself, | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:31 | and the file passes its rules. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:35 | Now change that file to ask for more. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/tampered.txt`) |
| 0:39 | Its lines never reach that number, | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/tampered.txt`) |
| 0:42 | so it gets caught before anyone pays. |  |
| 0:45 | And it writes other countries’ files too, | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`); "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:49 | whichever the buyer’s country asks for. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`); "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:53 | It will not send on the real Peppol network yet. | "Only a sandbox ships." (`README.md`) |
| 0:57 | This is the Studio, checking as you type. | "**Every rule is checked while you type.**" (`README.md`) |
| 1:02 | It even runs as one file, with no server. | "the same Studio with the engine compiled into the page" (`README.md`) |
| 1:08 | 415 tests hold its files to the official rules. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:14 | Same lines, and now the file checks out. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 1:18 | eu-einvoice. |  |

## What it does not do
- It does not send on the real Peppol network; only a sandbox ships (`README.md`)
- France's platform connection and French rules are not implemented (`README.md`)

## The look
One A4 invoice at its true proportions, the one the maker sends: a ruled table of two lines, a large total bottom right, a slightly curled lower corner and a soft shadow, a faint fold across the middle
a total is only printed black once the lines have reached it; a claimed total that the lines do not reach stands red
Materials: white invoice paper, black and grey ink, a dark desk blue. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **open** (open): A calendar leaf reading 1 January 2027 lies over one A4 invoice on a dark desk blue. The leaf drops onto the invoice.
- 0:07 **break** (break): Her invoice with typed totals is sent off, and comes back with a red note saying a PDF is not an e-invoice. The amount stays unpaid. The invoice goes out and returns with a red rejection.
- 0:17 **name** (name): The same two invoice lines, now as a short block of data, under the name eu-einvoice. The lines become data.
- 0:22 **turn** (turn): The two invoice lines jump out of the page into a column and add themselves with VAT to 2468.56; the finished XML file takes that figure and turns green. Lines become a column that becomes a checked file.
- 0:35 **part** (part): The same invoice, received with its amount due changed by hand, claims 2486.56. Its lines rise into the same column and reach 2468.56. The two swapped digits turn red and fall off. The claimed total is replaced by the counted one.
- 0:45 **whole** (whole): One block of data in the middle; six documents come out of it one after another, each with its country, its real first element, number and total. One becomes six.
- 0:57 **studio** (proof): The real Invoice Studio screen, large, then close on the line saying every rule passes, then the real check of a received file. From writing an invoice to checking one.
- 1:07 **trust** (proof): The output files in a row, each gets a green check beside the name of the official rule set. Checks go over the files one by one.
- 1:13 **return** (return): The calendar leaf again, her invoice now stamped green and accepted, then the logo, the name eu-einvoice, one line and the address. The red note is gone, the invoice is green.

## Ideas that lost
- The engine is a print shop, because one set type block is checked against the rules of the format and pulled into every edition, with the total added by the press itself
- A bookkeeper who opens the mail needs to pay the right amount, because two swapped digits hide in a file nobody can read
- The engine is a customs officer who repacks, because both open every parcel and count the contents before stamping it for a border
- One invoice file is white light and the engine is a prism, because both split one thing into every colour a reader needs while the sum inside stays the same
- A new clerk on the first day needs to invoice three countries, because each country wants a different file for the same sale
- The finished e-invoice is a page with a page of data behind it, because both are written from one total the engine works out itself and checks by the rules of the format
- The invoice is a tray in a bakery window, because both price each item and add the ticket from what is really there
- The engine is a tapestry loom, because both take one thread of data and weave it into whichever pattern the country asks for

## Weak places that are left
- studio: The screenshot text is small
- break: A short moment with the invoice gone and an empty screen
- whole: The six cards carry identifiers a stranger cannot read

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
