const fs=require('fs');
const f=(id,says,file,quote,number)=>({id,says,...(number!==undefined?{number}:{}),file,quote});
const data={
 product:'eu-einvoice', address:'keerthivasan-venkitajalam.github.io/eu-einvoice/',
 mechanism:{input:'the lines of one invoice',decision:'the engine adds the lines up itself; a total in a file that does not equal that sum is refused by its rule number',at:'src/app.ts:313',output:'the same invoice in the format each country asks for',usual:'a total is typed, and whoever receives the file trusts it',surprise:'a changed total of 18 euros is named, with both numbers',verb:'adds up'},
 whole:{now:'From 1 January 2027 more businesses in Germany, Croatia, Poland and Slovakia must issue structured e-invoices.',does:'Type one invoice once and get it in every format your market requires, checked against the rules.',main:'formats',trust:'tests',can:['formats','pdf','studio','check','offline','send']},
 facts:[
  f('formats','One JSON invoice becomes Peppol, XRechnung, Factur-X, Croatian, Romanian and Polish formats','README.md','JSON in, validated **EN 16931** e-invoices out, in every format below:'),
  f('tests','415 tests check invoices against the official validators','README.md','The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself:',415),
  f('de','Germany: businesses above 800,000 euros turnover issue e-invoices from 1 January 2027','README.md','Issuing from 1 January 2027 above €800,000 turnover in the year before',800000),
  f('pl','Poland: KSeF also for the smallest firms, up to 10,000 zł a month','README.md','also for the smallest firms (up to 10,000 zł invoiced a month)',10000),
  f('total','The example invoice adds up to 2468.56 euros','film/research/session.txt','"taxInclusive":"2468.56"',2468.56),
  f('changed','A file whose amount due was raised to 2486.56 is refused with both numbers','film/research/session.txt','The file says 2486.56, but its lines add up to 2468.56.',2486.56),
  f('rule','The refusal names the official rule BR-CO-16','film/research/session.txt','"rule": "BR-CO-16"'),
  f('pdf','Factur-X / ZUGFeRD: a PDF with the data inside, all five profiles','README.md','all five profiles (MINIMUM, BASIC WL, BASIC, EN 16931, EXTENDED): PDF/A-3 with the CII inside',5),
  f('studio','A Studio page: fill in a form, see the invoice as the customer sees it','README.md','**The invoice as your customer sees it** is on the right and changes as you type'),
  f('check','Drop in a received file and see the invoice and whether it follows the rules','README.md','Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines.'),
  f('offline','The Studio also builds as one file that makes no network requests','README.md','It is one file of about 1 MB (a quarter of it the Croatian product codes) that makes no network requests'),
  f('send','Sending goes through a configured channel; without one it is a rehearsal','README.md','Without a real channel it is a rehearsal, and the button says so.'),
  f('license','MIT licensed','README.md','MIT. Third-party components are listed in'),
 ],
 pictures:[
  {file:'docs/studio-check-light.png',shows:'A received invoice on the left, and on the right: 1 problem found, Amount to pay, the file says 2486.56 but its lines add up to 2468.56'},
  {file:'docs/studio-light.png',shows:'The form for an invoice on the left and the finished invoice on the right, with: Every rule passes. This invoice is ready.'},
  {file:'docs/studio-croatia.png',shows:'A Croatian invoice: typing words lists matching product codes, and the panel says what is still missing'},
 ],
 limits:[
  {id:'peppol',says:'It does not send over the real Peppol network; only a sandbox ships',file:'README.md',quote:'Only a sandbox ships.'},
  {id:'france',says:'It has no connection to a French accredited platform and no French-specific rules',file:'README.md',quote:"France's platform connection and French-specific rules."},
  {id:'live',says:'The Romanian and Polish clients have not talked to the real services',file:'README.md',quote:'The ANAF and KSeF clients have not talked to the real services'},
 ],
 scene:'An accounts desk in Gent two days before the new year: an invoice arrives, its total is eighteen euros more than its lines.'
};
fs.writeFileSync('film/research/s1.json',JSON.stringify({data}));
