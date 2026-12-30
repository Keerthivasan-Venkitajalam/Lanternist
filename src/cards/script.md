# Step 6 of 10. The script and the clock

One file holds the picture, the voice, the words on screen and the noises: `film/script.json`. 60 to 90 seconds.

Order of jobs:
- "open": a thing anybody can see. No product. (to 8 %)
- "break": what everybody believes, or the usual way, fails. (to 20 %)
- "name": the name, once, with a verb. (to 30 %)
- "whole": everything it is good for, on one picture, in the language of the concept. Name each thing, short. After this a stranger could tell a friend what the project does. (8 to 20 %)
- "part": the rule at work, one part and one number per scene. (to 65 %)
- What it does not do: one plain sentence of the voice, where it fits, with the id of the limit as its fact. Never a scene of its own: it stops the story, and every judge named it the worst fault.
- "proof": the real thing. If there are pictures of it, show those: its page, its window, its result. Otherwise real output or data, large enough to read. A line of code proves nothing to a stranger. (20 % or more; also set "proof": true on other scenes that show it)
- "return": the first picture again, changed by what happened. The name, large ("display"), with the logo of the project if it has one, one line that says what it is, the address. Nothing else. It has to look like the last page of something expensive.
"turn" is a second surprise, if there is one.

How it sounds: said across a table to a stranger. Five to seven words, fourteen at most. Concrete noun, plain verb. "This is the line for a small website." Not "Introducing smart queueing." Dry humour once, at the product's own expense. A sentence with a number or a large word (all, never, every, only, any, nothing, first, best, most) names its fact.

Leave room. Two thirds of the film at most is spoken. After something surprising: a second or two of nothing but the picture. Some sentences follow at once, others wait.

The words on screen never repeat the voice. They are a label, a unit, a quotation, an address. Eleven words at most. Most people watch without sound: read only the words on screen, in order. They have to say what is wrong today, what this is, and what it does, in plain words of three to seven a scene. Labels and code do not count. One headline a scene, large ("title" or "display"), in one place; small words scattered in corners look like slides.

The middle is where films die. After "whole", at most three scenes before the proof, and each goes deeper into the SAME case instead of opening a new subject. The cause of what broke at the beginning is told right there, not half a minute later.

One thread. Every scene after the first has "link", and it begins with "but" or "so": "but the slip says another number", "so it adds up every line itself". A scene that could stand anywhere goes out. The hero of the concept plays in every scene except the proof, and one more. New abilities are shown by what the SAME things do, not by a new prop: films that began with a strong picture and then turned into a list of props lost every comparison.

Last, read your words on screen in order, as somebody without sound, and write down what that person now knows: "silent".

{ "title": "…", "bpm": 96, "silent": "…", "scenes": [ { "id": "ticket", "beats": 16, "job": "open", "link": "but …" or "so …",
  "sees": "What is in the picture, so that somebody else could draw it", "changes": "The one thing that changes",
  "says": [ { "at": 0.6, "text": "…", "fact": ["fact-id"], "say": "only if a name has to be spelled for the voice" } ],
  "words": [ { "text": "…", "from": 1, "to": 4, "at": "left", "role": "title", "wash": true } ],
  "cues": [ { "at": 1.2, "sound": "stamp", "loud": 1, "times": 3, "every": 0.4 } ] } ] }

All times (at, from, to) are seconds from the start of the scene, not beats. A beat is 60 / bpm seconds; use beats in fours.
"at" for words: left, right, top, bottom, centre, top-left, top-right, bottom-left, bottom-right. "role": display, title, line, small, number, code. "on": true if the words are meant to lie on a thing. "wash": true makes the picture soft behind the words; 1.4 is stronger, 0.6 is less.
A noise belongs to something that happens in the picture at that moment.
