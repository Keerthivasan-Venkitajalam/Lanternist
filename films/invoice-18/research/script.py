import json
def s(i,beats,job,sees,changes,says,words,cues,link=None,**kw):
    d=dict(id=i,beats=beats,job=job,sees=sees,changes=changes,says=[dict(zip(["at","text","fact"],x)) if len(x)==3 else dict(zip(["at","text"],x)) for x in says],words=words,cues=[dict(at=a,sound=b) for a,b in cues])
    if link: d["link"]=link
    d.update(kw); return d
def w(t,a,b,at,role): return {"text":t,"from":a,"to":b,"at":at,"role":role}
S=[
s("open",12,"open","The wooden counter in window light. The carbonless duplicate book lies at rest, white top sheet with two written lines, the total box empty, copies underneath","The date is pressed large beside the book",
 [(0.6,"Lea runs a design studio in Brussels."),(3.4,"Country by country, bills must become data.",["new-year"])],
 [w("1 January 2027",1.2,7.3,"top-left","display"),w("Germany: larger firms issue e-invoices",2.2,7.3,"bottom-left","line")],[(0.4,"paper"),(1.2,"stamp")]),
s("break",16,"break","The same book closer. Beside the top sheet, loose hand-copied slips pile up, one for each country; on one of them two digits of the total swap","A retyped slip says 2486.56 instead of 2468.56",
 [(0.5,"Every country wants its own kind of file.",["formats"]),(3.9,"Type it again for each, and one slip"),(6.8,"asks a customer for eighteen euros too much.",["eighteen"])],
 [w("Every country wants its own format",0.6,9.6,"top-left","title"),w("retyped: 2486.56",6.8,9.6,"bottom-right","number")],[(1.0,"paper"),(2.4,"paper"),(3.6,"paper"),(7.0,"wrong")],link="but each customer's country asks for another file"),
s("name",8,"name","The book alone again in the middle of the counter; its cloth spine carries the name eu-einvoice","The name is stamped on the spine tape",
 [(0.4,"So she uses eu-einvoice, which writes it once.",["one-json"])],
 [w("eu-einvoice writes it once",0.8,4.8,"top","title")],[(0.8,"stamp")],link="so she writes it once, with eu-einvoice"),
s("turn",22,"turn","The book large. Two lines on the top sheet, the total box empty; the box fills; then the sheets lift and fan into a staircase of coloured copies marked UBL, CII and Factur-X, each with 2468.56","One sheet becomes a staircase of copies with the same total",
 [(0.5,"She writes two lines, and no total.",["one-json"]),(3.2,"The engine adds them up itself.",["totals"]),(10.6,"Every copy says the same.",["one-json","sum"])],
 [w("One bill in, copies out",0.8,13.5,"top-left","title"),w("Three copies, three file kinds",7.0,13.5,"bottom-left","line")],[(1.0,"scratch"),(3.6,"chime"),(6.0,"page"),(6.5,"page"),(7.0,"page")],link="so the engine does the sums and makes the copies",proof=True),
s("check",18,"part","The same counter. A returned sheet saying To pay 2486.56 is laid over the book; the sheet below shows 2468.56; then the real Studio picture of the check, printed, very close on its one red problem","The printed total is struck in red and the lines' own total stands beside it",
 [(0.5,"But a copy comes back eighteen euros richer.",["eighteen"]),(4.4,"It adds the lines again and names the difference.",["caught"])],
 [w("A wrong total gets caught",0.8,11.0,"top-left","title"),w("BR-CO-16",5.0,11.0,"bottom-right","code")],[(0.6,"paper"),(4.6,"wrong"),(7.0,"page")],link="but one comes back altered",proof=True),
s("refused",14,"part","The book again, the customer's reference box on the top sheet empty; the copies stay flat and shut; a rule number is stamped beside the box; then the reference is written and the real Studio page saying every rule passes lies beside it","The empty box is stamped with its rule number, then filled",
 [(0.5,"And if her customer's reference is missing,"),(3.4,"nothing leaves until she writes it in.",["refused"])],
 [w("A broken bill stays in",0.8,8.5,"top-left","title"),w("PEPPOL-EN16931-R003",2.4,8.5,"bottom-left","code")],[(2.4,"stamp"),(6.0,"scratch"),(7.0,"chime")],link="so a broken rule stops the bill before it leaves",proof=True),
s("whole",18,"whole","The same book fans wide into six coloured sheets in one staircase, each headed with its format and country: Peppol, XRechnung, Factur-X, eRacun, CIUS-RO, KSeF","Sheet after sheet lifts out of the one book",
 [(0.6,"Other countries are just other sheets.",["one-json"]),(4.0,"Germany, France, Croatia, Romania, Poland.",["formats"]),(8.0,"And bills sent to her get checked too.",["check"])],
 [w("Six formats from one book",0.8,11.0,"top","title")],[(1.0,"page"),(2.0,"page"),(3.0,"page"),(4.0,"page"),(5.0,"page")],link="so the same book serves the other countries"),
s("trust",18,"proof","The fanned copies on the counter; over each in turn a validator's stamp lands, and the real Studio page lies large beside them with its green line","Check stamps land on the real results one after another",
 [(0.6,"Sending over Peppol still needs a certified access point.",["not-peppol"]),(5.4,"But four hundred and fifteen tests check the files",["tests"]),(8.6,"against the official validators.",["tests"])],
 [w("Checked against official validators",5.4,11.0,"top-left","title"),w("415 tests",6.0,11.0,"bottom-left","number")],[(5.6,"stamp"),(6.6,"stamp"),(7.6,"stamp")],link="so you can believe what comes out",proof=True),
s("end",14,"return","The first picture again: the book at rest, the total box now filled with 2468.56; then the name large out of light, what it is, and the address","The total box is full",
 [(0.5,"Lea writes it once."),(3.0,"The sums are not her job.",["totals"])],
 [w("eu-einvoice",2.8,8.6,"top","display"),w("One invoice in, e-invoices out",3.6,8.6,"bottom","line"),w("github.com/Keerthivasan-Venkitajalam/eu-einvoice",4.4,8.6,"bottom","code")],[(0.5,"paper"),(2.8,"chime")],link="so Lea only writes the lines"),
]
json.dump({"title":"One book, every copy","bpm":96,"silent":"On 1 January 2027 bills become data. Every country wants its own format. eu-einvoice writes it once: one bill in, copies out. A wrong total gets caught, a broken bill stays in. Six formats from one book, checked against official validators.","scenes":S},open("film/research/step6.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
