# Why this film looks the way it does

**What a page costs**, 89 seconds, 16:9. The product is Wicketgate: github.com/Keerthivasan-Venkitajalam/Wicketgate

## The idea
A request for a page is a slip off a till roll, because both are as long as what they cost, and only so much length fits in one second

- the printed line on a slip: the address a visitor asks for
- the slip's length: how long the server needs for that page
- a brass rail of fixed length: the server time there is in one second
- slips lying beside the rail: requests told to wait a few seconds

The picture to remember: Identical one-line slips suddenly unroll to wildly different lengths, and the hidden cost of every page lies on the table
The rule for the eye: length means server time, everywhere
Where the comparison ends: paper cannot run in parallel on two cores; the rail stands for both

## The rule it shows
what that page costs the server to make, and whether there is time left for it See `wicketgate-core/src/gate.rs:217`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Ines keeps a small code site. |  |
| 0:03 | Then crawlers came, as they did for one mirror. | "One small Forgejo mirror got [745,104 requests and 175 GB of traffic in 24 hours]" (`README.md`) |
| 0:09 | So she limits each address. |  |
| 0:11 | But each one comes only once or twice, so the limit never triggers. | "Each address appeared once or twice, so a limit per address never triggered." (`README.md`) |
| 0:16 | Her readers just wait. |  |
| 0:19 | So she starts Wicketgate, which learns what each page costs. | "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:24 | Each request looked like one line. | "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:30 | But each page costs her server something different. | "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:33 | An archive runs right off the rail. | "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:36 | The rail is her server's time. | "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:39 | So the expensive pages take turns, and cheap ones keep moving. | "visitors who are already browsing go first, strangers wait a few seconds on a plain HTML page, and cheap pages keep flowing for everybody" (`README.md`); "One Rust program that learns what each page costs your server and makes the expensive ones take turns" (`README.md`) |
| 0:44 | A stranger may wait a few seconds, with nothing to solve. | "**Someone new can wait while the site is under load,** usually about four seconds and sometimes longer." (`README.md`); "No CAPTCHA, no JavaScript, no account, no cloud." (`README.md`) |
| 0:49 | Ines can just watch first, and see who would have waited. | "Wicketgate starts in **observe** mode: everything passes, and the dashboard shows who *would* have waited." (`README.md`) |
| 0:53 | In the demo, a page took 9.9 seconds without. | "People: a typical page takes 9.9 s 224 ms" (`film/research/demo.txt`) |
| 0:58 | With it, under a quarter of a second. | "People: a typical page takes 9.9 s 224 ms" (`film/research/demo.txt`) |
| 1:01 | Feed it last week's log, and it shows what it would save. | "Nothing to install in front of your site. Give it an access log:" (`README.md`) |
| 1:05 | A fake Googlebot gets refused. | "When protecting, a false Googlebot is refused." (`README.md`) |
| 1:08 | It is all one file of about eight megabytes. | "The program is one file of about 8 MB with the dashboard inside." (`README.md`) |
| 1:12 | Then a simulated crawler swarm hit it. | "a typical page went from **11.1 s to 0.4 s** and people opened three times as many" (`README.md`); "not yet on a busy public site. Start in observe mode." (`README.md`) |
| 1:15 | A typical page fell from 11.1 seconds to 0.4. | "a typical page went from **11.1 s to 0.4 s** and people opened three times as many" (`README.md`) |
| 1:20 | Ines goes to bed. |  |
| 1:22 | People keep reading, and crawlers wait. | "visitors who are already browsing go first, strangers wait a few seconds on a plain HTML page, and cheap pages keep flowing for everybody" (`README.md`) |

## What it does not do
- It does not stop crawlers from reading the site (`README.md`)
- Tested with simulated crowds, not yet on a busy public site (`README.md`)
- Someone new can wait while the site is under load (`README.md`)

## The look
One till receipt printer's paper: slips torn off a roll with a saw-tooth edge, curled a little at the ends, each as long as the milliseconds of its page, black dot-matrix address printed on it
Length means server time, everywhere: a longer slip is a dearer page
Materials: thermal paper, brass, walnut. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by kalimba, felt.

## The scenes
- 0:00 **flood** (open): A walnut table under a lamp. A brass rail of fixed length. One short till slip lies on the rail; one-line slips rain down around it and pile up. The table fills with identical one-line slips
- 0:08 **alike** (break): Close on the heap: every slip is one line with an address, each from another network address. A brass counter beside one address reads 1. A limit counter never passes 2 while the heap grows
- 0:18 **name** (name): A small grey box, the slip printer, set down at the end of the rail. The box is placed and prints its first slip
- 0:23 **unroll** (turn): Four slips side by side on the table, each one line. They unroll: / to a stub of 34 ms, commit to ten times longer, blame longer, archive runs far past the rail. Beside them a tablet with the real cost table. Four identical slips unroll to four very different lengths
- 0:36 **turns** (part): The rail holds one second of server time. Short slips slide on; a long one does not fit and lies beside the rail. A tablet shows the real waiting page, large. The long slip waits, then slides on when there is room
- 0:48 **watch** (part): The tablet large on the same table: the real dashboard of the running demo, headline and figures, then the cost table. Slips still lie on the rail beside it. The tablet goes from the headline to the cost table
- 1:01 **whole** (whole): One shot from the grey box: out of it come, one after another, a long roll from an old access log that falls into slips of different lengths, a Googlebot slip that tears in two, and slips to the rail. The box stays. Old log slips and a torn impostor slip come out of the one box
- 1:12 **proof** (proof): Two long paper strips lie parallel on the table, one long marked 11.1 s, one very short marked 0.4 s. The long strip shrinks beside the short one
- 1:20 **end** (return): The first picture again: the rail now holds short slips in a neat row, one long slip waits beside it. The grey box beside the name. The heap is gone, the rail moves calmly

## Ideas that lost
- The keeper of a small volunteer code site needs it to stay open and a swarm from thousands of homes eats it, so the gate shares out time by cost
- A reader on an old phone needs a page and cannot run a puzzle, so the waiting page asks nothing of them but a few seconds
- A traveller needs one page of a small project's site and a crawler swarm stands in the way, so the gate makes the dear pages take turns and her page opens
- The cost table of the dashboard is the gate itself, because both decide by what that page costs the server and whether there is time left
- A small server is a night sorting office with two clerks, because both only have so much time left and what a page costs the server decides what waits
- A busy server is a one-clerk counter in a comic strip of 1910, because both serve the quick errand while the man with forty parcels steps aside
- A request is a print in a developer tray, because both take their own time to come out and the tray holds only two
- A server log is a woven tapestry, because both are thread by thread a record, and the thick threads show which pages cost most

## Weak places that are left
- watch: The table is small to read and two sets of timings (9.9 s, then later 11.1 s) can be confused.
- whole: Feature list; the torn slip doubles over itself for a moment.
- turns: The real waiting page is shown only as its headline.

## Let through
- name: The camera never goes close to the real thing: at its nearest the letters are 47 pixels high. Reason: none was given
- turns: nothing in the end. The engine still listed an earlier fault here (waiting.png too small), but the final scene no longer shows waiting.png, only its headline (moment@5x.png).

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
