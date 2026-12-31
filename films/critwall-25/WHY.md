# Why this film looks the way it does

**No measurement, no remark**, 88 seconds, 16:9. The product is critwall: github.com/Keerthivasan-Venkitajalam/critwall

## The idea
The review is a studio crit wall, because both only keep a remark that somebody can point at and measure

- the club page printed and pinned up: the page as the browser draws it
- four pens: blue, black, red, green: the four reviewers
- a slip that names a number, held by a pin: a finding
- a slip with only an opinion sliding off the wall: a remark without measurement

The picture to remember: Opinion slips lose their grip and fall off the wall one after another, and only the slips with a number stay pinned
The rule for the eye: Only what carries a number stays on the wall
Where the comparison ends: Real reviewers are programs, not hands

## The rule it shows
a remark gets on the list only with a measurement, and one that a second measurement contradicts leaves it See `src/coordinator.ts:101`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Sam's rowing club wants new members. |  |
| 0:02 | Some of them cannot read the welcome. | "measured 2.89:1, #54647a on #111a28, 20 px" (`film/research/run.txt`); "limit 4.5:1 (WCAG 2.2, 1.4.3" (`film/research/run.txt`) |
| 0:05 | Sam looked, and said it was fine. |  |
| 0:08 | But looking fine is not a measurement. | "No measurement, no remark." (`README.md`) |
| 0:12 | So critwall opens the page in your browser, measures it with four reviewers, and lists what to fix. | "Four reviewers measure what is behind it, check each other and agree on one list." (`README.md`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:20 | A remark with no number falls off. | "No measurement, no remark." (`README.md`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:27 | Another reviewer tries to check it. | "A second measurement confirms the finding, or it contradicts it. Contradicted findings leave the list, and the report says why." (`README.md`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:29 | If they disagree, it comes down. | "A second measurement confirms the finding, or it contradicts it. Contradicted findings leave the list, and the report says why." (`README.md`) |
| 0:32 | The welcome line measures 2.89 to 1. | "measured 2.89:1, #54647a on #111a28, 20 px" (`film/research/run.txt`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:36 | It needs 4.5 to 1. | "limit 4.5:1 (WCAG 2.2, 1.4.3" (`film/research/run.txt`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:38 | And the slip names the colour that gets there. | "fix #768395 on the same background gives 4.53:1." (`film/research/run.txt`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:42 | Sam changes one colour. | "fix #768395 on the same background gives 4.53:1." (`film/research/run.txt`) |
| 0:45 | Now the welcome passes the limit. | "fix #768395 on the same background gives 4.53:1." (`film/research/run.txt`); "limit 4.5:1 (WCAG 2.2, 1.4.3" (`film/research/run.txt`) |
| 0:49 | Run it again, and it says what got fixed. | "1 fixed, 0 new, 15 still there" (`film/research/web-again.txt`) |
| 0:55 | The first list had sixteen findings. | " 16 Several buttons ask for the same attention" (`film/research/run.txt`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 0:58 | Three stop someone, six slow someone down, seven are worth a look. | "3 stop someone, 6 slow someone down, 7 worth a look." (`film/research/run.txt`); "Every finding names the element, the measurement, the limit with its source, and the change to make." (`README.md`) |
| 1:03 | A coding agent can read them too. | "`critwall mcp` is an MCP server" (`README.md`) |
| 1:06 | No key, no account, nothing uploaded. | "No key, no account, nothing uploaded." (`README.md`) |
| 1:10 | On a hundred and forty-two planted faults, it found fifty-two. | "\| Planted faults found, first run \| 52 of 142 \| 35 of 142 \|" (`README.md`) |
| 1:15 | The tool axe found thirty-five. Use both. | "\| Planted faults found, first run \| 52 of 142 \| 35 of 142 \|" (`README.md`) |
| 1:20 | Now new rowers get a fair welcome. | "fix #768395 on the same background gives 4.53:1." (`film/research/run.txt`); "limit 4.5:1 (WCAG 2.2, 1.4.3" (`film/research/run.txt`) |

## What it does not do
- It misses most planted faults, as does axe-core (`README.md`)
- It raised false alarms on good pages; axe-core raised none (`README.md`)
- It does not judge taste (`README.md`)
- It does not replace tests with real people (`README.md`)

## The look
The rowing club's page printed on a stiff matte sheet, pinned at its four corners to a cork wall with brass pins, one corner slightly lifting
Only what carries a number stays pinned; an opinion falls
Materials: cork board, matte paper, red grease pencil, brass push pins. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono. Music in D dorian, 96 beats a minute, played by marimba, felt.

## The scenes
- 0:00 **pinned** (open): The cork wall from the front. The club page, printed large, pinned by four brass pins; its grey welcome sentence is faint. A paper tag below says Sam, rowing club. The camera moves from the whole page to the faint sentence
- 0:05 **looksfine** (break): Same wall. A yellow slip saying Looks fine to me is held against the page under the faint sentence. The slip loses its grip and slides off the wall
- 0:12 **name** (name): The same page, whole. Four short grease pencils, blue, black, red and green, lie in a tray on the wall beneath it. The four pencils rise to the page
- 0:20 **pinfall** (turn): The wall beside the page. Many small slips are stuck around it: some with opinions only, some with a measured number and a pin. A red pencil circle is drawn around the welcome sentence. One after another the opinion slips fall off the wall, and only slips with numbers stay
- 0:32 **measured** (part): The surviving slip fills the picture: the real printed block with Measured 2.89:1, Limit 4.5:1 and the colour to use, pinned on the cork. The camera closes on the number 2.89 and then on the fix
- 0:42 **fixed** (part): On the wall, the printed page: the faint sentence, a strip showing the old colour struck through and the new one. Then a tablet leaning on the wall shows the real second review. The sentence turns readable, its red circle goes, and the tablet shows 1 fixed
- 0:55 **all** (whole): The same wall with the real report large on the tablet, and around it sixteen small numbered slips pinned in three rows, three red, the welcome one already taken down and ticked. The slips are counted up in three groups, then a slip is handed across to a small terminal card
- 1:10 **trust** (proof): Two paper tally strips pinned on the cork side by side, one of 52 marks and one of 35 marks, both out of 142. The two tallies are stamped, the longer one first
- 1:20 **end** (return): The first picture again: the club page on the cork wall, now with the welcome sentence readable and no red circle. The logo, the name, the command and the address stand beside it. The last pin is pressed in and the name is stamped

## Ideas that lost
- Sam needs new rowers to feel welcome, and the one sentence that says so cannot be read by some of them
- The one line of the stylesheet is the whole fault, because both a measurement decides it
- The hidden faults are a pop-up book, because both make the flat stand up
- Noor needs to send a sign-up page tonight, and a link to book a trial goes nowhere
- The page is its own report cut into layers, because both show only a remark with a measurement
- Ravi needs a timetable read aloud, because both the flaps and the list only keep a name a measurement can find
- Fixing is a canal lock, because both let you through only when the level is reached
- A review is a quarry blast, because both bring down only what has a crack

## Weak places that are left
- all: The sixteen slips are small.
- fixed: The way to the second report passes bare wall.
- name: The four reviewers are only small words and four pencils.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
