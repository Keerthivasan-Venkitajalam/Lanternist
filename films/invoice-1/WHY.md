# Why this film looks the way it does

**eu-einvoice: the total is never taken on trust**, 90 seconds, 16:9. The product is eu-einvoice: keerthivasan-venkitajalam.github.io/eu-einvoice

## The idea
The invoice is its own sheet of cut paper whose amounts come loose and add themselves at the foot, because both the sheet and the engine make the total out of the lines and nothing else.

- amount strips lifting off the lines: the engine reading each line
- strips stacking into columns: exact decimal addition
- the figure that forms at the foot: the computed amount due
- a pasted label saying another figure: a received total
- a red paper tab on the exact field: the rule number and path

The rule for the eye: Money only moves downward, from lines to foot; anything pasted on from outside is red when it disagrees.
Where the comparison ends: Paper cannot send: the sheet never leaves the table.

## The rule it shows
You send only the lines; it adds them up itself, and if one rule is broken you get the rule number instead of a file. See `src/calc.ts:49`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | An invoice arrives. It asks for money. |  |
| 0:05 | Two lines, one total. Looks fine. | "amount due computed from the lines: 2468.56" (`film/research/run-output.txt`) |
| 0:09 | So the eye jumps to the total. |  |
| 0:13 | eu-einvoice adds it up again. | "Clients send one simple JSON invoice; the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:18 | It takes the lines, one by one. |  |
| 0:21 | Two days. Four design books. | "amount due computed from the lines: 2468.56" (`film/research/run-output.txt`) |
| 0:25 | Then the tax, rate by rate. |  |
| 0:29 | Exact decimals, down to the cent. | "Clients send one simple JSON invoice; the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:33 | Now compare it with the label. |  |
| 0:37 | Same digits. Two have changed places. | "rule BR-CO-16 reports that the file says 2486.56 while its lines add up to 2468.56" (`README.md`) |
| 0:43 | Eighteen euros nobody ordered. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:50 | Making one? You send no total. | "Clients send one simple JSON invoice; the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:53 | Break one rule: no file. | "422 with rule ids if invalid" (`README.md`) |
| 0:58 | This is the real screen. |  |
| 1:01 | It names the figure, and the rule. | "message: `The file says ${formatCents(stated)}, but its lines add up to ${formatCents(computed)}.`," (`src/app.ts`); "Errors carry the rule id, a JSON path and a readable message" (`README.md`) |
| 1:07 | Behind it: four hundred fifteen tests. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:13 | It cannot post to Peppol itself. | "Only a sandbox ships." (`README.md`) |
| 1:16 | Only a pretend post office ships. | "Only a sandbox ships." (`README.md`) |
| 1:19 | Romania and Poland: never tried live. | "The ANAF and KSeF clients have not talked to the real services" (`README.md`) |
| 1:23 | Count the lines, not the label. |  |

## What it does not do
- It does not send on the real Peppol network; only a sandbox ships. (`README.md`)
- The Romanian and Polish clients have never talked to the real services. (`README.md`)
- The official rule files run in the tests, not in the server. (`README.md`)

## The look
One invoice sheet, A4 proportion, heavy bond with a visible cut edge and a soft shadow that lifts at the lower right corner. It has a single fold line across the middle where it was once posted, rows ruled in thin blue-black ink, and a double rule above the foot, which is blank until the amounts arrive. The amount strips are cut slightly out of square.
Money only moves downward, from the lines to the foot; anything pasted on from outside turns red when it disagrees with what arrived from above.
Materials: white bond paper, cut with scissors, blue-black printing ink, pale blue desk blotter, yellow carbonless duplicate paper, red correction paper. Fonts: Archivo, Hanken Grotesk, IBM Plex Mono. Music in G major, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **sheet** (open): A white paper invoice lies on a pale blue blotter: two ruled lines and, at its foot, a pasted label reading To pay 2,486.56. The yellow label is pressed onto the foot.
- 0:05 **trust** (break): The same invoice, closer. Two lines with their amounts above the pasted total. Everything looks tidy. A pencil tick is drawn beside the pasted total, as a hurried reader would.
- 0:12 **name** (name): The invoice slides aside and the name is printed on a fresh slip of paper beside it. The pencil tick is struck through by a red strip.
- 0:17 **lines** (part): The amount of each line is cut free as a strip and hangs above the empty foot: 1,900.00 from two workshop days at 950.00, and 159.96 from four design books at 39.99. The two amount strips lift off their lines and slide down.
- 0:25 **vat** (part): Two narrower strips are cut for the VAT, 399.00 at 21 percent and 9.60 at 6 percent, and join the two amount strips above the foot. The two VAT strips drop into the column.
- 0:32 **sum** (part): The four strips stack into one column and the figure 2,468.56 is formed directly under the pasted label 2,486.56. The computed figure appears under the pasted one.
- 0:42 **offcut** (turn): The pasted label turns red. The difference between the two figures is cut out as a small red offcut marked 18, and a tab points at the total field. A red offcut of 18 drops out between the two figures.
- 0:50 **send** (part): A blank order form with lines only and no total box. One field lacks its buyer reference; a red tab sticks to that field and no file comes out below. The red tab lands on the empty field.
- 0:57 **real** (proof): The real screen of the Studio checking a received file, pasted on the blotter like a photograph, with the message: the file says 2486.56, but its lines add up to 2468.56. A red ring is drawn around the message on the real screen.
- 1:12 **limits** (limits): The finished file is folded into an envelope. The envelope has no address and lies still at the edge of the blotter, inside a drawn box marked sandbox. The envelope stops at the edge of the sandbox box.
- 1:22 **return** (return): The first invoice again. The pasted label is peeled half off and the foot now carries the computed 2,468.56, the red offcut of 18 beside it. The label peels away from the foot.

## Ideas that lost
- The invoice is a forme of metal type in which the total cannot be set by hand, because both the file and the forme lock only when every piece fits.
- The invoice is its own sheet of cut paper whose amounts come loose and add themselves at the foot, because both the sheet and the engine make the total out of the lines and nothing else.
- The engine is a ticket roll in an adding machine, because both add up the lines themselves instead of taking a typed total.
- The check is a stereoscope card of one invoice seen twice, because both add the lines again and show the one figure that the file has wrong.
- The engine is a customs officer, because both add up the lines themselves and give no file when a rule is broken.
- The engine is a switchboard, because both connect the call only when the number is complete and right.
- The invoice is a folded instruction leaflet with no box for the total, because both leave the reader only the parts to fill in.
- The check is an observatory, because both add up the lines themselves before believing the total the file claims.

## Let through
- vat at 3.0 s: 43 % of it is full of small detail. Reason: The already-read upper rows competed with the column; they now fade back so only the sum and the two rate slips are crisp.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
