# Why this film looks the way it does

**Eighteen euros**, 88 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
An invoice is a carbonless multi-part invoice set, because both write once and many copies come out, and a wrong figure would be copied into every one unless it is added up first.

- top sheet with the written invoice: the one JSON input
- coloured copies underneath: Peppol, XRechnung, Factur-X, eRačun, CIUS-RO, KSeF
- the total box: computed totals
- a red pencil ring: the rule BR-CO-16
- the stapled edge: one source

The picture to remember: One invoice sheet fans out into a spread of coloured copies, each for another country, all carrying the same right total.
The rule for the eye: One writing, many colours, one total.
Where the comparison ends: The engine writes different XML syntaxes, not identical copies.

## The rule it shows
Never trust a written total: add the lines up again See `src/app.ts:319`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lea keeps the books at a Brussels studio. |  |
| 0:03 | It is New Year's Eve, and one invoice is left. |  |
| 0:06 | In Belgium it has to travel as a structured file. | "Structured invoices between businesses [since 1 January 2026]" (`README.md`) |
| 0:10 | Lea types the total by hand. |  |
| 0:13 | The digits change places. |  |
| 0:15 | It still looks like a perfectly good invoice, |  |
| 0:18 | and every copy under it says the same. | ""message":"The file says 2486.56, but its lines add up to 2468.56."" (`film/research/validate-mistyped.txt`) |
| 0:21 | That is eighteen euros too much. | "whose amount due was raised by 18 euros" (`README.md`) |
| 0:23 | So eu-einvoice adds the lines up again. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:28 | Line by line, plus the VAT. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:35 | One invoice goes in. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 0:37 | Out come the files, and each says the same. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`); ""payable":"2468.56"" (`film/research/validate-ok.txt`) |
| 0:41 | But say a wrong file arrives from someone else. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:45 | Drop it in, and it is read back like an invoice, | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:48 | with the fault in one plain sentence. | ""message":"The file says 2486.56, but its lines add up to 2468.56."" (`film/research/validate-mistyped.txt`) |
| 0:51 | Lea's own invoice goes into a form. |  |
| 0:54 | Every rule is checked while you type, | "**Every rule is checked while you type.**" (`README.md`) |
| 0:57 | and it even runs without a server. | "that makes no network requests, so you can open it from disk or put it on any static host" (`README.md`) |
| 1:00 | Croatia, Romania and Poland get copies too. | "JSON in, validated **EN 16931** e-invoices out, in every format below:" (`README.md`) |
| 1:04 | Each asks for fields of its own first, | "A Croatian invoice needs the time of issue" (`film/research/formats.txt`) |
| 1:06 | so the form asks you for them. | "The form shows only the fields that format needs." (`README.md`) |
| 1:10 | The Romanian and Polish government services are still untried. | "The ANAF and KSeF clients have not talked to the real services" (`README.md`) |
| 1:15 | But 415 tests hold it to the official rules. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:20 | Lea sends it, and goes home. |  |
| 1:23 | Never send a total nobody added. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- The Romanian and Polish clients have never talked to the real government services (`README.md`)
- Spain's Verifactu and Italy's FatturaPA are not there yet (`README.md`)
- It is not tax advice (`README.md`)

## The look
A carbonless invoice set: thin sheets stapled along the top, corners slightly lifted and not quite square, a perforation line under the staple, the top sheet printed with INV-2026-0042 and its two real lines.
One writing, many colours, one total. Red pencil only marks what does not add up.
Materials: carbonless paper in white, yellow, pink and blue, blue carbon ink, steel staple, grey-blue painted wooden bench. Fonts: Rokkitt, Hanken Grotesk, IBM Plex Mono. Music in D major, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **last** (open): A dark wooden bench under one window light. On it the carbonless invoice set INV-2026-0042, stapled at the top, at rest, its two lines written and the total box empty. The camera comes slowly nearer to the set.
- 0:10 **swap** (break): The same set, near: the pencil writes 2,486.56 into the total box of the top sheet. The yellow copy lifts at a corner and shows the same wrong figure copied through. The light sinks. A typed total appears and copies through to the sheet below.
- 0:22 **name** (name): The set on the bench, a red pencil ring drawn round the typed total. The red ring is drawn round 2,486.56.
- 0:27 **fan** (turn): The top sheet from above and near: the line amounts 1,900.00 and 159.96 and the VAT lift off their lines and drop into the total box, the wrong 2,486.56 falls away, 2,468.56 stands. Then the set fans open into coloured copies: yellow Peppol UBL, pink XRechnung, blue Factur-X, each with 2,468.56. The amounts add into a new total and one sheet becomes four.
- 0:41 **caught** (part): A tablet lies on the same bench beside the set. It shows the real Check a file page, first empty, then with the received file and '1 problem found'. The received file is dropped in and the problem appears.
- 0:51 **typing** (proof): The same tablet, near, showing the real finished invoice form for INV-2026-0042 with 2468.56 to pay and 'Every rule passes'. The set lies beside it. The camera goes close to the green line that every rule passes.
- 1:00 **others** (whole): The set on the bench fans further: green, buff and lilac copies come out from under it, headed Croatia eRačun, Romania CIUS-RO, Poland KSeF, each with the words of its own fields and no figure. Three more coloured copies slide out of the same staple.
- 1:10 **tests** (proof): The fanned copies lie still. Down the edge of the set a printer's line counts the official validators, and a red pencil ticks them one after another. Ticks go down the list of official validators.
- 1:20 **home** (return): The first picture again: the set at rest on the bench, the total box now says 2,468.56 with a green tick. Beside it the project's mark, the name, one line and the address. The name appears beside the set.

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A bookkeeper on 31 December is a person with one last invoice and two swapped digits, because both the deadline and the typo go out tonight unless somebody adds the lines again.
- A brewery's payments clerk on the phone is a person who cannot pay a file whose total disagrees with its lines, because both only trust what adds up.
- A baker who must send a first e-invoice is a stranger facing a form once, because both the law and the baker need it right the first time without knowing the rules.
- An e-invoice engine is an adding machine with a paper roll, because both give no total that was not added line by line.
- An inbound check is a customs officer who opens the parcel, because both ignore the value written on the label and count what is inside.
- The engine is a midwife who counts again before anyone signs, because both trust their own count over what was written down earlier.
- An invoice is a delivery note, because both carry a written total that nobody should trust until the lines are added again.
- A received e-invoice is an undeveloped print, because both show a written total only when the lines are brought up and added again.

## Weak places that are left
- last: Long and still.
- typing: The first half shows the program too small to read before the camera goes in.
- others: Seven sheets at once are small in the last view.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
