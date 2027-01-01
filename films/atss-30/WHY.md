# Why this film looks the way it does

**Around the Plate**, 89 seconds, 16:9. The product is ATSS: github.com/Keerthivasan-Venkitajalam/ATSS

## The idea
The robot drives a canteen table as a road: a drop, a thali that must not be pushed, a stain posing as a cup, and the spot under a plate once it is lifted, until it parks over its crumb box.

The way as it was planned at the start. The film itself is further down.

- The road stops at a cliff: the table ends: A robot that does not look down drives off the edge
- A great thali plate stands across the road: A bump-and-turn robot runs into what is standing there
- A coffee ring painted on the road, dressed up as a cup: A stain taken for a cup would be driven around and left dirty
- A round patch left where a plate stood: What stood on a spot hid the dirt under it; the robot must remember to come back

The picture it was planned around: A road that ends in a sheer drop, with a barrier before it, and the robot stopped short
The rule for the eye: One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.
Where the comparison ends: A table is not a road: the robot cleans it in rows and goes back and forth. And all of it has so far been simulated.

## The rule it shows
What is seen in fewer than 4 of 10 pictures of its place is a stain and gets wiped; what is there nearly every time is a cup and is driven around See `core/src/atss/perception.hpp:36`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Lunch is over, and the canteen table is not quite free. |  |
| 0:04 | A plate and some tissues are still on it, with crumbs in between. |  |
| 0:10 | A bump-and-turn robot just drives into things. |  |
| 0:13 | In simulation it runs into eight things on a table, and sometimes off the edge. | "But it runs into 8 things per table, falls off tables, and does not know what it missed." (`README.md`) |
| 0:19 | ATSS is an open robot that looks at a table and wipes around whatever stands there. | "It wipes or vacuums a table, stops at the edges, drives around cups and plates, and parks on its own crumb container." (`README.md`) |
| 0:24 | A small network tells crumbs from plates and tissues, and no picture leaves the robot. | "a network of 112,102 parameters, trained for this robot. No picture leaves it" (`README.md`) |
| 0:31 | Here it is at work in the project's own simulation. |  |
| 0:34 | The robot wipes with a plate and tissues still on the table. |  |
| 0:38 | Red rings mark what it will not touch. |  |
| 0:40 | The same things go on a list for your phone. | "The phone lists what stood in the way. Once that is gone, it cleans there too." (`README.md`) |
| 0:43 | Each one has its place, so you can find it. |  |
| 0:47 | So it wipes the table, and drives around the plate and the tissues. | "It wipes or vacuums a table, stops at the edges, drives around cups and plates, and parks on its own crumb container." (`README.md`) |
| 0:51 | Those stay where they are, for a person to lift. | "It wipes or vacuums a table, stops at the edges, drives around cups and plates, and parks on its own crumb container." (`README.md`) |
| 0:54 | Once they are gone, it comes back and wipes where they stood. | "The phone lists what stood in the way. Once that is gone, it cleans there too." (`README.md`) |
| 0:59 | But a stain can look like a cup from one spot. |  |
| 1:03 | A real cup keeps turning up in the next pictures. |  |
| 1:05 | Seen in fewer than four of ten pictures, it is a stain. | "In fewer than 4 of 10, it is a pattern or a stain and not a cup." (`CHANGELOG.md`) |
| 1:09 | So it gets wiped. |  |
| 1:12 | With every sensor working, it never fell. | "**Falls:** 0 in 13,000 runs with all sensors working." (`README.md`) |
| 1:15 | That is thirteen thousand runs, all of them simulated. | "**Falls:** 0 in 13,000 runs with all sensors working." (`README.md`) |
| 1:18 | Nothing has been measured on hardware yet. | "**The numbers come from the simulator.** Print tolerances, motor noise, heat, WiFi and the grip of the clamp show only on hardware." (`README.md`) |
| 1:21 | The parts, the code and the drawings are all open. | "\| Body \| 33 files to print and 38 screws, as STEP and STL \|" (`README.md`) |

## What it does not do
- All numbers come from the simulator; nothing has been measured on hardware (`README.md`)
- It sees only 33% of sugar and salt in drawn tests (`README.md`)
- The vacuum version is not safe from liquid (`README.md`)

## The look
The robot itself, as drawn from its own CAD, with its lid off, on its way
A road that ends in a sheer drop, with a barrier before it, and the robot stopped short
Materials: printing ink, paper. Fonts: Caprasimo, Jost, JetBrains Mono. Music in D major, 122 beats a minute, played by pluck, rhodes, marimba, reed, kalimba, organ, flute.

## The scenes
- 0:00 **lunch** (open): A luggage cart under a lamp; A PLATE, TISSUES, CRUMBS fall onto it one after the other A luggage cart
- 0:09 **bump** (break): A row in front of a door, every thing as long as its number (PLATE, CRUMBS, TISSUE, TISSUE), the traveller among them: it comes to a halt THE PROBLEM AND THE CURE, SEEN
- 0:19 **name** (name): A row in front of a door, every thing as long as its number (PLATE, CRUMBS, TISSUE, TISSUE), the traveller among them: a light goes along it and each gets its name and number THE PROBLEM AND THE CURE, SEEN
- 0:31 **real** (proof): The real program at work behind the brass counter: table.png, found@7x.png The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences
- 0:47 **around** (turn): A row in front of a door, every thing as long as its number (PLATE, CRUMBS, TISSUE, TISSUE), the traveller among them: the long ones go aside and the traveller goes through THE PROBLEM AND THE CURE, SEEN
- 0:59 **stain** (part): A glass as tall as a tower against the sun, on it "A STAIN": a magnifying glass, the words is seen through it One thing as tall as a tower, and something happens to it at sentence 2
- 1:11 **end** (return): It leaves along its way into the sun under fireworks, and the name stands large above it The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- The list of things left behind travels from the table to the phone of the person who can lift them.
- One crumb travels from a lunch table into the box, past everything that stands between it and the roller.

## Weak places that are left
- end: The road is empty for several seconds before the name fades in
- lunch: The table is shown as a luggage cart
- around: The white lettering on the cream crumb wagon cannot be read

## Let through
- end, on screen: "Open keerthivasan-venkitajalam.github.io/ATSS and watch it clean a table": 12 words on screen. Reason: The start line was fixed at the first step, which can no longer be changed; it is the address of the project website followed by what to do there.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
