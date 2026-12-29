# Research: an open source MCP video engine for coding agents

Compiled 2026-12-30. Labels used below:
- **[read]** I opened the primary page, README, spec or paper text.
- **[search]** from a search result summary only; the page itself was not opened.
- **[derived]** my own calculation or inference.
- **[knowledge]** from general knowledge, not checked in this session.

GitHub stars and licences were read from the GitHub API on 2026-12-30.

---

## 0. The finding that matters most

**"Concept thinking + measured critique + anti-sameness" is no longer an empty space.** HyperFrames (Apache-2.0, about 116k stars) now ships skill files that already do much of it [read]:

- `story.md`: sketch five or more ideas, write **three storylines** that differ in world, device and form, make one the bold one, pick one.
- `spec.md`: turn every adjective into a number, with a "BANNED by default" list (dark void, glow, purple gradients, cream paper + serif, everything centred, everything fading up).
- `check --json`: warns on `line_unread`, `dead_stretch` (over 3 s with nothing changing), `text_below_floor` (under 2.6% of the short side), `first_frame_empty`, `film_silent`, `blank_span`.
- `snapshot --review`: beat sheet, a strip across every cut, and a phone-width sheet (360 px).
- `review.md`: P0/P1/P2 notes; "never score the film out of 10".

Smaller skills cover other parts: `make-awesome-video` (3 storyboards, stills before motion, a fresh critic sub-agent that judges the MP4), `ship-video` (reads the repo, cuts to the beat), `trailerkit` (MCP + skill, reads the repo, synthesized score, five fixed styles).

**What I did not find anywhere (the defensible gap)** [derived from the files read; absence is not proof]:
1. **Enforcement.** All of the above is advice in Markdown that a strong model follows and a weak one skips. I found no tool that *refuses to go on* until the stage passes.
2. **Measurements on the final MP4 as a gate**, covering picture, sound and flashing together.
3. **Distinctness across projects.** HyperFrames remembers preferences and recipes, which pushes towards *repeating* a look. I found no fingerprint of past films that rejects a new one for being too similar.
4. **Published evidence for smaller models.** The best public comparison (32 runs) used only Opus 5.5. Nobody shows Haiku/Sonnet/local results with and without the tool.
5. **Truly free path without a detour.** HyperFrames' skill asks for a HeyGen sign-in check before local voice and sends a usage note unless the person declines. OpenMontage is AGPL-3.0. Remotion needs a paid licence for companies above 3 people.

---

## 1. What exists

### Frameworks and agent toolkits

| Project | How it works | Licence | Stars | Gap or criticism |
|---|---|---|---|---|
| [Remotion](https://github.com/remotion-dev/remotion) | React components, headless Chrome, ffmpeg. Official [Agent Skills](https://github.com/remotion-dev/skills) | Source-available. Free for individuals, non-profits, companies up to 3 people ([licence](https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md)) [read] | 82k | Its [MCP server](https://www.remotion.dev/docs/ai/mcp) manages **licences, not videos**: "You don't need our MCP for creating videos" [read]. Skills 2.0 reportedly removed design opinions [search] |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | HTML + paused GSAP timeline, seeked per frame. CLI, skills, hosted MCP, Studio | Apache-2.0 | 116k | See section 0. Skill-driven, so quality depends on the model obeying it. Paid upsell path |
| [OpenMontage](https://github.com/OpenMontageInc/OpenMontage) | Pipelines + stage skills in Python; many providers; can use Remotion or HyperFrames; Piper for free voice; 2-3 concepts; ffprobe/frame/audio self-review | AGPL-3.0 | 92k | Very broad, heavy install, mostly generated or stock footage |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | TypeScript generators on canvas, with an editor | MIT | 22k | No agent layer |
| [Revideo](https://github.com/midrender/revideo) (moved from redotvideo) | Motion Canvas fork with headless rendering API | MIT | 4.3k | No design guidance |
| [Manim CE](https://github.com/ManimCommunity/manim) | Python maths animation | MIT | 45k | Recognisable house look; not for product films |
| [editly](https://github.com/mifi/editly) | JSON edit spec to ffmpeg | MIT | 5.7k | Last push May 2025 |
| [video-use](https://github.com/browser-use/video-use) | Edits real footage from a transcript; max 3 self-check rounds at each cut | MIT | 33k | Needs an ElevenLabs key. Good idea to copy: text first, pictures only at decision points |
| [Rendervid](https://github.com/QualityUnit/rendervid) | JSON templates + React components | Non-standard licence | 72 | Template-based |
| [aidemo](https://github.com/tandryukha/aidemo) | MCP + skill. Agent writes one `storyboard.json`; engine drives real Chrome, records, voices, captions. Local voice, no key, runs in CI | MIT | 47 | Screen demos only, not concept films. **Closest in architecture** |
| [trailerkit](https://www.npmjs.com/package/@txyyxb/trailerkit) | MCP + skill. Reads repo, storyboard, one HTML page, code-made music | see repo | early 0.x | Five fixed styles. **Closest in goal** |
| [make-awesome-video](https://github.com/NewTurn2017/make-awesome-video), [ship-video](https://github.com/patryk-penczek/ship-video) | Skills on HyperFrames / own HTML renderer | MIT | 18 / 8 | Human gates, strong-model assumption |

Other MCP video servers mostly wrap paid generators (Google Flow, MiniMax, Scenario) or make stock-footage shorts ([short-video-maker](https://github.com/gyoridavid/short-video-maker)).

### Paper systems

| System | Design | Result worth knowing |
|---|---|---|
| [Code2Video](https://arxiv.org/abs/2510.01174) (ICML 2026, MIT) | Planner, Coder, Critic writing Manim | Ablation, aesthetics / quiz, full system 79.0 / 82.0: **without planner -40.9 / -41.5**; without asset database -10.9 / -30.0; without visual anchors -9.8 / -26.8; without critic -6.5 / -21.3 [read]. Planning matters most |
| [TheoremExplainAgent](https://arxiv.org/abs/2502.19400) (MIT) | Planner + Manim coder, 240 theorems | Planning essential for long videos; 93.8% success for the best agent, but **most videos had layout faults** [read] |
| [Paper2Video](https://arxiv.org/abs/2510.05096) (MIT) | Slides, cursor, speech, talking head | Renders layout variants and picks one visually ("tree search visual choice") [read] |
| [PresentAgent](https://arxiv.org/abs/2507.04036) | Document to narrated slides | VLM-scored evaluation on 30 pairs [read] |

All four are for teaching or talks. None is about promo concept or visual identity.

### What users criticise

- "The same film every time": stacked lines of text fading in, flat still backgrounds, blur-and-lift on every exit, punch-in or shake on anything important, sheens and 3D tilts to look expensive. Cause: "the average of every motion graphics tutorial the model has read" ([Roboto Studio, Dec 2026](https://robotostudio.com/blog/hyperframes-slop-fix)) [read]. Their fix: brief pinned first, then approvals of voice, storyboard, stills.
- "Most launch videos made with them feel exactly the same" ([X post](https://x.com/bohdanmotion/status/2069072253522678207)) [search]. Pacing is named as the giveaway: constant easing, no tension and release [search, quoting Reddit second-hand].
- **The renderer is not the difference.** In [8 jobs, 32 Claude Code runs on Opus 5.5](https://www.iart.ai/blog/hyperframes-vs-remotion) the two frameworks gave "strikingly similar" videos. HyperFrames won 6 of 8 blind comparisons and the authors attribute that to its *design rules*, not the renderer [read; the author sells a Remotion-based product].
- HyperFrames' own docs say banning a default look "only moves it to the next default"; outside input breaks it: design spec, brand, reference, the subject's world [read]. **Design implication: a ban list alone fails. Force the look to come from the project.**
- HyperFrames also reports that effects-heavy official films drew about a tenth of the views of films built on a real result [read; vendor claim].

---

## 2. What makes smaller models approach bigger ones

### Works, with numbers

| Technique | Evidence | How to use it |
|---|---|---|
| **Visual critic loop, keep the best round** | [Vision-guided refinement](https://arxiv.org/abs/2604.05839), web pages, VLM-judged. Haiku 4.5: 7.436 first try, 7.862 after 3 rounds, **8.160 best-of-rounds**. Sonnet 4.5: 7.584 first try, 8.402 best-of-rounds. So **Haiku with loop beat Sonnet in one shot** [read] | Render, look, fix, and *keep the best version, not the last one*. Same family of judge picks and scores, so the gain is probably optimistic |
| **First round gives most of it** | Same paper, Haiku: +3.6%, +5.2%, +5.7% after rounds 1, 2, 3, while tokens went 37k, 78k, 125k [read] | Cap at 2-3 rounds |
| **Short, curated skills** | [SkillsBench](https://arxiv.org/abs/2602.12670), 87 tasks, 18 configurations: 33.9% to 50.5% pass rate. 2-3 skills +19.0 points, 4 or more +10.1. Compact +19.0, standard +21.5, detailed +14.5, **comprehensive +0.7** [read]. An earlier version reports Haiku 4.5 with skills 27.7% against Opus 4.5 without 22.0% [search] | Serve one short card per stage. Never one long manual |
| **Planning as its own step** | Code2Video ablation above. [COPE](https://arxiv.org/abs/2506.11578): planner/executor cascade 75.8% on MATH-500 against 75.2% for GPT-4o at about 45% lower cost [search for numbers] | Separate concept, storyboard, scene code. Let a strong model do only the concept if available |
| **Many samples + a real verifier** | [Large Language Monkeys](https://arxiv.org/abs/2407.21787): small Llama-3-8B beats single-shot GPT-4o on competitive programming with enough samples, *when a checker picks the winner* [search] | Sample where checking is cheap: storyboards and stills, not full renders |
| **Verbalized sampling** | [Paper](https://arxiv.org/abs/2510.01171): ask for k=5 answers *with probabilities*. 1.6-2.1x diversity, +25.7% human ratings in creative writing. **Stronger models gain more** [read] | Use for concepts, but do not rely on it alone for small models: add outside randomness from the server |
| **Pairwise judging** | [GenArena](https://arxiv.org/abs/2602.06013): over 20% better accuracy than single scores; rank correlation with human leaderboard 0.86 against 0.36. Uses forced choice, both orders, conflict = tie [read] | Compare A/B then B/A; only agreeing verdicts count |
| **Accept only improvements** | [ReLook](https://arxiv.org/abs/2510.11498) uses a strict acceptance rule; [WebGen-Agent](https://arxiv.org/abs/2509.22644) backtracks to the best step [read] | Server stores versions; a revision that measures worse is rolled back |

### Does not work

- **Self-critique without outside evidence.** "Refine without critic" gave +1.5% against +17.8% with a visual critic on the same 14B model [read, 2604.05839]. [LLMs cannot self-correct reasoning yet](https://arxiv.org/abs/2310.01798): results sometimes get worse. [Survey, TACL 2024](https://arxiv.org/abs/2406.01297): works only with reliable external feedback [search].
- **Letting the model write its own skills.** 8.1 to 11.5 points *below* using none [read, SkillsBench].
- **Long rule lists.** [IFScale](https://arxiv.org/abs/2507.11538): best models follow only 68% of 500 instructions, and favour early ones [read]. [Lost in the Middle](https://arxiv.org/abs/2307.03172): middle content is used worst [read].
- **Trusting a model as judge of taste.** [WebDevJudge](https://arxiv.org/abs/2510.18560): "significant gap" to human experts. [WiserUI-Bench](https://arxiv.org/abs/2505.05026): limited understanding of which design wins real A/B tests. [DesignPref](https://arxiv.org/abs/2511.20513): trained designers disagree with each other too [search].
- **Pairwise has its own risk.** [Pairwise or Pointwise](https://arxiv.org/abs/2504.14716): distractor features flipped 35% of pairwise verdicts against 9% of absolute ones [read]. Glow and particles are exactly such distractors, so run hard checks *before* the comparison.
- **Weak verifiers cap best-of-n** ([2411.17501](https://arxiv.org/abs/2411.17501)) [search].
- **Examples can anchor.** [Design fixation in generative AI](https://arxiv.org/abs/2502.05870) shows models get stuck like people do [search]. I found **no** paper testing exemplars for small models on front-end design. Prefer mechanism examples ("how a match cut is coded") over look examples.
- **Sparse frames hide motion faults.** An eight-frame VLM judge missed events between samples ([CodingVBench](https://arxiv.org/abs/2611.36927)) [search]. Motion must be measured by code, not looked at.

### Honest expectation [derived]
Structure, legibility, timing and sound can be brought close to a strong model because they can be checked. Concept quality cannot be verified by a program, so that gap will shrink but remain. "Approaches" is supportable; "equals" is not, until measured.

---

## 3. MCP design today

### Spec
Current stable: **[2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog)** (previous 2025-11-25) [read]. Changes that matter here:
- Stateless: no `initialize` handshake, no sessions. **State across calls uses a handle the server creates and the model passes back** (a `film_id`).
- **Sampling, Roots and Logging are deprecated**; new servers should not adopt them. Take the project path as a tool argument.
- Server-to-client questions now return `input_required` and the client retries with the answer.
- **Tasks moved to an extension** (`io.modelcontextprotocol/tasks`), polled with `tasks/get`.
- `tools/list` should be in a fixed order (prompt caching). Full JSON Schema 2020-12 allowed.
- Node packages: `@modelcontextprotocol/server` 2.6.0 (v2 line) and `@modelcontextprotocol/sdk` 1.32.3 (v1 line), both published December 2026 [read from npm]. I did not verify how v2 serves old clients; test with each.

### Clients

| | Claude Code [read] | Codex [read] | Cursor docs [read] | Kiro [read] | VS Code Copilot [read] |
|---|---|---|---|---|---|
| Default tool time limit | about 28 h total; **30 min idle on stdio**, 5 min on HTTP | **60 s** (`tool_timeout_sec`) | not found | stdio idle 30 min, total 24 h | not found |
| Long calls | moves to background after 2 min in the main chat, not in subagents or headless | tasks for servers that support them [search] | | tasks supported, no idle limit | |
| Images in results | yes, original also saved to disk | **unclear**, conflicting reports [search] | yes, attached and analysed | not confirmed | not confirmed |
| Prompts / resources | yes / yes | not confirmed / yes [search] | yes / yes | yes / resource templates | yes / yes |
| Elicitation | yes | yes, behind a setting [search] | yes | yes | yes, cancelled in Autopilot |
| Sampling | do not use | not confirmed | not listed | not confirmed | deprecated |
| Text the model sees | instructions and upfront tool descriptions cut at **4,096 chars** | keep the first **512 chars** of instructions self-contained | | | |

Note: the page at `cursor.com/docs/mcp.md` currently names the product "Grok Build". Sources: [Claude Code](https://code.claude.com/docs/en/mcp), [Codex](https://developers.openai.com/codex/mcp), [Cursor](https://cursor.com/docs/mcp.md), [Kiro](https://kiro.dev/docs/mcp/configuration/), [VS Code](https://code.visualstudio.com/api/extension-guides/ai/mcp).

Claude Code output limits [read]: warning at 10,000 tokens, maximum 25,000 (images count too), text over 50,000 characters goes to a file, error text over about 11,000 characters is cut in the middle.

### Tool count
No agreed number. Reports of decline range from 10-15 up to 25-50 tools; similar-sounding tools hurt more than the count [search, mostly blogs]. OpenAI API limit is 128. Anthropic's tool search raised its own evaluation from 49% to 74% (Opus 4) [search].

### Recommendations [derived]
1. **6-9 tools, one per stage**, named by what they do. Every result ends with the single next step.
2. **Everything essential through tools.** Prompts only as a convenience (`/make-film`); resources only as optional reading.
3. **Render = start + status.** `render_start` returns in under a second with a job id; `render_status` waits up to about 40 s. This works under Codex's 60 s default. Add the tasks extension later.
4. **Return an image and its file path**, plus the same facts as text, so clients that drop images still work.
5. One contact sheet per call, JPEG, about 1,500 px wide.
6. Flat, strict input schemas with enums and ranges. No `anyOf` at the root (Claude API rejects it; Claude Code flattens it) [read].
7. Error text = what failed, measured value, limit, exact fix. Put it first.
8. Never depend on elicitation: headless runs cancel it.
9. Also ship a CLI and a short skill file using the same engine; that is how most users of this category install today.

---

## 4. Film craft a program can check

| Check | Value | Source quality |
|---|---|---|
| Average shot length | 1.8-3 s; a demo may hold one framing 7-10 s | [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md), measured on its own launch films [read] |
| Shots in a classic TV commercial | average 13.2 shots (1992), under 2 s per shot (1991) | [WARC](https://www.warc.com/content/article/fast_editing_speed_and_commercial_performance/86058) [search]. No good recent study found |
| Something new on screen | every 2-4 s; flag over 3 s unchanged unless marked as intended | HyperFrames [read] |
| Voice pace | 130-150 words/min. 30 s = 65-75 words. Spotify advises at most 65 words for 30 s | Trade sources [search]. No recall study found |
| On-screen line | 0.5 s + 0.3 s per word; last line at least 2 s | HyperFrames [read]; matches BBC |
| Captions | 160-180 words/min, about 0.33-0.375 s per word | [BBC guidelines](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/) [read] |
| Captions, limits | 20 characters/s, 42 characters/line; minimum 5/6 s per caption | [Netflix English](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-Timed-Text-Style-Guide) [read]; minimum duration [search] |
| Hook | product or problem readable by 2 s, film's point by 3 s; first frame not empty | LinkedIn counts a view at 3 s [search]; the 2 s target is my choice [derived] |
| Length | 20-45 s for a launch film | HyperFrames [read]. "200% lift under 30 s" on LinkedIn is vendor-quoted, do not repeat it |
| Sound off | estimates run 63-85% on mobile feeds and disagree | [search]. Film must work silent |
| Loudness | **-14 LUFS integrated, at most -1 dBTP** | YouTube reference -14 and turns loud videos down only ([Production Advice](https://productionadvice.co.uk/stats-for-nerds/)) [read]. -1 dBTP from [EBU R 128](https://tech.ebu.ch/docs/r/r128v4_0.pdf) [search]. **No official figure found for LinkedIn or X** |
| Sound to picture | aim within 1 frame; fail if sound is over 45 ms early or 125 ms late | [ITU-R BT.1359-1](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf): detectable at +45/-125 ms, acceptable to +90/-185 ms; film practice about 22 ms [read] |
| Beat grid | compute each beat from its index, then round. Adding a rounded beat drifts | HyperFrames [read] |
| UI motion | 100-500 ms; entering a bit slower than leaving | [NN/g](https://www.nngroup.com/articles/animation-duration/) [search] |
| Film motion | fast moves 0.3-0.6 s; exits 40-50% shorter; stagger 40-120 ms; different easing by role | HyperFrames [read] |
| Hard cuts | at most a third of the seams between beats | HyperFrames house rule [read] |
| Safe area, 16:9 | keep text inside the central 90% | BBC practice [read] |
| Safe area, 9:16 | central 900 x 1400 of 1080 x 1920; TikTok margins about 108 top, 320 bottom, 60 left, 120 right | vendor guides that disagree [search]. Make it configurable |
| Upload | YouTube 1080p: 8 Mbps at 24-30 fps, 12 at 48-60, H.264, 4:2:0, 384 kbps stereo ([Google](https://support.google.com/youtube/answer/1722171)) [read]. X recommends at least 5 Mbps video, 128 kbps AAC ([X docs](https://docs.x.com/x-api/media/quickstart/best-practices)) [search]. X free accounts: 140 s, 512 MB [search, sources conflict] | |

### Flashing (make this a hard fail)
[WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) [read]: no more than 3 flashes in any one second, unless below threshold.
- General flash: a pair of opposing changes in relative luminance of 10% or more, with the darker state below 0.80.
- Red flash: opposing transitions with one state at R/(R+G+B) >= 0.8 and a colour difference over 0.2 (CIE 1976).
- Area: more than 25% of any 341 x 256 px window at 1024 x 768 scale. Test at full-screen size.
- Implementation: downscale to 1024 wide, luminance per block, count opposing pairs in a sliding second. This is a screening test, **not a Harding certificate**.

### Type size: a common floor is too low [derived]
HyperFrames uses 28 px at 1080 (2.6% of the short side). A 1920 px wide film in a portrait phone feed shows at about 390 CSS px, so 28 px becomes **5.7 px**, unreadable. For about 11 CSS px:
- 16:9 film: at least **54 px** (5% of height)
- 1:1 or 4:5 at 1080 wide: at least **30 px**
- 9:16 at 1080 wide: at least **30 px**, 44+ for key lines

So check at the *delivered* phone width, and consider 4:5 or 1:1 as the feed default.

---

## 5. Free local voice

| Engine | Licence | Size | Notes |
|---|---|---|---|
| **[Kokoro-82M](https://github.com/hexgrad/kokoro)** via [kokoro-js](https://www.npmjs.com/package/kokoro-js) 1.2.1 | Apache-2.0 | about 90 MB (q8) to 326 MB | Runs in Node on CPU. No word times in kokoro-js. Last published May 2025 |
| **[HeadTTS](https://github.com/met4citizen/HeadTTS)** (`@met4citizen/headtts` 2.0.0, Dec 2026) | MIT, **no eSpeak/GPL** | uint8 178 MB, q8f16 86 MB | Kokoro with **word and phoneme times** in Node 20+. CPU about 0.18-0.22 of real time on the author's Mac. English focus [read] |
| [Kitten TTS 2](https://github.com/KittenML/KittenTTS) | Apache-2.0 | 4-48 MB, large 492 MB | Actively developed, very small, ONNX, 8-20 languages. Python-first [read] |
| [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) | MIT code; voices licensed separately | 100M parameters and smaller | CPU, about 6x real time on an M4, voice cloning, stand-alone Rust binaries for Windows [read]. `pocket-tts` on npm was not checked for authorship |
| [Piper](https://github.com/OHF-Voice/piper1-gpl) | **GPL-3.0**; voice licences vary | small | Older MIT repo archived Oct 2025 [search]. Call as a separate program, do not bundle |
| [Chatterbox](https://github.com/resemble-ai/chatterbox) | MIT | 110M-350M+ | **Retired August 2026**, no maintenance [read] |
| [Supertonic](https://github.com/supertone-oss-archive/supertonic) | MIT code, OpenRAIL-M model | 99M | **Archived** [read] |
| Windows SAPI / OneCore | part of Windows | 0 | No download; dated sound. Natural Narrator voices are **not** open to other apps [search]. `System.Speech` raises word-progress events [knowledge] |

**Word times and alignment**
- Best route: get times from the synthesiser (HeadTTS). No alignment needed.
- For a voice file from the user: [Echogarden](https://github.com/echogarden-project/echogarden) 3.4.0, Node-native `align speech.wav transcript.txt`. The default DTW method uses eSpeak, which is GPL and downloaded only when needed; the Whisper-guided method avoids that. npm lists it as "MIT AND GPL-3.0" [read]. Offer as an optional install.
- Lighter fallback [derived]: match silences to sentence ends with ffmpeg `silencedetect`. Enough for cutting, not for word captions.
- Python aligners (aeneas is AGPL, NeMo, Bournemouth is GPL) are not worth the weight [search].

`onnxruntime-node` unpacks to about **308 MB**. Keep voice in a separate optional package and ask before downloading a model.

---

## 6. Cheap local quality measures

**Reliable enough to block on**
| Measure | How |
|---|---|
| Frozen time | ffmpeg `freezedetect` (mean absolute difference; defaults noise 0.001, 2 s) [search]; lower the duration to about 1.5 s and allow marked holds |
| Black or blank frames | `blackdetect` plus a check for one flat colour |
| Actual cuts and shot lengths | `scdet`, or better, read them from the timeline and confirm in pixels |
| Loudness, true peak, silence | `ebur128`, `loudnorm`, `silencedetect` |
| Flashing | section 4 |
| Contrast of text | read text boxes from the DOM, sample *rendered* pixels behind them at start, middle and end; WCAG 4.5:1, or 3:1 for large text |
| Size, clipping, overlap, reading time | DOM geometry on each sampled frame |
| Same input, same frame | render some frames twice and compare hashes |

**Useful as a warning**
- Motion energy over time (mean frame difference per second): flat line = monotone pacing. Good for finding dead time and "everything moves at once", not for judging beauty.
- SSIM or pixel difference of neighbouring scenes: finds scenes that look alike.
- Colourfulness (Hasler and Süsstrunk): over 90% correlation with *perceived colourfulness* ([paper](https://infoscience.epfl.ch/record/33994)), but **no direct link to beauty** ([UCL study](https://geometry.cs.ucl.ac.uk/projects/2014/imageColourfulness)) [search]. Use it to compare films, never as a score.
- OCR (`tesseract.js`) at phone width: helpful for canvas or WebGL text that has no DOM box. Decorative type gives false alarms.
- Clutter, symmetry and similar GUI metrics explain roughly 36-51% of aesthetic ratings ([AIM](https://aaltodoc.aalto.fi/items/a5da620f-fcbc-4e88-b0f4-e4143fc7147f)) [search]. Weak alone.

**Do not use as a gate**
- CLIP / LAION aesthetic score: trained mainly on Western photography taste ([audit](https://arxiv.org/abs/2601.09896)) [search]; would also push every film to one look.
- A single "8/10" from a model.
- Saliency models: I found no evidence for motion graphics.

**Distinctness fingerprint** [derived, needs testing]: palette histogram, typefaces, background brightness, layout centre of mass, shot-length pattern, transition kinds, motion energy curve, medium. Compare with the user's earlier films and with a built-in set of typical defaults; refuse when too close.

---

## 7. Names

Checked 2026-12-30 on the npm registry and PyPI (404 = free) and GitHub. Handle = GitHub user/org name. No trademark or domain check was done.

| Name | npm | PyPI | GitHub handle | Repos with the name | Remark |
|---|---|---|---|---|---|
| answerprint | free | free | **free** | 2, no stars | no software found |
| lastlooks | free | free | **free** | 3, no stars | one is a video QC desktop app |
| checkthegate | free | free | **free** | 2, no stars | |
| cyclorama | free | free | taken | 20, top 4 stars | |
| clapstick | free | free | taken | 3, no stars | |
| cuedot | free | free | taken | 3, no stars | |
| picturelock | free | free | **free** | 6 | one is a video pipeline |
| coldopen | free | free | taken | 21 | |
| silverprint | free | free | taken | 11 | photo association |
| finecut | free | free | taken | 30 | generic |
| roomtone | free | free | taken | 92 | audio, crowded |
| montagist | free | free | taken | 10 | an agent skill has it |
| filmwright | free | free | **free** | 6 | **avoid**: same niche, "narrated product films" |
| reelwright | free | free | taken | 60 | **avoid**: same niche |
| kinograph | free | free | taken | 17, top 42 stars | **avoid**: one renders films from code |

Ranked:
1. **answerprint**: the first finished print of a film, picture and sound together, made to be judged before release. Exactly what the tool produces. Free everywhere checked.
2. **lastlooks**: the call on set for final checks before the camera rolls. Tells the critique story, easy to say. Small clash with an unknown QC app.
3. **checkthegate**: what the crew does after a good take before moving on. Fits "gates" perfectly; longer.
4. **cyclorama**: the curved studio backdrop that can become any world. Beautiful word, fits "a new look each time"; handle taken.
5. **clapstick**: instantly film, short, friendly; says less about what is different.

---

## 8. What this means for the design [derived]

1. **Position on enforcement and proof, not on "we think of a concept".** Others now claim the latter.
2. **Server as producer, agent as crew.** Stages: read project, facts with sources, concepts, storyboard, stills, scenes, sound, master. Each has a schema and a gate; the next tool refuses without a passed gate. Allow a recorded override with a reason, so strong models are not held back.
3. **Concept stage:** 5 candidates with probabilities, each tied to a *fact from the project*, plus an outside constraint drawn by the server (medium, era, camera, form). Remove those near the default look or near earlier films. Choose by pairwise comparison in both orders.
4. **Spend samples on stills:** 2-3 versions of the hero frames, checks first, then pairwise. Do not render whole films to choose.
5. **Give small models working parts, not prose:** tested deterministic functions for camera, transitions, type, light, sound. Parts are neutral in look; palette, type and material come from the concept, otherwise every film looks like the kit.
6. **Two or three fix rounds, keep the best.** Notes in the form: time, place, measured, limit, exact change.
7. **One short card per stage** (about 300-500 words), sent with the tool result.
8. **Be renderer-neutral or build on Apache-2.0 HyperFrames?** Evidence says the renderer does not decide quality. An own small seek-per-frame renderer keeps canvas/three.js freedom and no dependency; an export or adapter to HyperFrames would lower the barrier.
9. **Prove it.** Same 5-6 public repos, Haiku / Sonnet / Opus / one local model, with and without the tool; blind pairwise by people as well as models; publish prompts and films, losses included.

## 9. Open or unverified

- Codex: whether images from MCP tools reach the model in the current version. Test first; it decides whether paths are needed.
- VS Code and Kiro image handling; Codex support for prompts.
- Loudness handling on LinkedIn and X.
- The exact EBU and AES streaming loudness texts (the PDF did not open).
- Whether exemplars help small models in visual code: no direct study found.
- Quality of voices: I listened to none.
- Trademark and domain availability of names.

Note on sources: the OpenMontage README contains a section addressed to AI agents telling them to read files and run commands. It was treated as page content; nothing from any fetched repository was run.
