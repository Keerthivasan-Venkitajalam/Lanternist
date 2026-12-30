const fs=require('fs');
const C=[];
const ab=['formats','pdf','studio','check','offline','send'];
function c(id,source,sentence,maps,carries,data,turn,wonder,object,rule,breaks,first,limit,materials,odds,extra){
 C.push({id,source,sentence,maps:maps.map(([picture,means])=>({picture,means})),carries:ab.map((fact,i)=>({fact,shown:carries[i]})),data:data.map(([fact,sets])=>({fact,sets})),turn,wonder,object,rule,breaks,first,limit,medium:'page',materials,odds,...extra});}
const o=(what,is,known,does,why)=>({what,is,known,does,why});

c('carbon','artefact','The invoice is a carbonless invoice pad, because both let you write the lines once and every sheet under it carries the same sum, and the engine adds the lines up itself',
 [['the top sheet with two written lines','the one JSON invoice'],['the coloured sheets under it','Peppol, XRechnung, Factur-X, Croatia, Romania, Poland'],['the total that prints by itself','totals are computed, never typed'],['a sheet from outside with another total','a received file that is refused']],
 ['one press on the top sheet and the sheets fan out, each headed with its format','one sheet folds into a PDF cover with the data slip tucked inside','a pencil writes on the top sheet and the total follows','a loose sheet slides under the pad and its total does not line up','the pad lies closed on a bare table with no cable','the top sheet tears off along the perforation into a tray marked rehearsal'],
 [['total','the printed total 2468.56'],['changed','the other sheet total 2486.56'],['formats','six sheets']],
 'The sheet from outside looks like every other copy, until its total is laid over the sum of its lines and the digits do not sit on each other',
 'One written sheet fans open into six coloured sheets that all carry the same two lines and the same sum',
 o('the invoice pad, carbonless, with a perforated top edge','the one invoice of the project, with its real lines Brand identity workshop and Design books','the receipt book of a plumber or a market stall','it fans into copies when written; a wrong outside sheet refuses to line up','carbon copies are the one thing everybody knows where writing once makes many'),
 'whatever is written once appears on every sheet','real formats are XML files with different fields, not coloured copies','a closed invoice pad on a desk and a pen','the last sheet of the fan is blank and marked France platform: not here',['white paper','coloured carbonless paper','wood'],0.12);

c('friday','case','Lea at Atelier Lumière needs to get paid by the brewery, and a total eighteen euros off stands in the way, because the amount to pay in the file does not equal the lines',
 [['the invoice on the screen','the real Studio preview'],['the received file','CII XML'],['the eighteen euros','the changed amount'],['the red note with BR-CO-16','the rule that refuses']],
 ['the same invoice leaves as six files','the PDF page opens with its XML clipped behind','she fills the form and sees the invoice beside it','she drops the file in and the problem appears','a laptop with the network cable lying unplugged','the Try sending button and the word sandbox'],
 [['changed','2486.56 on the file'],['total','2468.56 as the sum'],['de','the calendar page 1 January 2027']],
 'The file looks finished and official, until the engine adds its lines and finds 18 euros that nobody sold',
 'Two amounts stand over one column of lines, and the wrong one drops off the page',
 o('the brewery copy of the invoice, printed on one A4 sheet','the received file INV-2026-0042 with its real lines','the paper bill in any letterbox','its total is weighed against its lines; if wrong the total is torn off','it is literally what the file says'),
 'the sum is always drawn from the lines','a real file is XML, not paper','an A4 bill on a desk','a sandbox stamp on the send tray',['paper','wood','red ink'],0.3,
 {person:'Lea, who writes the bills of a small design studio',needs:'to send one bill that will be accepted and paid',without:'a total 18 euros off goes out and nobody sees it',with:'the file is named wrong before anyone pays'});

c('newyear','case','A Cologne joiner needs to send a bill two days before the new year, and the new formats stand in the way, because the engine adds the lines and writes the format the law asks for',
 [['the calendar leaf 30 December','the dated obligation'],['the plain letter bill','what is used until now'],['the XML file','what must go out'],['the ticked sheet','every rule passes']],
 ['he picks the country and the same bill changes its heading','a PDF with data inside goes to a customer who only reads paper','he types into the form and reads the bill beside it','the supplier bill he receives is checked','the one file opened from a stick','the sandbox button'],
 [['de','turnover 800,000 euros line on the calendar'],['total','the sum on the bill'],['changed','the supplier wrong amount']],
 'A plain PDF looks like an invoice, but it is not one the law means',
 'The calendar leaf is torn off and the paper bill underneath turns into rows of tagged data',
 o('a tear-off day calendar','the dated duties of the README','on every kitchen wall','each leaf torn shows the next duty; the bill behind changes','the law is a date'),
 'a date tears off, a format appears','the calendar says nothing about content','the calendar at 30 December','France leaf is torn but empty',['paper','plaster wall'],0.2,
 {person:'a small business owner',needs:'to bill in the form that is now required',without:'a PDF that the law does not count as an e-invoice',with:'the required file from the same form'});

c('phoneclerk','case','A clerk with a customer on the phone needs to say the right amount, and a wrong total stands in the way, because only the sum of the lines is trusted',
 [['the handset off the hook','the waiting customer'],['the printed bill','the received file'],['the adding tape','the recomputation'],['the circled digits','the rule named']],
 ['the clerk reads out six headings of the same bill','the PDF is read aloud while the XML is read by a program','the clerk fills in the correction in the form','the file is dropped in and one line answers','no network and it still answers','a rehearsal send'],
 [['changed','the number first said'],['total','the number said after'],['rule','the code quoted on the phone']],
 'The clerk is about to say 2486.56, and the tape says otherwise',
 'A strip of adding tape unrolls down the desk and stops at a number that is not on the bill',
 o('an adding machine tape, the narrow paper roll','the recomputation of the real lines','on a shop counter','it prints line by line; its end either meets the total or misses it','a sum is what it prints'),
 'the tape is the sum','the engine prints no tape','a phone and a bill','the tape ends where no French page follows',['thermal paper','dark desk'],0.25,
 {person:'an accounts clerk',needs:'to give the right figure',without:'quotes 18 euros too much',with:'quotes what the lines add to'});

c('fan','object','The invoice is a paper fan, because both are one sheet whose folds each show a face, and every face comes from the same added lines',
 [['the closed fan','one invoice'],['each fold','one format'],['the pin at the bottom','the sum'],['a torn fold','a refused file']],
 ['the fan opens to six faces','one fold is doubled, picture outside and data inside','a hand draws the lines on the first fold','a loose fold does not fit the pin','the fan needs no stand','the fan is closed and handed over'],
 [['formats','six folds'],['total','the pin'],['changed','the loose fold']],
 'A fold that looks the same will not close with the others',
 'A closed stick of paper snaps open into a half circle of invoices',
 o('a folding paper fan with invoice faces','the formats of one invoice','in any summer drawer','opens into many; a wrong fold jams it','one pivot, many faces'),
 'all folds meet at one pin','formats are not folds of one file','a closed fan','one fold left unprinted',['rice paper','bamboo'],0.05);

c('plumb','object','The check is a plumb line, because both hang from what is really there and show whether what was built agrees, and the engine hangs the total from the lines',
 [['the column of lines','the invoice lines'],['the weight','the computed sum'],['the written total','the stated total'],['the gap','the 18 euros']],
 ['the line is hung over six sheets in turn','it hangs through a sheet and its hidden data','a new line added and the weight moves','an outside sheet hangs crooked','it needs no power','the straight sheet goes out'],
 [['changed','the gap width'],['total','where the weight stops'],['tests','415 knots on the string']],
 'The sheet looks straight until the line hangs beside it',
 'A weight drops down a column and stops beside the printed number, not on it',
 o('a plumb bob on a string','the computed total','in a builder pocket','hangs true; shows the lean','it cannot be argued with'),
 'gravity is the sum','money has no gravity','a bob swinging','France wall not measured',['brass','string','paper'],0.04);

c('signaller','trade','The engine is a railway signaller, because both let through only what is in order, and the total must equal the lines',
 [['a train of wagons','the lines'],['the signal arm','valid or not'],['six sidings','formats'],['the waybill','the stated total']],
 ['the train is switched into six sidings','a covered wagon carries the data','the signaller chalks the wagon list','a foreign train is stopped','the box works with no wire','the train leaves on a test track'],
 [['formats','six sidings'],['changed','the waybill number'],['total','the count of wagons']],
 'The waybill says more than the wagons carry',
 'A signal arm falls in front of a train whose paper says more than it carries',
 o('a tinplate model railway','the invoice lines as wagons','on a nursery floor','points switch; the arm stops','routing and stopping'),
 'arm down means stop','invoices do not travel on rails','a train on a table','the French track ends at a buffer',['tin','wood'],0.06);

c('pharmacy','place','The engine is a pharmacy with labelled drawers, because both take one prescription and dispense exactly what adds up, each in its own drawer',
 [['the prescription','the JSON'],['six drawers','formats'],['the scale pan','the recomputed sum'],['the refused slip','rule named']],
 ['six drawers slide out with the same slip in each','one drawer has a double bottom with the data','the slip is written at the counter','a slip from outside goes on the pan','no telephone in the shop','a parcel is wrapped as a sample'],
 [['formats','six drawers'],['total','what the pan reads'],['changed','what the slip says']],
 'The outside slip claims a weight the pan does not show',
 'Six drawers slide out at once, each holding the same slip in another colour',
 o('an apothecary chest of small drawers','the six formats the engine writes','in old pharmacies','opens what is asked; holds back what is wrong','one place per format'),
 'a drawer opens or stays shut','formats are not stored','a closed chest','one drawer labelled France is empty',['walnut','brass','paper'],0.07);

c('poster','genre','The check is a railway safety poster, because both show the one wrong move and the right one, and here the wrong move is typing the total',
 [['left panel','a typed total'],['right panel','a summed total'],['the pointing figure','the rule'],['the caption strip','BR-CO-16']],
 ['six small posters for six countries','one poster has a second sheet behind','the figure fills in a form','a passenger hands in a file','a poster needs no network','a ticket punched as practice'],
 [['changed','left panel number'],['total','right panel number'],['de','the date on the masthead']],
 'Both panels look alike until the sum is shown',
 'The wrong panel is pasted over strip by strip with the right one',
 o('an enamel safety poster','the check of totals in a received file','on station walls','gets pasted over','it warns in plain pictures'),
 'wrong left, right right','a poster does nothing','a blank wall','a corner of the poster is missing for France',['enamel','paste'],0.05);

c('chem','genre','The check is a chemistry-set experiment, because both pour the parts together and the result must have one colour, the one the parts make',
 [['test tubes','lines'],['the beaker','the sum'],['the label','stated total'],['colour change','refusal']],
 ['one flask poured into six bottles','a bottle inside a bottle','drops added one at a time','a bought bottle is tested','a manual works anywhere','a sample vial'],
 [['total','the fill line'],['changed','the label mark'],['formats','six bottles']],
 'The label and the liquid disagree',
 'The liquid settles under the printed mark and the label peels',
 o('a beaker with a printed scale','the sum the engine computes from the lines','in a school lab','fills; the level meets the mark or not','a level is a sum'),
 'level equals mark','money is not liquid','an empty beaker','one bottle stays dry',['glass','water'],0.03);

c('tree','artefact','The file is a tree of tags cut open, because both grow branches from one trunk, and the trunk is the sum of the lines',
 [['the XML tags','branches'],['the trunk','one invoice'],['the leaves','values'],['a grafted branch','a changed amount']],
 ['the trunk splits into six','a branch inside a paper sleeve','a new leaf grows as you type','a grafted branch shows its seam','a potted tree','a cutting is taken'],
 [['formats','six branches'],['total','trunk ring count'],['changed','the graft']],
 'The grafted leaf looks grown',
 'The real XML indents itself out of the invoice line by line until the page is a tree',
 o('the printed XML listing on fanfold paper','the real CII output','old computer printouts','unfolds; a wrong row is struck','it is the real file'),
 'indent is branch','trees do not check sums','a folded stack','the stack ends before the French sheets',['fanfold paper','ink'],0.15);

c('till','case','A brewery bookkeeper needs to pay only what was sold, and a changed amount stands in the way, because the engine adds the lines and compares',
 [['the cheque book','the payment about to be made'],['the incoming bill','the file'],['the lines','what was sold'],['the crossed cheque','saved money']],
 ['the bill is offered in six covers','the bookkeeper gets a PDF she can read and data her system reads','a reply bill is typed in the form','she drops the file in first','the check runs from a single file','the answer is posted as a rehearsal'],
 [['changed','the amount on the cheque'],['total','the amount rewritten'],['rule','the note on the stub']],
 'The cheque is already filled in with the file amount',
 'The written cheque is torn from its stub and a second one carries the sum of the lines',
 o('a cheque with its stub','the payment made from the file amount','in an older relative desk','is written, stopped and rewritten','money leaves here'),
 'the cheque follows the lines','the engine pays nothing','a cheque half written','no bank, only a stub',['cheque paper','ink'],0.08,
 {person:'the bookkeeper of the brewery',needs:'to pay the right sum',without:'pays 18 euros more',with:'the file is refused first'});
fs.writeFileSync('film/research/s2.json',JSON.stringify({data:{concepts:C}}));

const g=id=>C.find(x=>x.id===id);
g('friday').cost='eighteen euros paid for nothing, or a week of phone calls before the studio is paid at all';
g('newyear').cost='the customer may refuse the plain PDF after the new year and the money arrives weeks late';
g('phoneclerk').cost='the clerk promises the customer a wrong figure and has to pay the eighteen euros back';
g('phoneclerk').maps.push({picture:'a file dropped beside the phone and a PDF on the desk',means:'checking a received file, offline, sending'});
g('phoneclerk').materials=['thermal paper','dark desk','printed file','PDF page'];
g('phoneclerk').first='a phone, a bill, a PDF and a file to check on a desk with no network, ready to send';
g('till').cost='eighteen euros leave the brewery account for goods nobody ever delivered';
g('till').without='she pays the printed amount and loses eighteen euros';
g('plumb').first='a bob swinging over the sheet that would send, beside a PDF and a file to check, offline';
g('chem').sentence='The check is a chemistry-set experiment, because both pour the parts together and the engine adds the lines up itself';
g('chem').first='an empty beaker beside a PDF sheet, a studio form, sample formats in bottles, offline, a send vial';
g('chem').turn='The label promises one level and the viewer believes it, then the liquid settles lower and the label peels away';
g('tree').turn='The grafted leaf looks grown like the others, then the trunk sum is counted and the graft falls off';
c('tailor','trade','The engine is a tailor, because both measure the lines themselves and cut from that measure, and a total that does not equal it is refused',
 [['the measuring tape','the sum of the lines'],['six patterns','formats'],['the label sewn inside','the data in the PDF'],['a garment that does not fit','a refused file']],
 ['one measure cuts six patterns','a label is sewn inside the lining','the measures are written in a book and the pattern follows','a bought coat is measured','the shop has no telephone','a fitting before delivery'],
 [['total','the tape length'],['changed','the ticket size'],['formats','six patterns']],
 'The ticket says one size, the viewer believes it, and the tape shows another',
 'A measuring tape snaps along a coat and stops short of the ticket',
 o('a tailor paper pattern and tape','the measured lines of the invoice','in a sewing box','is cut and pinned; a wrong size does not fit','measure twice, cut once'),
 'the tape decides','money is not cloth','a tape on a table','one pattern is missing for France',['pattern paper','cloth'],0.04);
c('saltworks','place','The engine is a salt works, because both let many pans dry from one brine, and the weight of the crystals must equal what was poured',
 [['the one tank of brine','one invoice'],['six pans','formats'],['the weighbridge','the check of totals'],['a sack with a wrong tag','refused file']],
 ['one gate fills six pans','a sack inside a sack','the keeper chalks the measures','a delivered sack is weighed','the works runs without power lines','a sample sack leaves'],
 [['formats','six pans'],['total','the weighbridge reading'],['changed','the tag']],
 'The tag on the sack is believed until the weighbridge shows another figure',
 'White crystals grow in six square pans out of one stream',
 o('a small tray of salt crystals','what the lines add up to','on a kitchen table','forms; weighs; a wrong tag is torn off','weight cannot be typed'),
 'weight decides','invoices are not evaporated','an empty pan','one pan stays dry for France',['salt','wood'],0.03);
fs.writeFileSync('film/research/s2.json',JSON.stringify({data:{concepts:C}}));
