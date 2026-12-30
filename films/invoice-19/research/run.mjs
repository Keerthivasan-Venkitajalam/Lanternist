// Sends the Studio's example invoice to the built server, saves what goes in and what comes out.
import { writeFileSync } from 'node:fs';
const base='http://127.0.0.1:47311', d='film/research/';
const party=(name,n,street,city,pc)=>({name,vatId:'BE'+n,companyId:n,companyIdScheme:'0208',endpoint:{scheme:'0208',id:n},address:{street,city,postalCode:pc,country:'BE'}});
const inv={number:'INV-2026-0042',issueDate:'2026-12-28',dueDate:'2027-01-27',currency:'EUR',buyerReference:'PO-77881',
 seller:party('Atelier Lumière BV','0123456749','Rue de la Loi 16','Brussel','1000'),
 buyer:party('Brouwerij De Kroon NV','0765432146','Grote Markt 1','Gent','9000'),
 delivery:{date:'2026-12-28'},payment:{meansCode:'30',iban:'BE68 5390 0754 7034',reference:'INV-2026-0042',terms:'Within 30 days'},
 lines:[{name:'Brand identity workshop',quantity:2,unitCode:'DAY',unitPrice:950,vat:{category:'S',rate:21}},{name:'Design books',quantity:4,unitPrice:39.99,vat:{category:'S',rate:6}}]};
writeFileSync(d+'invoice.json',JSON.stringify(inv,null,1));
const post=async(path,body,type='application/json')=>{const r=await fetch(base+path,{method:'POST',headers:{'content-type':type},body});return [r.status,await r.text()];};
const log=['$ node film/research/run.mjs'];
let [s,t]=await post('/v1/invoices/validate',JSON.stringify(inv)); log.push('POST /v1/invoices/validate -> '+s, t);
[s,t]=await post('/v1/invoices/ubl',JSON.stringify(inv)); log.push('POST /v1/invoices/ubl -> '+s+' , '+t.length+' characters'); writeFileSync(d+'out-ubl.xml',t);
let [s2,cii]=await post('/v1/invoices/cii',JSON.stringify(inv)); log.push('POST /v1/invoices/cii -> '+s2); writeFileSync(d+'out-cii.xml',cii);
const bad=cii.replace(/(DuePayableAmount>)2468\.56/,'$12486.56'); writeFileSync(d+'in-wrong.xml',bad);
[s,t]=await post('/v1/inbound/validate',bad,'application/xml'); log.push('POST /v1/inbound/validate (amount due changed from 2468.56 to 2486.56) -> '+s, t);
writeFileSync(d+'run.txt',log.join('\n'));
console.log(log.join('\n'));
