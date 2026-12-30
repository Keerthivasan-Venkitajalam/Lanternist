# Why this film looks the way it does

**The till that never asks for a total**, 85 seconds, 16:9. The product is eu-einvoice: keerthivasan-venkitajalam.github.io/eu-einvoice

## The idea
eu-einvoice is a shop till, because both take the items and never ask you for the total: they add it themselves

- a price slip fed into the till: a line of the invoice with quantity, price and VAT rate
- number drums on top rolling: the engine adding the total
- the till bell: every rule of the format passes
- slips coming out in six shapes: the six national formats
- two digit drums changing places: a received file whose total does not match its lines

The picture to remember: two number drums, 8 and 6, roll past each other and the wrong amount becomes the right one
The rule for the eye: nobody ever writes a total: only drums make numbers
Where the comparison ends: a till does not know tax law by country

## The rule it shows
no total is ever taken from the sender: the engine adds them itself and holds the result to the rules of the chosen format See `src/calc.ts:45`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lotte keeps the books at a Ghent brewery. |  |
| 0:03 | More invoice rules start on the first of January. | "paper and plain PDF still allowed until 31 December 2026 \| Issuing from 1 January 2027 above €800,000 turnover in the year before" (`README.md`); "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:08 | But today a studio bill reaches her. |  |
| 0:10 | Two lines, and one big number below. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/inbound.txt`) |
| 0:13 | It looks fine, so she starts to pay it. |  |
| 0:17 | So eu-einvoice adds it up first. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |
| 0:22 | It takes the lines, never the total. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`); "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:33 | The file claimed eighteen euros too much. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/inbound.txt`) |
| 0:38 | So the screen says why, in plain words. | "Each is written in plain words, links to its field, and shows the official rule number for whoever needs it." (`README.md`) |
| 0:41 | Two digits had traded places. | "The file says 2486.56, but its lines add up to 2468.56." (`film/research/inbound.txt`) |
| 0:48 | Their own bills go in too. |  |
| 0:51 | One kind of input, each country’s own format. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`); "### One JSON invoice, every format the EU mandates" (`README.md`) |
| 0:55 | Germany, France, Croatia, Romania, Poland, Belgium. | "Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators" (`README.md`) |
| 1:01 | It even runs as one page, with no network. | "It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests" (`README.md`) |
| 1:05 | It does not send on Peppol by itself. | "**Sending on the real Peppol network.** That requires a certified Access Point" (`README.md`) |
| 1:09 | But 415 tests check what it writes. | "The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself" (`README.md`) |
| 1:15 | Lotte pays what her lines add up to. |  |
| 1:20 | Send the lines. It does the sums. | "the engine computes every total and the VAT breakdown with exact decimal arithmetic" (`README.md`) |

## What it does not do
- It does not send on the real Peppol network; that needs a certified Access Point (`README.md`)
- The Romanian and Polish clients have not talked to the real services (`README.md`)
- No French platform connection (`README.md`)

## The look
A shop till seen from the front: a squat brass-edged glass case, a row of seven number drums behind a window, a small bell on its right shoulder, a paper slot on top with a torn zig-zag edge, a drawer slightly ajar below; the drum for the tens sits a hair crooked and the brass is rubbed bright where hands touch.
Nobody ever writes a total: only the drums make numbers. A claimed number is flat print; an added number stands on a drum.
Materials: glass of the number window, worn brass, thermal receipt paper. Fonts: Big Shoulders, Hanken Grotesk, DM Mono. Music in F major, 96 beats a minute, played by marimba, bells.

## The scenes
- 0:00 **date** (open): The brass till stands closed on the green counter, its seven drums blank, beside a tear-off calendar; a large date stands above. The calendar leaf tears off and 1 January 2027 is underneath.
- 0:07 **bill** (break): A received invoice on receipt paper with two lines and a printed total of 2,486.56; a pencil moves to copy the big number into a payment. The pencil writes the big number while the two lines above stay unread.
- 0:17 **name** (name): The till grows large in the middle and its paper slot opens; the bill waits above it. The till lights up and the bill leans into the slot.
- 0:22 **turn** (turn): The two lines go into the slot, the printed total is left outside; the seven number drums roll and stop at 2,468.56; the old 2,486.56 hangs above, its 8 and 6 cross over. The digits 8 and 6 roll past each other and the wrong amount becomes the right one.
- 0:37 **cause** (part): The real Check a file screen of the Studio, large, going close to the red problem and its sentence, the till small in the corner with its drums at 2,468.56. The view moves from the whole page to the red sentence.
- 0:47 **whole** (whole): Lotte's one slip of two lines goes into the till; six receipt slips of different widths and shapes fan out, each headed by its format and filled with real content; a small case with an unplugged cord stands beside. One slip becomes six.
- 1:05 **trust** (proof): The six slips lie in a row; a stamp presses a green check on each, naming the official checker; an unplugged plug lies beside the till; a large 415. The checks land on the slips one after another.
- 1:15 **end** (return): The first picture again: the till and the calendar, the bill now shows 2,468.56 on the drums; then the logo and name printed on a till slip out of light. The drums ring green, then the slip with the name rises.

## Ideas that lost
- A studio owner needs to pay a bill of the right amount and two swapped digits stand in the way, because the engine adds the lines itself and believes no typed total
- the till receipt is the invoice itself unrolled and cut into six, because every total on it was added by the engine and none typed by a sender
- A shop owner needs their invoice paid before the month ends and a wrong typed total stands in the way, because the engine adds the total itself from the lines
- eu-einvoice is a bakery window where the price card writes itself, because the baker lays out goods and never writes the sum, and the total is what the engine adds itself, never what the sender typed
- the checker is a balance scale, because both refuse a claim that does not weigh the same as the goods, and the total is what the engine adds itself, never what the sender typed
- Somebody who has typed invoices by hand for twenty years needs to stop typing totals and habit stands in the way, because the engine takes only the lines
- the engine is a knot maker, because every line is a strand and the knot at the end is made by the strands alone, and the total is what the engine adds itself, never what the sender typed
- the e-invoice is a body opened in an anatomy theatre, because what decides is inside, below the printed face, and the total is what the engine adds itself, never what the sender typed

## Weak places that are left
- name: Little happens after the slip has gone in.
- cause: The real screen is too small to read before the window takes over.
- whole: The small till behind the headline is hard to read as a till.

## Let through
- turn: The object of the film (a shop till with number drums) is not in the main scene. Reason: The object is the shop till itself, built in HTML with live number drums, about 60 percent of the picture high in this scene; the two real lines fall into grains through its window. The check only sees p.object solids, which cannot carry live digits.
- end: The object is in 1 of 8 scenes. Reason: The object is the HTML shop till with live number drums, large in date, name, turn, whole and end; the check counts only p.object solids, which cannot carry live digits.
- cause: studio-check-light.png is a picture of a whole window: its letters are about 12 pixels high here. Reason: The screenshot is the real proof of the program and is at once rebuilt in a window with the same words at 60 px, so nothing has to be read from the small picture.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
