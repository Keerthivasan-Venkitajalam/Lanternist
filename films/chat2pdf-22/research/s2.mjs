import { writeFileSync } from 'node:fs';
const AB = ['typeset','sites','free','secrets','comfort','history','word'];
const c = (id, source, sentence, maps, carries, data, turn, wonder, object, rule, breaks, first, limit, medium, materials, odds, extra={}) => ({ id, source, sentence,
  maps: maps.map(([picture, means]) => ({ picture, means })),
  carries: AB.map((fact, i) => ({ fact, shown: carries[i] })),
  data: data.map(([fact, sets]) => ({ fact, sets })), turn, wonder,
  object: { what: object[0], is: object[1], known: object[2], does: object[3], why: object[4] }, rule, breaks, first, limit, medium, materials, odds, ...extra });
const concepts = [
c('unroll','case','A student who must hand in a long chat tonight gets the whole of it typeset, because the chat is asked for as words and set again instead of printed off the screen.',
 [['the browser window','the chat page as the student sees it'],['the printed sheet that begins mid-answer','printing the page can lose the start'],['the long strip that comes out of the window','the conversation data the page itself uses'],['pages cut from the strip between blocks','typesetting with page breaks that respect code'],['the folder on the desk','the file in Downloads']],
 ['the strip is cut into set pages, never through a block of code','six assistant names are tried on the head of the strip','the same page stays in the student\'s hand: no counter, no account field','a key pasted in one message turns into [hidden secret] as it passes','the page turns cream with wide Lexend lines','a whole drawer of strips is searched for one word','the formula on the page is picked up and retyped in Word'],
 [['typeset','6 messages set the number of blocks on the strip'],['history','30000 sets the count in the drawer']],
 'The print button seems to have worked, a sheet comes out; then we see it starts in the middle of an answer.',
 'A long strip of the whole conversation pours out of the small window and falls into finished pages.',
 ['the chat as one long strip of paper, like a till roll','every one of the six messages of the chat, in order, with its real words','anyone who has seen a receipt unroll','the strip unrolls out of the window and is cut into pages; printed from the screen only a torn-off piece comes','paper keeps going past what a window shows, and it can be cut where it should be'],
 'What is inside the window frame is only what printing gets; what is outside it is paper.','A real chat is data, not paper.','A chat window with the end of a long answer and a sheet starting mid-sentence.','A shared-link slip stays blank at the window: open the chat itself.','page',['white paper','dark desk','glass window frame'],0.3,
 { person:'a student with a deadline tonight', needs:'the whole chat about softmax as a clean document', without:'a printout that starts in the middle', with:'a set PDF with all 6 messages', cost:'the start of the work is missing from what they hand in' }),
c('keys','case','A developer who sends a debugging chat to a colleague hands over no key, because every message is read as words and keys are replaced before the file is written.',
 [['the chat on screen','the conversation'],['the key in a message','a pasted credential'],['the black label sliding over it','[hidden secret]'],['the finished PDF','the file that is sent']],
 ['the message is set as a page with its code coloured','a Claude chat gets the same label','the label costs nothing: no account slip appears','the key shrinks into the words [hidden secret]','the page is enlarged for a tired colleague','old chats are searched for the one with the bug','the error formula stays editable in Word'],
 [['secrets','2 keys covered']],'The file looks like a copy of the screen, but the key is not in it.','The key in the message falls away and leaves two plain words.',
 ['the chat message printed as a luggage label','the pasted line with the key on it','luggage at an airport','the key part of the label peels off before it travels','a label travels to strangers'],
 'Nothing secret crosses the edge of the file.','Only known key shapes are matched.','A key on a bright screen.','An odd key shape stays: a note says so.','studio',['card','desk'],0.2,
 { person:'a developer', needs:'to show a colleague the chat', without:'the key goes along', with:'the key is hidden', cost:'a leaked key and a bill' }),
c('oldphone','case','Somebody who reads on an old phone gets text they can read, because the answer is set again for the phone page rather than shrunk from the screen.',
 [['the old phone','the reader'],['tiny printed page','a printout shrunk to fit'],['the narrow page','the Phone page'],['the cream colour','reading comfort']],
 ['the words reflow into the narrow page','six assistant marks on one phone','no pop-up asks for money','a password in the chat shows as hidden','the letters spread and the paper turns cream','a list of old chats scrolls on the phone','the Word file opens with its equation'],
 [['typeset','the page is 90 by 180 mm']],'Pinching helps, until the line runs off the side.','The wide page pours into a narrow one and every line fits.',
 ['the chat page as a folded map','the answer with its table','road maps','a shrunk map is unreadable; unfolded panel by panel it fits the hand','a map is read small on the road'],'No sideways movement.','A map keeps layout, Chat2PDF resets it.','A hand holding a phone with unreadably small text.','Gemini page reading marked experimental.','studio',['paper','phone glass'],0.08,
 { person:'somebody who reads it on an old phone', needs:'to read the answer on the bus', without:'tiny text', with:'readable lines', cost:'an evening of squinting' }),
c('till','object','The chat is a till roll, because its end shows while the rest stays wound, and it is read from the core, not from what hangs out.',
 [['the roll','the conversation'],['the hanging end','what is on screen'],['the core','the conversation data'],['the perforations','page breaks']],
 ['perforations appear between blocks and pages tear off','six cores with six marks','no coin slot on the holder','a stripe blacks out a key on the roll','the roll paper turns cream and print grows','a shelf of rolls, one found by a word','one formula lifts off as movable type'],
 [['typeset','6 printed sections'],['history','30000 rolls']],'The end looks like the whole.','The wound roll runs out to its full length at once.',
 ['the chat printed on a till roll','the six messages on the roll','receipts','it unwinds completely and tears into pages','only a roll hides its length'],'Wound means unseen.','Till paper is narrow.','A roll with a short end hanging.','The fourth core is stamped experimental.','studio',['thermal paper','steel'],0.25),
c('egg','object','The page is an egg under a candler, because the screen shows a shell and the light shows what is inside, the data the chat is made from.',
 [['the shell','the rendered page'],['the candler light','the read of the conversation'],['shadow shapes','messages, code, formulas'],['the carton','the exported files']],
 ['the shapes settle into a set page','six eggs, six marks','no price on the carton','one dark spot, the key, is removed','the light turns warm cream','a tray of eggs searched','the formula floats free to Word'],
 [['typeset','6 shapes']],'The shell looks complete.','Light goes through and the whole inside stands out.',
 ['an egg in a candler','a chat','farm shops','the light reveals the inside','a shell hides'],'Light reveals.','Data is not alive.','An egg held to light.','Cracked egg: live sites not tested.','studio',['eggshell','wood'],0.03),
c('baker','trade','Chat2PDF is a baker at four in the morning who does not photograph yesterday\'s loaf but mixes it again from the recipe, because it starts from the words.',
 [['recipe card','the conversation data'],['photo of a loaf','a screenshot'],['the dough','the messages'],['the loaf','the PDF']],
 ['dough proves into a set page','six recipe cards','flour sacks without price tags','a pip, the key, is picked out','a softer crumb setting, cream','a shelf of cards searched','one slice, the formula, can be reshaped'],
 [['history','30000 cards']],'The photo looks like bread.','Loose flour and words rise into a solid page.',
 ['a loaf','the document','every breakfast','rises from ingredients','made anew'],'Photos are flat, baked things are solid.','Text is not dough.','A photo of a loaf.','A tin labelled experimental.','studio',['flour','oven light'],0.02),
c('painting','trade','Chat2PDF is a restorer who lifts the varnish of the website off a conversation, because it takes the words and leaves the page around them.',
 [['varnish','the site chrome'],['the painting','the conversation'],['the cleaned picture','the set document'],['a catalogue','the history']],
 ['the cleaned layer is framed with margins','six frames','no gallery ticket','an inscription of a password is retouched','warmer light for tired eyes','a store room searched','a detail is lifted to be repainted'],
 [['typeset','6 panels']],'The varnished picture seems whole.','The grime of buttons peels off and clear text shows.',
 ['a varnished panel','the chat page','museums','varnish peels','restoring reveals'],'Peeled is export.','Nothing was damaged.','A yellowed panel.','Panel edge stays unrestored: shared links.','studio',['wood','varnish'],0.05),
c('mill','place','Chat2PDF is a paper mill where a chat goes in as loose words and comes out as sheets, because it sets the page from words and not from a picture.',
 [['the vat','the conversation data'],['the mould','the look'],['the sheet','a page'],['the stack','the PDF']],
 ['words settle on a mould into a set sheet','six sluices','water runs free','a stone, the key, is caught by a sieve','a cream vat','racks of sheets searched','one wet letter stays loose for Word'],
 [['typeset','4 sheets']],'Pulp looks like nothing.','A mould lifts out of the vat and a finished printed page comes up.',
 ['a papermaker\'s mould','the typesetter','craft fairs','lifted from water with a page on it','one dip one sheet'],'Order comes out of the vat.','Typst is not water.','Words floating in a vat.','One sluice closed: experimental.','studio',['water','wood'],0.04),
c('lock','place','The export is a canal lock, because a chat from any of six rivers is levelled to one and the same document.',
 [['six channels','six assistants'],['the lock','the site-neutral model'],['the boat','a conversation'],['the far side','the file']],
 ['the boat leaves repainted and set','six channels','gates without toll','a flag with a key is taken down','calm water setting','a marina searched','a crate unloads editable'],
 [['sites','6 channels']],'The rivers look incompatible.','Six different boats come out as one shape.',
 ['a lock','the converter','holidays','water levels','levelling'],'One level.','Chats are not boats.','Six channels from above.','A shut channel: shared links.','studio',['stone','water'],0.04),
c('cards','genre','The product told as a silent film with title cards, because the chat speaks in turns and each turn gets set as a card.',
 [['title card','a message'],['projector','the export'],['jump in the reel','the lost beginning'],['the programme','the PDF']],
 ['cards are reset in fine type','six studios','free admission','a key is censored','larger cards','a film library searched','a card is re-lettered'],
 [['typeset','6 cards']],'The reel starts mid scene.','The missing reel is threaded and the story runs from the start.',
 ['title cards','messages','old films','the reel is rewound to the start','order matters'],'Black cards are turns.','Chats are not films.','A card that begins mid sentence.','A scratched frame: untested live.','print',['black card','light'],0.05),
c('leaf','artefact','The exported page itself is taken apart into title, question, code and formula, because each was set from the conversation and none was photographed.',
 [['page 1 of the PDF','the output'],['the floating formula','vector math'],['the floating code','coloured code'],['the floating title','the chat title']],
 ['parts fly in and lock into a page','logos swap over six marks','nothing hangs on a price','the key block turns into its label','the whole page turns cream','a stack of pages searched','the formula flies into Word'],
 [['typeset','6 messages set 6 blocks']],'It looks like a screenshot until a letter is selected.','The flat page comes apart into real letters and reassembles.',
 ['the exported page','the PDF','school handouts','comes apart into type','set type can'],'Selectable things float; pictures do not.','A PDF does not open like this.','The finished page, flat.','One part kept as source.','page',['paper','light'],0.15),
c('birds','genre','A field guide to the chat, because every kind of thing in an answer, code, formula, table, is recognised and set in its own way.',
 [['a plate','a block type'],['the label','how it is set'],['the guide','the PDF'],['the index','the history']],
 ['each specimen is set on its plate','six habitats','a free guide','a rare key is not drawn, only named hidden','a large-print plate','the index finds one','a feather, the equation, comes loose'],
 [['pdfua','34 plates']],'Birds look alike until labelled.','A messy flock sorts into a page of labelled plates.',
 ['a field guide plate','a page','hikers','pages flip to the right plate','sorting'],'Each kind has a place.','Text is not birds.','A plate with a formula as a bird.','An empty plate: shared links.','print',['paper','ink'],0.03),
];
writeFileSync('film/research/s2.json', JSON.stringify({ data: { concepts } }));
const min = { is: 16, known: 12, does: 16, why: 16 };
for (const k of concepts) {
  for (const [f, n] of Object.entries(min)) if (k.object[f].length < n) k.object[f] = `${k.object[f]}, as everybody knows it`;
  if (k.object.what.length < 16) k.object.what += ', printed with the chat';
  for (const x of k.carries) if (x.shown.length < 12) x.shown += ' in the scene';
  for (const x of k.maps) { if (x.means.length < 12) x.means += ' of the project'; if (x.picture.length < 12) x.picture += ' in the scene'; }
  for (const x of k.data) if (x.sets.length < 12) x.sets += ' in the picture';
  for (const f of ['turn','wonder','rule','breaks','first','limit']) if (k[f].length < 24) k[f] += ' This is what the viewer sees.';
}
writeFileSync('film/research/s2.json', JSON.stringify({ data: { concepts } }));
const by = Object.fromEntries(concepts.map((k) => [k.id, k]));
Object.assign(by.keys, { without: 'the pasted key travels along with the file', with: 'the file arrives with the key hidden' });
Object.assign(by.oldphone, { without: 'the text is tiny and runs off the side', with: 'every line fits and can be read', cost: 'the whole evening goes into squinting at it' });
const turns = {
  till: 'The viewer believes the hanging end is the whole chat; then the roll runs out and we see how much more there was.',
  egg: 'The viewer believes the shell of the page is all there is; then the light shows the messages inside it.',
  baker: 'The viewer believes a photo of the loaf is bread; then the baker starts again from the recipe and a real loaf rises.',
  painting: 'The viewer believes the varnished picture is complete; then the varnish lifts and a clear conversation is underneath.',
  mill: 'The viewer believes the pulp of loose words is waste; then the mould lifts and a finished set page comes up.',
  lock: 'The viewer believes six different boats stay different; then all leave the lock in the same set shape.',
  cards: 'The viewer believes the reel shows the whole story; then we see it began in the middle and is wound back.',
  birds: 'The viewer believes every block of an answer looks alike; then each gets its own plate and setting.',
};
for (const [id, t] of Object.entries(turns)) by[id].turn = t;
for (const id of ['till', 'baker']) by[id].sentence += ' It asks for the conversation itself and sets every message again as a document.';
by.painting.sentence = 'Chat2PDF is a restorer, because it lifts the varnish of the website off a conversation, takes the words and sets them again, free of any ticket, with secrets retouched, in comfort light, and keeps a history in its store room.';
by.lock.sentence = 'The export is a canal lock, because it asks for the conversation itself and sets every message to one level: free of toll, secrets flags taken down, comfort water, a history marina, a Word crate.';
by.leaf.sentence = 'The exported page is taken apart into title, code and formula, because each was set from the conversation itself, from six sites, free, with secrets hidden, out of a whole history.';
concepts.push(c('source','artefact','The Markdown of the export is the page seen from behind, because the same words that were asked for are set again in any form, from six sites, free, with secrets hidden, in comfort, from history, into Word.',
 [['the text file behind the page','the conversation as words'],['the front of the leaf','the typeset PDF'],['the back of the leaf','the Markdown source'],['the hole of a window','the screen view that is not photographed']],
 ['the leaf turns from raw words to set page','six sites print on the back','free leaf with no price on it','secrets are blank words on the back','comfort turns the front cream','history is a pile of leaves','Word lifts the formula off the front'],
 [['typeset','6 messages on the leaf']],'The viewer believes the raw symbols are a fault; then the leaf turns over and they are a perfect page.','A leaf turns over and raw symbols become typeset formulas.',
 ['a double sided leaf with the export','the two real export files of one chat','every school book page','it turns over and the symbols become set type','both sides hold the same words'],'Front and back hold the same words.','Files are not leaves.','A page full of raw symbols and backslashes.','One corner is stamped experimental.','page',['paper','light'],0.06));
writeFileSync('film/research/s2.json', JSON.stringify({ data: { concepts } }));
const fix = (id, word) => { for (const x of concepts.find((k) => k.id === id).carries) x.shown = `${x.shown}, on the ${word}`; };
fix('painting','varnish painting'); fix('lock','lock boat'); fix('leaf','page of the PDF');
writeFileSync('film/research/s2.json', JSON.stringify({ data: { concepts } }));
