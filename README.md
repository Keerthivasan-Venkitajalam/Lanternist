<div align="center">

# lanternist

### Say one sentence, get a film about your project

An MCP server for the coding agent you already use. The agent does the thinking. lanternist gives it a printing press for travel posters, six steps it cannot skip, and somebody who measures every picture.

[![A magic lantern in a dark hall throws a picture from one of the films on a sheet.](docs/lantern.jpg)](https://keerthivasan-venkitajalam.github.io/Lanternist/)

[![license](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![three.js](https://img.shields.io/badge/three.js-0.188-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![FFmpeg](https://img.shields.io/badge/FFmpeg-sound%20and%20film-007808?style=for-the-badge&logo=ffmpeg&logoColor=white)](https://ffmpeg.org)
[![MCP](https://img.shields.io/badge/MCP-server-1f2937?style=for-the-badge&logo=modelcontextprotocol&logoColor=white)](#give-it-to-your-agent)
[![CI](https://img.shields.io/github/actions/workflow/status/Keerthivasan-Venkitajalam/Lanternist/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Keerthivasan-Venkitajalam/Lanternist/actions/workflows/ci.yml)

**[Every film, and how it was made](https://keerthivasan-venkitajalam.github.io/Lanternist/)** • [Start](#give-it-to-your-agent) • [What you get](#what-you-get) • [The six steps](#the-six-steps) • [Does it work?](#does-it-work) • [Limits](#what-it-does-not-do)

</div>

---

## Give it to your agent

```bash
claude mcp add --scope user lanternist -- npx -y https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz mcp
```

Then open your project and say:

> Make a film about this project with lanternist.

That is all it needs from you. No brief, no template, no key, no account. If you have a wish, add it to the sentence: *one minute, no voice, for people who run a small shop*.

For Codex, Cursor, Kiro and others, this prints the lines to add:

```bash
npx -y https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz connect codex
```

You need Node.js 20 or newer, Chrome or Edge, and ffmpeg. If one is missing, the agent is told so before any work begins, together with the command that installs it.

## What you get

In `film/out/` of your project:

| File | For |
|---|---|
| `name.mp4` | the film, with music, noises, a voice and captions |
| `name-small.mp4` | the same under 10 MB, for places that take no more |
| `name-wide.jpg` | the picture for a link, 1200 × 630 |
| `name-tall.jpg` | the picture for a feed, 1080 × 1350 |
| `name.jpg` | a still, for the player |
| `name.srt`, `name.vtt` | the captions |

Next to it lies `film/WHY.md`: the idea, where every sentence of the voice is written in your project, what was measured, and what was let through although it is weak. All sources of the film stay in `film/`, so you can change one scene and film it again.

The voice is the one your computer already has. For a better one, read `film/voice.txt` aloud or give it to any voice program, and tell the agent where the recording is. It is laid on the pictures by its pauses.

## The six steps

An agent that is asked for a video makes slides. So here it gets one card at a time, and a step that fails its check does not let go.

Your project becomes a journey. Something real from it, a file, a page, a line of code, travels from stop to stop, and every stop is a printed poster: one thing far too big, three inks, one word at the foot.

| | Step | What the agent does | What is checked |
|---|---|---|---|
| 1 | Facts | Reads the code, runs the program | Each fact with a quotation that is really in a file of your project |
| 2 | Route | Chooses who travels, how, and in which inks | Something real stands on the traveller, and the look is not the one of your last film |
| 3 | Story | Picks a picture for each stop and fills it with real data | No number without a source, no picture twice, no advertising words, the real program on screen |
| 4 | Posters | Looks at three moments of every stop | What cannot be read, what is hidden, what is cut off |
| 5 | Draft | A stranger watches it | The three weakest stops go back |
| 6 | Film | Nothing. It films itself | Loudness, standstill, sharpness |

There are 18 ready pictures (a row in front of a door where every thing is as long as its number, a wall of real lines with one missing, a departure board, a barrier, a city built of numbers or of a code that scans, a page with its source under the water line, a set of points …), 18 things as tall as a house, four ways to travel, seven sets of inks and three presses. The agent writes no times and no code. The engine works out every second from the voice, every noise from the picture, and a tune that each stop plays on its own instrument.

**A small model** fills in data, and that is all it has to be good at.

**A strong model** can say `"hand": "free"`. Then at least three posters have to be its own, drawn in three.js, and the same press prints them. The ready ones are the floor, not the ceiling.

### The older ways

If you ask for it, a film can also be a **studio** with solid things in real light, a **print** with ink and cut paper, or a **page** of real type. These take ten steps, the agent writes every scene as code, and small models have a hard time with them.

## Does it work?

It is measured against the same model without lanternist: same project, same request. Judges who do not know which is which look at both films, in both orders.

| Votes for lanternist, of four | Round 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| The more original idea | 4 | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 | 4 | 4 | 2 | 4 | 1 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Remembered tomorrow | 4 | 4 | 3 | 4 | 0 | 1 | 0 | 1 | 0 | 1 | 2 | 0 | 4 | 4 | 4 | 3 | 1 | 4 | 4 | 4 | 4 | 3 | 1 | 2 |
| Understood with the sound off | 1 | 0 | 3 | 4 | 0 | 2 | 3 | 4 | 4 | 4 | 4 | 4 | 0 | 2 | 4 | 2 | 4 | 4 | 4 | 4 | 4 | 0 | 0 | 3 |
| Tells more about the project | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 0 | 4 | 3 | 4 | 0 | 0 | 0 | 4 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| Looks more finished | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| Would publish it | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 3 | 0 | 0 | 1 |

Rounds 1 to 4 and 9 to 21 are films about an invoice checker, 5 to 8 about a PDF tool, 22 about a chat exporter, 23 about a gate for crawlers, 24 about a checker for contracts. The early films built places, and their ideas were remembered. The late ones show pages, and they are understood without sound. Rounds 18 and 19 were the first to have both, twelve votes each, round 20 the first with more than half, fourteen of 24. Round 21 is the first win by the bar set in round 11: sixteen votes, and three of four judges would publish it. Round 22 was a project the engine had never seen, and there it lost again, 7 of 24. So did round 23, 5 of 24, and round 24, 11 of 24. In twenty-four rounds one judge out of 96 found one more finished than what the same model makes alone. The last eighteen were made from one sentence, with nobody in between.

Every comparison is in the repository, the lost ones first: [1](docs/blind-1/README.md), [2](docs/blind-2/README.md), [3](docs/blind-3/README.md), [4](docs/blind-4/README.md), [5](docs/blind-5/README.md), [6](docs/blind-6/README.md), [7](docs/blind-7/README.md), [8](docs/blind-8/README.md), [9](docs/blind-9/README.md), [10](docs/blind-10/README.md), [11](docs/blind-11/README.md), [12](docs/blind-12/README.md), [13](docs/blind-13/README.md), [14](docs/blind-14/README.md), [15](docs/blind-15/README.md), [16](docs/blind-16/README.md), [17](docs/blind-17/README.md), [18](docs/blind-18/README.md), [19](docs/blind-19/README.md), [20](docs/blind-20/README.md), [21](docs/blind-21/README.md), [22](docs/blind-22/README.md), [23](docs/blind-23/README.md), [24](docs/blind-24/README.md). The judges are language models that see stills and read the words, which is weaker than people watching. [Every film that was made on the way, also the flops, is on the website](https://keerthivasan-venkitajalam.github.io/Lanternist/), step by step.

lanternist is how the films about [critwall, Wicketgate, vaultlint and hgc-jepa](https://keerthivasan-venkitajalam.github.io/Lanternist/#films) were made, turned into an MCP server. They came first, with the same steps and no server yet. [What was learned from them](docs/craft.md) is what it checks now.

## By hand

The same steps from a terminal, for scripts and for agents without MCP:

```bash
lanternist start .            # the first card (--free for your own posters, --form pages|solid|print)
lanternist submit . answer.json
lanternist look . --film      # the whole film on one sheet
lanternist film . final
```

## What it does not do

- It does not make pictures with a generative model. No faces, no crowds, no filmed footage. Everything is built, drawn or taken from your project.
- It is as good as the model that drives it. A small model gets a film that holds together, not a great one.
- It takes a while. A film took between 16 minutes and more than an hour of an agent's work, and the tokens that go with it.
- Without a graphics card the processor draws. That takes many times as long, and it uses fewer light rays, so solid scenes are grainier.
- The measurements find what is unreadable, empty, hidden or repeated. They cannot tell a good idea from a dull one.
- A film is code your agent wrote. It runs in a browser that can reach the folder of the film and nothing else. [Details](SECURITY.md)

## Work on it

```bash
npm ci
npm run check        # lint, types, build, and a whole film from a small project
npm run build:site   # the website, into dist-site
```

[What was read before building it](docs/research.md) • [Changes](CHANGELOG.md)
