import json
def f(i,says,file,quote,number=None):
    d={"id":i,"says":says,"file":file,"quote":quote}
    if number is not None: d["number"]=number
    return d
r=open('README.md',encoding='utf-8').read()
facts=[
 f("onein","One plain JSON invoice comes out as every e-invoice format the EU mandates","README.md","JSON in, validated **EN 16931** e-invoices out, in every format below:"),
 f("caught","A file whose amount to pay says 2486.56 while its lines add up to 2468.56 is caught","film/research/validate-mistyped.txt",'"message":"The file says 2486.56, but its lines add up to 2468.56."',"2486.56"),
 f("sum","The example invoice adds up to 2468.56 euros","film/research/validate-ok.txt",'"payable":"2468.56"',"2468.56"),
 f("computes","The engine works out every total and the VAT itself, with exact decimals","README.md","the engine computes every total and the VAT breakdown with exact decimal arithmetic"),
 f("tests","415 tests check the invoices against the official validators, not against itself","README.md","The test suite (415 tests) checks generated invoices against the official artefacts, not just against itself","415"),
 f("germany","Germany: from 1 January 2027 larger businesses must issue e-invoices","README.md","Issuing from 1 January 2027 above €800,000 turnover in the year before","2027"),
 f("poland","Poland: from 1 January 2027 the smallest firms too","README.md","also for the smallest firms (up to 10,000 zł invoiced a month)"),
 f("checkfile","It reads a received UBL, CII or Factur-X PDF and says whether its totals match its lines","README.md","Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines."),
 f("typing","Every rule is checked while you type, in plain words","README.md","**Every rule is checked while you type.**"),
 f("demo","The Studio runs without a server and makes no network requests","README.md","that makes no network requests, so you can open it from disk or put it on any static host"),
]
data={"product":"eu-einvoice","address":"github.com/Keerthivasan-Venkitajalam/eu-einvoice",
"mechanism":{"input":"An invoice: who, to whom, and its lines","decision":"Never trust a written total: add the lines up again","at":"src/app.ts:319","output":"A checked e-invoice, or the sentence that says which amount is wrong","usual":"A wrong total travels to the customer and to the tax system","surprise":"Two swapped digits, 2486.56 for 2468.56, are named in plain words with the official rule number","verb":"adds it up again"},
"whole":{"now":"On 1 January 2027, tomorrow, Germany, Poland, Croatia and Slovakia widen who must send structured e-invoices","does":"It turns one plain invoice into the e-invoice each EU market asks for, and checks it against the rules before it leaves.","main":"onein","trust":"tests","can":["onein","computes","checkfile","typing","demo"]},
"facts":facts,
"pictures":[
 {"file":"film/assets/ready.png","shows":"The invoice form, the finished invoice as the customer sees it, and 'Every rule passes. This invoice is ready.' with 2468.56 to pay"},
 {"file":"film/assets/xml.png","shows":"The same invoice as the UBL XML file that is actually sent"},
 {"file":"film/assets/check-empty.png","shows":"The Check a file page: drop an e-invoice here"},
 {"file":"film/assets/check-mistyped.png","shows":"A received invoice and '1 problem found: the file says 2486.56, but its lines add up to 2468.56'"}],
"limits":[
 {"id":"live","says":"The Romanian and Polish clients have never talked to the real government services","file":"README.md","quote":"The ANAF and KSeF clients have not talked to the real services"},
 {"id":"notyet","says":"Spain's Verifactu and Italy's FatturaPA are not there yet","file":"README.md","quote":"**Spain's Verifactu**, **Italy's FatturaPA**"},
 {"id":"advice","says":"It is not tax advice","file":"README.md","quote":"This is a summary for developers, not tax advice."}],
"scene":"A bookkeeper sends one invoice on the last day of the year; two digits are swapped, and the sum is added again before anyone is billed wrong."}
json.dump({"data":data},open('film/research/s1.json','w',encoding='utf-8'),ensure_ascii=False)
