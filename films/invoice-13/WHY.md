# Why this film looks the way it does

**Type the lines, never the total**, 88 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
The engine is a typesetter, because both set the same words once in metal and pull them in as many layouts as are asked, and the typesetter never invents a sum.

- loose metal type: JSON fields
- a locked forme: the invoice model
- pulls on different paper: formats
- a proof mark: rule errors

The picture to remember: One block of metal type stamps down six times and each print is a different country
The rule for the eye: metal is data, ink is documents
Where the comparison ends: XML is not ink

## The rule it shows
every total is added up from the lines, so a total that does not match them is refused See `src/calc.ts:45`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea does the books for a Brussels studio. |  |
| 0:03 | Since January, firms there bill each other in data. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:09 | But she types the total herself. |  |
| 0:11 | Two digits trade places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/output.txt`) |
| 0:14 | The page looks fine, until the customer pays. |  |
| 0:20 | So eu-einvoice adds it up for her. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:25 | Lea gives it the lines, and no total. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:28 | It casts the sum itself. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`); "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:35 | Then one forme prints them all, country by country. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:39 | But files arrive already wrong, too. |  |
| 0:41 | Drop one in, and it adds every line again. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules" (`README.md`) |
| 0:45 | Eighteen euros too much, and it says so. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/output.txt`) |
| 0:50 | So the same forme does more. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:52 | It reads the files other people send. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules" (`README.md`); "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:55 | In the Studio, every rule is checked while you type. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:59 | And the Studio also fits in one offline file. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 1:05 | It cannot send on the real Peppol network yet. | "Only a sandbox ships." (`README.md`) |
| 1:08 | But 415 tests check what it prints, | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:11 | against the official validators. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:16 | Lea locks up and goes home. |  |
| 1:20 | Type the lines. Never the total. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network: that needs a certified Access Point, only a sandbox ships. (`README.md`)
- It has no connection to France's accredited platforms and no French-specific rules. (`README.md`)
- The Romanian and Polish clients have never talked to the real services. (`README.md`)

## The look
A letterpress forme: a heavy steel frame the size of a tray, filled with rows of lead type blocks of slightly uneven height, locked by two wooden wedges and a brass screw key; the type faces are inked and worn shiny at the corners, the frame is scratched.
Metal is data, ink is documents; the sum is a slug cast from the lines, and vermilion appears only on what does not add up.
Materials: lead type, steel chase, ink, white proof paper. Fonts: Alfa Slab One, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **open** (open): A steel forme on a dark composing stone, seen from above and a little aslant. Lead type slugs slide into it, row by row. A proof sheet of Lea's invoice lies beside it. Slugs slide into the empty forme.
- 0:08 **break** (break): Close on the proof sheet and the forme. One hand-set total slug reading 2,486.56 is lowered into the sum slot; it is too long for the column, the two swapped digits glow vermilion and the forme will not close. The typed slug goes in and the wedge stops short.
- 0:20 **name** (name): The forme from above, the typed slug lifted out and set aside. The name is stamped on the stone beside it. The wrong slug leaves the forme.
- 0:25 **turn** (turn): Two line slugs, 1,900.00 and 159.96 with their VAT, sit in the forme. The sum slug is cast from them: 2,468.56. Then the forme stamps six times and six sheets fan out across the stone, each a different format with its country. One forme becomes six different prints.
- 0:38 **catches** (part): The real Studio screen 'Check a file', large, the camera close on the red mark 'Amount to pay'. The forme waits at the side with one vermilion proof mark. The camera moves in to the red mark.
- 0:50 **whole** (whole): One shot: out of the forme, prints pass by large, one after another: a UBL file, a CII file, a Factur-X PDF being read back into type, a Croatian invoice screen, the studio form checking while typing, and the single offline page. Sheet after sheet leaves the forme and passes the camera.
- 1:05 **trust** (proof): The six prints lie in two rows on the stone. A brass proof stamp goes over them one after another, leaving a green tick and the name of who checked: XSD schemas, CEN rules, Peppol, KoSIT, Mustang, ANAF. Green ticks are stamped on the prints one by one.
- 1:16 **return** (return): The first picture again: the forme on the stone, now locked with both wedges, the proof sheet reading 2,468.56. Then the stone goes dark and the name stands large in light, one line below and the address. The wedges lock the forme; the name comes out of the light.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A brewery bookkeeper on the last working evening of the year needs to know what really has to be paid, and a printed total that nobody added up stands in the way.
- A small design studio owner needs an invoice the customer can accept from 1 January, and a plain PDF stands in the way.
- Somebody who has typed totals by hand for twenty years needs tonight to be the last time, and one swapped pair of digits stands in the way.
- The engine is a sugar balance from a tea table, because both add up only what is on their lines and refuse a total that does not match.
- The checker is a sieve, because both let through what has the right shape and keep what does not.
- The engine is a railway signaller, because both add up the wagons from the lines and hold the train while the total does not match.
- The checker is a weighbridge, because both add up what is on the lines and refuse a total that does not match them.
- The XML file is a clockwork cut open, because in both every visible figure is driven by the wheels beneath and cannot be set by hand.

## Weak places that are left
- open: a long hold with little movement
- whole: five cards of small text in one template
- trust: checker names are small

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
