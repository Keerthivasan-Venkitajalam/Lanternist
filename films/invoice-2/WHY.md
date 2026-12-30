# Why this film looks the way it does

**The weighbridge**, 98 seconds, 16:9. The product is eu-einvoice: github.com/Keerthivasan-Venkitajalam/eu-einvoice

## The idea
eu-einvoice is a weighbridge for invoices, because both measure the total themselves instead of believing the slip

- goods set on the scale plate: invoice lines
- the needle and counter: the totals the engine computes
- a driver's slip with a figure: the total a received file claims
- a red flag dropping: rule BR-CO-16

The rule for the eye: only the scale writes totals
Where the comparison ends: a scale weighs mass, the engine adds money

## The rule it shows
you send only quantities and prices; every total is added up for you, and a broken rule is named instead of a file See `src/validate.ts:47`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:01 | An invoice arrives. It names a total. |  |
| 0:07 | You might just pay it. |  |
| 0:11 | Now weigh the lines. |  |
| 0:14 | Eighteen euros less. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 0:18 | eu-einvoice adds up every line itself. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:22 | One simple invoice goes on. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:25 | Six formats come off. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 0:28 | Invoices you receive get checked too. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 0:31 | By an API or in your browser. | "**Every rule is checked while you type.**" (`README.md`) |
| 0:35 | You send quantities and prices. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:38 | Never a total. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:41 | The sums are exact, to the cent. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:45 | A wrong VAT number stops it. | "Errors carry the rule id, a JSON path and a readable message" (`README.md`) |
| 0:49 | You get the rule and the field. | "Errors carry the rule id, a JSON path and a readable message" (`README.md`) |
| 0:52 | No broken file leaves the scale. |  |
| 0:55 | In Germany, issuing starts January. | "Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`) |
| 1:02 | It does not send over real Peppol. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:06 | A certified access point does that. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:10 | This is the real checking page. | "Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines." (`README.md`) |
| 1:14 | It caught the eighteen euros. | "a CII file whose amount due was raised by 18 euros" (`README.md`) |
| 1:18 | And this is what it writes. | "<cbc:PayableAmount currencyID="EUR">2468.56</cbc:PayableAmount>" (`film/research/engine-output.txt`) |
| 1:22 | Four hundred fifteen tests check it. | "The test suite (415 tests) checks generated invoices against the official artefacts" (`README.md`) |
| 1:28 | Let the scale write the total. |  |

## What it does not do
- It does not send on the real Peppol network; that needs a certified Access Point. Only a sandbox ships. (`README.md`)
- It has no connection to France's accredited platforms and no French-specific rules. (`README.md`)
- The ANAF and KSeF clients have not talked to the real services. (`README.md`)

## The look
a small weighbridge: a thick painted-steel plate with a worn brass edge and bolts, sunk a little into a plank table; beside it an enamel dial with a brass bezel whose needle sits slightly bent, and a counter that shows the figure
only the scale writes totals
Materials: brass, dark green enamel, printed card, painted steel. Fonts: Big Shoulders, Hanken Grotesk, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by marimba, organ.

## The scenes
- 0:00 **slip** (open): A small weighbridge on a plank table, dial needle at zero, counter blank. A printed card slip drops in beside it showing 2486.56. The slip lands.
- 0:07 **weigh** (break): The two invoice lines are set one after the other on the steel plate as labelled blocks; the needle swings and the counter climbs, then settles at 2468.56 while the slip still says 2486.56. A red flag drops. The counter settles eighteen below the slip.
- 0:17 **name** (name): The scale at rest with its brass name plate reading eu-einvoice. The name plate is pressed on.
- 0:22 **whole** (whole): One ticket with the lines goes on the plate; six printed cards slide out around it, each stamped with a format name, and a seventh slip marked 'received' comes back onto the plate. Six cards arrive one by one.
- 0:35 **lines** (part): Close on the plate: the line blocks, each with only quantity and price on its face, and no total anywhere until the counter shows it: 2 x 950.00 and 4 x 39.99, VAT 21 and 6 percent. The counter turns up 2468.56.
- 0:45 **flag** (part): A card with a wrong Belgian VAT number is set on the plate; the plate stays level, a red flag drops and no card comes out. The flag drops.
- 0:55 **germany** (part): A desk calendar leaf beside the scale turns to 1 January 2027. The leaf turns.
- 1:02 **limits** (limits): The road off the weighbridge ends at the table edge; a closed brass gate stands across it. The gate stays shut.
- 1:10 **proof** (proof): The real Studio screenshot of checking a received file, large; then the real UBL XML the engine wrote, with PayableAmount 2468.56. From the Studio page to the XML lines.
- 1:27 **return** (return): The same scale as at first; the slip now reads 2468.56 and lies squarely on the plate, needle at rest. The slip has the right figure.

## Ideas that lost
- eu-einvoice is a typesetter who sets the sum line himself, because both compose the total from the lines and never copy it
- eu-einvoice is a counting frame that does its own beads, because both reach a sum only by moving every piece
- eu-einvoice's own invoice is a stack of real layers, because both hold a total that is added up from the lines below
- eu-einvoice is an egg candler, because both look through a sound-looking shell, and every total is added up
- eu-einvoice is a referee with the rule book open, because both call a fault by its number, and every total is added up
- eu-einvoice is a spirit level across the lines and the total, because both show tilt that eyes miss, and every total is added up
- eu-einvoice is a 1950s weather map of Europe's deadlines, because both show fronts arriving on dates, and every total is added up
- eu-einvoice is the two figures of a received file set side by side, because both are about one total added up again

## Let through
- weigh at 7.9 s: 51 % of it is full of small detail. Reason: Weights sink once counted, leaving slip 2486.56 beside counter 2468.56 and the flag.
- whole at 7.5 s: 44 % of it is full of small detail. Reason: Sharp plate and cards, dial hidden to keep it calm.
- name at 1.1 s: 42 % of it is full of small detail. Reason: Sharp plate and cards, dial hidden to keep it calm.
- lines at 2.1 s: 43 % of it is full of small detail. Reason: Calmer opening frame; same composition as the first scene.
- return at 0.1 s: 42 % of it is full of small detail. Reason: Figures agree, name, line and address clear of the scale.
- return at 4.0 s, "e-invoices out": Something runs behind it: an edge, a line or other letters. Reason: Figures agree, name, line and address clear of the scale.
- return at 0.1 s: 43 % of it is full of small detail. Reason: Words stand clear of the dial; the slip fills the frame at the end.
- slip at 3.0 s: 44 % of it is full of small detail. Reason: Ends closer on the slip, words above it.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
