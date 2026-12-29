## Already built: kit.made
From many parts, standing on y = 0, about as large as you say. Colours, print and wear are yours. What can move has a name. Take them apart, put them together, add to them.

stamp({ h, print, colour, paper })   postage stamp with perforations
envelope({ w, colour, seal })   .flap.rotation.x = -2 opens it
book({ h, thick, colour, title, marker })   .cover.rotation.y = -1.5 opens it
cabinet({ columns, rows, w, labels, wood })   .drawers[i].position.z += 0.15 pulls one out
index({ cards, w, print: (i) => text, tabs: [colours] })   card index, .cards[i].position.y lifts one
jar({ h, label, lid: 'cork'|'metal'|'none' })   .inside.add(…)   .lid
crate({ w, h, d, print, wood })   .lid
scales({ h, metal })   .tip(-1 to 1)   .left.add(…) .right.add(…)
gauge({ r, label, marks: ['0', '100'], danger: 0.8 })   .needle(0 to 1)
clock({ r, colour, hand })   .time(hours, for example 10.25)
hourglass({ h, sand })   .run(0 to 1)
lever({ h, colour, labels: ['off', 'on'] })   .throw(0 to 1)
lamp({ h, colour, metal })   .glow(0 to 1)   .head
lantern({ h, metal, flame })   .glow(0 to 1)
stamper({ h, w, ink })   a rubber stamp, its rubber at y = 0
roll({ w, long, print: (c, W, H) => … })   paper that comes out of a machine, .out(0 to 1)
tag({ w, print })   a luggage tag, hangs from its origin downwards
coin({ r, metal, print })   pencil({ long, colour }) lies along x   key({ h, metal, teeth })   lens({ h })
`print`, `label` and `title` are a text, or a function (c, W, H) that draws on a canvas.
They are a beginning. A hero needs something of its own from this project.
