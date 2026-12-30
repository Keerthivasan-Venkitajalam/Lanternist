import json
def c(i,source,sentence,maps,carries,data,turn,wonder,obj,rule,breaks,first,limit,medium,materials,odds,**kw):
    d=dict(id=i,source=source,sentence=sentence,maps=[{"picture":a,"means":b} for a,b in maps],
      carries=[{"fact":k,"shown":v} for k,v in zip(["onein","computes","checkfile","typing","demo"],carries)],
      data=[{"fact":a,"sets":b} for a,b in data],turn=turn,wonder=wonder,
      object=dict(zip(["what","is","known","does","why"],obj)),rule=rule,breaks=breaks,first=first,limit=limit,medium=medium,materials=materials,odds=odds)
    d.update(kw); return d
C=[]
C.append(c("newyear","case","A bookkeeper on 31 December is a person with one last invoice and two swapped digits, because both the deadline and the typo go out tonight unless somebody adds the lines again.",
 [("the invoice on the desk","INV-2026-0042"),("the two amounts on its lines","1900.00 and 159.96 plus VAT"),("the written total with 86 where 68 belongs","PayableAmount 2486.56"),("the desk calendar leaf 31","1 January 2027 new duties")],
 ["the one invoice leaves as the file each market asks for","the line amounts walk down and add themselves","a received file is laid on the desk and its sum redone","the total is checked as each line is written","the page works with the network cable lying unplugged"],
 [("sum","the true total 2468.56 is what the lines add to"),("tests","415 ticks along the calendar edge")],
 "The total looks finished and official; the lines are added again and it is 18 euros more than they give.",
 "The amounts lift off their lines, fall together into one new sum, and the typed total beside it is knocked away.",
 ["an invoice sheet with a torn-off day calendar beside it","the real invoice INV-2026-0042 with its two lines and totals","every office has both","the calendar leaf turns; the invoice total is redone in front of us","the date and the sum are the two things that can cost money tonight"],
 "What is added is green, what was only typed is grey.","A real bookkeeper does not see numbers move.","The calendar says 31 and the invoice says 2,486.56.","A corner of the calendar shows a note: Spain and Italy not yet.",
 "page",["paper","ink","wood"],0.15,person="a bookkeeper at a Brussels design studio",needs="to bill a brewery before the year ends",without="2,486.56 goes to the customer although the lines give 2,468.56",with_="x",cost="a rejected invoice, a late payment and a correction to send in the new year"))
C[-1]["with"]="the sum is redone, the 18 euros are named, the right file leaves";C[-1].pop("with_")
C.append(c("phonecall","case","A brewery's payments clerk on the phone is a person who cannot pay a file whose total disagrees with its lines, because both only trust what adds up.",
 [("a telephone handset off its hook","the customer waiting"),("the received file printed","the CII XML read as an invoice"),("a red margin note","1 problem found"),("the amounts in the lines","what the engine adds")],
 ["the answer is sent back in their format","clerk's sum appears digit by digit","the file is dropped in and becomes a readable invoice","the note appears while the number is read out","nothing is uploaded, the file stays on this desk"],
 [("caught","2486.56 heard on the phone"),("sum","2468.56 read back")],
 "The customer says the supplier's file is official XML, so it must be right; it is not.",
 "A block of unreadable XML folds itself into a plain invoice, and one figure on it turns red.",
 ["a printed XML listing on fanfold paper","the real CII file of the invoice","continuous printer paper","folds into a normal invoice page","fanfold paper folds, so the file can fold into what a person reads"],
 "Red is stated, black is added.","Phones do not check files.","The phone rings beside a page of XML.","Small print: not tax advice.",
 "page",["paper","bakelite","ink"],0.07,person="a payments clerk at a brewery",needs="to pay the right amount today",without="pays 18 euros too much or sends the file back blind",with_="x",cost="money paid wrongly and an afternoon on the phone"))
C[-1]["with"]="sees the invoice and the sentence naming the fault";C[-1].pop("with_")
C.append(c("firsttime","case","A baker who must send a first e-invoice is a stranger facing a form once, because both the law and the baker need it right the first time without knowing the rules.",
 [("an empty form","Start my own invoice"),("to-fill-in marks","empty fields"),("plain sentences","rules in words"),("the finished page","what the customer sees")],
 ["one filled form gives UBL, CII and PDF","totals appear without being typed","a supplier's file is opened the same way","each mark vanishes as the field is filled","no account, no server"],
 [("germany","the date on the baker's wall calendar"),("sum","the total that writes itself")],
 "The baker expects to do the VAT sums; there is no box to type a total into.",
 "An empty total box fills itself while two lines are written, with no hand near it.",
 ["a paper order form with boxes","the Studio form and its example lines","every shop has order pads","boxes fill and marks fall off","a form's boxes can show what is missing and what is computed"],
 "Handwritten is typed by the person, printed is computed.","Real forms do not compute.","A blank form and a floury thumb print.","A footnote: live clearance for Romania and Poland is untried.",
 "page",["paper","flour","pencil"],0.08,person="a baker who bills a hotel",needs="to send one e-invoice",without="guesses VAT and a rule, and it bounces",with_="x",cost="late payment and a day lost"))
C[-1]["with"]="writes the lines and sends a file that passes";C[-1].pop("with_")
C.append(c("carbonset","object","An invoice is a carbonless multi-part invoice set, because both write once and many copies come out, and a wrong figure would be copied into every one unless it is added up first.",
 [("top sheet with the written invoice","the one JSON input"),("coloured copies underneath","Peppol, XRechnung, Factur-X, eRačun, CIUS-RO, KSeF"),("the total box","computed totals"),("a red pencil ring","the rule BR-CO-16"),("the stapled edge","one source")],
 ["one set, six colours fan out, each with its market's name","the total box stays empty until the lines are added into it","a returned sheet is laid on top and its sum redone under it","the pencil marks a box the moment it is written","the pad works on the bare desk, no cable"],
 [("onein","six coloured copies, one per format family"),("sum","2,468.56 in every copy's total box"),("tests","415 in the printer's line at the foot")],
 "The written total 2,486.56 looks fine and would go through to every copy; the lines are added again and it is 18 euros out.",
 "One invoice sheet fans out into a spread of coloured copies, each for another country, all carrying the same right total.",
 ["a carbonless invoice set, numbered INV-2026-0042","the one plain invoice; its real lines and totals are printed on the top sheet","everyone has been handed the yellow or pink copy at a garage or a removal firm","one writing comes out many times: the copies fan out; a wrong total is struck before it can copy through","only this paper makes many documents from one writing"],
 "One writing, many colours, one total.","The engine writes different XML syntaxes, not identical copies.","A pad of invoice paper, a total of 2,486.56 freshly written on top.","The last sheet in the fan is blank and labelled Spain, Italy: not yet.",
 "page",["carbonless paper","ink","steel staple","wood"],0.12))
C.append(c("tickettape","object","An e-invoice engine is an adding machine with a paper roll, because both give no total that was not added line by line.",
 [("the roll","the invoice lines in order"),("printed subtotals","VAT breakdown"),("the last line","amount to pay"),("a hand-written figure","the file's stated total")],
 ["the tape tears into one slip per format","keys press themselves for each line","a received slip is fed back and re-added","a subtotal prints after every line","the machine is hand cranked, no plug"],
 [("caught","2486.56 written by hand beside 2468.56 printed"),("tests","415 as tape length marks")],
 "The handwritten figure is believed until the tape ends on another number.","The tape keeps growing and stops on a number that is not the one on the letter.",
 ["a till roll from an adding machine","the computed calculation of the invoice","shops and grandparents","strip gets longer, then tears","it records each addition"],
 "Printed is added, handwritten is claimed.","No engine has keys.","A hand-written total pinned over an empty roll.","The paper runs out at the countries not covered.","studio",["thermal paper","steel","wood"],0.2))
C.append(c("customs","trade","An inbound check is a customs officer who opens the parcel, because both ignore the value written on the label and count what is inside.",
 [("parcel label","stated total"),("contents","invoice lines"),("officer's count","recomputation"),("declaration forms","the formats")],
 ["one declaration is copied out for each border","every item is counted aloud","an arriving parcel is opened","the label is checked while being written","the desk has no telephone line"],
 [("caught","label says 2486.56"),("sum","contents make 2468.56")],
 "The label is printed and stamped, the contents disagree.","The parcel opens and its contents stack into a number beside the label.",
 ["a parcel with a customs label","the received file","everyone has had a parcel","opens","a label and contents can disagree"],
 "Outside is claim, inside is fact.","Invoices are not goods.","A stamped parcel.","Two border gates stay shut.","studio",["cardboard","string","ink"],0.15))
C.append(c("midwife","trade","The engine is a midwife who counts again before anyone signs, because both trust their own count over what was written down earlier.",
 [("the chart","the invoice"),("the recount","adding lines again"),("the signature","sending"),("the ward bell","the rule number")],
 ["one record is copied to every office","numbers are read one by one","a transferred chart is re-counted","each entry is checked as written","the chart hangs on paper"],
 [("sum","the recount"),("caught","the old figure")],
 "The chart was already signed, the recount disagrees.","A signed figure lifts off the chart and the recounted one takes its place.",
 ["a clipboard chart","the invoice","hospital beds","a sheet is replaced","charts are re-read before action"],
 "Only recounted numbers are inked.","Invoices are not patients.","A signed clipboard.","A blank page for missing countries.","page",["paper","steel clip"],0.03))
C.append(c("weighbridge","place","A check is a weighbridge for invoices, because both let nothing leave on the weight written on the docket.",
 [("the lorry","the invoice"),("the docket","stated total"),("the dial","recomputed total"),("the barrier","valid or not")],
 ["one load is re-docketed for each country","crates are weighed one by one","arriving lorries cross the same plate","the needle moves as crates are loaded","a mechanical scale with no wire"],
 [("sum","dial reads 2468.56"),("caught","docket reads 2486.56")],
 "The docket is typed, the needle stops short of it.","A needle swings up as each line lands and stops short of the typed figure.",
 ["a weighbridge dial","the computed total","lorries","needle moves","weighing is an independent check"],
 "Needle is truth.","Money has no weight.","A barrier down.","Roads not yet open.","studio",["steel","concrete"],0.18))
C.append(c("darkroom","place","A received e-invoice is an undeveloped print, because both show nothing to a person until something brings out what is in it.",
 [("blank photo paper","raw XML"),("developer tray","the checker"),("image appearing","readable invoice"),("red safelight","rules")],
 ["one negative gives many prints","figures develop one after another","a stranger's negative is developed","the print changes as you expose","no window, no line out"],
 [("tests","415 test strips pegged on the line"),("caught","the figure that develops red")],
 "The paper looks empty and harmless, a wrong figure develops out of it.","A white sheet in a tray slowly grows into a full invoice and one figure comes up red.",
 ["a photo print in a developer tray","the received file","old family photos","image appears","development reveals what is hidden"],
 "Hidden until checked.","XML is not latent.","A white sheet in red light.","A corner stays white.","studio",["photo paper","water","enamel"],0.05))
C.append(c("popup","genre","An invoice is a pop-up book page, because both hold a lot folded flat that must stand up correctly or the page does not close.",
 [("folded page","the file"),("standing pieces","lines"),("tallest tower","total"),("pull tab","check")],
 ["one spread per country","pieces stack into the total","a page from outside is opened","each piece locks as it is filled","it is paper"],
 [("sum","tower height"),("germany","the page date")],
 "A tower stands too tall for its blocks.","Lines rise from the page and stack into a tower that does not reach the printed height.",
 ["a pop-up spread","the invoice","children's books","stands up","height can be compared"],
 "What stands is what counts.","Files are not paper engineering.","A closed book.","A page that will not open.","studio",["card","ink"],0.07))
C.append(c("xmlcut","artefact","The UBL file is the invoice with its skin off, because both carry the same figures and every one of them can be added again.",
 [("the XML lines","the fields"),("the rendered invoice","what the customer sees"),("threads from figures to total","the addition"),("a red thread","the wrong stated total")],
 ["the same page turns into each syntax","threads run down and meet","a file is turned back into a page","marks appear as lines are typed","the page is one file"],
 [("caught","the tag PayableAmount"),("sum","threads meet at 2468.56")],
 "The tag says 2486.56 in clean markup; the threads end elsewhere.","The invoice page splits apart into its XML, and threads from every amount meet in one new total.",
 ["the invoice page opened to its XML","the real CII file","a printed page","comes apart","the figures are literally in the file"],
 "Threads show sums.","Real XML has no threads.","A clean invoice.","A tag that stays empty.","page",["paper","thread","ink"],0.15))
C.append(c("onestrip","artefact","The sum in the file is a torn receipt, because both are only as good as the lines that are still attached above them.",
 [("a long strip","the invoice's lines"),("tear line","the file boundary"),("foot of strip","total"),("second strip","received file")],
 ["strips are cut for each format","each amount slides to the foot","a received strip is measured","the foot updates per line","kept in the pocket"],
 [("sum","foot reads 2468.56"),("caught","stapled foot reads 2486.56")],
 "A neat foot was stapled on; torn off, the lines give another.","A wrong foot tears away and the right one prints in its place.",
 ["a long printed receipt","the invoice","shop receipts","tears along a line","a wrong total can be torn off"],
 "Attached means added.","Invoices are not receipts.","A long receipt curling off the desk.","The roll ends early.","studio",["paper","staple"],0.09))
json.dump({"data":{"concepts":C}},open('film/research/s2.json','w',encoding='utf-8'),ensure_ascii=False)
