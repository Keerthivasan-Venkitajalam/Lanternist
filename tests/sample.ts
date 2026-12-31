// A small invented project and correct answers for it, for the tests.
export const PROJECT: Record<string, string> = {
  'package.json': JSON.stringify({ name: 'dingdong', description: 'Counts rings, once each', scripts: { test: 'node test.js' } }),
  'README.md': '# dingdong\n\nCounts how often a desk bell is rung.\n\nIt does not know who rang the bell.\nRings less than 80 ms apart count as one ring.\n',
  'src/bell.js':
    'const GAP = 80;\nlet last = -Infinity, count = 0;\nexport function ring(now) {\n  // Two signals closer than the gap come from one press: the metal still shakes.\n  if (now - last < GAP) return count;\n  last = now;\n  return ++count;\n}\n',
  'test/run.log': '1 press of the button\n14 signals from the contact\n1 ring counted\n40 presses in the long test\n40 rings counted\n0 rings lost\n',
};
export const FACTS = {
  product: 'Dingdong',
  address: 'npm install dingdong',
  mechanism: {
    input: 'a press on a bell',
    decision: 'Signals closer together than 80 milliseconds are one ring, because the metal still shakes',
    at: 'src/bell.js:5',
    output: 'one stroke for each ring',
    usual: 'Every signal counts, so one press becomes fourteen',
    surprise: 'One press makes fourteen signals',
    verb: 'press',
  },
  whole: {
    now: 'Every signal counts, so one guest becomes a crowd in the books',
    does: 'Counts how often somebody rings a desk bell, one stroke for each press',
    main: 'one',
    can: ['one', 'gap', 'forty'],
  },
  facts: [
    { id: 'signals', says: 'One press gives 14 signals', number: '14', file: 'test/run.log', quote: '14 signals from the contact' },
    { id: 'one', says: 'It counts 1 ring', number: '1', file: 'test/run.log', quote: '1 ring counted' },
    { id: 'forty', says: '40 presses make 40 rings', number: '40', file: 'test/run.log', quote: '40 rings counted' },
    { id: 'lost', says: 'None is lost', number: '0', file: 'test/run.log', quote: '0 rings lost' },
    { id: 'gap', says: 'The gap is 80 ms', number: '80', file: 'src/bell.js', quote: 'const GAP = 80;' },
    { id: 'shakes', says: 'The metal still shakes', file: 'src/bell.js', quote: 'the metal still shakes' },
  ],
  limits: [
    { id: 'who', says: 'It does not know who rang', file: 'README.md', quote: 'It does not know who rang the bell.' },
    { id: 'fast', says: 'Two very fast rings become one', file: 'README.md', quote: 'Rings less than 80 ms apart count as one ring.' },
  ],
  scene: 'One press on the button of a hotel desk makes the contact fire 14 times, and the paper shows one stroke',
};
const KINDS = ['object', 'trade', 'place', 'genre', 'artefact'] as const;
const THINGS = [
  'A desk bell',
  'A tide table',
  'A piano tuner with a fork',
  'A postal sorter at a table',
  'A ferry landing with one gate',
  'A foundry floor',
  'A shadow play on a sheet',
  'A museum diorama',
  'The log of the test, one metre long',
  'The contact, cut open',
  'A music box comb',
  'A cloakroom counter',
];
const FIRST = [
  'brass on green felt',
  'columns of blue ink and a pencil',
  'steel prongs held against an open lid',
  'envelopes slide under a lamp',
  'chains, water, a closed barrier',
  'sparks and black sand',
  'hands of cardboard behind linen',
  'a tiny hotel lobby behind glass',
  'a paper strip runs over the floor',
  'two springs, enlarged to the size of a door',
  'pins on a turning cylinder',
  'numbered tags swing on hooks',
];
const WONDERS = [
  'Fourteen jumps of the needle melt together into one ring of red wax',
  'Forty letters fold themselves into a single envelope under the lamp',
  'The water of fourteen locks drains into one still basin',
  'Sparks rain on black sand and leave one glass bead',
  'Every shadow hand on the linen closes into the same fist',
  'All the tiny doors of the lobby swing shut as one',
  'A long paper strip shrinks to a stamp',
  'Two giant springs stop trembling and freeze into a gate',
  'Pins crowd on the cylinder until a lone note is left',
  'Numbered tags fall off their hooks and pile up as coins',
  'Smoke rings drift, merge, and hang there as a crown',
  'Feathers settle on the scale and turn to lead',
];
const PEOPLE = [
  ['a night porter', 'has to know how many guests waited at the desk', 'lamp oil and a guest book'],
  ['a baker alone in the shop', 'must hear who came in while the oven roared', 'flour, a glass door, morning sun'],
  ['the owner of a small hotel', 'pays the staff by the number of calls', 'a ledger, coins, a green curtain'],
];
const WORLDS = THINGS.map((t, i) => ({
  id: i ? `idea-${i}-${'x'.repeat(i % 4)}` : 'desk-bell',
  source: [KINDS[0], KINDS[0], KINDS[1], KINDS[1], KINDS[2], KINDS[2], KINDS[3], KINDS[3], KINDS[4], KINDS[4], KINDS[0], KINDS[2]][i]!,
  sentence: `Counting is ${t.toLowerCase()}, because both treat signals that come close together as one ring while the metal still shakes`,
  maps: ['bell', 'button', 'stroke', 'paper'].map((picture) => ({ picture, means: `the ${picture} of the count` })),
  carries: ['one', 'gap', 'forty'].map((fact) => ({ fact, shown: `the button goes down and a stroke of ${fact} lands on the paper` })),
  data: [{ fact: 'signals', sets: 'how often it shakes' }],
  turn: 'One press looks like one signal, then the needle jumps fourteen times and the paper fills',
  wonder: WONDERS[i]!,
  object: {
    what: `thing number ${'abcdefghijklmnop'[i]}`,
    is: 'the signals of the button, with their real times',
    known: 'In every hall, by its round face',
    does: 'It takes fourteen strokes and gives back a single one',
    why: 'Nothing else in the shop melts strokes together',
  },
  rule: 'red is counted, grey is not',
  breaks: 'metal gets tired',
  first: `${t}: ${FIRST[i]}`,
  limit: 'nobody stands behind it',
  medium: 'studio',
  materials: ['brass', 'paper'],
}));
export const CONCEPTS = [
  ...WORLDS,
  ...PEOPLE.map(([person, needs, first], i) => ({
    ...WORLDS[0]!,
    id: `case-${i}`,
    source: 'case',
    sentence: `${person} ${needs}, and the bell lies`,
    first: first!,
    object: {
      what: `an old ${['clock', 'oven', 'strap', 'barrel'][i]}`,
      is: 'the signals of the button, with their real times',
      known: 'In every hall, by its round face',
      does: 'It takes fourteen strokes and gives back a single one',
      why: 'It is what this person looks at all night',
    },
    wonder: [
      'A whole night of ringing lights up as three windows',
      'Flour on the counter blows away and shows who came in',
      'The ledger bleeds red until one line dries black',
    ][i]!,
    person,
    needs,
    without: 'the book shows fourteen strokes for a single guest',
    cost: 'the hotel sends her home early, because the night looks fully staffed',
    with: 'the same press leaves one stroke in the book',
  })),
];
export const LOOK = {
  aspect: '16:9',
  fps: 30,
  medium: 'studio',
  colours: { base: '#23302c', mark: '#e0533a', felt: '#2f5d50' },
  ink: '#f3efe4',
  quiet: '#b9c4bb',
  accent: '#ff8a5c',
  ground: '#17211e',
  fonts: { head: 'Rokkitt', body: 'Hanken Grotesk', code: 'IBM Plex Mono' },
  light: 'evening',
  room: { kind: 'table', colour: '#2f4a41', surface: 'felt' },
  materials: ['brass', 'green felt', 'red wax'],
  hero: 'A brass desk bell turned on a lathe, on a lacquered foot, a little out of true',
  rule: 'Red wax is a counted ring, nothing else is red',
  instruments: ['bells', 'felt'],
  key: { root: 'G', mode: 'dorian' },
  way: { lens: 'long', clock: 'twelves', words: 'stamped', music: 'canon', picture: 'pen' },
};
const scene = (
  id: string,
  beats: number,
  job: string,
  sees: string,
  says: [number, string, string[]?][],
  words: [string, number, number][] = [],
  more = {},
) => ({
  id,
  beats,
  job,
  sees,
  changes: 'The button goes down and a red stroke appears',
  says: says.map(([at, text, fact]) => ({ at, text, ...(fact ? { fact } : {}) })),
  words: words.map(([text, from, to]) => ({ text, from, to, at: 'left', role: 'title', wash: true })),
  link: 'but the bell is still moving',
  cues: [{ at: 1, sound: 'clack' }],
  ...more,
});
// 120 beats a minute: a beat is half a second.
export const SCRIPT = {
  title: 'One ring',
  bpm: 120,
  silent: 'One press sends fourteen signals, so guests are counted many times. This counts every press of the bell once, by waiting, and loses none.',
  scenes: [
    scene('desk', 14, 'open', 'A brass bell on a green table in the evening, close', [
      [0.4, 'Somebody rings a bell.'],
      [2.4, 'You hear it once.'],
    ]),
    scene(
      'shake',
      20,
      'break',
      'The dome from very near, trembling after the press',
      [
        [0.6, 'The wire hears fourteen.', ['signals']],
        [4.6, 'Brass keeps shaking.', ['shakes']],
        [6.2, 'So one guest at the desk becomes a crowd on paper.'],
      ],
      [['one press, fourteen signals', 1.5, 5]],
    ),
    scene(
      'name',
      14,
      'name',
      'Red strokes in a row on white paper beside the bell',
      [
        [0.4, 'Dingdong waits until it is still.'],
        [2.8, 'Then it counts one stroke for each press of the desk bell.', ['one']],
      ],
      [['counts somebody once', 1, 4]],
    ),
    scene(
      'count',
      24,
      'part',
      'One single stroke of wax is pressed into paper',
      [
        [0.8, 'Now slowly: one ring.', ['one']],
        [5, 'Eighty milliseconds decide.', ['gap']],
        [8.8, 'It cannot tell you who rang, only that somebody did.', ['who']],
      ],
      [['the metal has to be still', 5, 7.6]],
    ),
    scene(
      'all',
      16,
      'whole',
      'Three small cards stand in a row in front of the bell',
      [
        [0.5, 'One press, one stroke.', ['one']],
        [2.6, 'It waits eighty milliseconds.', ['gap']],
        [5, 'And it loses nobody.', ['forty']],
      ],
      [['one stroke for each press', 1, 6]],
    ),
    scene(
      'test',
      24,
      'proof',
      'Forty strokes on the pad and the real log of the test',
      [
        [1, 'Forty presses.', ['forty']],
        [4.2, 'Forty strokes.', ['forty']],
        [8, 'Not a single one went missing.', ['lost']],
      ],
      [['no ring of forty was lost', 8.6, 11.6]],
      { proof: true },
    ),
    scene(
      'again',
      13,
      'return',
      'The first bell again with a single red stroke beside it',
      [[0.8, 'Somebody rings a bell.']],
      [
        ['npm install dingdong', 2.4, 6.2],
        ['counts rings, not trembling', 2.6, 6.2],
      ],
    ),
  ],
};
export const SCORE = {
  chords: [1, 4, 6, 5],
  scenes: {
    desk: { play: ['felt'], energy: 1 },
    shake: { play: ['bells'], energy: 2 },
    name: { play: ['felt', 'bells'], energy: 2 },
    all: { play: ['bells'], energy: 1 },
    count: { play: ['felt'], energy: 2 },
    test: { play: ['felt', 'bells'], energy: 3 },
    again: { play: ['felt', 'bells'], energy: 1 },
  },
};
export const shotFor = (id: string, take: number, turn = SCRIPT.scenes.findIndex((x) => x.id === id) * 24 - 80) => `export default {
  ${id === 'shake' ? "room: { kind: 'dark', colour: '#6b1512' }," : id === 'all' ? "room: { colour: '#efe9da' }," : ''}
  subject: (w) => w.bell,
  camera: (w, kit) => [[0, kit.see(w.bell, { fill: ${0.6 + 0.05 * take}, yaw: ${turn}, pitch: ${10 + id.length * 2}, side: 0.2 })], [9, kit.see(w.bell, { fill: 0.45, yaw: ${turn + 20}, pitch: 20, side: 0.2 })]],
  play(t, w, kit) { w.button.position.y = 0.215 - 0.018 * kit.pulse(t, 0.9, 1.3); for (let i = Math.floor(t * 4); i < 40; i++) w.strokes.set(i, [0, -999, 0]); },
};
`;
