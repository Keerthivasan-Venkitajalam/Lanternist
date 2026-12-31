# Why this film looks the way it does

**The whole chat**, 83 seconds, 16:9. The product is Chat2PDF: github.com/Keerthivasan-Venkitajalam/chat2pdf

## The idea
A student who must hand in a long chat tonight gets the whole of it typeset, because the chat is asked for as words and set again instead of printed off the screen.

- the browser window: the chat page as the student sees it
- the printed sheet that begins mid-answer: printing the page can lose the start
- the long strip that comes out of the window: the conversation data the page itself uses
- pages cut from the strip between blocks: typesetting with page breaks that respect code
- the folder on the desk: the file in Downloads

The picture to remember: A long strip of the whole conversation pours out of the small window and falls into finished pages.
The rule for the eye: What is inside the window frame is only what printing gets; what is outside it is paper.
Where the comparison ends: A real chat is data, not paper.

## The rule it shows
It does not print or screenshot the page: it asks for the conversation itself and sets every message again as a document See `src/adapters/chatgpt/capture.ts:96`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Meera studies data science. |  |
| 0:02 | Her whole chat is due tonight, so it has to be complete. |  |
| 0:08 | So she thinks of printing it. |  |
| 0:10 | Some tools do just that, and long chats lose their start. | "Smaller tools print the page (and lose the start of long chats) or need extra permissions." (`ROADMAP.md`) |
| 0:17 | But Chat2PDF never photographs it. | "It typesets the conversation: real math, page breaks that respect code and images, bookmarks, a contents page, a tagged PDF." (`README.md`) |
| 0:22 | It asks for the conversation itself and sets every message again. | "Chat2PDF reads conversations through the same data the chat page uses, so long chats are never cut off by lazy loading." (`README.md`); "It typesets the conversation: real math, page breaks that respect code and images, bookmarks, a contents page, a tagged PDF." (`README.md`) |
| 0:32 | Its page breaks respect code and pictures. | "It typesets the conversation: real math, page breaks that respect code and images, bookmarks, a contents page, a tagged PDF." (`README.md`) |
| 0:35 | This is page one of her PDF. |  |
| 0:38 | It starts with her own question, and the formulas are real formulas. | "It typesets the conversation: real math, page breaks that respect code and images, bookmarks, a contents page, a tagged PDF." (`README.md`) |
| 0:45 | She picked PDF and pressed Export. |  |
| 0:49 | A pasted key would be hidden before any file is written. | "API keys, tokens, private keys and passwords pasted into a chat are replaced with `[hidden secret]` before the file is written (on by default)." (`README.md`) |
| 0:55 | Word, web page or Markdown work too. | "**Editable Word equations** (OMML), not images of formulas." (`README.md`) |
| 0:58 | Chats from six assistants, | "Export ChatGPT, Claude, Gemini, Perplexity, Grok and DeepSeek chats to typeset PDF, Word, web pages, Markdown, JSON and text, entirely on your device." (`package.json`) |
| 1:00 | with easier reading for dyslexia. | "**Reading comfort** for dyslexia, ADHD, low vision and visual stress, based on published guidance." (`README.md`) |
| 1:03 | Free, and it stays on her computer. | "Every format is free with no daily limit, there is no account, and no server sees your chats." (`README.md`) |
| 1:07 | The live sites are not tested, though. | "none has been run against the **live** site in this repository's tests." (`README.md`) |
| 1:10 | But 231 tests check the rest. | "**Unit and rendering tests (231):**" (`README.md`) |
| 1:19 | Keep the whole conversation. |  |

## What it does not do
- Its own tests never run against the live chat sites (`README.md`)
- Shared links are not supported (`README.md`)
- Four of the six sites are experimental (`README.md`)

## The look
A long narrow strip of white paper, the whole conversation printed on it, slightly curled at the end, with faint cut marks between messages
What is inside the window frame is all that printing gets; what is outside it is still paper
Materials: white printer paper that curls at its free end, a blue cloth desk at night, a thin glass window frame. Fonts: Bricolage Grotesque, Hanken Grotesk, JetBrains Mono. Music in D dorian, 96 beats a minute, played by felt, marimba, glass.

## The scenes
- 0:00 **tonight** (open): A blue cloth desk at night under one lamp. A glass-framed chat window stands on it, showing the end of a long answer about softmax. A paper strip hangs rolled behind the frame. The camera comes nearer to the window; a clock line says the work is due tonight.
- 0:07 **torn** (break): The same desk and window. A sheet slides out from under the glass frame and lies flat, large: it begins in the middle of an answer. Above its top edge a torn gap where the question should be. The sheet comes out, then its torn top edge shows that the beginning is gone.
- 0:17 **name** (name): The torn sheet is pushed aside. The window stays; the product name appears above the rolled strip. The torn sheet slides away and the name stands.
- 0:22 **pour** (turn): The long strip pours out of the small window across the desk, with all six messages printed on it, then it is cut between messages, never through a code block, and the pieces stand as finished pages. One strip becomes a stack of set pages.
- 0:35 **page** (proof): On the same desk a tablet shows page 1 of the real exported PDF, large: title, the question with coloured Python, the set formulas. The camera goes close to the title and then to the formula.
- 0:45 **popup** (part): The tablet shows the real popup of the extension, large, with PDF chosen and the blue Export PDF button. Beside it a strip of paper with one pasted key, which turns into the words [hidden secret]. The button is pressed; the key on the strip turns into [hidden secret].
- 0:55 **whole** (whole): On the same desk the same strip falls out as more paper of the same kind: a PDF page, the cream dyslexia page, a Word sheet with an editable formula, a web page; six assistant names on the head of the strip. Page after page of the same chat lands in a row.
- 1:07 **checked** (proof): The stack of set pages rests on the desk; small check marks go over the pages one after the other, and a card says 231 tests. Checks pass over the pages, then the number stands.
- 1:15 **end** (return): The first window on the desk, now with a neat stack of set pages in front of it. The name Chat2PDF, one line, the address. The pages come to rest beside the name.

## Ideas that lost
- The exported page is taken apart into title, code and formula, because each was set from the conversation itself, from six sites, free, with secrets hidden, out of a whole history.
- Chat2PDF is a paper mill where a chat goes in as loose words and comes out as sheets, because it sets the page from words and not from a picture.
- The chat is a till roll, because its end shows while the rest stays wound, and it is read from the core, not from what hangs out. It asks for the conversation itself and sets every message again as a document.
- A developer who sends a debugging chat to a colleague hands over no key, because every message is read as words and keys are replaced before the file is written.
- The Markdown of the export is the page seen from behind, because the same words that were asked for are set again in any form, from six sites, free, with secrets hidden, in comfort, from history, into Word.
- The product told as a silent film with title cards, because the chat speaks in turns and each turn gets set as a card.
- A field guide to the chat, because every kind of thing in an answer, code, formula, table, is recognised and set in its own way.
- The export is a canal lock, because it asks for the conversation itself and sets every message to one level: free of toll, secrets flags taken down, comfort water, a history marina, a Word crate.

## Weak places that are left
- checked: The check squares cover part of the title and say little.
- popup: The popup and the key slip are small in the last view.
- name: The roll hides half of the first message.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
