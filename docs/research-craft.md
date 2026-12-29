# Craft and variety, second round (30 December 2026)

Marks: **[read]** page opened, read through a fetch tool that summarises it, so wording is paraphrase. **[search]** search summary only, page not opened or refused. **[code]** read in the lanternist source at 17f155e. **[mine]** my own inference or proposal; every number so marked is a starting value and was not rendered or listened to. No film was watched. Nothing was changed in the repo.

## 0. What matters most

1. **The renderer already computes the hard part.** `Studio.expose` averages up to 128 pictures into a float buffer [code]. That gives a clean tone field with real soft shadows. Engraving, pen, spot-colour print, wash and halftone are all functions of tone + edges. One extra normal/depth pass and a choice of `develop` shader give several media without new worlds or props. [mine]
2. **Variety is lost in the defaults, not in the props.** One lens angle, one drift, one word entrance, one pad and one finish are in every film, whatever the concept (section 8). Removing them is cheaper than adding media and shows sooner. [mine, from code]
3. **The seam between scenes is the largest gap in craft.** The engine has four ways in: cut, dissolve, black, travel [code]. The best current work is built from seams (section 1).

## 1. What the best films do

| Work | What the makers say | Use for us |
|---|---|---|
| Severance S2 titles, Extraweg, 2025 | The camera rarely cuts, so transitions have to flow as one thought. Sequence counts more than single shots. A strong picture was cut because it broke the pace of the music. [[read]](https://motionographer.com/2025/04/04/onlyon-extrawegs-severance-season-2-titlles-when-to-kill-your-brain-babies/) | Plan the seams before the scenes |
| Nothing Playground, BUCK Amsterdam, 2025 | Many style frames and motion tests, most thrown away. The idea was a reversal: the human made technical, not the technical human. A limited kit: grids, pixels, dots, type, transparency. [[read]](https://buck.co/work/nothing-playground) [[read]](https://www.stashmedia.tv/?p=115653) | A small set of brand parts, much recombination |
| Apple TV ident, TBWA MAL, 2025 | Logo in real cut glass; changing coloured light makes the highlights. [[read]](https://www.creativebloq.com/design/logos-icons/making-of-video-shows-the-new-apple-tv-logo-is-a-real-glass-act) Made with Optical Arts; the camera moves, not the glass. [[search]](https://9to5mac.com/2025/11/06/apple-tvs-colorful-new-intro-was-created-with-real-glass-and-practical-effects/) | Still object, moving light |
| Stripe city, Dec 2025 | Table of eight feet, 15 buildings, eight motorised parts, over 100 figures; paper, foam, card, acrylic. Paper mock-ups to judge scale, very little digital mock-up. Live data drives the city and the light goes from night to day. [[read]](https://www.itsnicethat.com/articles/michael-jeter-stripe-black-friday-cyber-monday-advertising-event-project-011225) | Diorama whose parts are facts |
| Mighty Mac Mini, Apple, Aug 2026 | 40 s of claymation, Blinkink and Stoopid Buddy Stoodios. [[read]](https://news.designrush.com/apple-mighty-mac-mini-m6-claymation-tbwa) Sculpted and painted by hand. [[read]](https://laughingsquid.com/?p=1029860) Even the motion lines were clay. [[search]](https://fastcompany.com/91597464/how-apple-made-its-charming-claymation-mac-mini-ad) | Effects must be made of the same material |
| MacBook Neo film, 2026 | Mix of props, stop motion, LED strips and CGI. [[search]](https://petapixel.com/2026/04/24/how-apple-filmed-its-flashy-macbook-neo-video-using-handmade-props/) | |
| Smoke titles, Digital Kitchen | Evidence burns in reverse, as an investigator rebuilds it. Materials tested first. Cut to one song. [[read]](https://nofilmschool.com/constructing-the-emmy-nominated-title-sequences-of-spider-noir-and-smoke) | Direction of time as the idea |
| NeXt titles | Hand-moved lamp, probe lens, black mirror, a ring treated as a landscape. [[read]](https://beforesandafters.com/2021/01/13/the-in-camera-fx-behind-nexts-title-design/) | Macro lens, light as the actor |
| Plains of Yonder | Begins with what makes the show unique, leaves time to test materials. Sand cymatics for Rings of Power, still art for White Lotus. [[read]](https://www.commarts.com/columns/plains-of-yonder) | Medium follows idea |
| Giant Ant | Does not begin with "3D" or "2D": those are tools, not concepts. Most work they are proud of had time to be wrong first. [[read]](https://www.schoolofmotion.com/blog/jay-grandin-podcast-interview/) | Choose medium after concept |
| Practice | Chooses the tool for each job; Modern Treasury used practical tracks and buildings with coins added later. [[read]](https://www.creativeboom.com/work/made-by-practice-the-studio-blending-puppets-play-and-purpose/) | |

**Shared pattern [mine]:** one material carried through everything, a visible maker's hand, few parts, tests thrown away, and light or camera moving while the object stays still.

**Not found:** a published making-of for recent Linear, Vercel or Ordinary Folk films. The Vercel Board page only says that it is led by type and that cuts land on the beat. [[read]](https://aiuxplayground.com/inspirations/vercel-board) The Oddfellows article timed out.

## 2. Catalogue of media

Where no link is given, ingredients and faults are [mine]. "Path" says how it fits: **D** = develop shader over the 3D tone field, **S** = surface or geometry, **C** = canvas (`draw`), **L** = light or lens.

| Medium | Ingredients that convince | What makes it cheap | Path |
|---|---|---|---|
| Engraving, banknote | Line width follows tone; lines pushed by form (relief .6); 90 lines per height; slight wobble .35; second plate only in shadow [[read]](https://shaders.com/docs/components/engraving) | Hatching everywhere, which reads as a filter [[read]](https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/) | D |
| Pen comic | Sobel on depth and normals; wobble of the sampling point; 3 tone steps with stripes in 3 directions; outlined highlights [[read]](https://blog.maximeheckel.com/posts/moebius-style-post-processing) | Lines of equal weight; crawling noise on every frame | D |
| Risograph | 2 to 3 spot inks multiplied; grain instead of dots; each ink shifted 1 to 3 px; paper shows in the lights | Full-colour picture with a noise overlay; same shift for all inks | D/C |
| Newspaper halftone | One tone sample per cell; rotated grids; radius from square root of coverage; soft-min merging of dots [[read]](https://blog.maximeheckel.com/posts/shades-of-halftone/) | Per-pixel sampling cuts dots; similar angles give moiré (same source) | D/C |
| Watercolour | Flattened areas; dark pigment rim; bleeding past edges; grain that pigment settles in [[read]](https://shaders.com/docs/components/watercolor) | Paper fixed to the object, or texture that swims | D |
| Ink and wash | 4 to 5 greys; dry brush at stroke ends; wet edge; large empty paper; strokes in drawing order | Uniform blur; too much detail | D/C |
| Oil, gouache | Anisotropic Kuwahara, 8 sectors, 16 tone levels, saturation 1.5, paper [[read]](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders) | Square kernels give boxes (same source) | D |
| Claymation | 12 poses/s; displacement large and fine; fake light through; dirt in grooves; linear, uneven camera keys [[read]](https://www.schoolofmotion.com/blog/claymation-cinema-4d) | Repeated fingerprints [[search]](https://www.creativebloq.com/3d/4-steps-digitally-perfecting-look-clay-111413374); smooth motion | S |
| Stop-motion paper | Poses held; no motion blur; replacement shapes; small shadow gap; new tilt per pose | Clean spline motion under a paper texture | S/C |
| Paper theatre | 5 to 7 parallel planes; light between planes; visible slots and sticks; planes slide, never turn | Planes without thickness or shadow | S |
| Pop-up book | Folds on real hinge lines; linked angles; opening drives all; card edge lighter | Parts that rise without a fold | S |
| Miniature diorama | Blur bands at top and bottom; high view; 3+ depth layers; oversize grain in materials; loops of small motors | Even blur; blur in the wrong direction (section 3 below) | L/S |
| Isometric cutaway | Parallel lens; 30 to 35° pitch; one wall removed; consistent wall thickness; no depth blur | Perspective plus blur; props at mixed scale | L |
| Blueprint, technical drawing | Three line weights; hidden lines dashed; centre lines; drawn in construction order; real dimensions | Blue background with white wireframe; every edge drawn | D/C |
| Oscilloscope | Energy per length: slow is bright; additive; phosphor decay; flyback; slight overshoot on corners [[read]](https://m1el.github.io/woscope-how) | Constant brightness neon line | C (GL) |
| CRT text | Mask, curvature, bloom, scan lines [[read]](https://blog.maximeheckel.com/posts/the-art-of-dithering-and-retro-shading-web) | Effects at full strength; unreadable | D |
| X-ray | Light multiplied by exp(-thickness); overlaps darken; dense metal white; slight scatter; film clip marks | Fresnel glow in blue | S |
| Light table | Lit from below; overlapping films multiply; edges of negatives; loupe with blur outside | Things lit from above too | L/S |
| Cyanotype | One blue; soft edge where the object lifts; brush marks at the border; exposure and wash as the action | Blue tint of a photo | D |
| Split-flap | Two half cards; steps through every letter; staggered starts; shadow on lower half; sound per flap | Letters that jump straight to the goal; all together | S |
| Flip-dot, LED | Cells sampled once; dark borders between diodes; stagger .5 [[read]](https://blog.maximeheckel.com/posts/post-processing-as-a-creative-medium/) | Picture under a grid texture | S/D |
| Knit, embroidery | Slanted ellipses ±65°, ratio 1.55, row jitter (same source) | Flat pattern, no lit relief | D/S |
| Glass sculpture | Refraction, dispersion, moving coloured light, thick bevels, dark room | Transparent grey plastic | S/L |
| Data sculpture | One unit = one stated quantity; same solid; empty axis; walk along it | Decorated bar chart | S |
| Shadow play | Hard small lamp; paper screen; objects close to the screen sharp, far soft; hinged joints | Black shapes with no blur change | L |
| Projector, slides | Beam in air; keystone; frame change with a black gap; dust; heat drift | Overlay of scratches only | L |
| Kinetic type | One rule for all letters; real type scale jumps; motion on syllable or beat; words hold | Each word with another effect | C |
| Long single take | One path; seams hidden by an edge, dark or scale; speed never zero; new fact every 3 to 4 s | Camera flying through emptiness | camera |

## 3. Miniature: what is measured

- Blur at top **and** bottom of the picture makes a full-size scene pass for a model; judgement fell below chance (p < .001). Same blur turned sideways worked much less; all-over blur and inverted blur left viewers at chance, without the illusion. A sharp strip with short ramps did nearly as well as a long gradient. 108 people, 1:76 models. [[read]](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0285423)
- Filming a miniature: frame rate × square root of the scale, so 1:4 needs 48 for 24. [[search]](https://www.oreilly.com/library/view/visual-effects-society/9780240812427/18_Appendixa.xhtml) The reverse is the rule for us: to make a thing look **small**, let it fall and settle fast. A 10 cm fall takes .14 s. The kit default `drop` of .45 s is a fall of 1 m [mine, sqrt(2h/g)].

## 4. Seams and continuity

**Measured.** In film clips with a cut-detection task, viewers missed 32.4 % of cuts on matched action, 25.1 % inside a scene, 9.4 % between unrelated scenes. [[read]](https://www.mdpi.com/1995-8692/2/2/11) Motion **after** the cut hides it; motion before it had no effect; without sound the effect mostly disappeared. [[read, abstract]](https://ualresearchonline.arts.ac.uk/id/eprint/21152/) These were continuity cuts in features, so use for graphic matches is a transfer [mine].

**Common recipe.** 12-frame move, cut at frame 6, next shot begins at frame 7, subject in the same place. [[read]](https://www.schoolofmotion.com/blog/match-cuts) Keep the shared element in the same place, check by overlaying, help with a sound bridge. [[read]](https://www.studiobinder.com/blog/match-cuts/)

**Six exact seams [mine]** (A = out, B = in; x, y, size as share of the frame):

| Seam | Recipe |
|---|---|
| Shape match | B's thing has the same screen centre (±1 %), size (±3 %) and turn (±2°) as A's at the cut. Hard cut. B moves at once at A's last speed, then slows over .5 s |
| Carry-over | Same object stays lit and fixed on screen; the set changes behind it. World swaps in 2 to 4 frames, or by a shadow edge passing in .35 s. Hold the object .4 s after |
| Scale jump | A closes in on a detail to 100 % of the frame in 1.2 s (log width). Cut when the detail is a flat field. B begins on the same colour field and pulls back 8 to 50 times in 1.6 s |
| Edge wipe | A near object crosses the whole frame in .3 to .45 s. Cut while it covers ≥ 95 % |
| Light seam | Lamp to black in .12 s, .15 to .3 s dark, B struck by another lamp. Sound of the switch at the first frame |
| Turn-over | The thing turns 90° so its edge is a line; at that frame swap to B, which completes the turn. Total .5 to .7 s |

Rules: at most two kinds of seam in a film, one used as motif; no carry-over between more than half the scenes; the first cue of B lies 0 to 2 frames after the cut.

## 5. Animation in numbers

| Thing | Number | Source |
|---|---|---|
| Second layer behind leader | 2 to 4 frames, third layer 4 to 8; followers end 2 to 6 frames later; **not** the same delay for all | [[search]](https://cursa.app/en/page/polish-pass-overlap-secondary-motion-and-subtle-texture), tutorial |
| Overshoot, restrained | 1 to 3 % of size, one rebound, rest in 4 to 8 frames | same |
| Stagger does not help the eye follow | Staggered starts had negligible or negative effect on tracking | [[search]](https://visualcognition.psych.northwestern.edu/publications/ChevalierDragicevicFranconeri2014.pdf) |
| Mixed rates | Spider-Punk: jacket on 4s, body on 3s, some parts on 2s, guitar at times on 6s | [[read]](https://beforesandafters.com/2023/06/17/the-across-the-spider-verse-spider-punk-character-hobie-was-animated-with-different-frame-rates-for-different-parts-of-his-own-body-and-accessories/) |
| Anticipation | 10 to 15 % of the move's length, 3 to 8 % of its distance, against it | [mine] |
| Length of a move | light .25 to .4 s, hand-size .4 to .7, heavy .8 to 1.4; 1.4 × longer for 2 × the distance | [mine] |
| Ease by role | arrive: 20 % in, 80 % out; leave: 75/25; carried by a hand: 40/60; machine: straight line with 2-frame ends | [mine] |
| Hold | ≥ .6 s after a stop before another thing starts; one hold ≥ 1.5 s per scene | [mine] |
| Moving hold | 1 to 2 % of the last move goes on during the hold, instead of drift by noise | [mine] |

**Fault in the present clock [code + arithmetic].** Default is 30 fps. `ink` steps at 8/s = 3.75 frames, and `step(t, 12)` = 2.5 frames, so poses last 3, 4 or 2, 3 frames in turn. At 8/s a pose also changes inside the open shutter about twice a second (boundary at frame 11.25, samples from 11.0 to 11.44), which gives a double picture. Use 24 fps with 12, 8 or 6 poses, or 30 fps with 15, 10 or 7.5 (4 frames).

## 6. Sound

**Measured or published**
- Music under speech: at least 10 LU lower; ambience at least 15 LU lower; lay listeners want about 4 LU more than engineers. 22 listeners. [[read, abstract]](https://cris.fau.de/publications/234640600) docs/craft.md accepts 7 dB; raise it to 10.
- Timing: fully exact and original playing scored equally for groove. Best fitted values lie near 40 % of the human deviation; exaggeration is disliked. [[read]](https://pmc.ncbi.nlm.nih.gov/articles/PMC5050221/) So **random wobble does not repair music**; small, correlated deviation is allowed. Listeners preferred correlated to independent deviations; the size is a few ms. [[read]](https://www.mpg.de/4621315/Humanizing_Musical_Rhythms)
- Bowed strings need body resonances, a broad one at 2 to 5 kHz, a roll-off near 9 dB per octave, and level tied to bow speed. [[read]](https://www.soundonsound.com/techniques/synthesizing-bowed-strings-violin-family)
- Hits: modes plus a noise residue, varied each time, were mostly indistinguishable from recordings. [[read]](https://microsoft.com/en-us/research/?p=309038)

**Common faults of synthetic music, and whether we have them [code, judged without listening]**

| Fault | Here |
|---|---|
| Same strike each time | Yes. Loudness has two values, .75 and 1; tone does not change with loudness |
| Pad under everything | Yes. `pad` plays in every bar with energy > 0 |
| Everything starts on the bar | Yes, exactly, all instruments |
| Chords jump in parallel | Yes. Notes are root, third, fifth shifted by degree; no voice leading |
| Loop without form | Mostly. Tune has 18 × 4 = 72 variants; roles depend on position in the list |
| One echo for all | Yes, one delay network with a fixed tail |
| No silence before the event | Only with energy 0 for a whole scene |
| Ducking pumps | Possible: whole bed, all frequencies, release .6 s, effects ducked too |

## 7. How variety is made

- **Pairs of constraints:** one forbids the reliable answer, one names its replacement. Stokes on Monet: no depth, so surface; no continuous stroke, so patches. [[search]](https://barnard.edu/sites/default/files/inline-files/ChuckClose.pdf) The engine now only forbids (`checkLook`) [code]. A ban without a replacement sends a small model to its second default [mine].
- **Morphological box:** Gerstner's table of parameters and values, one chosen per row; criteria change during work. [[search]](https://openlab.citytech.cuny.edu/langecomd3504sp2021/files/2018/10/Gerstner_DesigningProgrammes-1.pdf)
- **Quality with diversity:** keep the best in each cell of a grid instead of the best overall. With a model judging both, it covered more of the space with good texts than controls; people agreed reasonably. [[read, abstract]](https://arxiv.org/abs/2310.13032)
- **Consequence [mine]:** the contest should not rank all concepts in one list. Keep the best per cell (medium family × kind of motion) and let the final be between cells.

## 8. Five signs that a film came from this engine

All from code; ranked by how early a viewer would see them [ranking mine].

1. **The same words.** Every text fades in over .45 s and rises 14 px, rows .18 s apart, at 5.8 % from the edge, seven fixed sizes, often over a gradient wash; every label is a dot with a thin line (`kit/type.ts`). *Remove:* item 6.
2. **The same camera.** 30° lens always (`ANGLE`), one easing (smootherstep), and a slow yaw drift of about ±1° on every shot. `breath: 0` exists but no card mentions it. *Remove:* lens per look; hold still by default, moving hold instead; items 3 and 10.
3. **The same finish.** Grain .35, vignette .6, bloom .6 and one film curve unless changed; four of the eight lights are warm key with cool rim (`film.ts`, `lights.ts`). *Remove:* no default finish; the medium sets it, and vignette and bloom are 0 until a reason is given.
4. **The same music.** Soft triad pad in each bar, lead-then-arpeggio-then-long-note by list position, everything on the grid, and always the home chord with the tune as an arpeggio at the end (`compose`). *Remove:* item 4.
5. **The same staging and seam.** One object on an empty floor or cove, in the middle distance, then a cut to the next object. Nothing crosses from one scene to another except by `travel`. The return of the first picture and the order of jobs are also the same in each film. *Remove:* items 3 and 5; let one film in three use another order (question, countdown, one day, one object taken apart).

## 9. The fifteen additions, ranked

Order: effect on variety and quality for the work involved [mine]. Costs are guesses: S = under a day, M = 1 to 3 days, L = more, for a developer who knows the code.

### 1. `develop` styles: real light, drawn by hand (M)
**What:** `look.medium: "engraving" | "pen" | "riso" | "halftone"`, all from the existing 3D world.
**Order:** accumulate 24 to 48 samples as now, without lens blur → one unjittered pass to a normal + depth target (override material) and one to an object-id target → tone T = luminance after exposure → style shader → paper → words.
**Engraving:** lines per height 90 to 140, angle 8°, `phase = dot(p, dir)*freq + relief*(T-.5) + .35*noise(p*3)`; ink where `abs(fract(phase)-.5) < .5*(1-T)*w`; second plate at +55° only for T < .45; none for T > .85.
**Pen:** Sobel at 3 px on depth (weight 25) + normals; add id edges at double width; wobble frequency .08; stripes every 8 px at T ≤ .80 diagonal, ≤ .55 vertical, ≤ .35 horizontal.
**Riso:** 2 to 3 inks from `look.colours`; coverage per ink from T or from an object's assigned ink; threshold with blue noise, not dots; shift each plate by a fixed 1 to 3 px and turn .1°; multiply.
**Stability:** pattern fixed to the paper; its seed changes only with the pose clock (item 2).
**Evidence:** [Moebius pass, numbers](https://blog.maximeheckel.com/posts/moebius-style-post-processing) [read]; [ink shader: threshold line noise, keep hatching local by masks](https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/) [read]; [engraving parameters](https://shaders.com/docs/components/engraving) [read]. Id edges and soft-shadow tone [mine].
**Check:** 40 % of the frame must be bare paper or solid ink.

### 2. Pose clock (S)
**What:** `look.poses: { rate: 12, camera: 24, parts: { flag: 6 } }`.
**How:** the engine rounds `t` before `play`; `kit.on(thing, 6)` gives a part its own time. All shutter samples of a frame use **one** pose, so no motion blur. Per pose, each handled thing gets a new tilt ≤ .4° and shift ≤ .3 % of its size, from `chance(pose)`. `breath` = 0; camera keys straight, not eased. Allow only rates that divide the frame rate; `poses` sets 24 fps by itself.
**Evidence:** [12/s, hand-made uneven camera keys](https://www.schoolofmotion.com/blog/claymation-cinema-4d) [read]; [different rates per part](https://beforesandafters.com/2023/06/17/the-across-the-spider-verse-spider-punk-character-hobie-was-animated-with-different-frame-rates-for-different-parts-of-his-own-body-and-accessories/) [read].

### 3. `enter: { by: 'match' | 'carry' | 'scale' | 'cover' | 'turn' }` (M)
**What:** the engine solves the seam; the model names two things.
**Match:** `{ by: 'match', from: w.coin, to: w.moon }`. `extent()` gives centre and size of `from` on screen at the cut. Solve for B: `wide_B = wide_A * size_B/size_A`, `side/lift` from the centre, then ease to B's own first view over .5 s. Give B an initial speed equal to A's last.
**Carry:** draw `from` with an id mask; keep its screen place; change `set` behind it in 3 frames or by a moving shadow edge.
**Scale:** A's last key goes to `fill: 6` on the detail; B starts at the matching colour field; log zoom.
**Checks:** centre within 1 %, size within 3 %, B moves in its first 3 frames, cue within 2 frames. Return both frames laid over each other as a picture.
**One take:** `look.take: 'single'` allows only these seams and `travel`, and refuses a camera speed of 0 for longer than 1 s.
**Evidence:** [32.4 % against 9.4 % missed](https://www.mdpi.com/1995-8692/2/2/11) [read]; [motion after the cut counts](https://ualresearchonline.arts.ac.uk/id/eprint/21152/) [read]; [Severance](https://motionographer.com/2025/04/04/onlyon-extrawegs-severance-season-2-titlles-when-to-kill-your-brain-babies/) [read].

### 4. A composer with form and players (M)
**What:** `score.form`: `pulse` (one repeated note, changes above it), `waltz` (3/4), `canon` (second voice 2 beats later), `drone and tune`, `call and answer`, `machine` (5- and 7-step patterns against each other), `noises only` (the cues are the rhythm). Pad only in forms that name it.
**Notes:** each voice goes to the nearest chord note; no parallel shift. Phrases of 4 bars with a peak in bar 3: loudness .55, .7, .9, .6. Loudness changes tone: upper partials × (.4 + .6·loud).
**Timing:** one slow random walk per player, standard deviation 4 to 6 ms; accompaniment 5 to 12 ms behind the lead.
**Arrangement:** one player joins or leaves every 4 to 8 bars; .3 to .8 s of silence before the turn.
**End:** chosen from: stop on the last cue, unresolved chord, tune alone, one held note.
**Evidence:** [exact playing is fine, exaggeration is not](https://pmc.ncbi.nlm.nih.gov/articles/PMC5050221/) [read]; [correlated deviations](https://www.mpg.de/4621315/Humanizing_Musical_Rhythms) [read]. Forms [mine].

### 5. The dealt box: bans with replacements (S)
**What:** after the concept wins, the server deals from a table with these rows: medium family, clock (24, 12, 8 poses), lens (12°, 30°, 65°, parallel), camera habit (locked, one take, slides sideways only, looks straight down), depth (flat, layers, deep), light source (window, one small lamp, from below, the thing itself), ground share (empty 70 %, full), seam, word voice, score form.
**How:** compare with `films.jsonl`; for the three rows most used before, return a pair: "not a drifting 30° camera; instead locked, parallel". The model may swap one with a reason from the concept. Add these rows to `Past`; refuse if more than 4 of 10 are equal to any of the last five films.
**Contest:** keep the best concept per cell (medium family × motion), then compare cells.
**Evidence:** [Stokes](https://barnard.edu/sites/default/files/inline-files/ChuckClose.pdf) [search]; [Gerstner](https://openlab.citytech.cuny.edu/langecomd3504sp2021/files/2018/10/Gerstner_DesigningProgrammes-1.pdf) [search]; [QDAIF](https://arxiv.org/abs/2310.13032) [read].

### 6. Word voices (S to M)
**What:** `look.voice`, one per film: `set` (appears whole on the beat), `typed`, `stamped` (1 frame at 106 %, then 100 %, ink uneven), `flap`, `cut paper` (item 2's clock), `drawn` (mask along strokes), `slate` (full-screen card), `in the world` (letters lie on the table, lit), `shutter` (rows open from a line in 5 frames).
**Also:** size steps chosen per look from ratios 1.25, 1.5, 2 or 3; margins 4 to 12 %; no gradient wash in print media; a label may be a tag, a caption under the thing or a number with a key instead of a dot and line.
**Rule:** one voice for all words; exits are cuts in at least half the voices.
**Evidence:** signs 1 above [code]; [type-led launch film](https://aiuxplayground.com/inspirations/vercel-board) [read]. Voices [mine].

### 7. Clay and wax (M)
**Surface:** `surface('clay')`: roughness .55, no metal. Move vertices along normals: low noise 2 % of size, fine noise .3 %. Fingerprints: 2 to 4 seeded patches of curved ridges, only in the bump, on ≤ 15 % of the area.
**Light through:** wrap the light term, `(n·l + .35)/1.35`, plus a back term `pow(max(0, dot(v, -(l + .3n))), 4) * thin * colour`, colour redder by 10 %.
**Clock:** seed of fine noise and prints changes every 2 to 4 poses, large noise never.
**Rule:** smoke, motion lines and splashes are clay too.
**Evidence:** [displacement, dirt and light-through values](https://www.schoolofmotion.com/blog/claymation-cinema-4d) [read]; [bump and shape noise must step together](https://superhivemarket.com/products/kin-klei/docs) [search]. Formula values [mine].

### 8. Voice and music mix (S)
**How:** split into three buses: music, noises, voice. Voice key drives (a) −3 dB on the whole music, (b) −6 to −9 dB on a band from 1 to 4 kHz, both 80 ms in and 350 ms out, **starting 120 ms before** each phrase, since phrase times are known; no compressor needed. Noises −3 dB only. Target: music 10 LU or more under speech, measured within phrases. Effects echo in the room of the picture: table .3 s, hall 1.8 s, outdoors none.
**Hits:** each strike varies mode levels ±2 dB, frequencies ±1.5 %, decay ±15 %, noise share .7 to 1; force also raises the bright modes.
**Evidence:** [10 LU](https://cris.fau.de/publications/234640600) [read]; [modes + noise residue](https://microsoft.com/en-us/research/?p=309038) [read]; [noise gain .7 to 1](https://www.smc2019.uma.es/articles/P1/P1_05_SMC2019_paper.pdf) [search]; [cut a hole where the voice is](https://community.adobe.com/questions-544/tutorial-better-automated-ducking-for-music-behind-voice-overs-158467) [search]. Band and times [mine].

### 9. Wash: watercolour and brush ink (M)
**Order:** tone field → flatten (Kuwahara, 8 sectors, radius 4 to 6 px at 1080) → displace lookup by paper height, 2 to 4 px → density d = 1 + β(P − .5), β ≈ 1, P from paper height, a slow 200 px noise and edge strength → `C' = C − (C − C²)(d − 1)` → white gaps of 2 to 3 px between objects by id → paper. Edge strength = blurred minus sharp object mask, 6 px.
**Ink version:** 4 greys, one accent, dry brush where stroke speed is high, 60 % bare paper.
**In time:** areas appear by a growing noise threshold (wet front) with a dark rim, 1.2 to 2 s.
**Evidence:** [density formula](https://cs.brown.edu/research/pubs/theses/masters/2010/doran.pdf) [search]; [stages](https://shaders.com/docs/components/watercolor) [read]; [Kuwahara details](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders) [read].

### 10. Lens and miniature (S)
**Lens:** `look.lens`: `macro` 12°, `long` 18°, `normal` 30°, `wide` 65°, `parallel` (orthographic). `stand()` takes the angle from it. Parallel turns lens blur off.
**Miniature:** `tilt: { line: .5, sharp: .18, blur: 6 }`. In `develop`, blur by screen height: 0 inside the band, growing to 6 px at 480 px width (24 px at 1920). Pitch 25 to 45°. `gravity(h)` gives fall time √(2h/9.8). Material grain × 3. Add 3 to 5 small loops with prime periods (3, 5, 7 s).
**Order:** blur the linear picture before film curve and grain.
**Evidence:** [study with values](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0285423) [read]; [Stripe city](https://www.itsnicethat.com/articles/michael-jeter-stripe-black-friday-cyber-monday-advertising-event-project-011225) [read]. The 6 px in the study is the blur's SD on 418 px pictures; the scaling is [mine].

### 11. Glass that bends light (M)
**Now:** `glass` is 24 % opacity [code]. **New:** `transmission: 1`, thickness from the shape, IOR 1.5.
**Dispersion for free:** sample i belongs to red, green or blue (i mod 3); set IOR 1.49, 1.50 or 1.515 and multiply that sample by its colour × 3; the accumulation joins them. `add` needs a vec3 factor in place of `k`.
**Light:** 2 to 3 coloured panels in the reflection room, moved in `play`; the object stays still.
**Rules:** dark room, bevel ≥ 4 % of the size, at most 3 glass things.
**Risk:** the transmission pass costs an extra render of the scene per sample; test with 64 samples.
**Evidence:** [Apple TV](https://www.creativebloq.com/design/logos-icons/making-of-video-shows-the-new-apple-tv-logo-is-a-real-glass-act) [read]. Method [mine].

### 12. Air and beams (M)
**What:** `air: .0 to 1` with a real beam from a chosen lamp; at present `haze` adds one flat colour to the whole picture [code].
**How:** per sample, pick **one** random point on each camera ray up to the depth, test it in the lamp's shadow map, add `density * exp(-d*k) * phase(g = .6) * length`. 128 samples make it smooth without a march. Density = slow 3D noise. Dust: 60 to 200 lit points, sharp only near focus.
**Projector:** the lamp takes a texture, so a real page or log falls on a wall.
**Caution:** a published godray library notes that hardware shadow comparison (PCFShadowMap) blocks plain reading of the shadow texture; the engine uses that type, so this pass needs a comparison sampler or its own depth map.
**Evidence:** [library note](https://cdn.jsdelivr.net/npm/three-good-godrays@0.12.0/README.md) [search]; [NeXt titles](https://beforesandafters.com/2021/01/13/the-in-camera-fx-behind-nexts-title-design/) [read]. One-point sampling [mine].

### 13. Beam: oscilloscope and plotter light (M)
**How:** each path piece is a rectangle widened by 3σ. Brightness `(1/2l)·exp(−y²/2σ²)·[erf(x/√2σ) − erf((x−l)/√2σ)]`, added; pieces shorter than ε use the point form. Equal time per piece, so slow parts glow. Core σ 1.3 px, glow σ 5 px at 12 %.
**Afterglow:** sum the last .5 s of path with weight `exp(−age/.18)`, worked out from `t`, so any frame can be made alone; no feedback buffer.
**Picture:** SVG, text outlines, waveforms or real numbers as x and y; jumps between shapes stay faintly visible. **Sound:** the same x and y, slowed, can be the instrument.
**Evidence:** [formula](https://m1el.github.io/woscope-how) [read]; [phosphor stages](https://hubertlim.github.io/posts/phosphor-rendering-pipeline/) [read; its stated σ values do not fit its own formula].

### 14. Boards: split-flap and flip-dot (S)
**Prop:** `made.board({ columns, rows, w, order: ' ABC…0-9.,:/-' })`, `.show(text, t)`.
**Movement:** every cell steps through **all** letters between old and new. 14 to 18 flaps/s; one flap falls 180° in 55 ms, speeding up (k²), then 1 rebound of 4°. Start delay per cell .02 to .12 s, random. Limit: 40 steps ≈ 2.5 s, so choose the start text to be near.
**Look:** 4 layers per cell: top new, bottom old, falling card front and back; hinge gap 1.5 %; shadow on the bottom half × (1 − angle/180). Two cells of a hundred sit 1° wrong.
**Sound:** one `tick` per flap up to 25/s, beyond that a noise band whose level follows the number of moving cells.
**Evidence:** [must cycle through the flaps](https://en.wikipedia.org/wiki/Split-flap_display) [search]. No measured flap speed was found; all numbers [mine].

### 15. X-ray and light table (S to M)
**X-ray:** `medium: "xray"`. All meshes, both sides, additive to a float target: back faces +depth, front faces −depth, times μ of the surface (paper .15, plastic .5, wood .6, glass 1, steel 6 per 10 cm). Result `exp(−sum)`, inverted for a film look, 1.2 px blur, light grain, no bloom. Things must be closed solids; sheets get their real thickness.
**Light table:** floor is a lit panel (2.0), key at 5 %, sheets multiply, a loupe magnifies 3 × with blur outside.
**Good for:** what is inside a packet, build or file; the data is what is dense.
**Evidence:** idea of front/back thickness [[search]](https://discourse.threejs.org/t/x-ray-effect-for-transparent-meshes/24417); method and values [mine].

## 10. Build order [mine]

First week: 2, 10, 5, 8 and the removal of the five signs. Then 3 and 4. Then 1, since 9 and the pen, engraving and print styles share its passes. The rest by need.
**Proof to ask for:** the same world and script filmed in 6 looks, frames shown side by side to people who guess "same maker or not".

## 11. Not settled

- Nothing here was rendered; costs on the GPU for items 9, 11 and 12 are unknown.
- Judgement of the present music is from code only.
- Pages that refused or failed: PetaPixel, Fast Company, Print, the Oddfellows article, Chevalier 2014, Stokes, Gerstner and Torcoli full texts.
- Trade-tutorial numbers in section 5 have no study behind them.
- "Risograph" is a trademark of Riso Kagaku [search]; name the mode "spot print".
