# Why this film looks the way it does

**Eighteen euros**, 83 seconds, 16:9. The product is eu-einvoice: https://keerthivasan-venkitajalam.github.io/eu-einvoice/

## The idea
The one who has to sign is about to pay 18 euros too much, because the lines of the invoice add up to 2468.56 and the file says 2486.56.

- the received invoice page: the CII file that arrived
- coins for each line of the bill: stated line totals
- the big number at the foot: PayableAmount
- the red line beside it: rule BR-CO-16
- the 18 euros that drop off: the difference found

The picture to remember: The digits 8 and 6 of the total lift off the page, turn round each other and land the right way, while 18 euro coins fall out from under them.
The rule for the eye: What the lines say is white; what the file claims is amber until it matches.
Where the comparison ends: A balance compares weights once; the engine compares five totals, each with its rule id.

## The rule it shows
every total is computed again from the lines; a stated total that differs is named, with both numbers See `src/app.ts:326`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Jan pays the bills at a brewery. |  |
| 0:03 | In Belgium, invoices now arrive as data. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:10 | Jan reads the number at the foot. |  |
| 0:13 | It says Jan owes a bit more. |  |
| 0:16 | It looks fine, so Jan pays it. |  |
| 0:20 | eu-einvoice adds up every line. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`); "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:25 | So the same invoice goes in. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:34 | Two digits had changed places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/run.txt`) |
| 0:37 | The Studio shows Jan both numbers. | "see the invoice itself, whether it follows the rules, and whether its totals match its lines" (`README.md`) |
| 0:41 | It also names the official rule that was broken. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/run.txt`) |
| 0:44 | So Jan knows what to pay. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:47 | One invoice goes in as plain data. | "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:51 | Out come Peppol, XRechnung, Factur-X and more. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:55 | It checks the files you receive, too. | "see the invoice itself, whether it follows the rules, and whether its totals match its lines" (`README.md`) |
| 0:59 | Much of it runs offline too. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 1:02 | Sending on the real network needs an Access Point. | "That requires a certified Access Point: OpenPeppol membership" (`README.md`) |
| 1:07 | Its 415 tests use the official rules. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:13 | Jan pays 2,468.56 and goes home. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/run.txt`) |
| 1:18 | Pay what the lines say. |  |

## What it does not do
- It does not send on the real Peppol network; that needs a certified Access Point, and only a sandbox ships (`README.md`)
- The Romanian and Polish clients have never talked to the real services (`README.md`)
- The French platform connection and French-specific rules are not implemented (`README.md`)

## The look
The coin slot of a vending machine: a brass plate 6 mm thick with rounded corners, a narrow slot worn bright at its lips from years of coins, four screws not quite turned to the same angle, and under it a glass chute and a dented return tray.
What the lines add up to is white; what the file merely claims is amber until it matches, and green once it does.
Materials: invoice paper, clear glass, worn brass. Fonts: Bricolage Grotesque, Instrument Sans, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, pluck, bells.

## The scenes
- 0:00 **open** (open): A dark brown table. One invoice sheet of the brewery lies there, its lines and its total 2486.56 glowing. A coin slot plate stands dark at the right, closed. The camera comes slowly closer to the total.
- 0:10 **break** (break): The same invoice close. The total 2486.56 is amber and large; coins pour out of Jan’s purse tray, one stack per euro, and 18 coins too many roll away. The money leaves for the wrong total.
- 0:20 **name** (name): The brass coin slot comes forward beside the same invoice; its slot lights. The coin slot arrives.
- 0:25 **turn** (turn): The invoice slides into the coin slot. Out of it, the lines 1900.00, 159.96, 399.00 and 9.60 rise and add up beneath the amber 2486.56. The 8 and the 6 lift off, swap places and land white-green as 2468.56, while 18 coins fall into the return tray. Two digits trade places and 18 euros fall out.
- 0:37 **part** (proof): The real screen of the Studio with the received file, large, the panel “1 problem found” close: the file says 2486.56, but its lines add up to 2468.56. The camera goes from the whole screen to the red line.
- 0:47 **whole** (whole): Out of the coin slot comes the same invoice again and again, each copy a large card with its format name and its real specification identifier: Peppol, XRechnung, Factur-X with its PDF, Croatia, Romania, Poland. One sheet becomes many, one after another out of the slot.
- 1:02 **trust** (proof): The same cards in a row beside the coin slot; a green check goes over them one after another, each naming who checked: OASIS schema, CEN rules, KoSIT, Mustang. Green checks land one by one.
- 1:12 **return** (return): The first picture again: the same invoice on the table, its total now 2468.56 in green, one coin going into the slot. Then the name eu-einvoice large out of the light, one line, the address. The total is right and the name appears.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A German shop owner needs to send a bill after New Year, because from 1 January 2027 large sellers may no longer send a plain PDF.
- A blind bookkeeper needs to approve a bill by ear, because a screen reader in the Studio can only check the file and speak what is written in words.
- An invoice is a coin in a coin slot, because both are accepted only when the total computed again from the lines equals the stated total.
- An e-invoice is a cloth, because both are whole only when every thread is counted.
- The engine is a postal sorter, because both check the file and decide from what is written in which wrapper it goes, at a Studio desk with no network wire.
- The validator is a referee, because both check one file against the rule book and name the breach, in a Studio or on a field with no network.
- A country's law is a quarry face, because both are cut in layers and each block has to fit its wall exactly.
- An archive of invoices is a cold store, because both keep what was sent unchanged and know whether it was sent before.

## Weak places that are left
- open: The small made-up label is hard to read.
- part: A small panel on a large ground.
- trust: Small checker names under a very large number.

## Let through
- part: studio-problem.png is a picture of a whole window: its letters are about 14 pixels high here. Reason: studio-problem.png is a 418 by 106 pixel crop of the real Studio taken at 3.4 times scale and shown at its own size, not a whole window; its body letters are about 33 pixels high and readable in the pictures.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
