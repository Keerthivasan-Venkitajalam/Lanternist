# Recipes. Each one runs. Take the idea, change the thing.

## A stack that is as high as a number
const sheets = many(box(0.5, 0.008, 0.35, surface('paper'), 0), 120);              // world
for (let i = 0; i < 120; i++) { const k = drop(t, 0.3 + i * 0.03, 0.35, 0.1); w.sheets.set(i, k ? [chance(i) * 0.02, 0.004 + i * 0.0085 + 1.2 * (1 - k), chance(i, 2) * 0.02] : [0, -999, 0], [0, (chance(i, 3) - 0.5) * 6, 0]); }

## A queue that moves up
for (let i = 0; i < 24; i++) { const at = i - ease(t % 1.2, 0, 0.5) - Math.floor(t / 1.2); w.people.set(i, at < -1 ? [0, -999, 0] : [at * 0.4, 0.15 + Math.abs(Math.sin(ease(t % 1.2, 0, 0.5) * Math.PI)) * 0.03, 0]); }

## It looks fine, until the light changes
light.key.power = mix(1.4, 0.04, ease(t, 2, 2.4)); light.sky.power = mix(0.5, 0.03, ease(t, 2, 2.4)); w.mark.visible = t > 2.1; w.mark.material.color.set('#e4ff5c').multiplyScalar(3 * ease(t, 2.1, 2.6));      // mark = a cutout with light() as its surface

## Taken apart into layers
w.layers.forEach((l, i) => { l.position.z = i * 0.35 * ease(t, 1 + i * 0.3, 2.2 + i * 0.3); });      // camera with yaw -40 sees between them

## One of many turns out different
for (let i = 0; i < 60; i++) { const me = i === 37, k = me ? ease(t, 3, 3.6) : 0; w.cards.set(i, [(i % 10 - 4.5) * 0.34, 0.01 + k * 0.25, (Math.floor(i / 10) - 2.5) * 0.24], [-90 + k * 70, 0, 0], 1, me && t > 3 ? kit.colours.alarm : '#ffffff'); }

## A balance that tips
const a = 14 * (settle(t, 1.2, 1.4, 0.4)); w.beam.rotation.z = degrees(-a); w.panLeft.position.y = 0.6 + Math.sin(degrees(a)) * 0.5; w.panRight.position.y = 0.6 - Math.sin(degrees(a)) * 0.5;

## Threads from everything to where it belongs
const lines = from.map((p, i) => thread([p, [p[0], p[1] + 0.3, p[2] + 0.3], to[i]], 0.003, kit.colours.wire));      // world, then kit.add(...lines)
w.lines.forEach((l, i) => { l.grow = ease(t, 0.5 + i * 0.05, 1.3 + i * 0.05); });

## A stamp comes down
const down = drop(t, 1, 0.18, 0.05); w.stamp.position.y = 0.09 + 0.5 * (1 - down) + 0.5 * ease(t, 1.7, 2.3); w.print.visible = t > 1.18;

## Real output on a screen, one line after another
const lines = (await kit.text('run.txt')).split('\n'); const rows = lines.map((l, i) => place(listing(l || ' ', 1.4, { rows: 1 }), [0, 1.2 - i * 0.07, 0]));      // rows[i].visible = t > 0.4 + i * 0.25

## A machine: gears that really mesh
const a = gear(0.3, 24, 0.06, brass), b = place(gear(0.15, 12, 0.06, steel), [0.435, 0, 0]);  a.rotation.z = t;  b.rotation.z = -t * 2 + degrees(15);

## Printed: a sun of dots rises behind a hill
ink.ground('#e8e2cf'); const sun = ink.shape(ink.round(ink.W / 2, 900 - 420 * ease(t, 0, 3), 230)); ink.plate(1, (c) => { c.fillStyle = kit.colours.sun; c.fill(sun); }); ink.dots(sun, kit.colours.heat, (x, y) => (y - 300) / 900, 13); ink.plate(2, (c) => { c.fillStyle = kit.colours.hill; c.fill(ink.shape([[0, 800], [500, 700], [1100, 820], [ink.W, 740], [ink.W, 1200], [0, 1200]])); }); ink.fibres(0.5);
