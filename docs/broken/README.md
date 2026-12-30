# lanternist: how it broke (30 Dec 2026)

Tested: `break/tool` (build of 13:24), real MCP stdio and command line, Windows 11, node 22, Chrome.
Line numbers are those of the source at about 13:42. It was being edited during the test; points marked (source changed) already look different there.
"Low memory" = 1 to 2 GB of commit left (caused partly by my own parallel browsers).

## Reproduced, worst first
1. status after a finished draft, low memory: 6 of 6 calls failed, two projects: `spawn UNKNOWN`, `ffmpeg: ... StartWithCreateProcess` (chocolatey shim), `get_buffer() failed`. The review can never begin.
   At least one failure came after measured-draft.json was written, so from flow.ts:1383, which starts about 20 ffmpeg at once; the others may be the three measuring runs before it. Take the pictures 2 at a time; retry a failed start in gauge.ts ffmpeg().
2. A shot that loops only later (`if (t > 3) for (;;);`): submit took 240 s, a parallel start waited 240 s too; then `The graphics card gave no picture at second 4.176. Fewer samples or fewer things may help.` Most clients have given up by then.
   browser.ts:277-287 waits 45 s and tries 5 times. A timeout is not a lost card: stop after one, 20 s, and say "loop".
3. Filming when ffmpeg cannot be started (not on PATH): the process dies with an uncaught `Error: spawn ffmpeg ENOENT`, job.json stays "working", and status says `Filming stopped without a word. Call render again: finished scenes are kept.` An agent repeats that for ever.
   render.ts:117 `ended` rejects while nobody waits for it. Add ff.on('error') and let filming() write "failed" with the reason.
4. start in a project whose own folder is called film/: takes it over without a word and overwrites its film/.gitignore (`secret-stuff` became `build/`). Its content is also hidden from scout (0 files).
   flow.ts:453, scout.ts:19. If film/ exists without state.json and is not empty, use another folder; never overwrite .gitignore.
5. No ffmpeg: start says nothing. The message comes at step 7, after six steps of work: `ffmpeg is not installed, or not on the PATH`.
   flow.ts start(): check ffmpeg, libx264, browser and free disk first.
6. job.json with a process id that now belongs to another program: render `It is filming already: filming desk, 30 %. Ask status.`, status waits its full time and says `Ask again.`, for ever.
   flow.ts:1248, 1348. Write a heartbeat time into job.json; older than 2 minutes is dead.
7. Chinese project: every fact refused, `The quotation is too short to prove anything`; whole.does `2 words. → 6 to 24`. "seen" (more than 7 words) and "because" (more than 3) use the same counter.
   words.ts:17. Count with Intl.Segmenter.
8. Tamil: 4 words are counted as 16: `16 words on screen. → At most 11`, `Give it 6.4 s`.
   words.ts:14 removes vowel signs. Add \p{M} to the kept characters.
9. data as JSON text: `Invalid input: expected record, received string at data`. Lists inside as text: `facts: expected array, received string`. (source changed for the first)
   mcp.ts:95. Parse text at the top and one level down.
10. data wrapped once more ({facts: {...}}, {data: {...}}) or fields beside project: seven lines `expected string, received undefined`, nothing says that they are in the wrong place.
   mcp.ts:95 / flow.ts take(). Unwrap a single known key; say which keys arrived.
11. state.json, script.json or an answer file saved with a BOM (Windows PowerShell 5 does that): `film/state.json is not valid JSON: Unexpected token`. All calls stop; the command line too.
   film.ts:89, main.ts submit. Strip \ufeff.
12. state.json empty or half written: start, next and submit all fail, `Unexpected end of JSON input`, and nothing says what to do.
   film.ts:96. Write to a second file and rename; keep the last good one and read that.
13. state.json `{}`, `[]`, `null`: `Cannot read properties of undefined (reading 'length')`.
   state.ts loadState: check the shape, say which file.
14. job.json half written: status and render both `Unterminated string in JSON at position 13`; render cannot repair it. The filming process rewrites it while status reads.
   flow.ts:1191, 1273. Rename when writing; unreadable = no job.
15. Two servers on one project, both answer the contest: one wins, the other gets `look.json also needs: aspect, fps, …`. The same for two parallel submits on one server.
   flow.ts take(): name the step that is current now, and that the answer was for an earlier one.
16. script.json edited by hand, `says` left out: `x.says is not iterable`; `{}`: `Cannot read properties of undefined (reading 'map')`.
   film.ts `get script`: run ScriptSchema there.
17. Look with "light": null: `Cannot read properties of null (reading 'from')`.
   flow.ts look step: a zod schema.
18. Look accepted with hero 5, medium "cartoon", scale 40, room.colour "green", finish "soft", materials [{}].
   The same schema.
19. Free disk 0.1 GB: `There are only 0.1 GB free on this disk. The draft fits`. The film folder grew to 85 MB; 61 MB were left.
   flow.ts:1210-1216. Refuse a draft under 0.5 GB.
20. Project folder is a file: `ENOTDIR: not a directory, scandir …`; film is a file: `EEXIST: file already exists, mkdir`.
   flow.ts:57. statSync().isDirectory(), and a sentence.
21. Paths that agents on Windows use: `/c/Users/…` → `is not there`; `file:///C:/…`, `"C:\…"` in quotes, `~/x` → `has to be the full path`; a space at the end → `is not there`.
   flow.ts:57. Trim, unquote, translate the four.
22. next, submit, status before start: `film/state.json is not there yet`. It does not say "call start".
   film.ts:91.
23. Large project (7,000 files): stopped at 6,020 in the order of the alphabet, the largest file zsrc/core.js was never seen, and nothing says so.
   scout.ts:77. Go through folders level by level; say that it stopped.
24. scout names service-account.json, settings.local.json, token.txt and config.yaml (with a password in it) as "Data and output" to read.
   scout.ts:31. Add token, service.?account, local.json, npmrc.
25. package.json description of 20,000 letters: the start answer has 23,113 characters.
   scout.ts tell(): cut about to 300.
26. One message over 10 MB closes the server without a word: `Connection closed` (11 and 30 MB; 5 MB is fine).
   mcp.ts:186. new StdioServerTransport with a larger maxBufferSize, or accept it.
27. Syntax error in a shot: `Error: shots/desk.mjs: Unexpected end of input`, no line.
   browser.ts load(): run `node --check` on the file for the line.
28. `wish: null` or `data: null`: `expected string, received null`.
   mcp.ts:77, 95. .nullish().
29. A finished draft that was deleted: raw ffmpeg text `Error opening input: No such file or directory`; job "done" without files: `Cannot read properties of undefined (reading '0')`.
   flow.ts status: missing file = "call render again".
30. package.json with a BOM: name and description are lost (the folder name is used).
   scout.ts read().

## Seen, cause not certain
- The first run without ffmpeg ended with the server gone (`Connection closed`) at the world step. A second identical run gave the clean message. Memory was nearly full.
- Single ffmpeg starts at the world step failed under low memory (3 times). No retry.
- Three world submits took 45 to 47 s and failed while several browsers ran. My log kept only the length of the answer (114 to 115 characters), which fits "Building film/world.mjs took longer than 45 seconds. Is there a loop that never ends ...". The world was the correct example.
- Once, low memory: "This computer has no voice that could be used (spawn UNKNOWN). The film goes on without on..." and the step moved on to review. One failed start decides that the film has no voice. voice.ts speak(): try again before giving up.

## Held
- order of steps, unknown fields, unknown tool, wrong scene id, path in a scene id, parallel calls, cancelled call, dead process id
- server killed while filming: the job went on, a new server found it, a second render did not start a second job
- project path with spaces, umlaut, %, #, ', Tamil and Chinese letters: worked up to the draft file (I skipped the shots gate by editing state.json, and picked the idea by hand); long path (396 letters): start only
- empty, no README, no code, odd names (../.., 300 letters, a number, null), C++, Meet, ding/dong.js
- shots: throw, no default export, missing asset, node import, wrong data-word, script in html, web picture, wrong selector: clear message, server lives. An endless loop from the first second: 45 s, clear message, next shot fine
- Tamil, Arabic, Hebrew, Hindi, Chinese, Japanese in a page shot: all drawn with fonts of this Windows (seen in the picture); not in the look's font, and elsewhere it depends on the computer. Paragraphs in Arabic start at the left. Solid scenes not tested
- LANTERNIST_BROWSER pointing nowhere, or at node.exe: falls back to Chrome. A computer with no browser could not be simulated
- draft files, 16:9 and 9:16: h264 High, yuv420p, bt709, 640x360 and 640x1138, 12 fps, aac 48 kHz stereo, 60.0 s
- sizes: tool list 4,567 characters; largest normal answer 15,488 characters (concepts), below 10,000 tokens; largest picture 188 KB as base64. The answer of status with the sheets of the draft never arrived, so it is not measured
- times: normal submit under 9 s, status 25.6 s in the tested build. The source now waits 45 s and then measures (10 s in one failed call), which comes close to 60 s

## Read only, not run
- memory hog in a shot; 50,000 files; disk really full
- read-only project folder and unreadable subfolders (scout.ts:78 has no try, so one forbidden folder should stop start). Changing permissions was blocked by the permission system.
- ffmpeg without libx264 (render.ts:143 would show ffmpeg's own words)
- the final film and its files; aspects 4:5, 1:1, 4:3; home folder and drive root; changed clock; no speech voice as such
- clients that cannot show pictures
- broken html: my test stopped earlier at a wrong data-word, so not tested; huge html; whether a blocked web font or web css is reported (the picture came, my log cut the answer)
- very short films; a full run of a film between 60 and 95 s
