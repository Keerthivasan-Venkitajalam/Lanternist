# Why this film looks the way it does

**The Eleventh Guard**, 135 seconds, 16:9. The product is H-GC-JEPA: keerthivasan-venkitajalam.github.io/hgc-jepa

## The idea
Ten apple trees need ten guards, but one wrong sign in a program sends eleven, and the eleventh walks through the country looking for a tree until the sign is found.

- The row of ten trees ends and the eleventh guard finds no tree: f(10, 0) should give 10 and gives 11
- A gate made of the line while b <= x, that lets one more through when the count is already full: The sign <= is true once more when b is equal to x
- A hill full of signposts, one for each of the 75 possible changes: Today every change has to be made and run to see whether it is right, 25 times on average
- The signposts grow as high as the network guesses they are wrong, and stand in order, the lowest in front: The guessed run nearest to the wanted run is tried first
- The real page as a giant board: the first lamp stays dark, the second is green: Only what really gives 10, 0, 1 and 0 when it is run counts as repaired
- Four roads up one mountain, and the one with two walkers is the highest: On 833 real mistakes the network alone is below the old trick, both together are above it

The picture it was planned around: A long row of ten great apple trees with a guard under each, and one more guard with an 11 on his back standing where the row has ended, with no tree over him.
The rule for the eye: One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.
Where the comparison ends: The guards are only the numbers of the exercise, nobody walked anywhere. In this case the network was right at the second try; on most real mistakes its first guess is wrong, and alone it is not better than looking at the failing lines.

## The rule it shows
For every small change that is possible, the network guesses how the changed program would run, without running it. The change whose guessed run lies nearest to the wanted run is tried first. See `hgcjepa/web/engine.js:62`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Ten apple trees stand in a row, and every tree gets one guard. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 0:05 | Somebody wrote a small program to count the guards. |  |
| 0:08 | It says eleven. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 0:11 | The mistake is a single sign in a single line. | "2. 3.71 while b < x: 4 of 4 right WORKS" (`film/research/case.txt`) |
| 0:14 | Keep sending while you have fewer than ten, or exactly ten. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 0:18 | So after the tenth guard, the gate opens once more. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 0:23 | But there are seventy-five small changes you could make. | "75 possible changes, put in order without running one" (`film/research/case.txt`) |
| 0:26 | Go at it blind, and it takes twenty-five tries on average. | "blind: 25.3 tries until it works" (`film/research/case.txt`) |
| 0:32 | H-GC-JEPA takes a wrong program and imagines how every changed version would run. | "A neural network puts them in order by imagining how each new version would run." (`hgcjepa/web/index.html`) |
| 0:38 | The closer that comes to the right run, the shorter the post. | "A neural network puts them in order by imagining how each new version would run." (`hgcjepa/web/index.html`) |
| 0:42 | So the best guess stands in front, and nothing has been run yet. | "A neural network puts them in order by imagining how each new version would run." (`hgcjepa/web/index.html`) |
| 0:48 | Now they are run for real, in that order. | "A neural network puts them in order by imagining how each new version would run." (`hgcjepa/web/index.html`) |
| 0:50 | Its best guess is wrong. | "network: 2.0 tries until it works" (`film/research/case.txt`) |
| 0:52 | The second one takes the equals sign away, and it works. | "network: 2.0 tries until it works" (`film/research/case.txt`) |
| 0:57 | On the real page, every lamp is one of those changes. | "A neural network puts them in order by imagining how each new version would run." (`hgcjepa/web/index.html`) |
| 1:01 | The network needed two tries, where luck needs twenty-five. | "blind: 25.3 tries until it works" (`film/research/case.txt`) |
| 1:05 | And it found the same change the author made. |  |
| 1:09 | So the equals sign goes, and after the tenth guard the gate stays shut. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 1:14 | The eleventh can go home. | "f(10, 0) should give 10, gives 11" (`film/research/case.txt`) |
| 1:18 | One good case proves little, so it was tried on 833 mistakes that people really made. | "833 real mistakes that one edit repairs" (`README.md`) |
| 1:24 | Alone it beats luck, but an old trick climbs higher. | "**Alone, the model is not better than Ochiai**, which learns nothing." (`docs/real-bugs.md`) |
| 1:28 | That one looks at the lines that ran when the answer was wrong. |  |
| 1:31 | Use both, and they get further than either. | "Using both is better than either." (`hgcjepa/web/app.js`) |
| 1:35 | The plan for that test was written down before there was any result. | "The plan was committed before any result" (`README.md`) |
| 1:41 | You can write your own program into the page, and break it. | "You can also write your own program." (`README.md`) |
| 1:45 | Or watch it work through all 833. | "a second panel runs all 833 real mistakes, or 200 random programs, while you watch" (`README.md`) |
| 1:48 | The same network can often tell that a change will crash, | "can a probe trained on real execution embeddings tell, from the *prediction*, that an edit will make the program fail?" (`README.md`) |
| 1:51 | write a report that shows every step, | "hgcjepa repair bug.py --reference good.py --html repair.html" (`README.md`) |
| 1:54 | and it does all of it offline. | "The file works offline and its security policy blocks every network request." (`README.md`) |
| 1:57 | It only knows small programs with whole numbers, so big projects go by. | "Nothing here speaks for real repositories." (`docs/real-bugs.md`) |
| 2:02 | And it has to see how the right program runs. | "The model sees the accepted program's execution step by step. Someone repairing a real bug has only the expected outputs." (`docs/real-bugs.md`) |
| 2:07 | The guard goes home, and the next wrong program can be yours. |  |

## What it does not do
- Only small programs with whole numbers and two arguments, nothing here speaks for real repositories (`docs/real-bugs.md`)
- Alone the network is not better than the old trick that learns nothing (`docs/real-bugs.md`)
- Most first guesses are still wrong (`docs/real-bugs.md`)
- It sees the execution of the accepted program step by step, not only the expected outputs (`docs/real-bugs.md`)

## The look
The eleventh guard: the number 11 that the wrong program really gives for ten trees, on the back of a coat, on its way
A long row of ten great apple trees with a guard under each, and one more guard with an 11 on his back standing where the row has ended, with no tree over him.
Materials: printing ink, paper. Fonts: Fraunces, Jost, Courier Prime. Music in F major, 122 beats a minute, played by pluck, rhodes, marimba, reed, kalimba, organ, flute.

## The scenes
- 0:00 **row** (open):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 0:11 **sign** (break):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 0:23 **hill** (break):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 0:31 **order** (name):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 0:47 **second** (turn):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 0:57 **page** (proof): The real program at work behind the brass counter: lamps@5x.png, board@5x.png, verdict@5x.png The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences
- 1:09 **repair** (turn):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 1:17 **mountain** (proof):  A picture of your own, in film/shots/<id>.mjs (guide "own").
- 1:35 **checks** (proof): A hammer goes along the wheels and strikes each one: THE PLAN, REAL MISTAKES, RANDOM ONES, A WRONG GOAL Somebody walks along and strikes one wheel after the other with a hammer, and it rings (on a ship or a plane: round windows, and each one lights up)
- 1:41 **whole** (whole): The way splits: from one line run coloured lines to YOUR PROGRAM, 833 MISTAKES, CRASHES, A REPORT, OFFLINE, and one departs on each One line becomes many: the points are set at sentence 2 and the lines run on in their colours to 2 to 7 signs; at sentence 3 everything drives off
- 1:57 **limit** (part): Through a window BIG PROJECTS, TEXT, LISTS go by without a stop From a window: 1 to 3 places go by where it does not stop
- 2:06 **end** (return): It leaves along its way into the sun under fireworks, and the name stands large above it The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A walker stands where 75 roads begin and every wrong one costs a day, until somebody goes up in a balloon and sees from above where each road ends.
- A town has 75 dark street lamps and only one of them still works; a lamplighter who dreams of the lit street every night goes straight to the second post.

## Weak places that are left
- second: The board of lamps, seen from above, is held for less than a second before the real page comes
- repair: The number of the eleventh guard is partly behind the arm of the gate
- whole: The signs are small and the road is empty at first

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
