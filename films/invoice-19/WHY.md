# Why this film looks the way it does

**The lines do the sum**, 83 seconds, 16:9. The product is eu-einvoice: https://keerthivasan-venkitajalam.github.io/eu-einvoice/

## The idea
A bookkeeper on the last evening of the year is an adding machine's last user, because both are only right when the total is what the lines add up to, not what somebody wrote.

- a supplier invoice on the desk: the received file
- the figure written at its foot, 2486.56: the stated amount due
- a long strip of adding-machine tape: the engine adding the lines again
- the last printed line of the tape, 2468.56: the computed payable
- six sheets rising from one: one JSON invoice in six formats

The picture to remember: The printed lines lift off the invoice, fall through the tape and one by one add up to a different number than the one at the foot; the wrong figure is struck through.
The rule for the eye: Only the tape may state a total.
Where the comparison ends: An adding tape does not know tax rules or XML.

## The rule it shows
The engine does the sums itself: a total is whatever the lines add up to, to the cent. See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lotte keeps the books for a brewery. |  |
| 0:03 | From January, bigger German firms must send e-invoices. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`) |
| 0:07 | Tonight, one last invoice is waiting. |  |
| 0:10 | It looks tidy, so she would pay it. |  |
| 0:13 | It asks eighteen euros too much. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:16 | But eu-einvoice adds every line itself. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:21 | Watch the lines, not the foot. |  |
| 0:27 | They add up to another number. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/run.txt`) |
| 0:31 | Her own invoices get summed too, in any format. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`); "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:35 | Lotte drops the file into a web page. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:38 | It tells her why, in plain words. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/run.txt`) |
| 0:44 | When the brewery bills, one invoice becomes them all. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:48 | Peppol, XRechnung, Factur-X, and Croatia, Romania and Poland. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:53 | The page checks as she types, even with no network. | "**Every rule is checked while you type.**" (`README.md`); "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`); "**The invoice as your customer sees it** is on the right and changes as you type" (`README.md`) |
| 1:00 | Sending on the real Peppol network needs a certified partner. | "That requires a certified Access Point" (`README.md`) |
| 1:05 | But 415 tests hold it to the official files. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:11 | Lotte pays what the lines say. |  |
| 1:14 | Never trust a total. Add it up. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network; that needs a certified Access Point (`README.md`)
- French profile rules are not implemented (`README.md`)
- The Romanian and Polish clients have not talked to the real services (`README.md`)

## The look
A desk adding machine of painted steel with a paper roll on top; its white tape, 8 cm wide, hangs over the front edge in a slight curl, printed in black with one red line.
Only the tape may state a total: what the tape prints is right, what was merely written is struck in red.
Materials: adding-machine paper, painted steel, oak desk, green felt blotter. Fonts: Archivo, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **eve** (open): The oak desk with a green blotter under a lamp: a desk calendar showing 31 December, the supplier invoice lying flat, the steel adding machine with its white tape at rest. The calendar leaf turns over to 1 January.
- 0:07 **foot** (break): The same desk, camera close over the foot of the invoice where 2486.56 is written large; a payment slip pen beside it. The camera closes on the written total until it fills the frame.
- 0:16 **name** (name): The same desk, the invoice moves under the adding machine, whose tape starts to feed. The invoice slides to the machine.
- 0:21 **sum** (turn): The same desk: the printed lines lift off the invoice as grains, fall into the adding tape, and the tape prints each and then its own total 2468.56; the written 2486.56 on the invoice is struck in red. The lines become the tape, and the written total is struck out.
- 0:35 **screen** (proof): A tablet standing on the same desk, showing the real Invoice Studio: the received file and the problem panel, then close on the sentence about 2486.56 and 2468.56. The camera moves from the whole screen to the problem sentence.
- 0:43 **six** (whole): The same desk: one invoice sheet falls into light and comes back as six sheets of the same paper, one per format, each with real lines of its file. One invoice becomes six sheets.
- 1:00 **trust** (proof): The six sheets stand in a row on the desk; a thread of light runs along them and ticks each one. Each sheet gets its tick.
- 1:11 **end** (return): The desk again with the struck figure and the tape at 2,468.56, the calendar at 1 January; then the project icon gathers out of light, the name, one line, the address. The desk gives way to the logo gathered from light.

## Ideas that lost
- A shopkeeper on a Friday evening is a cashier with a drawer that must balance, because both must find the figure that does not add up before going home.
- An invoice for the EU is a passport, because both take a total only as what the lines add up to.
- A bookkeeper of twenty years is a proofreader by habit, because both skim the total they have seen a thousand times.
- The Factur-X PDF is a sealed envelope, because both carry the data inside whose lines add up to the figure outside.
- A received invoice is a zip fastener, because both close only when every tooth, like every line, adds up to the next.
- A trainee on the first day is a clerk asked for six countries' invoices, because both must get every total to be what the lines add up to.
- The XML the engine writes is a recipe card, because both state the parts and only then the sum.
- A JSON invoice in a foundry is molten metal, because both fill each mould only with what the lines add up to.

## Weak places that are left
- trust: Cards are half empty until the ticks.
- six: The adding machine is absent and the closing row has tiny text.
- screen: The one problem sentence is the smallest text that matters.

## Let through
- screen: studio-problem.png is a picture of a whole window: its letters are about 11 pixels high here. Reason: studio-problem.png is not a whole window: it is a 3x capture of the one problem panel only (478 by 221 CSS pixels saved as 1434 by 663), so its letters are three times what the measure assumes; the sentence is readable on the full frame.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
