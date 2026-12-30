const fs=require('fs');
const s=(id,beats,job,link,sees,changes,says,words,cues,extra)=>({id,beats,job,...(link?{link}:{}),sees,changes,says,words,cues,...extra});
const w=(text,from,to,role='title',at='top-left')=>({text,from,to,role,at,wash:true});
const scenes=[
 s('pad',10,'open',null,'A walnut desk at night under one lamp, seen from near: the closed carbonless invoice pad at rest, a pencil beside it.','The camera comes a little nearer.',
  [{at:0.6,text:'From January, more companies must send e-invoices.',fact:['de','pl']}],
  [w('1 January 2027',0.8,6.2,'display'),w('New e-invoice duties',2,6.2,'line','bottom-left')],[{at:0.8,sound:'thud',loud:0.5}]),
 s('slip',19,'break','but the usual way is typing the total by hand','The same desk, close on the top sheet of the pad: Lea Peeters writes two lines of a bill for the brewery, the net and VAT, then types the amount to pay.','The last two digits of the total land in the wrong order: 2,486.56.',
  [{at:0.5,text:'Lea bills a brewery in Gent.'},{at:3.2,text:'The lines go down, then she types the total.'},{at:7.4,text:'Digits swap, so the bill asks eighteen euros too much.',fact:['raised','changed','total']}],
  [w('A total typed by hand',1,11.6,'title'),w('Example made up for this film',1,11.6,'small','bottom-left')],
  [{at:2,sound:'scratch'},{at:3,sound:'scratch'},{at:6,sound:'key',times:4,every:0.3},{at:8.2,sound:'wrong'}]),
 s('name',8,'name','so the engine takes the adding away from her','The pad from a little further, the top sheet clean again, the name of the project pressed on it.','The name appears on the sheet.',
  [{at:0.4,text:'So eu-einvoice adds up every line itself.',fact:['total']}],
  [w('eu-einvoice adds it up',0.3,4.8,'title')],[{at:0.3,sound:'stamp'}]),
 s('fan',30,'turn','so she writes the lines once and nothing else','The pad on the desk. Two lines are written on the top sheet, the total prints by itself, then the sheets under it fan out: white, pink, yellow, blue, each headed with a format and its country.','One sheet becomes six.',
  [{at:0.5,text:'She writes the lines just once.'},{at:2.8,text:'The total prints itself.',fact:['total']},{at:8.6,text:'And that one invoice comes out in every format.',fact:['formats']},{at:12,text:'Peppol and XRechnung, Factur-X and Croatia.',fact:['formats']},{at:15.6,text:'Romania and Poland, from the same lines.',fact:['formats']}],
  [w('Write once. Every format.',5.4,17,'title')],
  [{at:1,sound:'scratch'},{at:1.9,sound:'scratch'},{at:3.4,sound:'chime',loud:0.6},{at:5.2,sound:'page',times:6,every:0.35}]),
 s('refuse',18,'part','but a file from outside can still carry a wrong total','Beside the pad lies the printed screen of the Studio checking a received file, very near: 1 problem found, Amount to pay.','The camera goes to the red finding and reads it.',
  [{at:0.5,text:'But a file from outside can still be wrong.'},{at:3.6,text:'Drop it in, and the lines are added again.',fact:['check']},{at:7.4,text:'It names both numbers, and the rule.',fact:['changed','rule']}],
  [w('The wrong total is caught',0.5,11,'title')],
  [{at:0.3,sound:'paper'},{at:7.6,sound:'wrong',loud:0.6}],{proof:true}),
 s('whole',21,'whole','so the one invoice goes wherever Lea needs it','On the same desk, in a row next to the pad, the same invoice: the PDF page with its data slip, the Studio screen with the form, the pad alone with no cable, a top sheet torn off into a tray marked REHEARSAL.','The camera travels along the row; the sheet tears off and drops into the tray.',
  [{at:0.4,text:'One PDF carries the data inside.',fact:['pdf','formats']},{at:3.4,text:'A form shows what the customer will see.',fact:['studio']},{at:6.6,text:'It can even run as one file, offline.',fact:['offline']},{at:9.8,text:'Sending is a rehearsal until you connect a channel.',fact:['send']}],
  [w('One invoice, every way out',0.4,12.8,'title')],
  [{at:9.6,sound:'paper'},{at:11,sound:'drop'}],{proof:true}),
 s('checked',16,'proof','but why believe six sheets of paper','The six coloured sheets lie in two rows. A stamp lands on each and says who checked: CEN and Peppol rules, KoSIT, Mustang, the Croatian Tax Administration, ANAF, the Polish Ministry schema.','Six stamps, one after another.',
  [{at:0.5,text:'It has not sent over real Peppol.',fact:['peppol']},{at:4.2,text:'But 415 tests hold it to the official validators.',fact:['tests']}],
  [w('Checked against official rules',0.5,9.7,'title'),w('415 tests',4.4,9.7,'number','bottom-left')],
  [{at:4.4,sound:'stamp',times:6,every:0.8}],{proof:true}),
 s('rest',14,'return','so Lea closes the pad','The first picture again: the pad closed at rest, the pencil beside it, the top sheet now says 2,468.56. Then the name large, one line, the address.','The pad closes and the name comes up.',
  [{at:0.5,text:'Lea writes the lines, never the total.',fact:['total']}],
  [{text:'eu-einvoice',from:3.4,to:8.6,role:'display',at:'top'},{text:'JSON in, e-invoices out',from:4.2,to:8.6,role:'line',at:'bottom'},{text:'keerthivasan-venkitajalam.github.io/eu-einvoice/',from:5,to:8.6,role:'code',at:'bottom'}],
  [{at:0.6,sound:'page'},{at:3.4,sound:'chime'}])
];
const data={title:'eu-einvoice: write the lines, never the total',bpm:96,silent:'From January 2027 there are new e-invoice duties. A total typed by hand goes wrong. eu-einvoice adds it up itself. You write once and get every format. A wrong total in a received file is caught. The same invoice goes out as PDF, form, offline file or a send rehearsal. It is checked against official rules.',scenes};
fs.writeFileSync('film/research/s6.json',JSON.stringify({data}));
