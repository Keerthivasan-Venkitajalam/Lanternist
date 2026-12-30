import { writeFileSync } from 'node:fs';
const C = (id, source, sentence, maps, data, turn, rule, breaks, first, limit, medium, materials, odds) =>
  ({ id, source, sentence, maps: maps.map(([picture, means]) => ({ picture, means })), data: data.map(([fact, sets]) => ({ fact, sets })), turn, rule, breaks, first, limit, medium, materials, odds });
const concepts = [
 C('tape','object','The engine is a ticket roll in an adding machine, because both add up the lines themselves instead of taking a typed total.',
  [['a line printed on the roll','one invoice line'],['the machine pulling a rule across the paper','the engine adding'],['the total that prints by itself','the computed amount due'],['the roll tearing off','the finished file']],
  [['2468.56','the figure the roll prints'],['415','the length of the roll in marks']],'A clerk has already written a total by hand beside it; the printed one differs.','Only the machine writes below the rule.','A roll has no rules to refuse with.','An empty roll with no total key.','A torn end: it prints but posts nothing.','print',['paper','ink'],0.5),
 C('balance','object','The engine is a brass balance, because both only rest when the lines really equal the total.',
  [['a weight sized by its amount','a line or a VAT sum'],['the other pan','the stated total'],['the beam level','a matching file'],['the beam tipped','rule BR-CO-16']],
  [['1900 and 159.96','weight sizes'],['18','the small weight that tips it']],'Two totals with the same digits look equal and the beam still tips.','Level means passed.','Weights cannot show a missing buyer reference.','Two weights lowered on one pan.','A pan hanging with no parcel to the post.','studio',['brass','walnut'],0.45),
 C('customs','trade','The engine is a customs officer, because both add up the lines themselves and give no file when a rule is broken.',
  [['the open suitcase','the invoice lines'],['the declaration form','the stated total'],['the officer counting','recomputing'],['the barrier','422']],
  [['2486.56','written on the form'],['2468.56','counted on the table']],'The form looks correct; the count says otherwise.','Only what is on the table counts.','An officer can be persuaded; the engine cannot.','A form sliding across a counter.','The barrier opens onto a painted road: sandbox only.','print',['card','ink'],0.25),
 C('signaller','trade','The engine is a railway signaller with an interlocking frame, because both cannot give the clear signal while one lever is wrong.',
  [['a lever','one rule'],['the locking bars','the order of checks'],['the signal arm','file or no file'],['the lever number plate','the rule number']],
  [['415','rivets counted along the frame'],['422','the number on the signal post']],'All levers look thrown; one is a hair short and the arm will not drop.','The arm moves only when every lever does.','Levers do no arithmetic.','A signal arm at danger over an empty track.','The track ends at a buffer: nothing goes out.','studio',['iron','brass'],0.08),
 C('stereo','genre','The check is a stereoscope card of one invoice seen twice, because both add the lines again and show the one figure that the file has wrong.',
  [['left view','what the file says'],['right view','what its lines add up to'],['the fused picture','all that agrees'],['the digits that shimmer','the mismatch']],
  [['2486.56','left print'],['2468.56','right print']],'The views look identical; fused, two digits jump forward.','Whatever floats is wrong.','A stereoscope does not refuse anything.','A sepia card with two small invoices.','The card is a picture, not a sent letter.','print',['sepia card','ink'],0.05),
 C('safety','genre','The API is an airline safety card for an invoice, because both hand over nothing while one rule is broken.',
  [['numbered panels','the checks in order'],['the figure','the sender'],['the crossed-out panel','a broken rule'],['the slide','the finished file']],
  [['422','panel number'],['415','drills rehearsed']],'The calm figure hands in a total and is crossed out for it.','A red cross stops the sequence.','Cards do not compute.','A card pulled from a seat pocket.','A panel showing a sea that is only painted.','print',['laminate card','flat inks'],0.07),
 C('cloakroom','place','The engine is a cloakroom, because both give back only what matches the ticket exactly.',
  [['the coat','the invoice'],['the ticket number','the rule'],['the hook','the field path'],['the refusal','no file']],
  [['422','the ticket'],['9','coats on the rail']],'A ticket with two digits swapped fetches no coat.','Numbers must match.','A cloakroom does not add.','A rail of coats.','The back door is bricked: no network.','studio',['wool','wood'],0.04),
 C('observatory','place','The check is an observatory, because both add up the lines themselves before believing the total the file claims.',
  [['the computed cross-hair','the sum of the lines'],['the star on the plate','the stated total'],['the gap between them','18 euros'],['the logbook entry','the error message']],
  [['18','divisions between cross-hair and star'],['2468.56','the reading on the dial']],'The star sits almost on the mark; the dial shows it is off by 18.','The mark is computed, never dragged.','Money is not a position in the sky.','A dome opening.','The dome stays closed for two countries never visited.','studio',['brass','glass'],0.05),
 C('type','artefact','The invoice is a forme of metal type in which the total cannot be set by hand, because both the file and the forme lock only when every piece fits.',
  [['lines of type','invoice lines'],['the empty total slot','no total in the JSON'],['digit sorts sliding down','the adding'],['the forme that will not lock','422']],
  [['2468.56','the sorts that drop into the slot'],['2486.56','the sorts somebody forces in']],'Two sorts are swapped and the type falls loose.','Only computed figures stay put.','Type does not add by itself.','A composing stick with a gap.','The press bed ends before the post.','print',['lead type','ink'],0.12),
 C('leaflet','genre','The invoice is a folded instruction leaflet with no box for the total, because both leave the reader only the parts to fill in.',
  [['the boxes to fill','the lines'],['the box that is missing','the total'],['the arrows','the adding'],['the warning triangle','a rule number']],
  [['2468.56','printed by the arrows'],['4','books in figure B']],'A reader draws their own total box and the arrows point away from it.','Arrows only come from lines.','Leaflets cannot refuse.','A leaflet unfolding.','A last fold that opens to blank: no real network.','print',['thin paper','one ink'],0.08),
 C('columns','artefact','The invoice is its own sheet of cut paper whose amounts come loose and add themselves at the foot, because both the sheet and the engine make the total out of the lines and nothing else.',
  [['amount strips lifting off the lines','the engine reading each line'],['strips stacking into columns','exact decimal addition'],['the figure that forms at the foot','the computed amount due'],['a pasted label saying another figure','a received total'],['a red paper tab on the exact field','the rule number and path']],
  [['1900.00 and 159.96','the two strips and their widths'],['399.00 and 9.60','the two VAT strips'],['18','the small red offcut left between 2486.56 and 2468.56']],'A pasted total uses the very same digits and looks right; the sum underneath shows two have changed places, and the difference is cut out as a red offcut of 18.','Money only moves downward, from lines to foot; anything pasted on from outside is red when it disagrees.','Paper cannot send: the sheet never leaves the table.','A paper invoice on a dark green table with an empty foot.','The envelope beside it is drawn but has no address: only a sandbox.','print',['cut paper','printing ink','red tab'],0.15),
 C('dock','place','The engine is a dry dock, because both let no file out while one rule is broken.',
  [['the hull plates','fields'],['the chalk mark','field path'],['the sluice gate','file written'],['the plate number','rule']],
  [['415','rivets'],['422','gate number']],'The ship looks whole; one plate is loose and the sluice stays shut.','No water while a mark is on the hull.','Ships are not sums.','A ship on blocks.','The sluice opens into a basin with no sea.','studio',['steel','concrete'],0.03),
 C('switchboard','object','The engine is a switchboard, because both connect the call only when the number is complete and right.',
  [['jacks','fields'],['cords','formats'],['the lamp','a rule'],['the dead line','no file']],
  [['10','countries as jacks'],['422','the lamp code']],'The number looks right; one lamp stays lit and the cord will not seat.','A lit lamp blocks the plug.','No sum is made.','A dark board with one lamp.','Some jacks have no wire behind them.','studio',['bakelite','brass'],0.15),
];
writeFileSync('film/research/s2.json', JSON.stringify({ concepts }, null, 1));
const id = (f) => ({ '2468.56':'run', '2486.56':'caught', '18':'eighteen', '415':'tests', '422':'refuses', '1900 and 159.96':'run', '1900.00 and 159.96':'run', '399.00 and 9.60':'run', '9':'computes', '4':'run', '10':'formats' })[f] ?? f;
for (const c of concepts) for (const d of c.data) { d.sets = `${d.fact}: ${d.sets}`; d.fact = id(d.fact); }
writeFileSync('film/research/s2.json', JSON.stringify({ concepts }, null, 1));
