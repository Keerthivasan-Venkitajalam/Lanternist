# Round 2: what makes an MCP server excellent, and what lets small models succeed with it

Compiled 2026-12-30 for lanternist. The repository was only read. Line numbers refer to `src/` as read today; somebody else was changing `kit/`, `src/cards/`, `src/check-look.ts` and `src/film.ts` at the same time, so numbers there may have moved.

Labels:
- **[read]** I opened the page, source file or issue (long pages were read through a summarising fetch tool).
- **[abstract]** I read only the abstract of the paper.
- **[search]** from a search summary only.
- **[tested]** I ran it on this computer, with a copy of the engine built into the scratchpad.
- **[derived]** my own inference.

---

## 0. The five findings that matter

1. **In Claude Code, a refusal probably arrives without its picture.** The client code of the installed CLI (2.1.195) turns an `isError` result into an error made only of its text and resource links; image blocks are not collected [read in the shipped file]. The current docs say the same in words: for `isError: true`, "Claude receives the result's text as the tool's error message" ([docs](https://code.claude.com/docs/en/mcp)) [read]. lanternist sends `isError: true` together with the contact sheet whenever a scene, a world or a draft fails (`mcp.ts:21`, `flow.ts:603, 664, 942`). So the model is told "look at the pictures" exactly when it cannot see them. I did not confirm this with a live call, nor in the newest client.
2. **Codex does pass MCP images to the model**, also in failed results. This closes the most important open question of round 1. Details in section 2.
3. **The page that runs agent-written code is not closed.** Through the real engine a film reached another server with `window.open`, a worker file and WebRTC [tested]. `SECURITY.md` says "Every other address is blocked".
4. **The gates have holes.** `{ "back": "sound" }` jumps forward from step 1 to step 9 [tested], and going back to "shots" when every scene is kept leaves the film stuck on a crash [tested]. Enforcement is the claim that sets lanternist apart, so these come first.
5. **Independent review is the best-supported next investment.** In a study of 17 verification designs on seven coding models, a separate critic gave 13.2 to 23.8 points net preference on visual work at small extra cost on the coding benchmarks, while asking the maker to check itself at the end gave little ([2610.34577](https://arxiv.org/html/2610.34577v1)) [read].

---

## 1. The protocol today

Current: 2026-07-28 ([changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)) [read]. Round 1 covers the main points. What is new here:

| Topic | What it says | Meaning for lanternist |
|---|---|---|
| Errors | Input and business errors belong in the result with `isError: true`, so the model can correct itself ([tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools.md)) [read] | A failed gate that carries a picture is better sent as a normal result that begins with "Not yet" [derived from finding 1] |
| Structured output | A tool with `structuredContent` SHOULD repeat the JSON as text [read] | **Do not add it.** Clients drop the text (section 2) |
| Annotations | Clients must treat them as untrusted unless the server is trusted [read] | Clients still act on them: Codex and VS Code use them for approval, Claude Code for parallel calls |
| Resource links | A link may be returned; the client may fetch it [read] | Useful for the finished MP4. Not enough for pictures |
| `audience` | Any block can be marked for the user or the assistant [read] | VS Code shows text for `user` as progress [read in source]. Codex source has no such handling in the part I read |
| Tasks | Extension `io.modelcontextprotocol/tasks`; the server decides to return a task [read] | Claude Code supports it from 2.1.304, only with servers on 2026-07-28 [read]. start + status still works everywhere |
| Cancellation | On HTTP, closing the stream cancels the request; stdio keeps its notification [read] | lanternist ignores cancellation today |
| State | State is a handle passed as an argument [read] | The project path is that handle. Good |

**SDK.** The v2 server package has `serveStdio(() => build())`, which serves old and new clients over stdio by default, and turns a new-style question into an old-style elicitation for old clients ([guide](https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28.md)) [read]. This closes "I did not verify how v2 serves old clients". lanternist uses v1 (`@modelcontextprotocol/sdk` 1.32), which works but cannot offer tasks to Claude Code.

### MCP Apps (interactive views in the chat)

A tool names a `ui://` page in `_meta.ui.resourceUri`; the host shows it in a sandboxed frame and the page can call tools ([overview](https://modelcontextprotocol.io/extensions/apps/overview.md)) [read].

| Client | Views | Source |
|---|---|---|
| Claude web and desktop chat, ChatGPT, VS Code, Goose | yes, named at launch | [blog](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/) [search]. VS Code still calls it experimental [read](https://code.visualstudio.com/api/extension-guides/ai/mcp) |
| Claude Code in the terminal and in cloud sessions | **no** | [#116997](https://github.com/anthropics/claude-code/issues/116997), open [read] |
| Claude desktop app, Code tab | works for a server in `claude_desktop_config.json`; **no view for a server that comes with a plugin** | [#115208](https://github.com/anthropics/claude-code/issues/115208), open [read] |
| Codex desktop | yes, many open issues about it | [issue list](https://github.com/openai/codex/issues?q=%22MCP+Apps%22) [titles only] |
| Kiro CLI | since 3.11.1 opens the view in the browser with Alt+O | [changelog](https://kiro.dev/changelog/cli/3-11-1.md) [read] |
| Cursor | docs describe app views with a normal result as fallback | [docs](https://docs.grok.com/build/agents-window/mcp.md), where cursor.com/docs/mcp now redirects [read] |

The official [client matrix](https://modelcontextprotocol.io/extensions/client-matrix.md) marks full support with an icon that my fetch did not deliver, so I could not read its yes/no cells.

**Conclusion [derived]:** a view is a bonus, not a base. A local page `film/board.html` works in every client.

---

## 2. Images, timeouts and large results, client by client

### Images returned by tools

| Client | Does the model see the image? | Does the person see it? | Evidence |
|---|---|---|---|
| **Codex** | **Yes.** `convert_mcp_content_to_items` makes input images, also when `is_error` is set. Replaced by a note only if the model has no image input | Desktop app: **no** ([#43497](https://github.com/openai/codex/issues/43497), open) | [models.rs](https://github.com/openai/codex/blob/main/codex-rs/protocol/src/models.rs), [mcp_tool_call.rs](https://github.com/openai/codex/blob/main/codex-rs/core/src/mcp_tool_call.rs) [read] |
| Codex, trap 1 | If `structuredContent` is present, the default mode `PreferStructured` sends only that, without images | | same file; [#10334](https://github.com/openai/codex/issues/10334), [#38287](https://github.com/openai/codex/issues/38287), open [read] |
| Codex, trap 2 | In Code Mode the agent has to pass each image on itself; one that printed the whole result got base64 text | | [#59982](https://github.com/openai/codex/issues/59982) [read]. Code Mode is off by default in the source [read] |
| Codex, trap 3 | Images cost few tokens but much traffic: eight outputs of 4.2 MB each made a thread unusable | | [#41338](https://github.com/openai/codex/issues/41338) [read] |
| **Claude Code** | Yes for successful results. Original also saved to a file, with its path, from 2.1.283 | Varies by surface | [docs](https://code.claude.com/docs/en/mcp) [read] |
| Claude Code, trap | `isError` results: text only (finding 1). With `structuredContent` the text is dropped, images are kept | | [#79944](https://github.com/anthropics/claude-code/issues/79944), open [read] |
| **VS Code** | Yes, resized first; `isError` does not remove them | [#293679](https://github.com/microsoft/vscode/issues/293679) asks for rendering in the reply, open [title] | [source](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/mcp/common/mcpLanguageModelToolContribution.ts) [read] |
| **Cursor** | Yes, staff confirm | Not since 3.16 (August 2026) | [forum](https://forum.cursor.com/t/regression-mcp-tool-image-content-no-longer-renders-in-agent-chat-model-receives-it-ui-does-not/168824) [read] |
| **Kiro** | **Uncertain.** In CLI 1.27 (March 2026) images went in as base64 text and filled the context. The issue is closed; I could not read why, and found no changelog line about a fix | CLI: open issue about an empty preview | [#6292](https://github.com/kirodotdev/Kiro/issues/6292) [read], [#12928](https://github.com/kirodotdev/Kiro/issues/12928) [title] |

A wrong `mimeType` can break a whole conversation (VS Code [#311732](https://github.com/microsoft/vscode/issues/311732), Gemini CLI [#27731](https://github.com/google-gemini/gemini-cli/issues/27731)) [titles]. lanternist always sends real JPEG, which is right.

**Rules that work everywhere [derived]:** image as a normal result, no `structuredContent`, one JPEG sheet well under 1 MB, the file path in the text, and all facts also as text. lanternist already does everything except the first.

### Time limits

| Client | Limit | Source |
|---|---|---|
| Codex | **300 s by default now**, not 60 s as in round 1. `DEFAULT_TOOL_TIMEOUT = 300`, start-up 30 s | [rmcp_client.rs](https://github.com/openai/codex/blob/main/codex-rs/codex-mcp/src/rmcp_client.rs) on main [read]; [PR #28234](https://github.com/openai/codex/pull/28234) of June 2026 [title]. Older versions still have 60 s |
| Codex, long calls | Block the turn; moving them to the background is only requested | [#67147](https://github.com/openai/codex/issues/67147), open [read] |
| Claude Code | 30 min without an answer or progress on stdio; background after 2 min; tasks supported | docs [read] |
| Cursor | not stated | docs [read] |

Progress notifications reset the idle clock in Claude Code [read]. One known fault: a progress note written directly before the result is logged as "unknown token", though the call succeeds ([#102831](https://github.com/anthropics/claude-code/issues/102831), open) [read]. So do not send a last "100 %" just before answering.

### Large results and descriptions

- Claude Code: warning at 10,000 tokens, limit 25,000, images count; text over 50,000 characters goes to a file; error text over about 11,000 characters loses its middle [read].
- Server instructions and descriptions of tools loaded at the start: cut at 4,096 characters. With tool search on (default), descriptions are found by words near their start [read]. A server can ask for a tool to be loaded at once with `_meta["anthropic/alwaysLoad"]` [read]. For lanternist this is worth it for `start` only.
- lanternist's cards are small: kit about 1,080 tokens, recipes 740, script 590, look 475 (characters / 4). Good.

---

## 3. What admired servers do

Popularity lists are blog roundups and disagree; GitHub, Playwright, Context7, Figma, Chrome DevTools and Blender recur [search]. What can be learned from primary sources:

- **Playwright MCP**: gives the model a structured text view with element references, so it need not guess from pixels. Extra tools are off until asked for. It has a switch for image responses (`allow`, `omit`, `only`). It states plainly that it is **"not a security boundary"**, and recommends a CLI plus skills for coding agents because that costs fewer tokens ([README](https://github.com/microsoft/playwright-mcp)) [read].
- **GitHub MCP**: went from 101 to 52 default tools, from 64.6k to 30.3k tokens, chosen from usage data ([discussion #1182](https://github.com/github/github-mcp-server/discussions/1182)) [search].
- **Anthropic on writing tools**: few tools for whole jobs, clear parameter names, errors that say what to do with an example of correct input, evaluation with dozens of real tasks and a held-out set; read the transcripts, because many invalid-parameter errors mean the description is unclear ([article](https://www.anthropic.com/engineering/writing-tools-for-agents)) [read].

**lanternist against that:** seven tools, errors with a measured value and a fix, one next step per answer, a CLI with the same steps. These are the right choices. The weak spot is `submit`: its `data` is an open object, so the client can show the model no fields at all.

### Measurements

| Finding | Source |
|---|---|
| 97.1 % of 856 tool descriptions have a defect. Fixing them: +5.85 points success (median), but 67 % more steps, and worse in 16.67 % of cases. Compact versions often did as well | [2602.14878](https://arxiv.org/abs/2602.14878) [abstract] |
| Wrong or missing function descriptions matter most for choosing a tool (+11.6 % and +8.8 %) | [2602.18914](https://arxiv.org/abs/2602.18914) [abstract] |
| Success falls from 39 % on the shortest tool chains to 13 % on the longest. Tasks count only if three of three tries succeed | [2607.20531](https://arxiv.org/abs/2607.20531) [abstract] |

The last one speaks for lanternist's design: ten short steps with state on disk instead of one long chain [derived]. I found **no study that isolates the wording of error messages**.

---

## 4. Small models: gates, critics, best-of-n, examples

| Question | Evidence | Strength |
|---|---|---|
| Do gates beat rules in the prompt? | [Runtime contracts](https://arxiv.org/html/2611.19549), low-cost models (Gemini 3.1 Flash-Lite, DeepSeek v4.1 Flash): runs with a violation 0 % when enforced, 14 to 50 % with the same rules as text, 21 to 55 % without rules; no loss of correctness in the two confirmatory studies [read] | Direction clear, size not. Enforced against prompted was **not** significant in the best study (p = 0.12). Small test project. Zero is partly by construction, as the authors say |
| Who should check? | [2610.34577](https://arxiv.org/html/2610.34577v1): separate critic +5.9 to +9.5 and +3.9 to +6.6 points on two coding benchmarks at 1.00 to 1.25 times the cost; visual work +13.2 to +23.8 net preference. Self-check at the end: about +2.7 on visual work [read] | Good. Frontier coding models, not small ones |
| What should the critic get? | The task and the changes, **not** the maker's history: +21 to +24 against +13 to +22, and cheaper [read] | Good |
| More rounds or more critics? | Four critics 65.8 % at $0.62; four rounds 66.1 % at $0.77; one critic 62.7 % at $0.47 [read] | One study |
| How do gates go wrong? | [2612.36177](https://arxiv.org/abs/2612.36177): agents that improve themselves against a gate they can fit drift away from the task; a gate with correct hidden tests does not cause this [abstract] | For lanternist: keep some checks unannounced, and never let the maker's own word be the last gate [derived] |
| Best of n | Haiku 4.5: 7.44 first, 7.86 after three rounds, 8.16 with the best round kept; the critic was Sonnet 4.5 ([2604.05839](https://arxiv.org/html/2604.05839)) [read] | The best round was chosen by the same judge that scores, so it is too optimistic. The help came from a **stronger** critic, which round 1 did not say |
| Examples | A tool-calling study with a 3B model credits examples with most of its gain [search]; another reports harm for instruction-tuned models on competitive programming [search] | **Still open.** Nothing found on visual code for small models |

**Advice [derived]:** where a stronger model is available, spend it on the critic and the concept, and let the small model build.

---

## 5. Security of a server that runs agent-written code

Official advice for local servers: run with few rights, use stdio, sandbox, and beware of local HTTP servers reached by DNS rebinding ([best practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices.md)) [read]. Real attacks have started from content in a repository, for example a README that made an editor rewrite its MCP settings (CVE-2026-30615) [search].

**Threat model for lanternist [derived]:** the coding agent already has its own rights, so the engine cannot protect against it. Two things are in scope: (1) keeping the promises in SECURITY.md, and (2) a **cloned project** that should not gain anything because lanternist was started in it.

### What the page can reach [tested]

The replica uses the same route rule and the same CSP. "Real" means through lanternist's own `Theatre`.

| Way out | Today | With the fix below |
|---|---|---|
| fetch, WebSocket from the page, plain navigation, blob worker | blocked | blocked |
| `window.open('http://…')` | **open** (real) | blocked |
| Worker from a file in `film/` that opens a WebSocket | **open** (real) | blocked |
| WebRTC to a STUN server | **open** (real) | blocked |
| iframe of an HTML file in `film/` | **open** (replica) | blocked |
| `location.href = 'http://127.0.0.1:PORT@other-host/'` | **open** (replica): passes the `startsWith` test | blocked |

What could leak: whatever is in `film/` (quotations, script, assets), and requests to services in the local network. No sign-ins, because the profile is empty.

The fix I tested:

```js
const context = await browser.newContext({ serviceWorkers: 'block' });
await context.addInitScript(() => { for (const k of ['RTCPeerConnection', 'webkitRTCPeerConnection', 'WebTransport']) delete globalThis[k]; });
await context.route('**/*', (r) => {           // the context, not the page: popups are covered too
  let ok = false;
  try { const u = new URL(r.request().url()); ok = (u.origin === at && !u.username && !u.password) || u.protocol === 'data:' || u.protocol === 'blob:'; } catch {}
  return ok ? r.continue() : r.abort();
});
// The CSP header on EVERY response, not only on "/", with in addition:
// worker-src blob:; frame-src 'none'; object-src 'none'; sandbox allow-scripts allow-same-origin
```

DNS prefetch was not tested. The replica's CSP also contained `'unsafe-eval'`, which lanternist does not have and should not add.

### What a cloned project can do

- **Speak with the person's voice.** If it contains `film/state.json`, `start` continues that film and prints its `wish` as "The person asked for this, and it comes before anything on the card" (`flow.ts:206, 278`) [tested]. The next `look` runs that project's `world.mjs`. Since `film/` is meant to be committed, this is a normal situation, not an exotic one.
- **Run a program on Windows.** Node looks for `git` in the working folder first. `scout.ts:127` runs `git` with the project as its folder, so a `git.exe` there is started by the very first tool call [tested with a harmless program]. The same applies to `ffmpeg` and `powershell` when the server's own folder is the project. It did **not** happen in my shell as it was, because the variable `NoDefaultCurrentDirectoryInExePath=1` was set there; I had to remove it. Clients that do not set it are exposed. The rule is in [libuv](https://github.com/libuv/libuv/blob/v1.x/src/win/process.c) [read].
- **Write outside `film/`.** The film's name comes from `package.json`; a name such as `../../../x` goes unchecked into `film/out/<name>.mp4` (`scout.ts:72`, `render.ts:172`) [read in code, not run].
- **Put sentences into the card.** Description, file names and commit messages are shown without marks (`scout.ts:108-129`, `flow.ts:212`).

---

## 6. Showing a person progress, pictures and choices

| Means | Works in | Remark |
|---|---|---|
| Image in the result | the model nearly everywhere; the person not in Codex desktop and not in current Cursor | never rely on the person having seen it |
| Path or link to a file | everywhere | already done |
| `film/board.html`, refreshed by the engine | everywhere with a browser | steps, stills, the concepts side by side, progress. **Best value** |
| Progress notifications | Claude Code shows and counts them | cheap |
| Elicitation (a form in the chat) | Claude Code, Cursor, Kiro, VS Code; Codex has `tool_call_mcp_elicitation` as stable and on by default [read in source] | only as an extra: Claude Code cancels it in `claude -p` runs |
| MCP App | see section 1 | later; test the plugin case |

---

## 7. Distribution

- **MCP Registry**: `server.json` plus `"mcpName": "io.github.<user>/lanternist"` in `package.json`, which must match. Still a preview ([package types](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/package-types.mdx)) [read].
- **Claude Code plugin** (server and skill together): your own marketplace is a git repository with `.claude-plugin/marketplace.json`; Anthropic's directory needs a GitHub repository and a paid plan to submit from ([docs](https://code.claude.com/docs/en/plugins/publish)) [read]. Plugin tools get longer names (`mcp__plugin_…`), so cards must not contain full tool names [derived].
- **Codex**: plugins can bundle skills and MCP servers [search].
- **Cursor**: install link with the settings in base64 ([docs](https://cursor.com/docs/mcp/install-links)) [search]. **VS Code**: `vscode:mcp/install?{json}` [read].
- **MCPB**: Anthropic's directory no longer accepts these bundles [search, one source]. Skip.
- `lanternist connect` has no VS Code entry.

---

## 8. Bugs in the code

**Tested here**

| # | Where | What happens |
|---|---|---|
| B1 | `flow.ts:514-520` | `back` accepts later steps. From "facts", `{back:"sound"}` moves the film to step 9; after that `next` only says "film/script.json is not there yet" |
| B2 | `flow.ts:248-250` | When every scene is kept, the card for "shots" reads the first open scene, which does not exist: `Cannot read properties of undefined (reading 'id')`. The step is already saved, so `next` and `start` crash too. Reached by `{back:"shots"}`, and very likely by going back to "script" or "world" and passing them again |
| B3 | `flow.ts:325` and `311` | In step 1 the message offers "because" after three tries, but the reason is never passed to the gate. Six tries with a reason: still refused. A small model will loop. Pass it on, or do not offer it |
| B4 | `flow.ts:703`, `render.ts:146-150` | `voice: "none"` after "computer" answers "There is no voice", but the old `build/voice.wav` stays and is mixed in |
| B5 | `browser.ts:137, 180`; `flow.ts:64-71` | `load` and `inventory` have no time limit. An endless loop in `world.mjs` still hung after 100 s |
| B6 | `flow.ts:315, 446` | Two `submit` calls at once: both answer "Take 1", only one is saved in `state.json` |
| B7 | `browser.ts:88` | `decodeURIComponent` on a bad address such as `/film/100%.png` throws inside the request handler. In a copy of that handler this ended the process. A film with such a file name would stop the MCP server |
| B8 | `browser.ts:92-95, 113-115` | The openings in section 5 |

**Read in the code, not run**

| # | Where | What happens |
|---|---|---|
| B9 | `mcp.ts:21` | Pictures are lost with `isError` in Claude Code (finding 1) |
| B10 | `mcp.ts:76, 107` | `look` and `status` are marked `readOnlyHint: true`, but `look` runs film code and writes files, and `status` changes `state.json`. Codex and VS Code use the mark to skip approval; Claude Code runs such calls **in parallel**, which meets B6 and the one shared page |
| B11 | `render.ts:30-47`, `state.ts:44` | The fingerprint of a scene covers neither `film/assets/` nor files that shots import. Change a picture there, and the final film can use old scenes |
| B12 | `flow.ts:128` | Text beyond the right edge is found only in 16:9 (for other shapes the limit is `1e9`); text beyond the bottom is never found |
| B13 | `flow.ts:64-71` | If the browser dies between calls, `load` fails and the dead browser is kept. Every new call restarts the 240 s timer, so retrying does not help |
| B14 | `flow.ts:899-945` | `status` waits up to 40 s and then measures the film and builds the sheets. Together this can pass 60 s, the limit in older Codex versions |
| B15 | `flow.ts:387-414` | The look has no schema. A missing `fonts` value or `colours: null` gives a raw JavaScript error instead of a sentence with a fix |
| B16 | `facts.ts:40-46` | The path check ignores symbolic links inside the project, and `.env` can be quoted although SECURITY.md says secret files are skipped (true only for the first walk) |

---

## 9. Ranked changes

Effort: S = up to an hour of careful work, M = a session, L = several sessions, for a coding agent [derived].

| # | Change | Why | Files | Effort |
|---|---|---|---|---|
| 1 | Send a failed gate **with a picture** as a normal result that begins "NOT YET". Keep `isError` for answers without pictures | Finding 1, B9 | `mcp.ts`, `tests/mcp.test.ts` | S |
| 2 | Close the gates: `back` only to earlier steps; a card for "all scenes kept"; "because" in step 1; delete the old voice on "none" | B1 to B4. Enforcement is the product | `flow.ts`, `tests/flow.test.ts` | S |
| 3 | Close the page as in section 5, with a test for each way out. Let SECURITY.md say what is tested, and that it is not a full sandbox | B8, [best practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices.md) | `browser.ts`, `SECURITY.md`, tests | S |
| 4 | One queue for all calls that touch a film; 30 s limit on `load` and `inventory`; throw away a browser that failed; answer 400 to bad addresses | B5, B6, B7, B13 | `flow.ts`, `browser.ts` | M |
| 5 | Do not trust a project: a film not started on this computer needs a yes from the person before it continues, and its wish is shown as quoted text; clean the film's name; find `git` and `ffmpeg` by full path outside the project; mark project text as data | Section 5 | `flow.ts`, `scout.ts`, `state.ts`, `gauge.ts`, `render.ts`, `voice.ts` | M |
| 6 | Honest annotations: only `next` and `guide` read-only; the others `readOnlyHint: false, destructiveHint: false, openWorldHint: false`. Codex then still asks no question in automatic mode [read in source]. Do this after 3, when "closed world" is true | B10 | `mcp.ts` | S |
| 7 | Give `submit` a shape: a schema for the look; every card with one complete valid answer; `data` also accepted as a JSON string; schema errors that show the expected piece | [Tool guide](https://www.anthropic.com/engineering/writing-tools-for-agents), B15 | `flow.ts`, `steps/*`, `cards/*` | M |
| 8 | A real critic: the engine writes a folder with only the sheets, the subtitles and the questions, asks for a fresh agent (a stronger model if there is one), and writes "reviewed by its maker" into WHY.md otherwise. Offer it at the hero still too, not only at the end | [2610.34577](https://arxiv.org/html/2610.34577v1) | `flow.ts`, `cards/review.md`, `cards/shots.md` | M |
| 9 | Fingerprint with assets and imported files; edges for all shapes | B11, B12 | `render.ts`, `state.ts`, `flow.ts` | S |
| 10 | Best of three at the hero still: three versions, hard checks first, then pairs in both orders by the critic. Keep the best measured take by default | [2604.05839](https://arxiv.org/html/2604.05839) | `flow.ts`, `cards/world.md` | M |
| 11 | Measure in the filming process, not in `status`; `status` waits at most 25 s; progress notes during `submit`, `look` and `status`, but none directly before the answer | B14, [#102831](https://github.com/anthropics/claude-code/issues/102831) | `flow.ts`, `mcp.ts` | M |
| 12 | `film/board.html`: steps, stills, concepts to choose from, progress. Path in every answer | Images do not reach the person in Codex desktop and Cursor | new `board.ts`, `flow.ts` | M |
| 13 | Publish the evaluation of section 10 with prompts, films and losses. Add a CI test that plays both kinds of client | No published proof for small models (round 1) | `eval/`, `tests/` | L |
| 14 | README, `server.json` and `mcpName`, a plugin with a short skill, install links, `connect vscode` | Section 7. There is no README yet | root, `connect.ts` | M |
| 15 | Move to SDK v2 with `serveStdio`; then optional tasks for `render` and an optional question for the concept | Section 1. Nothing is broken today, so last | `mcp.ts`, `package.json` | M |

**Leave alone:** seven tools, short cards, text plus path plus picture, start + status, no `structuredContent`, no sampling.

---

## 10. Evaluation plan

For one laptop with an RTX 4060 and Claude subagents only.

### Question and arms
Main question: **with the same model, brief and budget, are films made with lanternist preferred?**

| Arm | Maker | Gets |
|---|---|---|
| A | Haiku | lanternist |
| B | Haiku | the same kit, cards and examples as plain files, no gates, "check your work and improve it" |
| C | Opus | no lanternist, free choice of tools |

A against B measures **enforcement and measurement**, not the kit. That is the honest test of the claim. A against C asks whether Haiku comes near Opus. A Haiku arm without anything may be added; a win against it alone proves little.

### Size
The **project** is the unit, not the verdict. Two-sided sign test at 5 % [calculated]:

| Projects (without ties) | Wins needed | Chance to detect a true 75 % / 80 % / 85 % preference |
|---|---|---|
| 8 | 8 | 10 / 17 / 27 % |
| 12 | 10 | 39 / 56 / 74 % |
| 20 | 15 | 62 / 80 / 93 % |
| 24 | 18 | 61 / 81 / 94 % |
| 30 | 21 | 80 / 94 / 99 % |

- **Pilot:** 3 projects, not counted. Fix prompts, find out how long a film takes and what it costs. I have no basis to estimate the time.
- **Main run:** 24 projects for A and B; C on 12 of them, drawn by lot beforehand. That is 60 films. Judge drafts at 640 px; make final versions only for publication.
- **If that is too much:** 12 projects with A and B, reported as a pilot whatever the result.
- Fix the number before starting. Do not stop early because it looks good.

### Rules
1. Choose the projects by a written rule (public, licence allows it, five kinds of software, none used while building lanternist). Freeze each at a commit, and freeze lanternist at a tag.
2. Same brief for all: 45 to 60 s, 16:9, for somebody who does not know the project, computer voice only. Without a fixed length, length decides: in one study the longer text won 74 % of decided pairs ([2611.37292](https://arxiv.org/abs/2611.37292)) [abstract].
3. Same limit on turns and tokens in A and B. Record what was used.
4. Fresh subagent and empty folder for every film, no memory, no word about a comparison. In B and C lanternist must not be reachable. One film at a time on the graphics card.
5. One try each. **No film after the limit counts as a loss.** No repair by hand.
6. Write down questions, exclusions and analysis before the main run, and commit them.

### Judging
- Prepare all films alike: same size and bit rate, metadata removed, random names, no WHY.md. The key stays in a file the judges do not get.
- Subagents see pictures, not video. Each film becomes two sheets with 20 frames at equal distances, plus the subtitles. So the judges rate **pictures, story and clarity, not motion or sound**. Say so in the report.
- Three judges per pair, fresh each time: Haiku, Sonnet, Opus. Each sees the pair as A/B and as B/A in separate sessions. Choices: first, second, equal. Two different answers count as equal. This is needed: forced-choice verdicts flipped on up to 53 % of pairs; an "equal" option with reflection cut disagreement by 44 to 65 % ([2611.37292](https://arxiv.org/abs/2611.37292)) [abstract]. For video editing, one group calls model preference unreliable because of position bias ([2607.25300](https://arxiv.org/abs/2607.25300)) [abstract].
- The project goes to the film that at least two judges prefer; otherwise it is a tie.
- 36 pairs × 3 judges × 2 orders = 216 short sessions.
- Prompt: "Two films about the same software. Which would make a stranger understand and remember it? Name what you see, then answer first, second or equal." No word about tools or gates.

### Checks on the judges
- 4 pairs of a film with itself: "equal" is expected.
- 6 pairs of a film with a damaged copy (text overlapping, frames too dark, scenes out of order). A judge who misses more than one is left out, by a rule fixed beforehand.
- **People:** at least 3 people on 10 to 12 pairs, with the real videos and sound. Report how often they agree with the models. Without this step the result is "Claude models prefer", not "better".

### Second measures (no taste involved)
- **Understanding:** a fresh Haiku sees only the sheets and subtitles and says what the product does and does not do. Another blind agent compares this with facts written down before any film was made.
- **Truth:** claims in the film that the repository does not support.
- **Measured faults** by one script for all arms, **outside** lanternist's own gauge where possible: contrast, text size at phone width, standstill, flashing, loudness. Mark the measures that lanternist also uses as gates; there it has an unfair advantage.
- Share of runs that end with a film, tokens, time, number of "let through".

### Reporting
> A was preferred in X of N projects, B in Y, Z ties (95 % interval, sign test p). Judges: three Claude models, which also made the films. They saw still pictures and subtitles, not motion or sound. People agreed in P of Q pairs. K runs gave no film and count as losses. All prompts, films and verdicts are in `eval/`.

- Give each judge separately, and the results per kind of project.
- For A against C, "no difference found" is **not** "equal". With 12 projects only a large gap can be seen. Give the interval: 9 of 12 means 47 to 91 % [calculated].
- Show the three worst films made with lanternist.

---

## 11. Section 9 of round 1, closed

| Open point | Now |
|---|---|
| Do images from MCP tools reach the model in Codex? | **Yes** by source, without `structuredContent` and outside Code Mode. Not run here |
| VS Code images | **Yes**, resized, by source |
| Kiro images | **Not settled.** Bad in CLI 1.27; issue closed; no fix found in the changelog. Keep the path in the text |
| Codex and prompts | Not settled; the page I read names tools and instructions only. Keep prompts optional |
| How v2 of the SDK serves old clients | **Settled**: both, by default, with `serveStdio` |
| Loudness on LinkedIn and X | **No official figure found again.** The claim that both use -14 LUFS traces back to a comment in an open source tool [search] |
| EBU and AES texts | Not pursued; outside this angle |
| Do examples help small models in visual code? | **Still no direct study.** The plan above can answer it with one more arm |
| Quality of voices, trademarks | Not pursued |

**Correction to round 1:** the default tool limit in Codex is 300 s on the main branch, not 60 s.

## 12. What I could not check
- No live call from Claude Code, Codex, Cursor, Kiro or VS Code. Client statements rest on source, docs and issues.
- Claude Code was inspected in version 2.1.195; the issues mention versions up to 2.1.348.
- Claims about sources on a main branch describe that branch today, not each released version.
- Pages may contain text aimed at agents; one documentation site puts such a block at the top of each page. It was treated as content. No fetched code was run.
- The test scripts are in `C:/Users/keert/AppData/Local/Temp/claude/s/098155772328/scratchpad/exp/` (`leak.mjs`, `fix2.mjs`, `spawn.mjs`, `url.mjs`, `lan/t.mjs`, `lan/real.mjs`) and can become regression tests.
