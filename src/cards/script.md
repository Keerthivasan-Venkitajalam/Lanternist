# Step 6 of 10. The script and the clock

One file holds the picture, the voice, the words on screen and the noises: `film/script.json`. 60 to 90 seconds.

Order of jobs:
- "open": a thing anybody can see. No product. (to 8 %)
- "break": what everybody believes, or the usual way, fails. (to 20 %)
- "name": the name, once, with a verb. (to 30 %)
- "whole": everything it is good for, on one picture, in the language of the concept. Name each thing, short. After this a stranger could tell a friend what the project does. (8 to 20 %)
- "part": the rule at work, one part and one number per scene. (to 65 %)
- "limits": what it does not do. One or two plain sentences, then on. Never the last thing before the end. (4 to 10 %, in the voice)
- "proof": the real thing. Real output, real code, real page, real data, large enough to read. (20 % or more; also set "proof": true on other scenes that show it)
- "return": the first picture again, changed by what happened. The name, one line that says what it is, the address. Nothing else.
"turn" is a second surprise, if there is one.

How it sounds: said across a table to a stranger. Five to seven words, fourteen at most. Concrete noun, plain verb. "This is the line for a small website." Not "Introducing smart queueing." Dry humour once, at the product's own expense. A sentence with a number or a large word (all, never, every, only, any, nothing, first, best, most) names its fact.

Leave room. Two thirds of the film at most is spoken. After something surprising: a second or two of nothing but the picture. Some sentences follow at once, others wait.

The words on screen never repeat the voice. They are a label, a unit, a quotation, an address. Eleven words at most. Most people watch without sound: read only the words on screen, in order. They have to say what is wrong today, what this is, and what it does.

{ "title": "…", "bpm": 96, "scenes": [ { "id": "ticket", "beats": 16, "job": "open",
  "sees": "What is in the picture, so that somebody else could draw it", "changes": "The one thing that changes",
  "says": [ { "at": 0.6, "text": "…", "fact": ["fact-id"], "say": "only if a name has to be spelled for the voice" } ],
  "words": [ { "text": "…", "from": 1, "to": 4, "at": "left", "role": "title", "wash": true } ],
  "cues": [ { "at": 1.2, "sound": "stamp", "loud": 1, "times": 3, "every": 0.4 } ] } ] }

All times (at, from, to) are seconds from the start of the scene, not beats. A beat is 60 / bpm seconds; use beats in fours.
"at" for words: left, right, top, bottom, centre, top-left, top-right, bottom-left, bottom-right. "role": display, title, line, small, number, code. "on": true if the words are meant to lie on a thing. "wash": true makes the picture soft behind the words; 1.4 is stronger, 0.6 is less.
A noise belongs to something that happens in the picture at that moment.
