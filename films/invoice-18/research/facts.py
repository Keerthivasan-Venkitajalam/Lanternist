import json
def f(i,says,file,quote,number=None):
    d={"id":i,"says":says,"file":file,"quote":quote}
    if number is not None: d["number"]=number
    return d
R="README.md"
facts=[
 f("new-year","Germany's larger companies must issue e-invoices from 1 January 2027",R,"Issuing from 1 January 2027 above €800,000 turnover in the year before","1 January 2027"),
 f("one-json","One JSON invoice goes in, validated EN 16931 e-invoices come out",R,"JSON in, validated **EN 16931** e-invoices out, in every format below:"),
 f("formats","Peppol, XRechnung, Factur-X, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF",R,"Peppol BIS, XRechnung, Factur-X/ZUGFeRD, Croatia's eRačun, Romania's CIUS-RO and Poland's KSeF FA(3), checked against the official validators"),
 f("totals","The engine computes every total and the VAT breakdown itself, in exact decimals",R,"the engine computes every total and the VAT breakdown with exact decimal arithmetic"),
 f("tests","415 tests check the output against the official validators",R,"The test suite (415 tests) checks generated invoices against the official artefacts","415"),
 f("check","A received UBL, CII or Factur-X PDF can be dropped in and checked",R,"Drop in a received UBL, CII or Factur-X PDF and see the invoice itself, whether it follows the rules, and whether its totals match its lines."),
 f("eighteen","A file whose amount due was raised by 18 euros is caught",R,"Below, a CII file whose amount due was raised by 18 euros.","18"),
 f("caught","It says 2486.56 while the lines add up to 2468.56","film/research/tampered.txt","The file says 2486.56, but its lines add up to 2468.56.","2468.56"),
 f("sum","The example invoice comes to 2468.56 euros","film/research/validate.txt",'"payable": "2468.56"',"2468.56"),
 f("refused","A broken rule is refused with its rule number before any XML is made","film/research/refused.txt",'"rule": "PEPPOL-EN16931-R003"'),
 f("studio","A page that checks every rule while you type",R,"**Every rule is checked while you type.**"),
 f("sandbox","It does not send on the real Peppol network",R,"Only a sandbox ships."),
 f("france","No connection to France's platforms",R,"so neither was implemented. Factur-X files in every profile are produced and validated here; an accredited platform takes them from there."),
]
json.dump({
 "product":"eu-einvoice","address":"github.com/Keerthivasan-Venkitajalam/eu-einvoice",
 "mechanism":{"input":"the lines of one invoice: what, how many, at what price, which VAT","decision":"the engine works out every total itself and lets nothing out that breaks a rule","at":"src/calc.ts:45","output":"the same invoice in the format each country demands, or the number of the rule it broke","usual":"each country's format is built and its sums typed separately","surprise":"nobody gives it a total; a received total that is 18 euros off is caught","verb":"adds up"},
 "whole":{"now":"E-invoicing duties arrive country by country, several on 1 January 2027","does":"Turns one JSON invoice into the e-invoice each EU market demands, checked against its rules, and checks the ones you receive.","main":"one-json","trust":"tests","can":["formats","totals","refused","check","studio"]},
 "facts":facts,
 "pictures":[{"file":"docs/studio-light.png","shows":"Invoice Studio: a form on the left, the finished invoice for 2468.56 euros on the right, a green line: every rule passes"},{"file":"docs/studio-check-light.png","shows":"A received invoice with one red problem: the file says 2486.56 but its lines add up to 2468.56"}],
 "limits":[{"id":"sandbox","says":"It does not send over the real Peppol network; that needs a certified Access Point","file":R,"quote":"Only a sandbox ships."},{"id":"live","says":"The Romanian and Polish clients have never talked to the real services","file":R,"quote":"The ANAF and KSeF clients have not talked to the real services"}],
 "scene":"A shopkeeper's one invoice goes into a small press; out come the country versions, each stamped; then a returned invoice with a wrong total is held up and the press shows the 18 euros."
},open("film/research/step1.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
