// The same invoice, asked for in each format. Prints the status and the first telling lines.
import { readFileSync, writeFileSync } from 'node:fs';
const base='http://127.0.0.1:47311', d='film/research/';
const inv=JSON.parse(readFileSync(d+'invoice.json','utf8'));
const clone=()=>JSON.parse(JSON.stringify(inv));
const de=clone(); de.profile='xrechnung'; de.buyerReference='04011000-12345-03'; de.seller.contact={name:'Lea Peeters',phone:'+32 2 000 00 00',email:'billing@lumiere.example'};
const ro=clone(); ro.profile='ro'; ro.taxCurrency={code:'RON',rate:5.09}; ro.seller.address={street:'Str. Lunga 1',city:'Cluj-Napoca',postalCode:'400001',country:'RO',subdivision:'RO-CJ'}; ro.buyer.address={street:'Str. Mare 2',city:'SECTOR1',postalCode:'010001',country:'RO',subdivision:'RO-B'};
const hr=clone(); hr.profile='hr'; hr.issueTime='11:40:00'; hr.seller.operator={name:'Iva Marić',id:'48201937567'}; hr.seller.vatId='HR48201937567'; hr.buyer.vatId='HR50933177428'; hr.seller.address.country='HR'; hr.buyer.address.country='HR'; for(const x of [hr.seller,hr.buyer]){delete x.companyId; delete x.companyIdScheme;} delete hr.seller.endpoint; delete hr.buyer.endpoint; hr.lines.forEach(l=>l.classifications=[{scheme:'CG',code:'74.12.11'}]); hr.lines.forEach(l=>l.vat.rate=25);
const pl=clone(); pl.taxCurrency={code:'PLN',rate:4.23}; pl.seller.vatId='PL5260001246'; pl.seller.address.country='PL'; pl.lines.forEach((l,i)=>l.vat.rate=i?8:23);
const jobs=[['peppol','/v1/invoices/ubl',inv],['xrechnung','/v1/invoices/ubl',de],['facturx','/v1/invoices/facturx',inv],['ro','/v1/invoices/ubl',ro],['hr','/v1/invoices/ubl',hr],['ksef','/v1/invoices/ksef',pl]];
for(const [n,p,b] of jobs){ const r=await fetch(base+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}); const buf=Buffer.from(await r.arrayBuffer()); if(r.ok&&n!=='facturx')writeFileSync(d+'six-'+n+'.xml',buf);
 const t=buf.toString('utf8'); console.log(n,r.status,buf.length, n==='facturx'?t.slice(0,8): r.ok? (t.match(/.*(CustomizationID|KodFormularza|PayableAmount|P_15).*/g)||[]).join(' | '):t.slice(0,600)); }
