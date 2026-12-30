# Why this film looks the way it does

**Eighteen euros**, 85 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
A shop owner paying a supplier on Friday evening is stopped by two swapped digits, because both the owner and the bank take the printed total as true and nobody adds the lines again

- a supplier invoice on a desk: the received e-invoice
- the big printed total 2486.56: what the file claims
- an adding tape printing the lines: the totals worked out again
- the screen with 1 problem found: the check a file page
- the payment about to be made: what is at stake

The rule for the eye: what the file says is ink black; what the lines make is printed tape in green
Where the comparison ends: a real program does not use paper tape

## The rule it shows
no total is taken on trust: the lines are added up again, and a stated total that differs is named with the official rule number See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Friday evening. One invoice left. |  |
| 0:05 | It says 2,486.56. | "same file, amount edited: 2486.56 lines add up to 2468.56 difference 18.00" (`film/research/run.txt`) |
| 0:09 | So that is what you pay. |  |
| 0:12 | The lines were never added up. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:15 | But eu-einvoice adds it up again. |  |
| 0:20 | One simple invoice goes in. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:22 | Out come six national formats. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:25 | It checks the ones you receive. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:28 | It has a studio in the browser. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:30 | It does the sums exactly. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:32 | Official rules test it. | "The test suite (415 tests) checks generated invoices against the official artefacts" (`README.md`) |
| 0:35 | And it is free. | "MIT. Third-party components are listed in" (`README.md`) |
| 0:37 | So it ignores the printed total. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:40 | It works out every line, with VAT. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:44 | To the exact cent. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:48 | But look. Two digits, swapped. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:51 | Eighteen euros that were never owed. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:55 | So here is the real screen. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:58 | It shows the invoice, and what is wrong. | "**Every rule is checked while you type.**" (`README.md`) |
| 1:02 | With the official rule number. | "same file, amount edited: 2486.56 lines add up to 2468.56 difference 18.00" (`film/research/run.txt`) |
| 1:08 | Writing your own? Rules are checked as you type. | "**Every rule is checked while you type.**" (`README.md`) |
| 1:12 | Sending over Peppol needs a certified partner. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:18 | Add it up before you pay it. |  |

## What it does not do
- It does not send on the real Peppol network: that needs a certified Access Point (`README.md`)
- The Romanian and Polish clients have not talked to the real tax services yet (`README.md`)
- Spain's Verifactu and Italy's FatturaPA are later phases, not covered (`README.md`)

## The look
an adding tape, 9 cm wide, curling up off the desk from a small brass-and-steel adding machine; its paper is thin, its edge torn, its end curls
what the file says is printed in black; what the lines make is printed in green on the tape
Materials: white bond paper with a fold in it, black printer ink, green ribbon ink on a narrow tape, dark blue desk linoleum, brass. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next, DM Mono. Music in D dorian, 96 beats a minute, played by kalimba, strings.

## The scenes
- 0:00 **friday** (open): A dark blue desk under an evening lamp. A printed invoice lies on it, its total large in black: 2,486.56. A pen and a payment slip wait beside it. The lamp light settles on the total.
- 0:05 **paid** (break): The payment slip beside the invoice. The number on the invoice is copied onto the slip, digit by digit, then a rubber stamp says PAID. The wrong amount becomes a payment.
- 0:15 **name** (name): The same desk before the payment. A small adding machine stands by the invoice and its narrow tape starts to come out, printed in green. The tape starts to move.
- 0:20 **whole** (whole): The tape from the machine runs to six envelopes laid in a fan, each labelled with its country format. Then one envelope comes back to the machine and is checked. A small screen stands behind; a box of 415 ticks by the lamp. One invoice becomes six, one comes back.
- 0:37 **lines** (part): Close on the tape. It prints the two invoice lines and their VAT in green, one by one, and draws the sum. Each line lands on the tape and the sum grows.
- 0:47 **swap** (turn): The black total 2,486.56 on the invoice and the green 2,468.56 on the tape, side by side and huge. The 8 and the 6 change places. Two digits trade places and the two numbers match, then part again.
- 0:55 **screen** (proof): A lit screen on the desk shows the real Check a file page. The camera comes close to the panel: 1 problem found, amount to pay, BR-CO-16. The camera moves from the whole page to the finding.
- 1:07 **write** (proof): The same screen shows the Studio writing an invoice: the form, the finished invoice, and the green line Every rule passes. The camera goes to the green line.
- 1:17 **last** (return): The first desk again. The payment slip now reads 2,468.56 in green, the tape lies beside the invoice. The name is large above, with the address. The slip holds the right number.

## Ideas that lost
- A till roll is the invoice, because both print each line and then a sum that only the lines can make
- The invoice itself is an adding tape, because both lay the lines out and add the total up again instead of trusting it
- A supplier with a customer on the phone needs to say why an invoice was refused, because both the customer only says wrong and the file only gives a code
- The XML file is the invoice taken apart, because both show each number the lines make next to the one that was written
- A sewing pattern is the invoice format, because both take no stated total on trust and add the lines up again
- The check is a silent film with title cards, because both take no stated total on trust and add the lines up again
- The engine is a paper mill, because both break a sheet into its lines and add the total up again before it leaves
- A new bookkeeper on the first day needs to know whether a received invoice is right, because both nobody has shown them the rules and the file itself is unreadable code

## Weak places that are left
- whole: a list: small envelopes and a tests card
- write: a second proof that adds less than the first
- screen: the whole page is only readable once the finding comes forward

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
