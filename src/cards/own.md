# A picture of your own

A scene with "picture": "own" is drawn by film/shots/<id>.mjs. It is a poster like the others: three.js, printed by the same press in the inks of the film. Everything you do not say (press, paper, title at the foot, noises of the journey) the engine does.

```js
export default {
  build(s) {
    const { THREE, make, press, t } = s, { mesh, box, tube, ball, lathe, group, card, printed, text } = make;
    const root = new THREE.Group();
    const door = mesh(box(3, 6, 0.4), t.red(), 0, 3, 0);              // geometry, ink, x, y, z, rx, ry, rz
    const sign = card(4, 1, printed(1000, 250, (c, w, h) => {          // real type, printed on a sheet
      c.fillStyle = s.p.paper; c.fillRect(0, 0, w, h);
      text(c, 'EN 16931', w / 2, h * 0.7, 150, { font: s.fonts.head, weight: 700, colour: s.p.ink, max: w * 0.9 });
    }));
    sign.position.set(0, 7, 0.3);
    const me = s.traveller(1.5);                                       // the one that travels, as high as you say
    root.add(s.t.land(), door, sign, me);
    return {
      root,
      place(t) {                                                       // t: seconds of this scene. No state: the same t gives the same picture
        const open = s.ease(t, s.say(2), s.say(2) + 1.2);
        door.position.x = -3 * open;
        me.position.set(0, 0, 6 - 5 * open);
        return { cam: { eye: [-2 + t * 0.2, 2, 14], look: [0, 3.4, 0], fov: 42 }, sun: [-0.6, 0.6, 0.5], sky: s.sky('dusk', 'dusk', { disc: [0.5, 0.6, 0.12] }), haze: '#f8cf92', reach: [26, 120] };
      },
      over(c, t, to) { /* type over the picture: s.write(c, 'words', x, y, size, { font, weight, colour, back, max }). The sheet is s.W wide and 1080 high. to(x, y, z) says where a place of the scene lies on it */ },
    };
  },
};
```

What there is:
- `s.t`: iron(), brass(), red(), wood(), body(), cream() are inks for a mesh, each takes { span: [dark, light] }. lamp(high), person(i), label(text, value, w, h), sign(name, line, colour, w), way([[x, z], …], colour), vehicleOf(long), leaving(), land(), barrier(), signal(), clock(r), tower().
- `s.p`: the palette: iron, brass, red, wood, body, ground (three inks each, dark to light), paper, gold, accent, ink, skies.
- `press.ink([dark, middle, light], how)`, `press.flat(colour)`, `press.glow(colour, size, strength, 'round' | 'cone')` for light. how: { span, ramp: [x, y, z, w] shade by place, spray, rim, even (0 lit, 1 flat), map, clear }.
- `make`: box, tube, ball, lathe, mesh, group, shape, printed (still sheet), drawn (a sheet that is drawn again: m.redo(t)), card, text, plate, fall(t, at, seconds) for something heavy, lot(i, n) for a fixed chance.
- `s.say(i)`, `s.said(i)`: when sentence i begins and ends. The first sentence is `s.say(1)`, not 0. `s.len`: the length. `s.ease(t, a, b)`, `s.mix(a, b, k)`, `s.ramp`, `s.arrive`. `s.tall`: higher than wide.
- `await s.asset('file.png')` a texture, `await s.text('file.xml')`, `s.giant('key').thing` a ready great thing, `await s.picture({ picture: 'board', … })` a whole ready picture to build on: change its root, wrap its place. `build` may be async.
- `s.shoot(id, second, width)` inside `s.later(() => …)`: another scene of the film as a canvas.

What makes a poster:
- One thing, much larger than it is in life, cut hard against the sky. The horizon low. The traveller small beside it, so that the size is seen.
- Three or four inks. Light from one side: a dark flank, a bright edge. Use span to make the dark really dark.
- One event, on a sentence, that can be told in five words. It has weight: it falls, swings, turns, opens, and comes to rest.
- The lens always moves a little and never jumps.
- What is real is large enough to be read: letters at least a thirtieth of the height of the picture.

Look at it with the tool `look` ({ scene, seconds: [ … ] }) while you work, then hand it in like the others.
