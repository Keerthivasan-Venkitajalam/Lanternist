# The kit

One unit is one metre. The floor is y = 0. x is right, y is up, z comes towards the camera.

## World
kit.add(thing, …)              put things in the room; returns the first. They are seen in EVERY shot, also in those with a set
kit.set('name', thing, …)      a place of its own: only shots with `set: 'name'` see it. Use one set per place, all at the middle
kit.lamp([x, y, z], '#ffd9a0', power 0.2 to 3, size)   a small lamp, casts shadows. Its .intensity can be moved in play

A thing can be in one group only. For a second one use .clone().

## Things (origin is the middle, except where noted)
box(w, h, d, m, round)   rod(radius, height, m, topRadius)   ball(r, m)   ring(r, thick, m)   gear(r, teeth, thick, m)
turned([[distance, height], …], m)    turned on a lathe, from bottom to top: bottles, bells, lamps, cups, handles
cutout([[x, y], …], thick, m, soft)   any flat outline with a thickness, facing the camera
cable([[x, y, z], …], radius, m)      wire, pipe, rope
thread([[x, y, z], …], radius, colour, power)   a line of light; .grow 0 to 1 draws it, .fade 1 to 0 takes it away
sheet(w, h, (c, W, H) => { canvas drawing }, { kind: 'paper'|'card'|'cloth', colour, curl, thick })   printed on, faces the camera
screen(w, h, drawing or texture, { frame, edge, power })   a lit screen
listing(text, w, { mark: [3], rows, as: 'sheet'|'screen', ink, ground })   real code or output as an object
letters('word', height, m, { weight, thick })   solid letters in the headline font
logo(svgText, height, thick, m?)   an SVG as a solid thing. `await kit.text('logo.svg')` reads film/assets
await kit.photo('page.png', w, { crop: [x, y, width, height] })   a picture from film/assets as a sheet, or the part of it that matters, in its own pixels.   await kit.asset('page.png')   the same as a texture for screen()
many(thing, count)    .set(i, [x, y, z], [turns], size, colour)   hundreds of the same, cheap. The thing must be a single box, rod, ball, cutout …
group(a, b, …)   place(thing, [x, y, z], [turnX, turnY, turnZ] in degrees)

## Surfaces
surface(kind, colour?, { rough, bump, glow, see }): paper card wood steel brass copper gold iron plastic rubber ceramic glass cloth felt stone plaster leather wax lacquer
light(colour, power): a surface that shines by itself.   kit.colours.<name>: the colours of the look

## Time (t is the second of the scene)
ease(t, a, b) 0 to 1, soft: use this nearly always.   arrive(t, a, b) fast, then settles.   leave(t, a, b)
during(t, a, b, c, d) in, stays, out.   pulse(t, a, b) up and down.   settle(t, a, seconds, bounce) with weight.   drop(t, a, seconds, bounce) falls and lands: y = high * (1 - drop(…))
wander(t, seed) -1 to 1, slowly.   chance(i, salt) 0 to 1, always the same for the same i.   step(t, 12) like hand-drawn animation.   mix(a, b, k)   clamp(x)   degrees(d)

## A shot, solid
export default {
  set: 'desk', light: { key: { power: 0.6 } }, enter: 'cut' | 'dissolve' | 'black' | 'travel' (the camera goes on from the shot before, same set),
  room: { kind: 'dark', colour: '#5a1210' },   // the room in another colour, for this scene alone; the words change their ink by themselves
  camera: (w, kit) => [ [0, kit.see(w.ticket, { fill: 0.6, yaw: -20, pitch: 12, side: 0.18 })], [4, kit.see(w.desk, { fill: 0.7, yaw: 15, pitch: 25 })] ],
  subject: (w) => w.ticket,
  play(t, w, kit, { light, length }) { w.ticket.position.y = 0.3 * (1 - kit.drop(t, 0.5)); light.key.power *= 1 - 0.5 * kit.ease(t, 3, 4); },
  words(type, t, w, kit) { type.pin(t, w.ticket, 'a real ticket', { from: 2, to: 5, dir: [2, 1.5] }); },   // optional: the texts of the script are drawn by themselves
}
kit.see(thing or [x, y, z], { fill 0.1 to 1 | wide in metres, yaw, pitch, side, lift, roll, blur 0 to 3 }). `fill` measures the thing as it stands at that second, after play has moved it.
In play, everything starts as it was built, every time. Set positions, do not add to them: `x = start + …`, not `x += …`, unless it is from the built place.

## A shot, printed
export default { draw(ink, t, w, kit, length) { … } }   The picture is ink.W wide and 1080 high.
ink.ground(colour)   ink.shape([[x, y], …], soft)   ink.round(x, y, rx, ry) points of an oval
ink.plate(n, (c) => { … }, { off, worn }) one ink of a print, laid over the others, a little out of place.   ink.cut(shape, colour, { high }) a piece of cut paper with a shadow
ink.line(points, colour, width, k) drawn by hand as far as k.   ink.dots(shape, colour, dark) halftone.   ink.hatch(shape, colour, every, angle)   ink.at(x, y, (c) => …, turn, size)   ink.fibres(0.5) last

## A shot, a page
export default { page: { html: `…` or (w, kit) => `…`, css: `…`, play(t, p, w, kit, length) { … } } }   Real html and css, laid out by the browser. The picture is kit.W wide and 1080 high. Scripts, animations and transitions do not run: play says how the page is at second t. It is put back as it was built before every picture.
Colours of the look are css variables under their names (`var(--linoleum)`), also --ground --ink --quiet --accent --head --body --code. Classes that are there: display, title, line, small, code. The background belongs to `.stage`: `.stage { background: var(--bond); color: var(--inkwell) }`. Pictures: `<img src="assets/page.png">`, inline svg for shapes and logos. `data-hero` marks the thing the film is about; put it on a box that has a size. `data-faint` marks text that is pale on purpose, because the film is about bad contrast. The class "fixed" (outermost elements only) stays while the camera moves.
What is there already, use it: `sheet` (paper with an edge, a shadow and light on it), `left` and `right` (two columns that stay the same in every scene; add `fixed` to the one with the words), `eyebrow` (small letters over a headline), `panel` (a frame for something on a screen), `chip`. Every page has a soft light, a little grain and a camera that is never quite still.
`<p data-voice></p>` is filled by the engine with the sentence that is being said, its words lit as they are spoken. Put it in the same place in nearly every scene. `<div data-wave></div>` is the line of the real voice; use it where somebody or something speaks.
From page to page the thing with `data-hero` goes on from where the last scene left it. Keep it on the same thing, and the whole film is one move. `enter: 'cut'` breaks that, where something is meant to jump.
A text of the script gets its place with `<h2 class="title fixed" data-word="0"></h2>`: the engine fills in text 0 of the scene and shows it at its time. Lay the page out around it. Without a place it lies over the page.
p.$('#total') one element   p.all('tr')   p.box('#total') { x, y, w, h } in the page
p.arrive(t, 'tr', 0.4, { every: 0.12, y: 40 })   p.leave(t, '.old', 5)   p.write(t, '.quote', 1, { by: 'word' | 'letter' })   p.count(t, '#sum', 2, 4, 450, { digits: 2 })
p.put('.card', { x, y, scale, turn, fade, blur })   p.mark('#total', kit.ease(t, 4, 4.6), { kind: 'ring' | 'frame' | 'under', colour, fill })   p.trace(['#a', '#b', '#sum'], kit.ease(t, 1, 3), { colour, bend: 0.18, side: 'right' }) a line drawn past the things
p.camera(t, [[0, { at: '.bill', fill: 0.95 }], [3, {}], [8, { at: '#total', fill: 0.35, side: 0.15 }]]) looks at each place at its second and is on its way the two seconds before
Depth: a view may lean, `[4, { at: '.bill', fill: 0.8, nod: 38, yaw: -18 }]`, and p.lift('.row', kit.ease(t, 1, 3), { high: 90, step: 30 }) raises parts off the page, each with its shadow. p.put knows z, nod and yaw too. Use it once or twice, where the inside of a thing is shown.
LIGHT, the first thing that makes it look expensive: p.light(t, [[0, {}], [2, { at: '.r1' }], [5, { at: '.sum', dim: 0.6 }], [8, {}]]) puts the light on one part, moves it to the next at that second, and lets the rest step back into the dark. Use it in most scenes.
p.follow(t, '.item' or [elements in ANY order], from, { every: 0.4, colour, line: true }) goes through things one by one: a reader, a check, a queue. The light goes with it, each is framed, a line is drawn from one to the next, so a wrong order becomes a tangle that everybody sees. Each gets its number. It returns the index of the one it is at (-1 before), for a counter, and for p.log('.log', [the lines as the machine says them], i) which fills a `<div class="log" data-log></div>` beside it. This is how the viewer LIVES THROUGH the fault instead of being told: the page nearly dark, only what the machine has reached is lit. It was the strongest picture of the best film so far; keep what is lit large.
THE PLACE. It stands behind EVERY page by itself: solid things in real light, and the camera travels through it. world.mjs builds it and gives it back as `place`; the complete example of the step "world" shows how:
```
kit.set('shelf', hero, others, table);
return { hero, …, place: { set: 'shelf', thing: hero, light: 'window', room: { kind: 'cove', colour: '#cfe0dc' } } };
```
In a shot, `views` says where the camera is, second by second, and play moves the things. That is all a scene needs:
```
export default { page: {
  html: '<h2 class="title t fixed" data-word="0"></h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.slip, { fill: 0.85, yaw: -6, pitch: 58, side: 0.16 })], [4, kit.see(w.hero, { fill: 0.62, yaw: -16, pitch: 30, side: 0.1 })]],
  play(t, p, w, kit) { w.red.position.x = kit.mix(-1.5, 0, kit.ease(t, 3.6, 4.8)); },
} };
```
Its light or room in one scene: `place: { light: { from: 'window', exposure: 0.6 } }`, or, when it changes while we look, in play: `const at = p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 1 - 0.5 * kit.ease(t, 2, 3) }, through: w.bill })`. `at(w.thing)` or `at([x, y, z])` is where something stands on the page, for a mark or a label. A page of html alone, without the place: `place: false`, at most in one scene of four, for the real screen of the program.
The light "window" falls through panes onto the table, 5 m by 4 m around the thing. Wood that is larger than 1.6 m gets real boards by itself. From scene to scene the camera travels on by itself, there is no cut: end a scene where the next one can begin. Each scene is seen from another side: low over the table (pitch 14 to 24), from straight above (86), one corner that fills the picture, everything from far. The real program: `const pad = await kit.tablet(['empty.png', 'done.png'], 1.6)` (world.mjs is then `export default async (kit) => …`), lying beside the thing with place(pad, [2.2, 0.03, 0], [-90, 0, -4]) or leaning; in play `w.pad.show(t < 3 ? 0 : 1)`; the camera sees it whole and then goes to one part of it: kit.see([2.5, 0.05, -0.3], { wide: 0.8, pitch: 70 }). The screen stays on the tablet: a part of it cut out and laid over it or floating above the table throws a black shadow and looks pasted, said four judges. Go near with the camera instead, and take the headline away for that shot if there is no empty table left beside it. ONCE in the film one detail of the real result fills the picture from edge to edge: photograph it with "part", lay it on the table by itself, two metres from everything else, `const total = await kit.photo('total@7x.png', 1.4); kit.place(total, [6, 0.01, 0], [-90, 0, 0])`, and end the scene on it with kit.see([6, 0, 0], { wide: 1.3, yaw: 0, pitch: 86 }). The light is metered on a white sheet: paper is white and print is black in every light, so make paper WHITE (#f6f2e8 and lighter), never grey to keep it from burning, and leave `exposure` at 1. Less of it is for a scene in which something is wrong. The film changes its light with the story, and it travels softly from one to the next: `{ light: { from: 'night' } }` or 'evening' where it is broken, 'window' or 'studio' where it is solved, 'stage' or 'lamp' for the one second everybody shall remember. Several of a kind (formats, results, reports) are several sheets that lie there, never cards of html: nothing of html floats in front of a place but words.
EVERYTHING IT MAKES, IN THE PLACE (the scene "whole"). Each format, report or result is a solid thing of the same family: a sheet with its real name large and three or four of its REAL lines, all the same size, each with one colour of its own on its edge. Built once in world.mjs, seen one after the other from near, and then all at once:
```
// world.mjs   (one row for each: name, colour, real lines)
const kinds = KINDS.map(([name, colour, lines]) => { const s = sheet(0.9, 1.2, (c, W, H) => { c.fillStyle = colour; c.fillRect(0, 0, W, H * 0.05); c.fillStyle = '#17202a'; c.font = `700 ${W * 0.13}px ${kit.fonts.head}`; c.fillText(name, W * 0.08, H * 0.2); c.font = `500 ${W * 0.066}px ${kit.fonts.code}`; lines.forEach((l, i) => c.fillText(l, W * 0.08, H * (0.36 + i * 0.12))); }); s.visible = false; return s; });   // hidden in every other scene
// the shot: they come out of the thing, one every 1.1 s, and lie down in a row; the camera goes along with them, then up and back
// From right to left: what the camera has passed leaves on the right, and the words on the left stand over empty table.
const spot = (i) => [2.6 - 1.04 * i, 0.02 + 0.002 * i, 1.15];
views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.6, pitch: 34, side: 0.14 })], ...w.kinds.map((_, i) => [1.2 + i * 1.1, kit.see(spot(i), { wide: 2.4, pitch: 66, side: 0.13 })]), [9, kit.see([0, 0, 0.5], { wide: 7, pitch: 56, side: 0.05, lift: -0.14 })]],
play(t, p, w, kit) { w.kinds.forEach((s, i) => { const k = kit.ease(t, 0.5 + i * 1.1, 1.4 + i * 1.1), [x, y, z] = spot(i); s.visible = k > 0; s.position.set(kit.mix(0, x, k), y + 0.8 * Math.sin(Math.PI * k), kit.mix(0, z, k)); s.rotation.set(-Math.PI / 2, 0, (1 - k) * 0.6); }); }
```
The table is a box of its own, large enough that no edge comes into a near picture (12 m by 8 m, its top at y = 0); the floor of the room lies under it by itself.
THE REASON TO BELIEVE IT, IN THE PLACE: the same things again, and something real happens to each, one after the other: a rubber stamp comes down on it (0.25 s a stamp, kit.drop) and leaves the name of who checked, a clip closes, a lamp behind it turns green.
THE LAST PAGE, IN THE PLACE: the thing of the film stands at rest, large, on the right (fill 0.45 and more, side 0.22); on the left in the empty part the logo, the name, one line, the address, coming one after the other with p.arrive. The picture must be as rich as the first one. No grains, no licence, no list.
How it gets good: build the thing from 10 and more parts, with an edge, a thickness and rounded corners, two or three materials, and put its REAL lines on it with kit.sheet(w, h, (c, W, H) => …) or kit.face (which draws after .show(value)). Letters on things are read by strangers: 4 to 6 large lines, no more. The camera comes close (wide: 1 to 2 m) and goes back again. Things fall, open, slide, tear, unroll, in 0.5 to 1.5 seconds, with kit.drop, kit.settle and kit.ease. Many of the same (place(week(), [0, 0, -1.2 * i])) with one that is different says more than any effect. Words stand in the empty upper left, always in the same place, two short lines. They stand free: no box, no band, no shadow painted behind them, the engine makes it calmer there. No word, and no sentence of the voice, may lie on a printed thing, that is measured: hold the things to the right with { side: 0.2 } and off the lower edge with { lift: 0.12 } (minus moves them down, away from a headline at the top). What has to look level or straight is seen from the front: yaw between -6 and 6.
p.mood(t, [[0, null], [3, 'var(--wine)'], [8, 'var(--leaf)']]) the room itself turns red while it is wrong and green when it is right, and the accent with it. The ground stays the same. Use it at the fault and at the solution: it is understood before anything is read.
BUILD EVERY SCENE DIFFERENTLY. A thing on the left and words on the right is a slide, and the third one of them is refused. The ways there are:
- ONE thing alone in the middle and nothing else in the whole picture: `<div class="middle"><div class="huge" id="sum">€2,468.56</div></div>`, for the number, the word or the date everything turns on. The boldest picture of the film, and the cheapest.
- Inside: the camera goes into the real thing until it fills the picture edge to edge, and moves on from one place to the next.
- No headline at all: a thing, and the sentence of the voice under it. A headline above, a thing in the middle and a sentence below is the plan of a slide; at most a third of the scenes may have it.
Kinds that come back (countries, formats, roles) have ONE colour each, the same in every scene, on the card, the beam and the last page.
p.count settles figure by figure, so that no picture shows a wrong sum. Do not count up a total by hand.
Move in and out: a camera that goes from the whole page to one line that fills the picture, and on. The thing may stand in the same place in two scenes, not in three.
p.scan(t, '.sheet', 1, 2.4, { reveal: '.tag' }) a bar of light goes down the thing, and what it has passed is there.
Never fade parts of a page by hand to point at one line: that is what the light is for. One ground for the whole film, the one of the look: a new background in every scene was called a slide template by all judges. When the story turns, p.mood changes the light and the accent.
The best thing it can do is SHOW A CHANGE OF THE REAL THING: rows that change their order, a wrong number struck out and the right one written, a path that jumps across the page in red and runs straight in green. Fill the picture: a page that floats small in the middle of a coloured ground is a slide. Text of the real thing at 34 pixels and more, what matters at 90 and more.

## A page of html alone
Only in a scene with `place: false`, one of four at most. Nothing of this stands in front of a place: that is refused.
IN THE AIR, what makes a page film a film. Every one of these is more than any card that slides in:
p.become(t, '.old', '.new' or [several], 1, { seconds: 2.6 }) the first thing falls into thousands of grains in its own colours, they fly, and are the other thing. One page becomes six, a heap becomes one line. Both stand in the html at their own places, the engine hides what is not there yet. Nothing else moves meanwhile, and nothing lies over the way of the grains. This is mostly the wonder of the film: once, in the middle, large.
p.spread(t, '.sheet', '.card', 0.8, { every: 1.5 }) one thing falls into light, the light becomes a row of cards on one thread of light, every card comes to the front, large, for `every` seconds, and at the end all stand together. Takes 3.5 s + every x cards + 1. In html: `<div class="parade">` with a `<div class="glass card" style="--c:…;width:560px;height:640px">` for each: the name at 60 px, one line of what it is, and four to eight lines of the REAL result at 26 px and more (`<pre class="code">`). An empty card is worse than none. The headline stands at the top (`left:0; right:0; top:60px; text-align:center`). Use it for everything the project makes, reads or supports, and leave the camera alone meanwhile.
One thing beside html, in a page without a place: p.solid(t, '.obj', w.thing, { yaw, pitch }) photographs a thing that is not in a set.
Only when the thing is light itself: p.object(t, [{ lathe | box | plate | rod … }], { at: [960, 480], … }), lines and clear glass.
Through it: `p.become(t, '.old', '.new', 1, { by: at([0, 1.4, 0]) })` and `p.spread(t, '.sheet', '.card', 1, { by: at([0, 1.4, 0]) })`: the grains of the one thing fly into this place and leave it as the other. The object stands in the upper middle, the cards come out below it.
p.approve(t, '.card', 1, { seconds: 2.6 }) somebody checks them all: the thread runs on under the row, and what it reaches is lit and gets its tick (leave the lower half of these cards empty for it). For the reason to believe it, on the same cards as before, smaller, with the name of who checks under each.
p.beam(t, from, '.card' or [several], 1, { every: 0.2, colour, width: 5 }) a beam of light goes from a thing (or [x, y]) to each of the others and stays behind them. Each has the colour of the thing it reaches: `style="--c:#7db8ff"`.
p.parade(t, '.parade > *', 0.5, { every: 1.6 }) things pass in the depth of the room, one in front, sharp and large, the others waiting behind it. In html: `<div class="parade"><div class="glass">…</div>…</div>`. Gives back which one is in front.
p.gather(t, '.logo', 0.3) light comes together from the whole room and is a thing: the logo on the last page, a name, one number.
p.glow('.sum', k) light comes out of a thing.   `glass` is the class of a dark card with a lit edge in its `--c`; give it a width and a height.
Dust and a shaft of light are in every dark room by themselves. `data-still` on any element switches them off.
WHITE is one thing in a picture: the real paper, or the real screen. Three white boxes on a coloured wall are refused, because every judge called them slides. What you make up yourself is dark glass with a lit edge, or words and numbers that stand in the room without any box.
- A row of real results in the depth of the room (p.parade), then all of them together, small, in one picture (`fill` of the row 0.9).
- The real program in its window: `<div class="window" data-title="localhost:8787/studio">`, and in it the part that matters BUILT IN HTML from the real screen: its real labels, its real words and colours, text at 40 pixels and more, two or three fields and no more. Something happens in it while we look: a figure is typed, the message comes, the total changes. A screenshot of a whole window has letters of 14 pixels, nobody can read it, and it was called the worst fault in round after round.
- The last page: `<div class="ending"><img class="logo" src="assets/logo.svg"><h1 class="name" data-word="0"></h1><p class="line" data-word="1"></p><ul><li style="--c:#7db8ff">one</li>…</ul><p class="code" data-word="2"></p></div>`, the logo out of p.gather, the ul only for what the film has shown, in the same colours.
p.apart('.sheet', '.sheet .tag', kit.ease(t, 1, 3), { yaw: -26 }) takes the thing apart: it leans, and its parts float off it in layers. Once in a film, where you show what is inside.
The window of a program: build the part that matters in html, with its real words, large, and not as a picture with 14 pixel letters. A picture is shown at 100 % of its size at most.
