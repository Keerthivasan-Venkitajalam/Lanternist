# Craft: what the six films know, for an engine that lets a small model make the seventh

Sources read: every WHY / README / post / script / code file of the six films, plus 11 to 15 stills per film (contact sheets in `scratchpad/craft/*.jpg`). Numbers marked **[M]** were measured on the finished mp4 with `craft/measure.py`, `craft/m2.py`, `craft/words.mjs`, `craft/ov.mjs`; numbers marked **[C]** are read from code. Everything else is judgement.

**How far to trust the thresholds.** There are four accepted films, one rejected as slop (first-cut) and one rejected for its subject (doll-house). One bad example cannot prove a rule. The numbers in part B separate this one bad film from these four good ones; treat them as alarms that make somebody look, not as a definition of quality. Where a popular rule does NOT separate them, it says so.

Path shorthand (all under `../../../`):
`W` = wicketgate/promo/linkedin, `WT` = wicketgate/site/tickets, `V` = fhe-vault-audit/promo/film, `VS` = fhe-vault-audit/site, `H` = hgc-jepa/promo/film, `C` = project-root/promo/film (vercel), `D` = C/doll-house, `F` = C/first-cut.

---
# A. The films

## At a glance

| | Wicketgate | vaultlint | hgc-jepa | critwall/vercel | doll-house | first-cut |
|---|---|---|---|---|---|---|
| Verdict | accepted | accepted | accepted | accepted, best received | craft fine, subject rejected | rejected: "slop" |
| Frame, fps [C] | 1080x1350, 30 | 1080x1350, 30 | 1440x1080, 24 (drawn on twos) | 1920x1080, 30 | 1920x1080, 30 | 1080x1080, 30 |
| Length s | 67.2 | 83.6 | 172.1 | 172.5 | 168.5 | 60.1 |
| Scenes | 8 | 7 | 23 | 10 | 12 | 11 captions, 1 place |
| Hard cuts | about 7 | 6 to 7, hidden by a lamp blink | 0 (22 paper wipes of 0.42 s) | 0 between scenes, camera glides | page flies off a wall and back | 0, one take |
| Words said | 106 | 141 | 369 | 312 | 207 written, no voice | 136 written, no voice |
| Words/s while talking | 2.78 | 2.77 | 2.70 | 3.59 | n/a | 2.55 if read in its slot |
| Words/s over the film | 1.58 | 1.69 | 2.14 | 1.81 | 1.23 | 2.26 |
| Share of film with talk | 0.57 | 0.61 | 0.79 | 0.50 | n/a | 0.89 (caption on) |
| Gap between phrases: median / p90 / max s | 1.56 / 2.75 / 4.3 | 0.73 / 2.2 / 7.5 | 0.60 / 1.2 / 1.6 | 1.08 / 4.0 / 4.8 | n/a | 0.45 / 0.45 / 0.45 |
| Sentence length median / p90 / max words | 7 / 11 / 12 | 5 / 8 / 10 | 6 / 11 / 20 | 5 / 9 / 14 | n/a | 5 / 11 / 14 |
| Loudness I / LRA / true peak [M] | -16.0 / 5.6 / -1.8 | -16.3 / 5.1 / -1.7 | -15.0 / 2.5 / -1.3 | -16.0 / 5.9 / -1.4 | -16.0 / 7.2 / -1.4 | -18.0 / 8.0 / -1.0 |
| Mean luma, range over time [M] | 0.77, 0.01 to 0.99 | 0.29, 0.04 to 0.85 | 0.54, 0.21 to 0.80 | 0.30, 0.00 to 0.90 | 0.24, 0.01 to 0.94 | 0.43, 0.20 to 0.79 |
| Hue families over 8% of coloured pixels [M] | 2 (one blue) | 1 (violet) | 3 | 3 | 3 | 4 |

## A1. Wicketgate: paper tickets

**Governing idea.** A site under crawler load is a queue, so show a real queue of paper tickets with one blue ticket for the one person.

**Metaphor to mechanism**

| Picture | Mechanism |
|---|---|
| "Take a number" | When server time runs out, visitors get a place in line. This is literally what the program does |
| White tickets reading "chrome, apparently", "safari, supposedly" | The user-agent is a claim |
| One blue ticket, "still reading / go ahead" | An established reader goes first |
| Address tickets passing faster and faster | Per-address limits never fire because each address appears once |
| Paper stacks, 1 sheet = 5 ms: 5, 12, 70, 100, 300 sheets | Measured cost per page. Heights are data |
| Large arch, small blue door | The logo, and the literal meaning of "wicket gate" |

**Why it works.** Nobody needs to know "reverse proxy". The metaphor is the behaviour, not a decoration on it. One colour does all the pointing. Then the metaphor stops: a 14 s recording is the proof, and 9 s on plain black are the limits.

**Beats**

| s | Beat | Job |
|---|---|---|
| 0 to 10.6 | One person, then the camera pulls back over the line | concrete human, then scale |
| 10.6 to 18.4 | Addresses | the obvious fix fails |
| 18.4 to 21.4 | The gate alone | name, once, at 28% of the film |
| 21.4 to 25.2 | Stacks | half of the mechanism |
| 25.2 to 32.2 | Turns | other half |
| 32.2 to 46.2 | Same site twice, real recording at 3x (said on screen) | proof, 21% of film |
| 46.2 to 55.2 | Three limits on black, no picture | honesty, 13% of film |
| 55.2 to 67.2 | Person at the front again, name, address | return, last line is the product in five words |

**Visual system.** Paper `#fafaf9` on `#fff`, ink `#1d1d1f`, grey `#86868b` / `#6e6e73`, one blue `#0071e3`, race on `#f5f5f7`, limits `#f5f5f7` on `#000`. Inter only. Headline 96 px = 7.1% of height, line-height 1.01, tracking -0.05 em, at 5.3% / 6.2% inset from left / top, always the same place. Limits 88 px (6.5%). Small text 31 to 36 px (2.3 to 2.7%). Never more than 2 headline lines. Light: 144 samples per frame, 24 shutter moments, two thirds sky, one third large window, open floor normalised to exactly white. Lens blur radius 0.075 close, 0.02 to 0.03 wide. fov 31 to 38.

**Motion.** Camera uses smootherstep `6k^5-15k^4+10k^3`. Line: eye (0.06, 0.9, 3.15) to (0.45, 2.0, 5.7) between 3.4 and 6.6 s. Idle drift under every hold (for example -0.05 units/s), so a hold never freezes. Text rises 34 px over 0.7 s with quartic ease-out, opacity in 0.4 s, out 0.25 s. Counter pops 7% for 700 ms. The final picture holds still for 3.4 s.

**Sound.** No samples. Every tick is derived from the picture: a ticket passing the front, a sheet landing, a page opening. In the race each opened page is a note, low D without the gate, rising pentatonic with it, so the result is audible. Quiet pad, thins to two low notes for the limits. No-voice mix is -26.4 LUFS; speech sits 11 dB above the gaps [M].

**Voice.** ElevenLabs v4, "Larry", stability 50, similarity 75. Two readings, one chosen because one key phrase is clearer. Cut into 15 cues, each put on its scene. "Wicket gate" is spelled as two words for the voice.

## A2. vaultlint: banknote and ultraviolet lamp

**Governing idea.** Vault code looks fine until somebody looks at it the right way; people already do that to money, with an ultraviolet lamp.

**Mapping.** Contract = banknote, drawn curve by curve from the contract address (same address, same note: a fingerprint). Tool = lamp. Finding = a line that glows. 28 past hacks = one printed sheet, the six that were missed are left dark on the same sheet. Two empty places read "room for" and "yours."

**Why it works.** The first four seconds let you believe the wrong thing ("every vault looks fine in daylight"), then the switch clicks on the word "off". The trick can only work in the dark, so the form forces the drama. Misses are inside the hero image.

**Beats (film seconds).** 0 to 5 daylight claim, switch. 5 to 21 one real case slowly ($399,000, two lines glow). 21 to 41 three other kinds of mistake at about 3.5 s each, then all 28 and the count, then "six stay dark". 41 to 53 try it: type address, note is printed. 53 to 63 the control group, 22 undrained vaults, 20 quiet. 63 to 73 what it cannot do, "dark is not the same as safe". 73 to 84 light on, name, command, address. The product is first named by the voice at 76.8 s (92%).

**Visual system.** Day: `#efeadb` to `#d3ccb8`, ink `#12392f`, rust `#a5401d`. Night: `#080318` to `#120a35`, halo `#3b23b0`, words `#cfc8ff`, glow `#e4ff5c`, cold `#a9e4ff`. Caslon plus Sometype Mono, all lower case. Headlines 98 px (7.3%), one-number shots 138 px (10.2%), openers 146 px (10.8%), subline italic 46 px (3.4%). Contrast 9.3:1 by day, 12.7 to 17.9:1 by night. Material: cotton paper noise, ink with height so it has a lit side, curl and flutter; lamp has a rim, a spill, fibres that fluoresce.

**Motion.** One keyframe function `via(t, keys)` with smootherstep. Lamp has a hand tremor (0.004 to 0.006 of the sheet at 1.3 to 3.1 rad/s) that shrinks to 0 when the beam is wide. Lamp strikes with two false starts (0.05, 0.12, 0.17, 0.25 s) then a 1.2% flicker. Between scenes the lamp goes out for about 0.2 to 0.7 s and the next object is already on the table: a motivated cut. Text 34 px rise over 0.55 s, lines staggered 0.09 s, out 0.16 s. Text stays 2.1 to 5.2 s, median 3.0 s, median 0.52 s per word.

**Sound.** Switch, tube with false starts and 100 Hz hum, glass note per glowing line, paper, press at 8 beats/s, keys. Same moment list as the picture (`beats.mjs`), so they cannot drift. Chord major by day, open and low by night. tanh soft clip. Speech 9 dB above gaps.

**Voice.** Second reading used because the first sentence closes properly. Picture was slowed for the voice (80 to 84 s) only where the lamp rests: a piecewise map `[story second, film second]`. Later pickup lines from another day are levelled per file and end within 2 dB.

## A3. hgc-jepa: 1970s science film about pies

**Governing idea.** A network that predicts what a program change would do is a cook who reads a recipe and imagines the pie.

**Mapping.** The pie was found, not invented: the network was run over real contest mistakes and one was about apple pie (submission 837814). Program lines = recipe cards. **Solid ink = really run, halftone dots = only imagined**: one visual rule carries the entire concept. 64 dots = the network's real 64 numbers. 15 crashing changes = 15 cards on fire, all at the back because the network put them there.

**Why it works.** The viewer is asked a question they can answer (3 apples, 5 slices, how many pies) and is a participant by second 15. A hard term is given once in full, then reduced to seven words: "Don't picture every crumb. Picture the pie." A wrong first guess stays in.

**Beats.** 0 to 16 question. 16 to 30 the wrong program, 1 fix in 40. 30 to 40 bake all, or imagine. 40 to 60 name, long name once, short idea. 60 to 85 how it learned. 85 to 100 why it works. 100 to 126 it does it. 126 to 158 luck, old trick, both, what falls apart (19% of film is results and limits). 158 to 172 small network that never tasted a pie, "have a guess yourself". Name at 40.2 s (23%).

**Visual system.** Four inks printed as separate plates: mustard `#ecae2c`, tomato `#dd4a26`, teal `#18686e`, brown `#2c1d16`, paper `#f0e4c8`. Plates out of register by up to 1.8 px, screen angles 0 / 15 / 75 / 45 degrees. Caprasimo titles, Jost, Courier Prime. Titles 104 to 236 px (9.6 to 22%), up to 400 px (37%) for "Why?". Smallest reading text 24 to 34 px (2.2 to 3.1%). Each scene is one flat background ink, so scene changes are colour changes (6 background colours [M]). Grain, dust, scratches, gate sway, rounded frame corners.

**Motion.** Everything on twos: `floor(frame/2)*2/24`. `pop` = back ease-out, overshoot, 0.30 to 0.45 s. `ease` = cubic out, 0.5 s. `sway` = a new random tilt of up to 0.015 rad four times a second, so paper never lies dead (0% still frames [M]). Wipe: next sheet pushed in, slanted hand-cut edge, 0.42 s, side alternates. Iris out over 0.8 s.

**Sound.** 104 bpm, swing 9% of a beat. Electric piano, bass, brushes, flute tune only when "everybody" plays. A PLAN lists 32 changes of chord set and band size (0 to 3) tied to sentences. Tape wow, projector claw at 24 Hz. Ducked at 3.2:1. Speech only 2.5 dB above the gaps because the band fills them: works for this genre, do not copy as a default.

**Voice.** "George", calm storyteller. No picture has a time of its own: all hang on `T[id].from`. "JEPA" was read as "yeppa"; respelled "jep-uh" and the J checked acoustically.

**Weak spot.** 91.7 to 92.2 s is an empty cream sheet: elements wait for a phrase while the scene has already arrived.

## A4. critwall: vercel.com taken apart in a dark studio

**Governing idea.** You only see the front of a page; behind it are its words, its links, its names and who can use them, and each reviewer looks at another layer with another instrument.

**Mapping.** Page = 1.6 m by 7 m object on steel cables. Five sheets = the page's real layers, each photographed separately from the live DOM. Aesthetic = blue measuring bar that exaggerates two whites 1 step apart. Flow = a thread from each of 97 visible links to 89 real addresses. Accessibility = a frame that switches the picture off and leaves only names. Persona = no mouse, wider letters, sunlight. Disagreement = eight red rings turned green by eight photographs of the real focus ring.

**Why it works.** Subject was chosen by evidence: six good sites reviewed, the one kept had exactly one small true find per reviewer plus one real disagreement. Subject is beautiful and respected ("on a page like this, nine is a compliment"). Every reviewer has the same grammar: colour bar, name, question, demonstration, then measured / limit / fix. The set is the evidence: real pixels, not an illustration.

**Beats** (96 bpm, one bar = 2.5 s, every scene a whole number of bars)

| s | Beat |
|---|---|
| 0 to 12.5 | the page, praised, camera pulls back to all 7 m |
| 12.5 to 25 | splits into five sheets |
| 25 to 42.5 | Aesthetic |
| 42.5 to 60 | Flow |
| 60 to 82.5 | Accessibility |
| 82.5 to 112.5 | Persona, three people |
| 112.5 to 132.5 | they disagree, eight remarks withdrawn |
| 132.5 to 145 | nine pages, 73 withdrawals |
| 145 to 160 | what is left: nine notes |
| 160 to 172.5 | "Is it beautiful?" name, disclaimer |

**Visual system.** Near black `#040508`, haze blue, words `#f1f4f8`, grey `#a7b1be`, four tints `#4f9dff #ffad33 #ff5545 #3ddc84`, used only for their reviewer. Routed Gothic for names, Atkinson Hyperlegible for reading, Atkinson Mono for code. Reviewer name 86 px (8.0%), logo 190 px (17.6%), counter 170 px (15.7%), body 34 to 44 px (3.1 to 4.1%), smallest 24 px (2.2%) for the words "measured / limit / fix". Text column at x = 110 of 1920 (5.7%); subject shifted right with `ox` 0.17 to 0.23 of the frame width; a gradient `wash` darkens the left so words always sit on black.

**Motion.** 50 camera keys over 172 s: target point, width in page pixels (280 to 17,800), yaw up to 48 degrees, pitch up to 7, lens. Width interpolates in log space, so zoom speed looks constant. Yaw drifts by 0.6 degrees on a sine at all times. Fov 32 horizontal. 120 samples: 8 shutter moments over half a frame, 15 light and lens samples each. Text in 0.5 to 0.7 s with a 14 px rise; note rows staggered 0.28 s.

**Sound.** One instrument per reviewer: glass, plucked string, reed, felt piano. Each solo in its scene. In the disagreement reed and piano sit a semitone apart until the last ring, then resolve. At the list all four play together and fit. This is the metaphor in sound.

**Voice.** "Adam". Recording is 1:55, film 2:52: the voice waits for the picture. Reading is fast (3.6 words/s) but only half the film is spoken. Aligned word by word with wav2vec2; phrases cut at the quietest point between them. The finished film was transcribed again.

**Weak spots.** 82.0 to 82.6 s: a fast move past blank white page area. First frame is black, so a poster is needed.

## A5. doll-house: craft good, subject rejected

**Idea.** You know your own website like your own house, so you miss the door without a handle; four strangers walk through. Seven pages = seven rooms, one joke per room, then the real page in full with the real element marked, then the yellow note measured / limit / fix.

**Good.** Place, characters, a joke per point, then the real thing in detail: this is the structure the user had asked for. Waltz at 90 bpm in which the metronome was in the music from second 0 and is left alone in the résumé room. Light: warm bulb per room, bounce in the wall's colour. Palette dusk blue `#101c33`, cream `#fff3da`, note yellow `#ffdf5e`.

**Why rejected.** A portfolio with faults on every page says more about the page than about the reviewers. It is also the maker's own site. **Lesson: the subject under test must be admired, and faults must be few, small and true.** Secondary signs: 7 repeats of one template (gag, page, note) at 13 to 20 s each; when the real dark, busy pages fill the frame the busy-tile share is 0.38 against 0.19 to 0.26 for accepted films [M].

## A6. first-cut: rejected as slop

**Idea as written.** A design-school crit: pages pinned on a wall, four grease pencils mark them. This is the product's name acted out.

**What is wrong, visible in the stills**
1. One flat place for 60 s. A 3x3 grid of small screenshots is on screen at the start, middle and end. 7 of 9 are dark pages of the same site.
2. The caption bar repeats the script word for word (11 of 11), up to 21 words and three lines, on an opaque box covering up to about 16% of the frame and often covering the pictures.
3. The big text explains the tool: "Critwall pins each one up, and four reviewers walk over." No question, no person, no surprise.
4. Four labelled tabs, badges with the numbers 13, 13, 21, 66, 32, 12, 17: dashboard furniture.
5. Camera whips over the wall. Around 38 s the frame shows only edges of prints. The 90th percentile of frame change is 0.164 against 0.034 to 0.062 in accepted films [M].
6. Constant pace: every gap is exactly 0.45 s, 89% of the film has a caption on.
7. Sound: mono, 30 lines of code, a sine drone; spectral centroid 174 Hz against 1,000 to 1,250 Hz [M].
8. End card with three stacked slogans.

**What it had, and was still slop:** true claims, measured evidence, limits said, no hype words, no em dash, good fonts, deterministic code, a WHY.md. **Honesty and polish are necessary and not sufficient.** What it lacked is an idea that turns the mechanism into something to watch.

---
# B. What accepted films share and the rejected one lacks

Rows 1 to 6, 8 to 16, 24, 25 and 32 to 35 use measured or computed values; rows 17 to 23, 26 to 31, 36 and 37 were read from code and scripts by hand, and their gates are proposals. Within B1, strongest separators first. "Values" are W / V / H / C, then D, then F.

## B1. Rendered frames

Method for all frame metrics: `ffmpeg fps=6, scale=320:-2:flags=area`, luma from sRGB values without linearising, tiles of 16x16, edge = |dx|+|dy| > 0.06. See `craft/measure.py`.

| # | Property | Measure | Values | Gate |
|---|---|---|---|---|
| 1 | The frame is quiet; one thing to look at | busy tiles (over 15% edge pixels), median over film | .19 .26 .25 .26, D .38, **F .48** | ≤ 0.30, warn at 0.27 |
| 2 | Empty space is used | flat tiles (under 1% edge pixels), median | .65 .47 .43 .56, D .37, **F .29** | ≥ 0.40 |
| 3 | No tiny unreadable detail | mean difference between a 480 px frame and its own 4x4 box average, median | .018 .020 .017 .019, D .023, **F .034** | ≤ 0.024 |
| 4 | Camera never whips | 90th percentile of mean luma change between 6 fps frames | .034 .040 .060 .062, D .060, **F .164** | ≤ 0.07 |
| 5 | Light changes with the story | min and max of frame mean luma | spans .98 .81 .59 .90, D .93, F .59 | span ≥ 0.55. Weak: F passes |
| 6 | Few hues | 30-degree hue bins with over 8% of pixels whose chroma > .18 | 2 1 3 3, D 3, **F 4** | ≤ 3, plus neutral |
| 7 | Always something there | longest run with under 0.4% edge pixels, opening and ending excluded | nearly 0. H and C have lapses of about 0.5 s that this metric missed | flag ≥ 0.4 s; also check the frame with the text column masked |
| 8 | Headline is big | headline font px / frame height | 7.1%, 7.3 to 10.8%, 9.6 to 37%, 8.0 to 17.6%, D 10%, **F 3.7%** | main text ≥ 7%; nothing meant to be read < 2.2% |
| 9 | Contrast | WCAG ratio of text ink and the pixels behind it | main text 9.3 to 18.5. Accent words fall to 3.3 (tomato on cream), wicket grey 3.6 | main ≥ 7, any reading text ≥ 4.5, giant accent words ≥ 3 |
| 10 | Holds are alive | share of 6 fps steps with change < .0008; longest such run | .24/4.2 s, .10/2.7 s, 0/0 s, .06/1.0 s, D .15/2.0 s, F .04/1.8 s | longest still ≤ 3 s except the limits card and the last picture. Does not separate F |
| 11 | Variety without chaos | distinct set-ups (32x32 thumbs, new if mean diff > .09) per minute | 12.5 5.7 15.3 21.9, D 12.1, F 25 | 5 to 22. Counts camera travel as variety, so F scores high: use with #4 |

**What does not separate good from bad:** mean brightness, saturation, contrast range, number of cuts, LRA, onsets per second (3.2 to 3.7 good, 3.6 bad), film length.

## B2. Script text

| # | Property | Measure | Values | Gate |
|---|---|---|---|---|
| 12 | Screen text does not repeat the voice | share of screen texts of 3+ words found verbatim in the script | .85 .57 .40 .26, D .30, **F 1.00** | ≤ 0.30. **Note the trend: older accepted films break the user's later rule.** Follow the newest film. Silent viewers get the caption file |
| 13 | Screen texts are short | words per text | V median 5, max 11; W ≤ 7; C mostly ≤ 8; **F median 11, max 21** | median ≤ 6, max 11 (URL and quoted evidence exempt) |
| 14 | Sentences are short | words per spoken sentence | median 5 to 7, p90 8 to 11, max 10 to 20; F 5/11/14 | median ≤ 7, p90 ≤ 11, max 14 (one exception for a result sentence). Does not separate F |
| 15 | Silence is given | spoken seconds / film seconds | .57 .61 .79 .50, **F .89** | 0.45 to 0.65; up to 0.80 only for an explainer with a playing band |
| 16 | Pauses vary | median, p90, max gap | see table in A. **F: all 0.45** | p90/median ≥ 1.7, at least 3 gaps ≥ 1.2 s |
| 17 | Starts with a thing, not the tool | first sentence: product name, "tool", "we", "introducing", a category noun? | "This is the line for a small website." / "every vault looks fine in daylight." / "A film about guessing." / "This is a very good website." | product name not in the first 2 sentences and not before 12% of film. W 28%, V 92%, H 23%, C 13%, **F 8%** |
| 18 | The viewer can verify something in the first 20 s | reviewer question: name what a stranger can check, count or predict | how many pies; looks fine, then does not; look as long as you like | must be answerable in one clause |
| 19 | Limits are said aloud | seconds of voice and picture given to limits; count of distinct limits | W 9 s / 3; V about 10 s / 3, plus "six stay dark"; H about 20 s / 4; C "it is worth a look", eight withdrawn | ≥ 2 limits, ≥ 6% of film, in the voice, not only in small print |
| 20 | Claims have a source | table: sentence, number, source file or command | 100% in WHY.md, also in D and F | 100%. Does not separate F |
| 21 | Register | regex for hype words, I/my/we/our, em dash, exclamation marks | 0 in all six posts | 0. Does not separate F |
| 22 | The film and the post differ | shared 5-word runs between post and script | V post tells the Yearn story, H post the failed hyperbolic part. W predates the rule and overlaps | ≤ 2 shared runs, name and URL exempt |
| 23 | Same grammar for the same kind of thing | each comparable item shows the same fields in the same order | C and D: measured, limit, fix | exact match of field names |

## B3. Timeline

| # | Property | Measure | Values | Gate |
|---|---|---|---|---|
| 24 | Scenes have room | scene seconds | W 3.0 to 14; V 10 to 17; H 2.3 to 16 (median 6.7); C 12.5 to 30 | 2.5 to 30; a scene under 5 s carries one sentence |
| 25 | Text can be read | visible seconds / words | V median .52 s/word, min .33, stays 2.1 to 5.2 s | ≥ 0.33 s/word and ≥ 2 s in total |
| 26 | Something new every few seconds | gap between timeline events (text, sound cue, object, camera arrival) | C: 50 camera keys in 172 s, one per 3.4 s, plus text; V: a text about every 3.6 s | no gap > 6 s, except a declared hold |
| 27 | Proof is long | seconds showing real recording, real pixels, real source or real data | W 14 s (21%); V almost all code is real; H real program and vectors; C real page throughout | ≥ 20% of film |
| 28 | The middle has a turn | a beat where an earlier claim is broken or withdrawn | addresses fail; light goes off; first guess wrong; eight remarks withdrawn. **F: none** | ≥ 1, between 5% and 80% of film |
| 29 | The end returns | last scene reuses the subject of the first, changed | blue ticket; daylight note; sunrays; page on cables | required |
| 30 | End card is slim | elements after the name appears | name, one line, one address (V adds a command) | ≤ 4 elements, last picture stays ≥ 3 s, voice tail 1.5 to 5.7 s |
| 31 | Text leads or meets voice | text start minus phrase start | W -0.15 s, V -0.1 s | -0.3 to +0.2 s for labels; a reveal must come ON its word |

## B4. Sound

| # | Property | Measure | Values | Gate |
|---|---|---|---|---|
| 32 | Loudness | ebur128 | I -15.0 to -16.3, TP -1.3 to -1.8; F -18 / -1.0 | I -16 ±1, TP ≤ -1.0 |
| 33 | Voice above the bed | RMS inside phrases minus RMS in gaps | 11.1 9.2 **2.5** 7.4 dB | ≥ 7 dB; 2 to 4 only with a music-led film, and then a speech model must read every word |
| 34 | Not a drone | median spectral centroid at 16 kHz | 1001 1108 1247 1105, D 1351, **F 174 Hz** | 700 to 2000 Hz. Voice raises it: also check the no-voice mix for material above 500 Hz |
| 35 | Stereo | side RMS / mid RMS | .08 .10 .07 .12, D .26, **F .00** | ≥ 0.05 |
| 36 | Sound comes from the picture | every sound effect has an event id in the shared timeline | all; F too | 100% of effects, offset ≤ 1 frame |
| 37 | Music has a structure | number of distinct chord or arrangement sections | W 8, V 14, H 32, C 10 scenes with 4 themes; **F 2** | ≥ 1 change per scene |

## B5. Judged by a model looking at stills (no reliable pixel measure)

Ask for each scene's middle frame, one question at a time, answer yes/no with the evidence named:
- Cover the text. Can you still say what is happening? (F: no. W, H: yes.)
- Is there exactly one subject? What share of the frame is it? Usual share in accepted films: 25 to 60%.
- Is there a real material with light on it (paper, ink, glass, wood)? Name it.
- Could this frame belong to an ad for another product? If yes, fail.
- Put this film's contact sheet next to those of earlier films. Do any two frames share palette AND material AND layout? If yes, fail.

---
# C. The process, as a procedure

Rules for the small model: one step at a time, write the output into a file before the next step, never skip a gate, never invent a number. Where taste is needed, generate many, score with the rubric, take the best, and let a separate review call that did not make the thing score it again.

## C1. Find the real mechanism

Read the code, not the README. Fill in:
```
INPUT     what goes in, as a thing somebody could hold
DECISION  the one rule that decides, with file:line
OUTPUT    what comes out
CONTRAST  what the usual tool does instead, and the exact moment it fails
SURPRISE  what a competent stranger would guess wrong
VERB      one physical verb for the DECISION (queue, glow, sort, weigh, boil down, withdraw)
```
Test: say it without the category noun. "Reverse proxy" fails; "when time runs out, visitors take a number" passes.

Worked examples from the films: Wicketgate VERB = queue, SURPRISE = blocking addresses does nothing. vaultlint VERB = glow, SURPRISE = the robbed vault looks fine. hgc-jepa VERB = imagine, SURPRISE = guess the pie, not the crumbs. critwall VERB = take apart, SURPRISE = one reviewer talks another out of it.

Failed example: first-cut VERB = "mark". Marking is the output, not the decision. critwall's real decision is "a remark only stays if nobody can measure it away". That sentence became the best scene of the next film.

## C2. Find evidence

1. Run the product on real input. Save raw output in `research/`.
2. List at least 12 facts: `fact | number | how measured | command or file | what would make it false`.
3. Measure each fact you intend to show a second time WITHOUT the product (`C/verify.mjs`). Two disagreeing numbers: drop the fact, or fix the product.
4. Write the unflattering list: what it misses, where it is slow, where the old way wins. At least 4 entries. Two go into the film.
5. Look for a gift: a real case that is already an image. Search the real data for a case a stranger can work out in their head (`H/research/pick.mjs` compared 19 short mistakes and found pies).
6. If the film needs a subject (a site, a repo, a dataset), run the product on at least 6 respected candidates. Score each: admired by strangers 0 to 3, one small true find per feature 0 to 3, contains one real turn or disagreement 0 to 3, looks good at full frame 0 to 3. Take ≥ 9 of 12. Reject the maker's own things and anything that fails everywhere.

Traps already met: false alarm from measuring mid-fade; counting links inside closed menus (137 became 97); a rounded 38 px that was 45; "every vault hack" when it was nine; a number that flatters because the example was picked. If the example is a good day, say so in the film ("It isn't always this good").

## C3. Produce many concepts

Make 24, in six groups of four. Each group has a forced source, so they cannot all be the same idea:
1. Everyday objects that do the VERB already (a ticket roll does queue).
2. A trade or profession that does it (banknote examiner, cook, restorer).
3. A place where it happens (kitchen, studio, darkroom, sorting office).
4. A film or print genre from before 1990 that explained such things (school film, engraving, weather map).
5. The product's name taken literally (wicket gate: a small door in a large one).
6. The real artefact itself, enlarged, cut open or taken apart (the page as a 7 m object).

For each write exactly:
```
SENTENCE  X is a Y, because both Z.          Z must be the DECISION, not a mood
MAPS      5 rows: picture element -> mechanism part
DATA      which real number sets which size, count, order or position
TURN      what looks true first and breaks, and at which moment
RULE      one visual rule that carries meaning without words (solid = run, dots = imagined)
BREAKS    where the comparison stops being true
FIRST     the first frame, as a still
```

## C4. Reject the obvious

Kill at once if any is true:
- Another product in the same category could use it unchanged.
- It is on the banned list: network globe, glowing nodes, shield, lock, brain, robot, rocket, circuit board, dashboard on a laptop, terminal typing as the main picture, puzzle pieces, traffic light, magnifying glass as the main picture, iceberg, gears, "before / after" split as the whole film.
- Fewer than 4 MAPS rows point at real parts of the mechanism.
- No DATA row.
- It acts out the product's name and nothing else (first-cut).
- It shares material, palette or format with an earlier film of the same maker. Keep a registry: `film | aspect | fps | background | materials | fonts | hues | instruments | camera`. A new film must differ in at least 6 of the 8 properties after the name.

## C5. Choose

Score 0 to 3 each, by a call that sees only the concept card:

| Criterion | 0 | 3 |
|---|---|---|
| Fidelity | mood only | every element is a mechanism part |
| Instant | needs explaining | everybody has held or seen one |
| Data in the picture | none | sizes and counts are measured values |
| Turn | none | the form itself forces the reveal |
| Beauty | screenshots | a material worth looking at with the sound off |
| Limits fit in | need a disclaimer | the misses are part of the main image |
| Buildable | needs footage or people | paper, light, simple solids, type |
| Different | like an earlier film | nothing shared |

Fidelity and Turn count double. Maximum 30. Under 21: go back to C3. Take the top three to style frames (C8), not only the winner.

Scores the known concepts would get (my judgement): banknote and lamp 29, vercel taken apart 28, tickets 27, pies 27, doll-house 21, pinned wall 11.

**Worked example (invented, to show the method on a new product).** Product: a tool that finds cron jobs which stopped running without an error. DECISION: alerts when an expected event is absent. VERB: miss. Obvious ideas killed: alarm bell, calendar, dashboard. Candidate from group 3: a night watchman's round, with a key turned at each station, leaving a paper disc with punched marks.
```
SENTENCE  A cron job is a watchman's round, because both prove themselves by a mark, and trouble is a mark that is not there.
MAPS      station -> job; punched mark -> heartbeat; paper disc -> the schedule; gap in the ring -> missed run; the reader of discs -> the tool
DATA      one real day of runs drives every punch; the gap is a real missed backup
TURN      the building is quiet and everything looks fine; quiet is the problem
RULE      a mark = it ran; blank paper = nobody knows
BREAKS    a job can turn its key and still have done nothing: this is the limit to say aloud
FIRST     a paper disc on black, 24 small holes, one place without
```
Fidelity 3, Instant 2, Data 3, Turn 3, Beauty 3, Limits 3, Buildable 3, Different 3: 3x2 + 2 + 3 + 3x2 + 3 + 3 + 3 + 3 = 29.

## C6. Write the script

Skeleton, with shares taken from the accepted films:

| Share of film | Beat | Sentences |
|---|---|---|
| 0 to 8% | A thing the viewer can see. No product | 1 to 3 |
| to 20% | The belief breaks, or the usual fix fails | 1 to 3 |
| to 30% | The name, once, with a verb | 1 |
| to 60% | The mechanism, one part per scene, one number each | 4 to 12 |
| to 80% | Proof: real run, real page, real case. Say how it was made (3x speed, simulated) | 2 to 8 |
| to 92% | What it does not do. Slower, darker, less music | 2 to 4 |
| to 100% | The first image again, changed. Name. Address | 1 to 3 |

vaultlint shows the name may come last if the picture carries the identity.

Budget: words = seconds x 1.7 (range 1.6 to 1.9; explainer up to 2.1). 60 s = 100 words. 90 s = 150. 170 s = 300.

Sentence rules:
1. Say it to a stranger across a table. Median 6 words, maximum 14.
2. Concrete noun, plain verb. Numbers as the ear wants them ("a hundred and six stops").
3. One dry line per minute at most, about the product's own modesty or the world, never at a person: "And it has never tasted a pie."
4. Each limit is a full sentence of the same weight as a claim.
5. No I, we, our, built, powerful, seamless, revolutionary, effortless, unlock, supercharge, game-changing, cutting-edge, simply, just. No em dash. No exclamation mark. No "not X, but Y" more than once.
6. Do not claim more than was tested: "may", "about", "on one laptop", "as far as we know".
7. Spell for the voice in a separate field: "Wicket gate", "jep-uh". Captions keep the right spelling.

Rewrite drill, worst first:

| Before | After | Why |
|---|---|---|
| Critwall pins each one up, and four reviewers walk over. | This is a very good website. Look at it as long as you like. | starts with the viewer's own eye |
| One measures what you see. One follows the way through. | Flow wants to get somewhere. | a character with a wish, not a feature |
| Every mark says what was measured, what the limit is, and what to change. | (nothing; show the three rows) | the picture already says it |
| Whether it looks good is not measured. | Is it beautiful? You can see that for yourself. | same limit, as a remark to a person |

Then write screen text separately: labels, quantities, quotes from the evidence, the question a part asks. Test each: delete it; if the voice alone gives the same information, it stays deleted.

## C7. Plan the shots

One row per scene, in one file that picture, sound, captions and voice all import:
```
id | seconds (whole bars) | says | sees | the ONE thing that changes | real data used | camera from -> to | text (≤ 6 words) | sounds and their event ids | light | leaves how
```
Rules:
- Fix the tempo first. 96 bpm gives 2.5 s bars; scenes are whole bars. Exception: voice-led films hang on sentences (hgc-jepa).
- `sees` must make sense without `says`.
- Exactly one change per beat. Order: picture moves, arrives, 0.2 to 0.5 s later the fact is marked, then text, then hold 1 to 3 s.
- Text zone and subject zone never overlap. Portrait: words in the top 25%, subject below. Landscape: words in the left third, subject offset right by 0.17 to 0.23 of the width.
- A camera move takes 1.0 to 4 s. Zoom interpolates in log space. Move ≤ 1.5 frame widths per second of anything you want read. Never cross an empty part of the subject for longer than 0.3 s: route around it or pull back.
- A transition needs a cause in the world: lamp goes out, sheet is pushed in, door opens, page returns to its wall.
- The limits scene gets less: less light, fewer notes, no motion. Never faster.

## C8. Style frames

For the top three concepts, build 3 stills each: opening, the densest explanation, the limits. At full size with real text. Then:
1. Run gates 1, 2, 3, 6, 8, 9 on them.
2. View at 270 px wide (a phone feed). Main text must still be readable.
3. Ask B5's questions.
4. Fix one material property at a time: edge, thickness, shadow softness, grain, a lit side for ink.
5. Choose. Write down 3 to 6 hexes, 2 to 3 fonts with licence, sizes in % of height, inset, easing functions. Nothing outside this list later without a reason.

Material checklist, "real" at first sight: contact shadow plus soft shadow; no pure flat colour on a large area (grain ±1 to 2 of 255 at least); edges with thickness; small irregularity from a seeded hash; one key light direction; light objects not clipped, dark ones not zero.

## C9. Voice

1. Time the film with a free computer voice first.
2. Record two readings. Transcribe both. Reject wrong words. Choose by the clarity of the one phrase the film leads up to.
3. Align words, cut phrases at the quietest moment, place each on its picture. Phrases may not overlap: fail the build if they do.
4. If a phrase is too long, slow the picture where it rests, not the voice.
5. Mix, then transcribe the FINISHED film. Every script word must be there.

## C10. Review loop

Pass 1, picture only: contact sheet of one frame per 5 s. Pass 2, sound only. Pass 3, all. Pass 4, a reviewer with no context answers:
- What does the product do? (compare with DECISION)
- What does it not do? (must name one limit)
- What is the one picture you remember?
- Where did you get bored? At which second?
- Which sentence sounds like an advertisement?
- Is anything on screen that is not true?

Any wrong answer to the first two: script problem, go to C6. No remembered picture: concept problem, go to C3, do not polish. Polishing first-cut would not have saved it.

Then dense checks: 2 s before and after every transition at 5 fps, to find empty, half-drawn or overlapping frames. Known misses found this way: `H` 91.7 s, `C` 82.0 s, `F` 38 s.

Finish with a WHY.md: asked for, idea, table of picture to reason, claims with sources, what went wrong, what was left out. Writing "left out" is itself a check.

---
# D. Reusable parts

## D1. Lift into the engine

| Part | Best version | Notes |
|---|---|---|
| Path-traced look by averaging: Halton light, lens, pixel and shutter jitter into a float buffer | `C/stage.mjs:28-49`, white studio `WT/scene.html:191-233` | 120 samples = 8 moments x 15. Render log shows 151 to 157 ms per 1080p picture, so 5,175 frames in about 13 minutes on this PC with the fast card |
| Many-lamp rooms: pick one lamp per sample in proportion to brightness, plus coloured bounce | `D/stage.mjs:110-123` | |
| Bloom, filmic curve, vignette, dither | `C/stage.mjs:19-23` | noise ±0.5 x .011 stops banding in dark gradients |
| Wet-floor mirror by rendering a flipped scene | `C/stage.mjs:40` | |
| Static mesh merging by material | `D/stage.mjs:22-39` | cuts draw calls |
| Camera described by page point, width in pixels, yaw, pitch, offset; log zoom | `C/set.mjs:9-34` | the best abstraction for a small model: no vectors to guess |
| Keyframes | `V/film.html:55` `via()`; easing set `C/set.mjs:6-7` | `E(t,a,b)` and `inout(t,a,b,c,d)` cover most needs |
| Overshoot, tilt jitter, ease-out | `H/props.mjs:8-15` | |
| Walking figures in hops | `D/set.mjs:13-19` | |
| Scroll easing one can read along with | `D/overlay.mjs:18` `glide` | |
| Text that rises, left wash, measured/limit/fix block | `C/overlay.mjs:7-13` | |
| 3D point to 2D overlay | `C/stage.mjs:50-55` | keeps text sharp, not averaged |
| Four-ink print: plates, halftone, misregister, grain, projector | `H/art.mjs:31-70`, `:95-139`, `:177-338` | seeded, only Canvas 2D |
| Bent paper with raised ink and ultraviolet lamp | `VS/lamp.js:2` (vertex), `:22` on (fragment), `:97` `sheet()` | |
| Guilloche, rosettes, engraving from a seed | `VS/note.js:11-20`, `:35-130`, `:238` | any id becomes a unique ornament |
| Paper strip along a curved path | `WT/scene.html:59-67`, `:94-113` | |
| Sheets falling into data-sized stacks | `WT/scene.html:137-166` | |
| Threads that grow, with pulse and focus | `C/lab.mjs:47-53` | |
| Glowing rounded outline by distance field | `C/lab.mjs:38-45` | |
| X-ray window between two sheets | `C/lab.mjs:15-25` with `C/set.mjs:46`, `:63` | |
| Web page into layers: ground, pictures, words, links, accessibility names | `C/layers.mjs:12-25` | by CSS that hides everything else, transparent screenshots |
| Close-ups at 4x and 12x, real focus rings | `C/patches.mjs:6-17` | |
| Independent re-measurement | `C/verify.mjs` | pattern, not code |
| Sound core: `put(at, seconds, volume, wave, pan, room)` | `C/sound.mjs:14-17` | |
| Instruments: bell, felt piano, plucked string, reed, pad, sub | `C/sound.mjs:19-25` | |
| Electric piano, bass, flute, hat, kick, brush; band plan | `H/sound.mjs:40-74`, `:85-149` | |
| Noises: air, clack, motor, boom, tick; wood, creak, swish, jingle | `C/sound.mjs:51-55`; `D/sound.mjs:52-61` | |
| Glass, tube strike and hum | `V/sound.mjs:53-66`, `:74-100` | |
| Room: feedback delay network | `C/sound.mjs:70-72` | better than the comb pairs in W and V |
| Tape wow | `H/sound.mjs:265-277` | |
| Phrase alignment and quietest-point cuts | `C/voice.mjs:18-32`, word times `C/voice/listen.py` | also asserts that script and phrase list agree |
| Story time to film time | `V/beats.mjs:12-30` | |
| Sentence-driven timeline | `H/lines.mjs:4-63` | |
| Voice mix: per-file level, duck, limiter | `V/make.mjs:156-185`; two-pass loudnorm `H/make.mjs:85-89` | |
| Captions from cues, split long lines | `H/make.mjs:90-108` | |
| Streaming frames to ffmpeg, retry after GPU loss | `C/render.mjs:8-20` | nothing on disk |
| Local server plus Edge | `C/still.mjs:7-15` | |
| Contact sheet | `C/sheet.sh` | |

## D2. Duplicated across films, write once

- Local http server and Edge launch: 6 copies (`W/make.mjs:42-49`, `WT/render.mjs:12-23`, `V/make.mjs:31-46`, `H/make.mjs:25-43`, `C/still.mjs:7-15`, `F/make.mjs:18-29`). `D` has the same `still.mjs` and `render.mjs`, same byte sizes as `C`.
- `window.ready`, `window.seek(frame)` or `window.render({steps,...})`: same contract everywhere.
- Halton, additive buffer, sRGB and film curve: 3 copies.
- Clamp / mix / ramp / ease / out: about 9 copies, and `ease` means smoothstep in some files, smootherstep in others and cubic out in `H/props.mjs`. **Name them unambiguously.**
- Seeded noise `seed*16807 % 2147483647`, `midi to Hz`, `put`, reverb, 44-byte WAV header: 5 or 6 copies.
- Cue cutting, ducking, captions, two-pass "fit in 9.3 MB": 3 to 4 copies.
- `measured / limit / fix`: 3 copies.

## D3. Pitfalls already solved

| Pitfall | Solution |
|---|---|
| Non-determinism | Picture is a pure function of the frame number. No `Date`, no `Math.random`, no CSS animation, no video element. Seeded generator, or a hash of the index so that frames may be drawn in any order by several pages |
| State in a generator | `rnd()` depends on call order: use it only at start-up; inside frames use `hash(i)` (`H/art.mjs:34-42`) |
| Fonts missing in the first frames | `await document.fonts.load('600 40px X')` for every weight and style used, then set `window.ready` |
| Images not decoded | `await img.decode()` before resolving seek (`W/film.html:43`) |
| Slow capture | Several pages in parallel; give each a contiguous stretch when set-ups are expensive (`V/make.mjs:50-54`); for WebGL read the canvas with `toDataURL('image/jpeg', .96)` and pipe it |
| Black canvas on read | `preserveDrawingBuffer: true` |
| GPU watchdog kills long frames | `gl.readPixels` of 1 pixel every 6 samples (`C/stage.mjs:42`) |
| Context lost anyway | 20 s race, check `isContextLost()`, restart browser, retry up to 5 (`C/render.mjs:12-17`) |
| Software rendering or wrong card | `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`, plus `--force_high_performance_gpu`; log the renderer name first |
| Ghost copies of fast objects | 24 shutter moments over half a frame when objects are fast, 8 when not |
| Blotchy shadows | more light samples (128 to 144), not blur |
| 8-bit averaging tints white | `colorType: 'float16'` canvas, or average in WebGL float (`D/stage.mjs:142`) |
| Texture memory grows | dispose between shots (`WT/scene.html:88`); keep pictures of one page only (`D/overlay.mjs:65`) |
| Browser close hangs | race `browser.close()` with 4 s, then exit |
| Python import hangs on this PC (WMI) | `platform._wmi_query` replaced by a function that raises, BEFORE importing torch (`C/voice/listen.py:3-4`). Also avoid taskkill and tasklist; use Stop-Process |
| Speech model offline | `HF_HUB_OFFLINE=1`; cut audio at the quietest point about every 20 s |
| Wrong colours in players | convert with `in_range=full:out_range=tv:out_color_matrix=bt709` and tag primaries, transfer, matrix |
| Files too big | master crf 14 to 16; web crf 21 with maxrate 6M; GitHub player under 10 MB by two-pass at `9.3e6*8/seconds - audio`; grain is expensive, so denoise small copies (`hqdn3d`); GitHub refuses files over 100 MB |
| One ffmpeg still-frame trap | single jpg from tv-range video fails with "Non full-range YUV": add `-pix_fmt yuvj420p`. Inside shell loops add `</dev/null` |
| loudnorm changes the sample rate | follow with `aresample` |
| Two readings of different loudness | measure each file, bring to -15.5 LUFS, then limit |
| Voice clicks | 12 to 25 ms fade in, 20 to 70 ms fade out |
| Mispronounced names | respell for the voice only, verify with a transcript and, if in doubt, the waveform |
| Lazy content in web pages | scroll through first, `content-visibility: visible`, `reducedMotion: 'reduce'` |
| Moving evidence | save raw output, date and pictures: the site may change tomorrow |

---
# E. Anti-patterns and how to detect them

Limits that also appear in part B come from measured values. The others here (areas, speeds, counts, the .85, .8, 40% and similar) are my proposals and have not been run against the films: calibrate them on the six mp4 files first.

| # | Slop tell | Detection |
|---|---|---|
| 1 | Caption bar repeats the voice | verbatim share > 0.30 (#12) |
| 2 | Paragraph on screen | any text > 11 words or > 2 lines |
| 3 | Opaque box behind text over the picture | text background alpha > .8 and area > 8% of frame, in a scene that also has a subject |
| 4 | Starts with the product or "Introducing" | name in first 2 sentences or before 12% |
| 5 | Feature list with "One does X. One does Y." | 3+ consecutive sentences with the same first word, unless the picture changes with each |
| 6 | Grid of screenshots | ≥ 6 similar rectangles covering > 50% of frame for > 5 s |
| 7 | Same background all through | one background colour cluster in > 85% of frames and luma span < .4 |
| 8 | Camera whips between spots | frame change p90 > .07, or speed > 1.5 frame widths/s |
| 9 | Frame that shows nothing in transit | edge share < .4% for ≥ .4 s with the text column masked |
| 10 | Uniform rhythm | gap p90/median < 1.3, or > 70% of scenes within 15% of the same length |
| 11 | No silence | talk share > .80 |
| 12 | Tiny code or UI meant to be read | text < 2.2% of height, or a zoomed picture with fine detail > .024 |
| 13 | Drone as music | centroid < 500 Hz in the no-voice mix, or < 3 chord changes |
| 14 | Mono | side/mid < .02 |
| 15 | Generic stock music feel | same arrangement in every scene: number of active instruments constant |
| 16 | Numbers as badges without meaning | a number on screen with no unit and no sentence about it |
| 17 | Vanity metrics | regex: downloads, stars, users, "trusted by"; allow only with a source that means people |
| 18 | Hype vocabulary | word list in C6 |
| 19 | Maker in the story | I, my, we, our, "built" |
| 20 | Em dash, exclamation, emoji | regex |
| 21 | Limits hidden | limits only in text < 3% of height, or absent from the voice |
| 22 | Metaphor only as wallpaper | fewer than 4 MAPS rows; remove the metaphor and the film loses nothing |
| 23 | Metaphor never leaves for the real thing | real evidence < 20% of film |
| 24 | No turn | reviewer cannot name the moment something believed became false |
| 25 | Ugly or pitied subject | subject score < 9 of 12, or a fault in every scene |
| 26 | Looks like the last film | fewer than 6 of 8 registry properties differ |
| 27 | Rainbow of accents | > 3 hue families; or an accent used for two meanings |
| 28 | Dead holds | > 3 s without change outside limits and ending |
| 29 | Everything animates at once | > 2 text blocks start within .2 s, or > 40% of tiles change in a hold |
| 30 | Fade for lack of an idea | > 2 crossfades with no cause in the world |
| 31 | Crowded end card | > 4 elements, or > 12 words besides name and address |
| 32 | Floating plastic 3D: no contact shadow, no grain | dark band under the object missing; standard deviation inside "flat" areas < .5 of 255 |
| 33 | Purple-blue gradient, glass cards, glowing nodes | palette and shape check by a looking model; compare with the ban list. vaultlint is violet because of the lamp: a cause excuses it |
| 34 | Sound effects without cause | effect with no event id |
| 35 | Same template many times | the same scene structure > 4 times (doll-house has 7) |
| 36 | Post retells the film | > 2 shared 5-word runs |
| 37 | Claim stronger than the test | "all", "every", "never", "always", "any" in the script without a source row |
| 38 | Polish on a weak idea | concept score < 21 while time goes into rendering. Stop and return to C3 |

---
# F. For the engine

1. **One timeline file** is the source for picture, sound, voice, captions and tests. All four accepted films do this, in four formats. Suggested: scenes in bars, events with ids, phrases with `at`, text with `from/to`, claims with `source`.
2. **Gates in this order**, cheap first: concept score, script regexes and budgets, timeline checks, style-frame metrics, low-sample draft of the entire film (24 samples, 640 px), then the full render.
3. **Give the small model vocabulary, not freedom:** named easings, camera as "look at this point, this wide, from this angle", material presets, instruments, transitions with causes. It should choose and combine; the engine guarantees light, type sizes, contrast and loudness.
4. **But not a template.** Presets make films alike, and "completely unlike the others" is the user's first rule. Keep the registry, forbid a material, palette or format used before, and require one newly built hero object per film.
5. **Judge with another call than the one that made it,** with the stills and without the reasons.
6. **Three things still need a strong model or a person:** choosing among the final three concepts, judging whether the subject is beautiful, and hearing whether the reading is right. Metrics here cannot replace them.

## Added on 31 December 2026: what the printing press comes from

"The 00:00", the film about [eu-einvoice](https://github.com/Keerthivasan-Venkitajalam/eu-einvoice/tree/main/promo/film), was made by hand, in code, by a strong model, in one long session. No jury has seen it, but beside the films of the engine it looked finished and they did not. So its way of working was taken apart and built into the engine, and it is now the usual way:

| In the film made by hand | In the engine |
|---|---|
| Every country is one object as high as a house | `giant`: 18 things, each with one movement that means something |
| An invoice travels by night train | `route`: one real thing from the project travels by rail, sea, road or air |
| Three inks, grain, a paper edge, one word at the foot | `kit/spray.ts`: three presses, seven sets of inks |
| A town that is a code and scans | `city` with a link |
| Points that send each format down its own line | `points` |
| The page above the water, its source below | `under` |
| A wall of all the posters so far | `wall` |
| Everything happens on the word that names it | `"on": 2`: when the second sentence begins. The engine works out the second |

What was not taken: its story, its words, its thirteen countries. Films from the ready pictures are cousins of that film, and look like it. That is why a strong model is asked to draw at least three pictures of its own.

### Three rules from rounds 28 to 30

**One picture stays.** The best film of the engine lost [round 28](blind-28/README.md) with a second half of new comparisons. Three scenes and 40 % of a film now happen in the same place.

**The thing itself comes early.** In [round 29](blind-29/README.md) the picture stayed, all four judges remembered it, and none would publish it: what the program looks like came after more than half. A comparison makes people remember, the real thing makes them understand. A film needs both, and in the first half.

**A comparison is for what cannot be seen.** Code, rules and waiting have no look, so they need one. A robot has one. [Round 30](blind-30/README.md) told a canteen table as a road, and the film without the engine, which never left the table, beat it 18 to 6.

### Two pictures from rivals

Two ready pictures have another source. `queue`, a row of things as long as their real numbers with somebody stuck among them, comes from [round 27](blind-27/README.md): the film that Claude Sonnet made of Wicketgate without the engine drew the time a page takes as its length, and all four judges said that this was what the engine's film lacked. Any later film about Wicketgate would be tried with a picture taken from its rival, so it would prove nothing.

The same goes for `planks` and vaultlint. A wall of real lines with one missing, and gold running out of the gap, was the idea of the film that Claude Sonnet made without the engine in [round 24](blind-24/README.md). It won there and again in [round 26](blind-26/README.md).
