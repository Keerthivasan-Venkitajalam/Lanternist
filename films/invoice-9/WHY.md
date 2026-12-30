# Why this film looks the way it does

**Behind the page**, 80 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
Lea needs to send an invoice their customer may legally require from 1 January, because both a plain PDF and an e-invoice look the same but only one has the lines inside as data.

- a PDF page: the invoice a person reads
- the XML slid out from behind the page: the invoice a machine reads
- a line of the table lighting in both: the same fact in two forms
- the total computed under the column: no total is typed

The rule for the eye: Whatever a machine can read stands behind the page in blue; a plain PDF has no blue behind it.
Where the comparison ends: A real XML is not a second sheet of paper.

## The rule it shows
The total written in the file is never taken on trust: every line is added up again See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea sends an invoice as a PDF. |  |
| 0:03 | It looks perfectly fine. |  |
| 0:06 | Her customer in Gent opens it. |  |
| 0:09 | Their software looks for the lines, and finds a page, not data. |  |
| 0:13 | In Belgium, that stopped counting on 1 January 2026. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`); "paper and plain PDF still allowed until 31 December 2026" (`README.md`) |
| 0:18 | So eu-einvoice writes what a machine reads. |  |
| 0:23 | The same invoice goes in as plain data. |  |
| 0:26 | No total in it: the engine adds up every line. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:31 | Out comes a Peppol invoice, line for line. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:38 | But a file can arrive saying anything. |  |
| 0:41 | This one asks for 2486.56. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:45 | Its lines add up to 2468.56, so it is refused. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/check.txt`) |
| 0:51 | And typing by hand, every rule is checked. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:58 | One invoice, from Brussels to Warsaw. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 1:01 | It reads what comes back, and adds it up. | "UBL, CII or a Factur-X / ZUGFeRD PDF → JSON, rules and recomputed totals" (`README.md`); "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 1:04 | A PDF with the data inside. | "Factur-X / ZUGFeRD PDF: a designed A4 invoice in Inter, PDF/A-3b, with `factur-x.xml` attached." (`README.md`) |
| 1:07 | A studio that checks as you type. | "**Every rule is checked while you type.**" (`README.md`) |
| 1:09 | Real Peppol sending needs a certified access point. | "Only a sandbox ships." (`README.md`) |
| 1:14 | This time, her customer's software can read it. |  |

## What it does not do
- It does not send over the real Peppol network: that needs a certified Access Point, only a sandbox ships (`README.md`)
- It does not sign or send Croatian invoices (`README.md`)
- It is not tax advice (`README.md`)

## The look
One A4 invoice from Atelier Lumière to Brouwerij De Kroon, a single sheet with fine ruled lines and a blue amount-due bar, lying a degree off straight; behind it, offset, a second sheet in blue that holds the same lines as factur-x XML.
Whatever a machine can read stands behind the page in blue; a plain PDF has no blue behind it.
Materials: paper white, ink, one blue. Fonts: Bricolage Grotesque, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 80 beats a minute, played by felt, strings.

## The scenes
- 0:00 **sheet** (open): One ordinary A4 invoice from Atelier Lumière, filling the frame, a degree off straight, the date 28 December 2026 readable. The sheet slides in and settles.
- 0:06 **empty** (break): The same PDF page. It swings aside to show its back: nothing stands behind it. The customer software beside it reads the fields: lines, VAT, total, each stays empty. The page turns and the empty fields are tried one by one.
- 0:18 **name** (name): The same invoice, and from behind it a blue sheet slides out carrying the same lines as XML. The name eu-einvoice beside it. The blue sheet slides out.
- 0:22 **turn** (turn): The real JSON of this invoice on the left goes in; the PDF page in the middle and behind it the real Peppol UBL in blue come out. One line at a time lights in both; no total is in the JSON, the total is summed down the column. Lines light in both sheets one by one and the total is added up.
- 0:37 **check** (part): The real screenshot of the Studio checking a received CII file, large; then close on the panel: 1 problem found, the file says 2486.56, its lines add up to 2468.56. The camera goes in on the problem.
- 0:51 **studio** (proof): The real Studio screenshot with the form on the left and the same finished invoice on the right, going close to the green line: every rule passes. The camera goes to the green line.
- 0:58 **whole** (whole): The one invoice fills the frame five times in turn: fanned into blue format sheets for Peppol, XRechnung, Croatia, Romania, Poland; then a received file sliding in and marked; then a sum walking down its lines; then the Factur-X PDF with factur-x.xml clipped to it; then the Studio form line turning green. A grey Send stamp says sandbox. One picture follows the other, each the same invoice doing one more thing.
- 1:13 **end** (return): The first invoice again, now with the blue sheet behind it; eu-einvoice large, one line, the address. The blue sheet settles behind the page.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- Somebody in accounts needs to pay a supplier and two swapped digits stand in the way, because both the eye and the payment run read the total while the engine adds up the lines.
- A new bookkeeper on their first day needs to send a Belgian and a German invoice and two rulebooks stand in the way, because both want the same facts written differently.
- The engine is a pressure cooker, because both never trust what is written on a sealed lid: every ingredient, like every line, is added up again.
- The engine is a tea blender, because both weigh every ingredient and never trust the label on the tin.
- Sending is a ferry landing, because both never take the written total on trust: tickets and heads are added up again.
- Deadlines are a greenhouse in winter, because both have rows that must be ready on their own date.
- The film is an instruction leaflet, because both show one action per step: every line is added up again.
- The rules are a tapestry, because both never take the hem total on trust: every thread, like every line, is added up again.

## Weak places that are left
- turn: Long, with little movement.
- whole: Country formats are shown only as identifier strings.
- name: The blue sheet comes from the frame edge rather than from behind the invoice.

## Let through
- check at 2.8 s: 43 % of it is full of small detail, most of it middle centre. Reason: none was given

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
