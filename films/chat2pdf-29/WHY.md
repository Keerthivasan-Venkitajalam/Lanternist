# Why this film looks the way it does

**The Whole Chat**, 76 seconds, 16:9. The product is Chat2PDF: github.com/Keerthivasan-Venkitajalam/chat2pdf

## The idea
A student's chat takes the night train to become a document, and has to arrive whole: every one of its messages, its formula still a formula.

- A signal at red where the first carriages are missing from the train: Printing the page loses the start of a long chat that has not been loaded
- A customs barrier that only lets flat photographs through: A screenshot or printout is not a real document: no selectable text, no real math
- A ticket gate whose counter is stopped at three: The largest exporters cap free PDFs at three a day
- A closed toll tower that takes the parcel inside: The chat is sent to somebody else's server to be rendered

The picture it was planned around: A tall page standing on a platform at night, a barrier with a counter stopped at three in front of it
The rule for the eye: One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.
Where the comparison ends: Nothing really travels anywhere: the whole conversion happens on the person's own computer.

## The rule it shows
It does not print or screenshot the page: it reads the conversation through the same data the chat page uses and typesets it, so lazy loading cannot cut off the start of a long chat, and the cover says how many messages are in the file. See `src/adapters/chatgpt/capture.ts:32`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | A student asked ChatGPT to explain softmax and check some code. |  |
| 0:05 | The answer was good enough to keep. |  |
| 0:09 | A long chat loads in pieces. |  |
| 0:11 | So printing the page can lose the beginning, and the question goes with it. |  |
| 0:16 | This is Chat2PDF. | "Chat2PDF does not print the web page or take a screenshot. It typesets the conversation: real math, page breaks that respect code and images" (`README.md`) |
| 0:18 | A chat goes in and is typeset on your computer. | "Chat2PDF does not print the web page or take a screenshot. It typesets the conversation: real math, page breaks that respect code and images" (`README.md`) |
| 0:21 | A real document comes out. |  |
| 0:25 | It does not photograph the screen. | "Chat2PDF does not print the web page or take a screenshot. It typesets the conversation: real math, page breaks that respect code and images" (`README.md`) |
| 0:27 | It asks for the same data the chat page uses, and finds what was not loaded. | "Chat2PDF reads conversations through the same data the chat page uses, so long chats are never cut off by lazy loading." (`README.md`) |
| 0:33 | The question goes back where it was. |  |
| 0:35 | The cover counts the messages, so you can tell it is complete. | "The cover says "All 24 messages"" (`README.md`) |
| 0:41 | Here is that chat as a PDF. |  |
| 0:43 | The formula is set as mathematics, not left as symbols and slashes. | "Chat2PDF does not print the web page or take a screenshot. It typesets the conversation: real math, page breaks that respect code and images" (`README.md`) |
| 0:48 | The table still says where the simple code breaks. |  |
| 0:51 | Behind it stand two hundred and thirty-one tests. | "**Unit and rendering tests (231):**" (`README.md`) |
| 0:55 | It writes more than PDFs. | "chats to typeset PDF, Word, web pages, Markdown, JSON and text, entirely on your device." (`package.json`) |
| 0:57 | Word, web pages and Markdown too. | "chats to typeset PDF, Word, web pages, Markdown, JSON and text, entirely on your device." (`package.json`) |
| 1:00 | It reads ChatGPT, Claude, Gemini, Perplexity, Grok and DeepSeek. | "Export **ChatGPT, Claude, Gemini, Perplexity, Grok and DeepSeek** conversations" (`README.md`) |
| 1:08 | Open a chat, click the icon, and press Export. |  |

## What it does not do
- The adapters are tested against fixtures, not against the live sites (`README.md`)
- Shared links are not supported (`README.md`)
- HTML and React artifacts are shown as source (`README.md`)

## The look
the student's chat with ChatGPT about softmax, on its way
A tall page standing on a platform at night, a barrier with a counter stopped at three in front of it
Materials: printing ink, paper. Fonts: Big Shoulders, Jost, Courier Prime. Music in A minor, 116 beats a minute, played by reed, marimba, pluck, rhodes, glass, organ, flute.

## The scenes
- 0:00 **open** (open): A luggage cart under a lamp; QUESTION, FORMULAS, CODE fall onto it one after the other A luggage cart
- 0:08 **lost** (break): A wall whose planks are real lines, and one is missing: what it should hold runs out ONE THING WITH A FAULT IN IT, SEEN
- 0:16 **name** (name): A stamp as tall as a tower against the sun, on it "TYPESET": a rubber stamp. It comes down at the second sentence and leaves the words One thing as tall as a tower, and something happens to it at sentence 2
- 0:24 **read** (turn): A wall whose planks are real lines, and one is missing: a light goes down the lines and stops at the fault ONE THING WITH A FAULT IN IT, SEEN
- 0:33 **whole-again** (part): A wall whose planks are real lines, and one is missing: the right line slides in and it holds ONE THING WITH A FAULT IN IT, SEEN
- 0:40 **real** (proof): The real program at work behind the brass counter: pdf-1.jpg, fraction@12x.png, narrow-table@6x.png, popup.jpg The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences
- 0:55 **all** (whole): It travels through open country past the signs PDF, WORD, WEB PAGE Along with it, out in the open; 0 to 3 signs come up and go by
- 1:07 **end** (return): It leaves along its way into the sun under fireworks, and the name stands large above it The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A chat is cargo that other exporters ship abroad to be printed; this one is typeset on the quay it starts from.
- A long chat climbs a pass where the lower half of the road vanishes in cloud behind it, and only the whole road counts.

## Weak places that are left
- read: The light running over the planks cannot be seen in the sheets.
- name: A stamp and two small figures say little about the product.
- lost: The missing plank reads as an empty orange frame rather than a gap.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
