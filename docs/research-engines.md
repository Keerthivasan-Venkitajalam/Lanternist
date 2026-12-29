# How other video engines work inside, and what lanternist should take from them

Round 2, 2026-12-30. `docs/research.md` (round 1) is not repeated.

**Marks.** [R] = I read the file or page at the link. [S] = search summary only. [T] = only an issue title or a repo description was read. [I] = my inference. [L] = read in lanternist's own code (HEAD 9d90e99 plus the uncommitted edits present that day; someone else was editing the repo while I read, so line numbers may move).
**Limits.** No competitor code was run or installed. Nothing was timed on lanternist, so every speed gain for it is [I]. Competitors' numbers are their own benchmarks. Issue lists were searched by topic, not read completely.

## 1. The short version

1. The field has converged on one contract: a page or scene that is a pure function of time, sampled frame by frame. Lanternist has it too. The differences are in enforcing it, in caching, in encoding and in how a person can step in.
2. Lanternist's cache and its review approval ignore `film/assets/`. A changed logo can be missing from the "final" film. Fix this before any new feature.
3. The largest product gap is the human loop: HyperFrames, Remotion, MotLab, trailerkit and Kinetograph all have a live local view where a person points at something and the agent answers. Lanternist has none.
4. Nobody I read combines refusing gates, quoted facts, sameness memory and physically accumulated light, lens and shutter. Keep that as the identity. Do not become a timeline editor or a template shop.

## 2. The engines

Stars from the GitHub API, 2026-12-30 [R]. The other columns condense what section 2 cites; Theatre.js's licence and the Manim and Motion Canvas "parallel" cells are [I].

| Engine | Stars | Licence | Picture made by | Frames get out by | Parallel |
|---|---|---|---|---|---|
| HyperFrames | 116,302 | Apache-2.0 | HTML in Chrome | BeginFrame, screenshot or in-page | separate browsers, sized by RAM/CPU |
| Remotion | 82,314 | own licence | React in Chrome | screenshot per tab, piped to ffmpeg | tabs; Lambda chunks |
| OpenMontage | 91,883 | AGPL | Python pipelines over other engines | via those engines | per tool |
| Manim CE | 45,174 | MIT | Python, Cairo/OpenGL | partial movie files | mostly serial |
| Motion Canvas | 21,813 | MIT | generators on canvas | played in order | none |
| OpenMotion | 21,499 | Apache-2.0 | HTML code video | README only read | cloud first |
| Theatre.js | 13,477 | Apache-2.0 | animates your variables | none of its own | n/a |
| Revideo | 4,321 | MIT | Motion Canvas fork | N browsers and N vite servers | yes |
| three-gpu-pathtracer | 2,252 | MIT | WebGPU path tracing | WebCodecs through Mediabunny | no |
| MotLab (Nov 2026) | 835 | MIT/Apache | canvas/WebGL page | WebCodecs in the page | 3 tabs of one Chrome |
| Kinetograph (Oct 2026) | 596 | Apache-2.0 | Rust, wgpu, Skia; no browser | native encoder | frames |
| aidemo | 47 | MIT | replays a real browser | capture | no |
| trailerkit | 31 | MIT | HTML `seek(t)` | capture to ffmpeg | n/a |
| make-awesome-video | 18 | MIT | a skill plus scripts | whatever it drives | n/a |

### HyperFrames
- **Determinism.** Time is a whole frame number over fps. A page-side clock replaces Date, performance.now and rAF; Math.random is reseeded at each seek. A test demands that a forward pass, a reverse pass and a fresh page give identical bytes. [R] https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/determinism.mdx
- **Why it matters.** #7111: frames depended on the frame drawn before, so 1 and 3 workers gave different films. [R] https://github.com/heygen-com/hyperframes/issues/7111
- **Speed.** Workers are sized from memory (about 1.5 GB each, half of RAM), CPUs and at least 30 frames each, and it logs which limit applied. [R] https://github.com/heygen-com/hyperframes/blob/main/packages/engine/src/services/workerSizing.ts Sampled frames are compared by PSNR, falling back to the slow safe path. [R] same folder, `parallelCoordinator.ts`
- **Crash safety.** Closed-GOP segments, each with its own encoder, are joined by copy, so a crash costs one segment. [R] `capturePlan.ts`
- **Motion blur.** Opt-in; own numbers 2.0–2.9 times the render time on two films; WebGL canvases are not captured. [R] https://github.com/heygen-com/hyperframes/blob/main/docs/guides/motion-blur.mdx Lanternist is better here.
- **Correcting the agent.** Findings carry selector, source file, box, time and a suggested value. Severity depends on how long a fault lasts. `snapshot --review` gives beats, strips from 0.2 s before to 0.2 s after every cut, and a 360 px phone sheet. A film can state motion assertions (appears by, stays in frame, keeps moving). [R] https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes-cli/references/lint-validate-inspect.md
- **Human editing.** Studio exposes 12 WebMCP tools; each write returns a receipt (refused, dispatched, saved, verified, failed), and agent writes are refused while a human conflict waits. [R] https://github.com/heygen-com/hyperframes/blob/main/docs/guides/webmcp.mdx
- **Captions.** From word times, 2–6 words per group. [R] captions reference in its skills.
- **Complaints.** Install failures (#407, #294), a deadlock with automatic workers on shader films (#521), Studio trim and zoom (#527, #3285, #752), wanting the live selection visible to agents (#1776), checks spending most of their time seeking on long films (#9211). [R]

### Remotion
- **Architecture.** Several tabs each take screenshots, so a component must depend on the frame number only. [R] https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/flickering.mdx
- **Capture is the bottleneck.** An experiment with shared memory cut one capture from 36.7 to 15.6 ms, but frame 0 came out wrong. [R] https://github.com/remotion-dev/remotion/issues/12051
- **Encoding.** Hardware encoding exists (VideoToolbox, NVENC) and is off by default. [R] https://www.remotion.dev/docs/hardware-acceleration `benchmark` finds the best concurrency by trying. [R] https://www.remotion.dev/docs/performance
- **Lambda.** One function splits the film into chunks and streams them back for joining. [R] https://www.remotion.dev/docs/lambda/how-lambda-works It solves long films and many renders, not one 30 s film. [I]
- **Transitions.** TransitionSeries overlaps two scenes and shortens the film; an overlay lies over a cut and does not. [R] https://www.remotion.dev/docs/transitioning
- **Editing.** Moves and keyframes made in the Studio are written back into the source. Skills tell the agent to keep values inline so they stay editable, and to treat timeline markers as comments to resolve. [R] interactivity docs and skills repo.
- **Most wanted.** Rendering in the client by WebCodecs, 39 reactions. [R] https://github.com/remotion-dev/remotion/issues/5913

### MotLab: nearest to lanternist's renderer, study it first
- **Contract.** `renderAt(t)`, `TOTAL`, `ready`, `EVENTS`. The canvas becomes a VideoFrame, is encoded in the page, muxed, then copied by ffmpeg. [R] https://github.com/staryone/motlab/blob/main/docs/rendering.md
- **Numbers (its own, RTX 3060 laptop, 1080p, 300 frames).** MotLab 9.5–12.6 s, HyperFrames 27.2 s, Remotion 30.7 s. JPEG into x264: 26 fps; WebCodecs: 70–105 fps. For a 3D page only 8.3 s against 5.6 s. [R] same page
- **Cache done right.** Each scene is served by its own small server, which records every file the scene loaded, including files it asked for and did not find. A change to any of them redraws it. If the page read its start time and an earlier scene changed length, it is redrawn too. A 20 s ad: 14.6 s first, 2.6 s after one scene changed, 0.6 s unchanged. [R] https://github.com/staryone/motlab/blob/main/docs/projects.md (cache) and docs/viewer.md (timings)
- **They had lanternist's bug.** #82: stale cache after a shared file changed. [R] https://github.com/staryone/motlab/issues/82
- **GPU trap.** #50: forcing the fast GPU made some two-GPU laptops 1.7–2.6 times slower. [R] https://github.com/staryone/motlab/issues/50 Lanternist always passes that flag [L].
- **Canvas trap.** `willReadFrequently` nearly halves WebCodecs speed. [R] rendering.md. Lanternist's output canvas sets it [L].
- **Transitions.** 11 shader mixes, own GLSL allowed, a layer over a cut; rendered as a separate part, so the scenes stay cached. [R] projects.md
- **Viewer: point, don't edit.** Box, pencil or time range becomes `selection.json` plus a picture; the agent marks it done; history with restore. [R] https://github.com/staryone/motlab/blob/main/docs/viewer.md

### Kinetograph
- React scenes go to a Rust, wgpu and Skia compositor with no browser. It compares the resolved scene exactly and reuses identical frames. Its own film takes about the same time at any worker count because they share one GPU. [R] https://github.com/0xS4N4TG/kinetograph (README, engine docs, `crates/core/src/reuse.rs`)
- 18 command tools over MCP, including `strip`, `onion` (motion path as one picture), `inspect`, `doctor`, `bench`; the still tools return the picture itself. Studio panels stop at brief, script, storyboard and style frames and wait for the person. [R] its `mcp.mdx`
- Weak: camera moves are not motion-blurred and three.js is only partly supported [R]; missing glyphs came out as boxes without a warning (#32) [R].

### trailerkit (0.15.0, 2026-12-29)
- **Best proposal model I found.** The agent proposes edits as operations or 2–6 variants. The person flips before/after and accepts all or part, as one undo step. The page is never rewritten; edits live in `edit.json`. Notes on the timeline are answered one by one. [R] https://github.com/tayyab-ilyas/trailerkit/blob/main/CHANGELOG.md and docs/studio.md
- Export presets: README GIF under 10 MB, Product Hunt GIF, X, LinkedIn, thumbnail. [R] same changelog
- Renders one beat with its slice of the soundtrack. Voice lines are cached and carry word times. [R] docs/mcp.md
- Weak: five fixed styles. [R]

### Motion Canvas and Revideo
- Generators must be played in order from the start, which makes parallel work and seeking hard. [R for code, I for the consequence] `Renderer.ts`
- **Worth copying: time events.** Code waits for a named event; the person drags it against the audio and later events move along. [R] https://github.com/motion-canvas/motion-canvas (docs, getting-started/time-events.mdx)
- Wanted: headless rendering (#415), motion blur (#414). "Is the repo dead?" has no maintainer answer. [R] https://github.com/motion-canvas/motion-canvas/issues/1221
- Revideo starts N browsers and N vite servers and joins the pieces. Issues: renders that never end after an error (#278), ffmpeg failures (#182), "still maintained?" (#356). [R/T] https://github.com/midrender/revideo

### Manim CE
- Each play call is hashed from camera, animations, objects, renderer state and encoder; partial films are joined. [R] https://github.com/ManimCommunity/manim/blob/main/manim/utils/hashing.py
- Cache bugs still return: sound lost (#4005), text changes unseen (#4096). [R] Lesson: hash what was really loaded, not what you believe was used. [I]

### OpenMontage
- Stages with schema-checked artefacts. A gated stage cannot be marked complete without human approval; old versions go to a history folder; partial progress is saved within a stage. [R] https://github.com/OpenMontageInc/OpenMontage/blob/main/skills/meta/checkpoint-protocol.md
- Its reviewer must give a concrete fix with each critical finding, otherwise the finding is downgraded. After two rounds it passes with warnings. [R] skills/meta/reviewer.md
- Backlot is a read-only live board that watches the project folder; the agent does nothing to feed it. [R] backlot/README.md That is the cheap first version of a viewer.
- **#202, all AI videos look the same.** Proposes a mode with no stock scenes. A commenter objects that prohibitions alone do not create a look: a positive rule set is needed (what colours mean, how the camera may move, one deliberate exception), tested on output, not imports. [R via page summary] https://github.com/OpenMontageInc/OpenMontage/issues/202 Good direction for lanternist's look step.

### aidemo and make-awesome-video
- aidemo replays a storyboard of real browser actions and re-renders in CI when the product changes. [R] its README
- make-awesome-video uses a fresh critic each round, who sees only the film, brief, style and last report and marks every old item fixed, partly fixed or still present. One film passed the builder's checks with 10 s frozen. `frame_pops.py` finds single-frame jumps. Ten blur sub-frames showed combing; the fastest half second needed 24. [R] its repo. Lanternist uses 8 shutter moments [L].

### Theatre.js
- No public push since August 2024. The README says development moved to a private repo for a 1.0. [R] https://github.com/theatre-js/theatre Its idea of visual keyframes stored as JSON beside code is general knowledge here, not read. Do not depend on it.

### Path tracing
- HyperFrames' example: 8 s at 720p on an M4 Max took 810.5 s path traced and 10.8 s rasterised (75 times). [R] skills/hyperframes/references/path-tracing.md
- three-gpu-pathtracer moved to WebGPU and is changing fast (0.0.31 on 2026-12-10). Its examples use 6 samples plus OIDN and FSR upscaling, or 16 samples with a denoiser into a WebCodecs film. Unreleased notes fix multi-light scenes that differed on each page load, and add soft directional lights. [R] https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/CHANGELOG.md, example/denoise.js, example/renderVideo.js
- So it is far cheaper than 75 times may suggest, but the denoiser shown is spatial. Flicker between frames is a risk I did not find tested. [I]

### Newer or adjacent, descriptions only [T]
Beutl (people and agents on one timeline), open-mograph, video-agent-skills, motion-skills, ChatCut's agent plugin.

**MCP Apps** (interactive views inside the chat) are an official extension [S]. The client matrix marks Kiro as partial [R] https://modelcontextprotocol.io/extensions/client-matrix; full-support marks did not survive my text copy, so Claude Code, Codex and Cursor are **unknown** to me. Build the viewer as a local web page first.

## 3. Lanternist against them

### Faults found in the code (not reproduced by running)
| | What | Status |
|---|---|---|
| A | `digest()` in src/render.ts and `print()` in src/state.ts leave out `film/assets/*` and any module that world.mjs or a shot imports. A changed logo reuses the old scene file **and** keeps the review valid. | [L] |
| B | A scene's frame count comes from rounding its start and end, and the start is not in `digest()`. After an earlier scene changes length, a cached scene can be one frame too long or short. | [I] from code |
| C | Only world.mjs and shots get a `?stamp`. Modules they import can stay old while the stage is open. | [I] from code |
| D | Math.random and Date are forbidden only by a sentence in a card. Nothing checks. | [L] |
| E | Every picture goes JPEG, H.264, then H.264 again when the sound is added. | [L] |

### Where competitors are better today
- **Speed:** MotLab, Kinetograph. Lanternist films serially, one page; its own message now warns of ten minutes to an hour for the final [L].
- **Human view and editing:** HyperFrames, Remotion, trailerkit, MotLab.
- **Enforced repeatability:** HyperFrames.
- **Cache correctness:** MotLab.
- **Joins between scenes:** MotLab, Remotion. Lanternist has cut, dissolve, black and travel [L].
- **Word-timed captions and voice:** HyperFrames, trailerkit.
- **Exports, breadth, community:** nearly all the large ones.

### Where lanternist is better
- Gates that refuse, with overrides written into WHY.md; facts need quotations. The others mostly advise, though OpenMontage enforces approvals.
- Soft shadow, lens and shutter blur are really accumulated, including camera moves. HyperFrames and Kinetograph approximate or exclude some of this.
- Memory against sameness; flash and loudness checks on the final film.
- The film page can reach only its own folder. I saw no equal sandbox described elsewhere [I].
- Seven tools and short cards, suited to small models.

## 4. Ranked upgrades

Effort: S under a day, M a few days, L a week or more, for a person. All estimates [I].

**1. Correct the cache and approval keys. S.** Let the local server in `src/browser.ts` record which files each scene loaded; put them, the frame count and the start (if used) into `digest()` in `src/render.ts`. Simplest safe version: hash all of `film/` except build and output. Use the same list in `print()` in `src/state.ts`. Stamp nested imports. Evidence: MotLab #82 and its cache, Manim #4096. Brings parity with MotLab; removes a wrong-film risk.

**2. Enforce repeatability. S/M.** Seed Math.random and freeze the clocks in `kit/stage.ts`. In `shot()` in `src/flow.ts` render moment A, then B, then A again, and refuse if A differs beyond a small tolerance. Evidence: HyperFrames determinism doc, #7111. Beats Remotion, which leaves it to the author. Needed before 4, 5 and 10.

**3. A local viewer with human notes. M, then L.** New `src/viewer.ts`: first a read-only live page (steps, stills, takes, draft film). Then notes by point, box or time range, saved in `film/notes.json` with a picture. `next` returns open notes, a note reopens its scene through the existing `weakest` route, and the stranger's review must mark each note fixed or not. Listen on 127.0.0.1 only and check the Host header, as Backlot does. Evidence: MotLab viewer, Backlot, HyperFrames #1776, trailerkit notes. Beats all: human notes would become gates.

**4. Encode in the page. M.** WebCodecs in `kit/stage.ts` and `src/render.ts` at constant quality, tested once per computer, with today's pipe as fallback and a frame count check after. Drop `willReadFrequently` on the output canvas except when measuring. Evidence: MotLab, Remotion #5913. Measure first: the gain is limited if 128 samples dominate. It also removes the JPEG loss.

**5. Spend samples where they are seen. M.** In `kit/stage.ts` stop when the picture has settled; use up to about 24 shutter moments for fast motion and one for stillness; reuse the accumulated picture when nothing moved and add new grain only. Evidence: Kinetograph reuse.rs, make-awesome-video's combing. Probably the largest real speed gain [I], and better pictures. Beats MotLab's fixed count.

**6. Motion checks on every frame. S/M.** In `src/gauge.ts` measure a small version of the draft: single-frame jumps away from cuts, dead stretches, abrupt stops. Return strips across each cut and a phone-width sheet to the reviewer in `src/flow.ts`. Evidence: frame_pops.py, HyperFrames `--review`, `motlab check`. Beats HyperFrames if faults refuse, not warn.

**7. One scene as a clip with its sound. S/M.** `render` takes a scene and cuts the matching sound in `src/render.ts`. Evidence: trailerkit. Cheapest way to judge timing without a full draft.

**8. Named moments tied to words. M.** `film.ts`, `check-script.ts`, `voice.ts`: a cue may say "when phrase 3 starts plus 0.2", and shots read the moment by name. When the voice changes, all follow; today the agent edits numbers by hand [L]. Evidence: Motion Canvas time events. Beats Remotion and MotLab on agent sync.

**9. Better joins that carry the idea. M.** In `kit/stage.ts`: match cut on an object, wipe by a passing object, light change, true overlap. Each needs a stated reason and a check of the seam. Evidence: Remotion, MotLab. Do not import a pack of shader effects.

**10. `doctor`, a small bench and a GPU choice. S/M.** In `src/browser.ts` and `src/main.ts`: try default and forced GPU, one and two pages, keep the fastest result per computer. Evidence: MotLab #50, Remotion `benchmark`, HyperFrames #521. Brings parity. Two pages on one GPU may gain nothing [I].

**11. Resume inside a scene. S/M.** Short closed-GOP segments in `src/render.ts`, joined by copy. Evidence: HyperFrames capturePlan. Useful once finals take long; do after 5.

**12. History and undo. S.** Save `film/` sources at each accepted step (`src/state.ts`), with restore. Evidence: MotLab, OpenMontage. Protects small models from ruining a good scene.

**13. A positive look contract. S/M.** The look step in `src/flow.ts` and its card also ask what each colour means, which camera moves are allowed and why, and one deliberate exception; the scene check measures what it can. Evidence: OpenMontage #202. Beats all on sameness.

**14. Exports, and a truth check in CI. S/M.** README GIF under 10 MB, thumbnail, a re-framed 9:16, in `src/render.ts`. A command re-checks that every quoted fact still stands in the repo. Evidence: trailerkit, aidemo. I found no competitor doing the fact re-check.

**15. Safe small human edits. L, last.** `film/edit.json` for words, timing and framing; the agent proposes, the person accepts. Evidence: trailerkit, Remotion. Only after 3 shows people want it.

**Order.** 1, 2, 7, 6, then a one-day measurement (10) that decides between 4 and 5, then 3 and 8.

## 5. Not worth copying
- **Full path tracing now.** Moving API, custom shader materials unsupported, and lanternist already has soft light, lens and blur. A one-day trial of one still with 16 samples plus denoiser is fair; look again when it is stable.
- **A native renderer.** Kinetograph needs a whole engine and still lacks full three.js.
- **Lambda or cloud.** Wrong problem for one short film; breaks the local, private promise.
- **A full timeline editor.** The large projects still collect complaints about theirs.
- **Template and style catalogues.** They cause the sameness people complain about.
- **Huge skill libraries.** Bad for small models; lanternist's short cards are the better design [I].
- **Theatre.js or Motion Canvas as a dependency.** Both look dormant in public.
