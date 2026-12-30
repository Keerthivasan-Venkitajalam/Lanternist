// A made-up school notice: an untagged PDF with a bus timetable.
import { writeFileSync } from 'node:fs';
const COPY='file:///scratch/cleartag/node_modules/';
const { PDFDocument, StandardFonts, rgb } = await import(COPY+'pdf-lib/cjs/index.js').then(m=>m.default??m);
const d = await PDFDocument.create();
const p = d.addPage([595,500]);
const r = await d.embedFont(StandardFonts.Helvetica), b = await d.embedFont(StandardFonts.HelveticaBold);
const t=(s,x,y,size=14,f=r)=>p.drawText(s,{x,y,size,font:f});
t('Elm Street School',50,450,12);
t('School bus: new times from Monday',50,410,24,b);
t('Please be at your stop five minutes early.',50,378,14);
const cols=[[60,['Stop','Mill Lane','Station Road','Church Green','Orchard End']],[260,['Bus','4','7','9','12']],[400,['Leaves at','7:05','7:20','7:35','7:50']]];
for (let i=0;i<5;i++) for (const [x,c] of cols) t(c[i],x,330-i*34,15,i?r:b);
for (let i=0;i<6;i++) p.drawLine({start:{x:50,y:350-i*34},end:{x:545,y:350-i*34},thickness:0.7,color:rgb(0.6,0.6,0.6)});
t('The old times end on Friday.',50,135,14);
writeFileSync(new URL('../assets/bus-notice.pdf',import.meta.url), await d.save({useObjectStreams:false}));
