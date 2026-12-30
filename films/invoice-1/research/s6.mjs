import { writeFileSync } from 'node:fs';
const s = (id, beats, job, sees, changes, says, words = [], cues = [], extra = {}) => ({ id, beats, job, sees, changes, says: says.map(([at, text, fact, say]) => ({ at, text, ...(fact ? { fact: [fact].flat() } : {}), ...(say ? { say } : {}) })), words, cues, ...extra });
const w = (text, from, to, at, role) => ({ text, from, to, at, role });
const c = (at, sound, loud = 1, more = {}) => ({ at, sound, loud, ...more });
const scenes = [
 s('sheet', 8, 'open', 'A white paper invoice lies on a pale blue blotter: two ruled lines and, at its foot, a pasted label reading To pay 2,486.56.', 'The yellow label is pressed onto the foot.',
   [[0.8, 'An invoice arrives. It asks for money.']], [], [c(0.2,'paper'), c(1.6,'stamp',0.6)]),
 s('trust', 12, 'break', 'The same invoice, closer. Two lines with their amounts above the pasted total. Everything looks tidy.', 'A pencil tick is drawn beside the pasted total, as a hurried reader would.',
   [[0.6, 'Two lines, one total. Looks fine.', 'run'], [4.2, 'So the eye jumps to the total.']], [w('nobody adds it up', 4.5, 7.2, 'right', 'small')], [c(3.0,'scratch',0.7)]),
 s('name', 8, 'name', 'The invoice slides aside and the name is printed on a fresh slip of paper beside it.', 'The pencil tick is struck through by a red strip.',
   [[0.5, 'eu-einvoice adds it up again.', 'computes', 'E U e-invoice adds it up again.']], [w('eu-einvoice', 0.4, 4.8, 'right', 'display')], [c(0.3,'whoosh',0.6), c(2.4,'paper',0.7)]),
 s('lines', 12, 'part', 'The amount of each line is cut free as a strip and hangs above the empty foot: 1,900.00 from two workshop days at 950.00, and 159.96 from four design books at 39.99.', 'The two amount strips lift off their lines and slide down.',
   [[0.8, 'It takes the lines, one by one.'], [3.8, 'Two days. Four design books.', 'run']], [w('2 × 950.00 · 4 × 39.99', 2.0, 7.4, 'top-right', 'code')], [c(1.5,'paper'), c(3.2,'paper',0.8)]),
 s('vat', 12, 'part', 'Two narrower strips are cut for the VAT, 399.00 at 21 percent and 9.60 at 6 percent, and join the two amount strips above the foot.', 'The two VAT strips drop into the column.',
   [[0.6, 'Then the tax, rate by rate.'], [4.2, 'Exact decimals. No rounding surprises.', 'computes']], [w('21 % → 399.00 · 6 % → 9.60', 1.6, 7.4, 'top-right', 'code')], [c(1.4,'drop'), c(2.6,'drop',0.8)]),
 s('sum', 16, 'part', 'The four strips stack into one column and the figure 2,468.56 is formed directly under the pasted label 2,486.56.', 'The computed figure appears under the pasted one.',
   [[1.0, 'Now compare it with the label.'], [5.2, 'Same digits. Two have changed places.', 'caught']], [], [c(0.8,'clack'), c(1.4,'clack',0.8), c(2.0,'clack',0.8), c(3.4,'chime'), c(5.4,'wrong',0.6)], { proof: true }),
 s('offcut', 12, 'turn', 'The pasted label turns red. The difference between the two figures is cut out as a small red offcut marked 18, and a tab points at the total field.', 'A red offcut of 18 drops out between the two figures.',
   [[1.4, 'Eighteen euros nobody ordered.', 'eighteen']], [w('BR-CO-16 · PayableAmount', 3.2, 7.4, 'bottom', 'code')], [c(0.6,'scratch'), c(1.0,'drop'), c(3.2,'stamp',0.8)]),
 s('send', 12, 'part', 'A blank order form with lines only and no total box. One field lacks its buyer reference; a red tab sticks to that field and no file comes out below.', 'The red tab lands on the empty field.',
   [[0.6, 'Sending? You give it only lines.', 'computes'], [3.8, 'Break one rule: no file.', 'refuses']], [w('422 · PEPPOL-EN16931-R003', 4.2, 7.4, 'bottom', 'code')], [c(1.2,'page'), c(4.0,'stamp')]),
 s('real', 24, 'proof', 'The real screen of the Studio checking a received file, pasted on the blotter like a photograph, with the message: the file says 2486.56, but its lines add up to 2468.56.', 'A red ring is drawn around the message on the real screen.',
   [[1.0, 'This is the real screen.'], [4.4, 'It names the figure, and the rule.', ['message','errors']], [9.6, 'Behind it: four hundred fifteen tests.', 'tests']], [w('docs/studio-check-light.png', 1.0, 6, 'bottom-left', 'small'), w('checked against official rule files', 10, 14.6, 'bottom', 'line')], [c(0.3,'page'), c(5.0,'scratch',0.7)], { proof: true }),
 s('limits', 16, 'limits', 'The finished file is folded into an envelope. The envelope has no address and lies still at the edge of the blotter, inside a drawn box marked sandbox.', 'The envelope stops at the edge of the sandbox box.',
   [[0.8, 'It does not post anything yet.', 'sandbox'], [3.8, 'Only a pretend post office ships.', 'sandbox'], [6.8, 'Romania and Poland: never tried live.', 'live']], [w('sandbox only', 2.0, 9.4, 'top-right', 'title')], [c(1.0,'paper',0.7), c(2.4,'thud',0.6)]),
 s('return', 12, 'return', 'The first invoice again. The pasted label is peeled half off and the foot now carries the computed 2,468.56, the red offcut of 18 beside it.', 'The label peels away from the foot.',
   [[1.0, 'Count the lines, not the label.']], [w('eu-einvoice', 2.8, 7.4, 'right', 'title'), w('keerthivasan-venkitajalam.github.io/eu-einvoice', 3.4, 7.4, 'bottom', 'small')], [c(0.6,'paper'), c(2.8,'chime')]),
];
writeFileSync('film/research/s6.json', JSON.stringify({ title: 'eu-einvoice: the total is never taken on trust', bpm: 96, scenes }, null, 1));
