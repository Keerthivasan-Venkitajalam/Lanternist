import json
def S(t,at,fact=None,say=None):
    d={"at":at,"text":t}
    if fact:d["fact"]=fact
    if say:d["say"]=say
    return d
def W(t,fr,to,at,role,**k): return dict(text=t,**{"from":fr,"to":to,"at":at,"role":role},**k)
def Q(at,s,**k): return dict(at=at,sound=s,**k)
def sc(i,beats,job,sees,changes,says,words,cues,link=None,**k):
    d=dict(id=i,beats=beats,job=job,sees=sees,changes=changes,says=says,words=words,cues=cues,**k)
    if link:d["link"]=link
    return d
sc_=[
sc("last",16,"open","A dark wooden bench under one window light. On it the carbonless invoice set INV-2026-0042, stapled at the top, at rest, its two lines written and the total box empty.","The camera comes slowly nearer to the set.",
 [S("Lea keeps the books at a Brussels studio.",0.6),S("It is New Year's Eve, and one invoice is left.",3.6),S("In Belgium it has to travel as a structured file.",6.6,["belgium"])],
 [W("Lea's last invoice of 2026",0.8,9.6,"top","title"),W("Made-up case",1,9,"bottom-left","small")],[Q(0.4,"paper")]),
sc("swap",20,"break","The same set, near: the pencil writes 2,486.56 into the total box of the top sheet. The yellow copy lifts at a corner and shows the same wrong figure copied through. The light sinks.","A typed total appears and copies through to the sheet below.",
 [S("Lea types the total by hand.",0.6),S("The digits change places.",3.0),S("It still looks like a perfectly good invoice,",5.6),S("and every copy under it says the same.",8.4,["caught"]),S("That is eighteen euros too much.",11.0,["eighteen"])],
 [W("Two digits swapped",3.0,12.3,"top","title")],[Q(1.0,"scratch"),Q(3.1,"wrong"),Q(8.4,"paper")],link="but the total is written by hand, not added"),
sc("name",8,"name","The set on the bench, a red pencil ring drawn round the typed total.","The red ring is drawn round 2,486.56.",
 [S("So eu-einvoice adds the lines up again.",0.6,["computes"],"So E U e-invoice adds the lines up again.")],
 [W("eu-einvoice adds it up again",0.5,4.8,"top","title")],[Q(0.8,"scratch")],link="so the lines are added again"),
sc("fan",22,"turn","The top sheet from above and near: the line amounts 1,900.00 and 159.96 and the VAT lift off their lines and drop into the total box, the wrong 2,486.56 falls away, 2,468.56 stands. Then the set fans open into coloured copies: yellow Peppol UBL, pink XRechnung, blue Factur-X, each with 2,468.56.","The amounts add into a new total and one sheet becomes four.",
 [S("Line by line, plus the VAT.",0.6,["computes"]),S("One invoice goes in.",7.6,["onein"]),S("Out come the files, and each says the same.",9.6,["onein","sum"])],
 [W("One invoice, many formats",7.2,13.4,"top","title")],[Q(1.4,"tick",times=3,every=0.6),Q(3.6,"chime"),Q(5.6,"paper",times=3,every=0.35)],link="so the right total is made before any copy"),
sc("caught",16,"part","A tablet lies on the same bench beside the set. It shows the real Check a file page, first empty, then with the received file and '1 problem found'.","The received file is dropped in and the problem appears.",
 [S("But say a wrong file arrives from someone else.",0.6,["checkfile"]),S("Drop it in, and it is read back like an invoice,",4.0,["checkfile"]),S("with the fault in one plain sentence.",7.0,["caught"])],
 [W("A wrong file is caught",0.6,9.6,"top","title"),W("The real Studio",1,9.6,"bottom-left","small")],[Q(2.8,"drop"),Q(3.4,"wrong")],link="but wrong files also come in from outside",proof=True),
sc("typing",14,"proof","The same tablet, near, showing the real finished invoice form for INV-2026-0042 with 2468.56 to pay and 'Every rule passes'. The set lies beside it.","The camera goes close to the green line that every rule passes.",
 [S("Lea's own invoice goes into a form.",0.6),S("Every rule is checked while you type,",3.2,["typing"]),S("and it even runs without a server.",5.8,["demo"])],
 [W("Checked while Lea types",0.6,8.4,"top","title")],[Q(3.4,"tick"),Q(4.4,"chime")],link="so Lea can work the same way, before sending",proof=True),
sc("others",16,"whole","The set on the bench fans further: green, buff and lilac copies come out from under it, headed Croatia eRačun, Romania CIUS-RO, Poland KSeF, each with the words of its own fields and no figure.","Three more coloured copies slide out of the same staple.",
 [S("Croatia, Romania and Poland get copies too.",0.6,["onein"]),S("Each asks for fields of its own first,",4.0,["ownfields"]),S("so the form asks you for them.",6.6,["onlyfields"])],
 [W("Other countries, their own copies",0.5,9.6,"top","title")],[Q(0.8,"paper",times=3,every=0.4)],link="so the same set reaches the other markets"),
sc("tests",16,"proof","The fanned copies lie still. Down the edge of the set a printer's line counts the official validators, and a red pencil ticks them one after another.","Ticks go down the list of official validators.",
 [S("The Romanian and Polish government services are still untried.",0.6,["live"]),S("But 415 tests hold it to the official rules.",5.0,["tests"])],
 [W("415 tests against official validators",4.8,9.7,"top","title"),W("CEN · OpenPeppol · KoSIT · Mustang",5.6,9.7,"bottom","code")],[Q(5.2,"tick",times=4,every=0.4)],link="but can the copies be believed?",proof=True),
sc("home",12,"return","The first picture again: the set at rest on the bench, the total box now says 2,468.56 with a green tick. Beside it the project's mark, the name, one line and the address.","The name appears beside the set.",
 [S("Lea sends it, and goes home.",0.5),S("Never send a total nobody added.",3.6,["computes"])],
 [W("eu-einvoice",1.0,7.4,"top","display"),W("E-invoices for the EU, checked",1.8,7.4,"bottom","line"),W("github.com/Keerthivasan-Venkitajalam/eu-einvoice",2.4,7.4,"bottom","code")],[Q(0.4,"stamp"),Q(1.2,"chime")],link="so Lea's invoice leaves with the right sum")]
data={"title":"Eighteen euros","bpm":96,"silent":"Lea has a last invoice of 2026. Two digits got swapped by hand. eu-einvoice adds it up again, and one invoice becomes many formats. Wrong files are caught, and it checks while Lea types. Other countries get their own copies. Tests hold it to official validators.","scenes":sc_}
more=[{"id":"eighteen","says":"The raised amount is 18 euros too high","file":"README.md","quote":"whose amount due was raised by 18 euros","number":"18"},
{"id":"belgium","says":"Belgium requires structured invoices between businesses since 1 January 2026","file":"README.md","quote":"Structured invoices between businesses [since 1 January 2026]","number":"2026"},
{"id":"ownfields","says":"Croatia, Romania and Poland refuse this Belgian case until their own fields are given","file":"film/research/formats.txt","quote":"A Croatian invoice needs the time of issue"},
{"id":"onlyfields","says":"The form shows only the fields that format needs","file":"README.md","quote":"The form shows only the fields that format needs."}]
json.dump({"data":data},open('film/research/s6.json','w',encoding='utf-8'),ensure_ascii=False)
json.dump({"data":{"more_facts":more}},open('film/research/s6f.json','w',encoding='utf-8'),ensure_ascii=False)
