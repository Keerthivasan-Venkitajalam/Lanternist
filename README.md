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
| 3 | Story | Picks the picture that stays and a few others, and fills them with real data | One picture of the problem stays through the film. No number without a source, no advertising words, the real program on screen |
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

<!-- rounds: written by scripts/rounds.mjs -->
| Round | A film about a | Made by | Votes for lanternist, of 24 | Would publish it, of 4 |
|--:|---|---|--:|--:|
| [30](docs/blind-30/README.md) | cleaning robot | Sonnet | 6 | 0 |
| [29](docs/blind-29/README.md) | chat exporter | Sonnet | 8 | 0 |
| [28](docs/blind-28/README.md) | research project | Opus, against Opus | 9 | 1 |
| [27](docs/blind-27/README.md) | gate for crawlers | Sonnet | 6 | 0 |
| [26](docs/blind-26/README.md) | checker for contracts | Haiku, against Sonnet | 2 | 0 |
| [25](docs/blind-25/README.md) | design reviewer | Sonnet | 2 | 0 |
| [24](docs/blind-24/README.md) | checker for contracts | Sonnet | 11 | 1 |
| [23](docs/blind-23/README.md) | gate for crawlers | Sonnet | 5 | 0 |
| [22](docs/blind-22/README.md) | chat exporter | Sonnet | 7 | 0 |
| [21](docs/blind-21/README.md) | invoice checker | Sonnet | **16** | 3 |

<details><summary>Rounds 1 to 20</summary>

| Round | A film about a | Made by | Votes for lanternist, of 24 | Would publish it, of 4 |
|--:|---|---|--:|--:|
| [20](docs/blind-20/README.md) | invoice checker |  | 14 | 1 |
| [19](docs/blind-19/README.md) | invoice checker |  | 12 | 0 |
| [18](docs/blind-18/README.md) | invoice checker |  | 12 | 0 |
| [17](docs/blind-17/README.md) | invoice checker |  | 10 | 0 |
| [16](docs/blind-16/README.md) | invoice checker |  | 10 | 1 |
| [15](docs/blind-15/README.md) | invoice checker |  | 10 | 0 |
| [14](docs/blind-14/README.md) | invoice checker |  | 10 | 0 |
| [13](docs/blind-13/README.md) | invoice checker |  | 12 | 0 |
| [12](docs/blind-12/README.md) | invoice checker |  | 7 | 0 |
| [11](docs/blind-11/README.md) | invoice checker |  | 13 | 1 |
| [10](docs/blind-10/README.md) | invoice checker |  | 7 | 0 |
| [9](docs/blind-9/README.md) | invoice checker |  | 4 | 0 |
| [8](docs/blind-8/README.md) | PDF tool |  | 6 | 0 |
| [7](docs/blind-7/README.md) | PDF tool |  | 3 | 0 |
| [6](docs/blind-6/README.md) | PDF tool |  | 4 | 0 |
| [5](docs/blind-5/README.md) | PDF tool |  | 0 | 0 |
| [4](docs/blind-4/README.md) | invoice checker |  | 13 | 1 |
| [3](docs/blind-3/README.md) | invoice checker |  | 12 | 1 |
| [2](docs/blind-2/README.md) | invoice checker |  | 8 | 0 |
| [1](docs/blind-1/README.md) | invoice checker |  | 9 | 0 |

</details>
<!-- /rounds -->

A win is more than 12 votes and at least three judges who would publish it. There is one so far, on the project the engine had been tuned on for 17 films. The nine rounds after it are lost, on six other projects.

What repeats itself: films made with it have the more original idea and are remembered in most rounds up to 24, and they look less finished than what the same model makes alone. On projects it has never seen, one picture that is the problem itself beats a row of good comparisons. That is the lesson of rounds 25 to 28, and until then the engine itself had asked for many pictures. Round 29 was the first with one that stays. All four judges called that film the more original one, and would publish the other, because ours showed the program too late. Round 30 kept the next rule, the program in the first half, and lost too: it told a real robot on a real table as lorries on a road. What can be shown at its real work should be shown there. The guide says so now, and no film has tested it.

The judges are language models that see stills and read the words, which is weaker than people watching. [Every film that was made on the way, also the flops, is on the website](https://keerthivasan-venkitajalam.github.io/Lanternist/), step by step.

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
- It is as good as the model that drives it. A small model gets a film that holds together, not a great one: Haiku finished one alone and got 2 votes of 24 against a larger model without lanternist.
- It takes a while. The finished film alone needs about 8 minutes to be drawn. All in all a film took between 16 minutes and more than an hour of an agent's work, and the tokens that go with it.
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
