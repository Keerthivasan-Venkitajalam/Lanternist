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
IN THE AIR, what makes a page film a film. Every one of these is more than any card that slides in:
p.become(t, '.old', '.new' or [several], 1, { seconds: 2.6 }) the first thing falls into thousands of grains in its own colours, they fly, and are the other thing. One page becomes six, a heap becomes one line. Both stand in the html at their own places, the engine hides what is not there yet. Nothing else moves meanwhile, and nothing lies over the way of the grains. This is mostly the wonder of the film: once, in the middle, large.
p.spread(t, '.sheet', '.card', 0.8, { every: 1.5 }) THE GREAT SHOT, whole, in one call: one thing falls into light, the light becomes a row of cards on one thread of light, every card comes to the front, large, for `every` seconds, and at the end all stand together. Takes 3.5 s + every x cards + 1. In html: `<div class="parade">` with a `<div class="glass card" style="--c:…;width:560px;height:640px">` for each: the name at 60 px, one line of what it is, and four to eight lines of the REAL result at 26 px and more (`<pre class="code">`). An empty card is worse than none. The headline stands at the top (`left:0; right:0; top:60px; text-align:center`). Use it for everything the project makes, reads or supports, and leave the camera alone meanwhile.
THE OBJECT of your concept is a real solid thing in real light: brass, steel, wood, glass, with its shadow and its reflection on the dark floor. A flat drawing of it was called "clip art" by three of four judges. Built once in film/world.mjs from the parts under "Things" and "Surfaces" above, in metres, standing on y = 0, its front towards +z. It is given back by world.mjs and NOT given to kit.add:
```
function toaster(kit) {
  const { group, box, rod, surface, place } = kit, t = group();
  const steel = surface('steel', '#c9ced6', { rough: 0.22 }), red = surface('ceramic', '#b3261e'), black = surface('plastic', '#101214', { rough: 0.3 }), crust = surface('cloth', '#8a4f1d'), crumb = surface('cloth', '#e9c58c');
  t.add(place(box(1.5, 0.08, 0.86, black, 0.03), [0, 0.04, 0]));                                          // the foot
  t.add(place(box(1.42, 0.86, 0.78, red, 0.16), [0, 0.51, 0]), place(box(1.46, 0.1, 0.82, steel, 0.04), [0, 0.2, 0]));   // the body, and a band of steel
  for (const z of [-0.16, 0.16]) t.add(place(box(1.08, 0.03, 0.17, black, 0.01), [0, 0.935, z]));          // two slots
  const slices = [-0.16, 0.16].map((z) => group(place(box(0.92, 0.8, 0.09, crust, 0.04), [0, 0, 0]), place(box(0.82, 0.7, 0.1, crumb, 0.04), [0, 0, 0])));
  slices.forEach((s, i) => t.add(place(s, [0, 0.52, i ? 0.16 : -0.16])));
  const lever = group(place(box(0.05, 0.05, 0.2, steel, 0.02), [0, 0, 0]), place(box(0.12, 0.09, 0.26, black, 0.03), [0.07, 0, 0])); t.add(place(lever, [0.74, 0.78, 0]));
  // A drawing that can change: the scale of a dial, a figure on a drum, a lit display. show(value) draws it anew
  const dial = kit.face(0.34, 0.34, (c, W, H, v) => { c.translate(W / 2, H / 2); c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(0, 0, W * 0.49, 0, 7); c.fill(); c.fillStyle = '#14181c'; c.font = `700 ${W * 0.16}px ${kit.fonts.head}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 1; n < 7; n++) c.fillText(n, W * 0.36 * Math.cos(n * 0.8 - 4), W * 0.36 * Math.sin(n * 0.8 - 4)); c.rotate(v * 0.8 - 4); c.fillStyle = '#c62f22'; c.fillRect(0, -W * 0.02, W * 0.26, W * 0.04); }, { px: 512 });
  t.add(place(rod(0.19, 0.04, steel), [-0.4, 0.55, 0.39], [90, 0, 0]), place(dial, [-0.4, 0.55, 0.412]));
  return Object.assign(t, { slices, lever, dial });
}
export default async (kit) => ({ toaster: toaster(kit), css: `…` });
```
In a shot: `html: '<div class="obj"></div>'`, css `.obj { position: absolute; left: 160px; top: 200px; width: 900px; height: 720px }`, and in play first the parts, then the picture:
```
const up = kit.settle(t, 1.6, 0.6, 0.4);
w.toaster.slices.forEach((s) => { s.position.y = 0.52 + 0.36 * up; });   w.toaster.lever.position.y = 0.34 + 0.44 * up;   w.toaster.dial.show(1 + 4 * kit.ease(t, 0, 1.4));
const at = p.solid(t, '.obj', w.toaster, { yaw: -26 + 3 * t, pitch: 16 });      // yaw below 0 shows its left side. It turns slowly, all the time
```
`at([x, y, z])` says where a point of the thing (in its own metres) is on the page: for a mark, a beam, for what goes through it.
The toaster is the example, not your object. Yours has 20 to 60 parts too, rounded edges, at least two materials, one part that MOVES when the project does its work, and one that does something else when the input is wrong. kit.made has some ready: scales() lamp() clock() stamper() key() hourglass() jar() lantern() gauge() index() cabinet() crate(). Look at it alone first and ask what a child would say it is. It stands 550 to 900 pixels high; a headline never lies on it.
A REAL PLACE behind the page, the strongest picture there is: the object, its table, what goes in and what comes out, all solid, in one light, with a camera that travels. In world.mjs `kit.set('desk', table, toaster, bread, ...)` (these stay out of p.solid). In play, first move the things, then:
```
const at = p.room(t, [[0, kit.see(w.bread, { fill: 0.5, yaw: -30, pitch: 14 })], [4, kit.see(w.toaster, { fill: 0.6, yaw: -12, pitch: 10, side: 0.14 })]], { set: 'desk', light: 'studio', room: { kind: 'cove', colour: '#e9eaec' }, thing: w.toaster, through: w.bread });
```
The html stands in front of it: a headline in the empty part, a mark at `at(w.bread)` or `at([x, y, z])`. The real text goes ON the things: kit.face(w, h, draw) is a sheet, a label, a ticket with real lines. `room.kind`: cove (bright or coloured, no horizon), wet (dark, with a reflection), table, dark. Take the SAME place and light in every scene, and only move the camera: near, then far, then from the other side. The ground of the look has to be the colour of the room, so that words can be read on it. What has to look level, straight or in line is seen from the front: yaw between -6 and 6. A level balance seen from the side looked tilted to every judge. Many of one thing in a row, and one that is different, is worth more than any effect.
Only when the thing is light itself: p.object(t, [{ lathe | box | plate | rod … }], { at: [960, 480], … }), lines and clear glass.
Through it: `p.become(t, '.old', '.new', 1, { by: at([0, 1.4, 0]) })` and `p.spread(t, '.sheet', '.card', 1, { by: at([0, 1.4, 0]) })`: the grains of the one thing fly into this place and leave it as the other. The object stands in the upper middle, the cards come out below it. This is the picture of the film.
p.approve(t, '.card', 1, { seconds: 2.6 }) somebody checks them all: the thread runs on under the row, and what it reaches is lit and gets its tick (leave the lower half of these cards empty for it). For the reason to believe it, on the same cards as before, smaller, with the name of who checks under each.
p.beam(t, from, '.card' or [several], 1, { every: 0.2, colour, width: 5 }) a beam of light goes from a thing (or [x, y]) to each of the others and stays behind them. Each has the colour of the thing it reaches: `style="--c:#7db8ff"`.
p.parade(t, '.parade > *', 0.5, { every: 1.6 }) things pass in the depth of the room, one in front, sharp and large, the others waiting behind it. In html: `<div class="parade"><div class="glass">…</div>…</div>`. Gives back which one is in front.
p.gather(t, '.logo', 0.3) light comes together from the whole room and is a thing: the logo on the last page, a name, one number.
p.mood(t, [[0, null], [3, 'var(--wine)'], [8, 'var(--leaf)']]) the room itself turns red while it is wrong and green when it is right, and the accent with it. The ground stays the same. Use it at the fault and at the solution: it is understood before anything is read.
p.glow('.sum', k) light comes out of a thing.   `glass` is the class of a dark card with a lit edge in its `--c`; give it a width and a height.
Dust and a shaft of light are in every dark room by themselves. `data-still` on any element switches them off.
WHITE is one thing in a picture: the real paper, or the real screen. Three white boxes on a coloured wall are refused, because every judge called them slides. What you make up yourself is dark glass with a lit edge, or words and numbers that stand in the room without any box.
BUILD EVERY SCENE DIFFERENTLY. A thing on the left and words on the right is a slide, and the third one of them is refused. The ways there are:
- ONE thing alone in the middle and nothing else in the whole picture: `<div class="middle"><div class="huge" id="sum">€2,468.56</div></div>`, for the number, the word or the date everything turns on. The boldest picture of the film, and the cheapest.
- Inside: the camera goes into the real thing until it fills the picture edge to edge, and moves on from one place to the next.
- The real program in its window: `<div class="window" data-title="localhost:8787/studio">`, and in it the part that matters BUILT IN HTML from the real screen: its real labels, its real words and colours, text at 40 pixels and more, two or three fields and no more. Something happens in it while we look: a figure is typed, the message comes, the total changes. A screenshot of a whole window has letters of 14 pixels, nobody can read it, and it was called the worst fault in round after round.
- No headline at all: a thing, and the sentence of the voice under it. A headline above, a thing in the middle and a sentence below is the plan of a slide; at most a third of the scenes may have it.
- A row of real results in the depth of the room (p.parade), then all of them together, small, in one picture (`fill` of the row 0.9).
- The last page: `<div class="ending"><img class="logo" src="assets/logo.svg"><h1 class="name" data-word="0"></h1><p class="line" data-word="1"></p><ul><li style="--c:#7db8ff">one</li>…</ul><p class="code" data-word="2"></p></div>`, the logo out of p.gather, the ul only for what the film has shown, in the same colours.
Kinds that come back (countries, formats, roles) have ONE colour each, the same in every scene, on the card, the beam and the last page.
p.count settles figure by figure, so that no picture shows a wrong sum. Do not count up a total by hand.
p.apart('.sheet', '.sheet .tag', kit.ease(t, 1, 3), { yaw: -26 }) takes the thing apart: it leans, and its parts float off it in layers. Once in a film, where you show what is inside.
Move in and out: a camera that goes from the whole page to one line that fills the picture, and on. The thing may stand in the same place in two scenes, not in three.
The window of a program: build the part that matters in html, with its real words, large, and not as a picture with 14 pixel letters. A picture is shown at 100 % of its size at most.
p.scan(t, '.sheet', 1, 2.4, { reveal: '.tag' }) a bar of light goes down the thing, and what it has passed is there.
Never fade parts of a page by hand to point at one line: that is what the light is for. One ground for the whole film, the one of the look: a new background in every scene was called a slide template by all judges. When the story turns, p.mood changes the light and the accent.
The best thing it can do is SHOW A CHANGE OF THE REAL THING: rows that change their order, a wrong number struck out and the right one written, a path that jumps across the page in red and runs straight in green. Fill the picture: a page that floats small in the middle of a coloured ground is a slide. Text of the real thing at 34 pixels and more, what matters at 90 and more.
