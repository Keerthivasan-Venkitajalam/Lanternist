import json
def S(id,beats,job,link,sees,changes,says,words,cues=[],**x):
    d=dict(id=id,beats=beats,job=job,sees=sees,changes=changes,says=[dict(zip(('at','text','fact','say'),s)) if False else s for s in says],words=words,cues=cues)
    if link: d['link']=link
    d.update(x);return d
def v(at,text,fact=None,say=None):
    d={'at':at,'text':text}
    if fact:d['fact']=fact
    if say:d['say']=say
    return d
def w(text,f,t,role='title',at='top-left'):return {'text':text,'from':f,'to':t,'at':at,'role':role}
def c(at,sound,loud=1,times=1,every=0.4):return {'at':at,'sound':sound,'loud':loud,'times':times,'every':every}
L=[
S('open',8,'open',None,"The hospital letter, whole and flat, on the dark green ground: surgery name, large title, times table, medicines, phone number. A small line says the letter is made up.","The camera settles on the title.",
  [v(0.6,"A letter arrives before your operation.")],[w("You can't see it. You listen.",0.8,4.8)],[c(0.3,'paper')]),
S('break',24,'break','but the computer reads it in the order the file drew it',"The same letter on the left, all grey. On the right, lines appear one by one in drawing order: phone number, cancellation, the medicine lines, loose table words, and the title last with the number 19.","Each line lights grey on the letter as it lands in the list; the title arrives last.",
  [v(0.4,"Questions? Ring the ward.",["untagged"]),v(3.2,"Your operation will be cancelled."),v(6.2,"Stop blood thinners on Monday."),v(9.6,"The title? Line nineteen, of nineteen.")],
  [w("No tags: heard as drawn",0.3,14.6)],[c(0.3,'tick',0.6,8,0.9),c(9.6,'wrong',0.7)]),
S('name',10,'name','so ClearTag writes into the file what each line is',"The letter again; yellow name boxes land on its lines from top to bottom: heading, text, table, list.","Grey lines turn into named lines, and no letter of type moves.",
  [v(0.5,"ClearTag tags the page for you.",["autotag"],"Clear Tag tags the page for you.")],[w("ClearTag names every line",0.6,6)],[c(0.8,'stamp',0.6,6,0.55)]),
S('turn',22,'proof','so the same letter is now heard from the top',"The real ClearTag window, after tagging: the letter with numbered boxes and the screen reader list: Heading level 1, Before your operation; Table, 4 rows, 2 columns.","The view moves from the whole window into the list.",
  [v(0.6,"Heading one: Before your operation.",["autotag"]),v(3.9,"Table: what to stop, and when."),v(7.2,"Water gets its own time.")],
  [w("Real result: title first, then times",0.4,13.4)],[c(0.4,'chime',0.7),c(3.9,'tick',0.5),c(7.2,'tick',0.5)],proof=True),
S('how',14,'part','so how does it know a heading from a line',"The letter close up: the large bold title, a row of the table lined up, one bullet. A small label beside each says what gave it away.","The labels size, rows, bullet appear one after the other.",
  [v(0.5,"Big and bold? That's a heading.",["autotag"]),v(3.3,"Lined up in rows? A table."),v(6.0,"The page itself looks the same.",["autotag"])],
  [w("Type size, weight and spacing decide",0.3,8.4)],[c(0.5,'key'),c(3.3,'key'),c(6.0,'key')]),
S('checks',14,'proof','so it checks the file again and says what is left',"The real ClearTag checks panel for this letter: 15 of 17 checks passed, one failed: fonts are not embedded; five need a person.","The view goes from the ring to the line 'Needs a person'.",
  [v(0.5,"It fixes what it can, then rechecks.",["fixes"]),v(4.0,"Passing checks isn't enough. A person listens.",["person"])],
  [w("What is left, it says plainly",0.3,8.4)],[c(0.5,'switch',0.6)],proof=True),
S('whole',22,'whole','but a letter is often only a photograph of a page',"The grey scanned copy of the same letter, and beside it the real list ClearTag read from it. Then short labels for what else it does.","The grey scan gets read; then the abilities appear, one line each.",
  [v(0.5,"It tags scans of the letter too.",["ocr","autotag"]),v(3.6,"Shows what a screen reader says.",["reader"]),v(6.6,"Fixes titles, headings, links.",["fixes"]),v(9.4,"Does whole folders. Nothing is uploaded.",["batch","local"])],
  [w("Reads scans. Fixes folders. Stays local.",0.4,12.2),w("Screen reader view, fixes, WCAG report",5,12.2,'line','bottom-left')],[c(0.5,'page'),c(4.2,'page',0.6,3,0.25)],proof=True),
S('return',12,'return','so the letter is heard the way it is read',"The first letter again, now with its yellow names, beside the ClearTag logo, the name large, one line and the address.","The boxes settle; the name arrives.",
  [v(0.8,"Now the letter starts at the top.",None)],
  [w("ClearTag",0.6,7.5,'display','right'),w("Check, tag and fix PDFs on your computer",1.4,7.5,'line','right'),w("keerthivasan-venkitajalam.github.io/cleartag",2.2,7.5,'small','bottom-right')],[c(0.6,'chime',0.8)]),
]
json.dump({'title':'Line nineteen','bpm':96,'silent':"A letter before an operation is listened to, not seen. Without tags it is heard as drawn. ClearTag names every line. The real result: title first, then times. Type size and spacing decide. It says what is left. It reads scans, fixes folders, stays local. ClearTag checks, tags and fixes PDFs on your computer.",'scenes':L},open('script.json','w'),indent=1)
