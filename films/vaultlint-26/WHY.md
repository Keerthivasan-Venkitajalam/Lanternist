# Why this film looks the way it does

**Who Is Calling?**, 109 seconds, 16:9. The product is vaultlint: https://keerthivasan-venkitajalam.github.io/vaultlint/

## The idea
A depositor's shares leave a vault by the withdraw gate; at each gate a guard must ask who is calling, and the gate that forgot lets a stranger through.

- Gate 1: who is calling?: 4626-AUTH refuses a withdraw() that never checks msg.sender against the owner or an approval.
- Gate 2: what does the vault hold?: 4626-DONATION refuses a share price that follows the raw token balance.
- Gate 3: which way does the rounding go?: 4626-ROUNDING refuses a conversion that rounds in the user's favour.
- Gate 4: the guard is in place: The fixed withdraw() with the check passes, and the traveller leaves for the depositor.

The picture to remember: A gate with no guard in it, and a stranger walking out with a depositor's card.
The rule for the eye: One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.
Where the comparison ends: A real vault often puts its check in a modifier or a helper. vaultlint follows those six calls deep, but not guards in external calls, so the gate is not always as empty as the picture shows.

## The rule it shows
Does the code check that the caller is the owner, or was approved by the owner to spend their shares? See `src/detectors.ts:102`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | A depositor's shares sit in a vault, behind one lock. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 0:04 | Then a stranger calls withdraw, and nothing asks who they are. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 0:09 | The function takes an owner and pays a receiver. | "Anyone can withdraw for any owner" (`src/detectors.ts`) |
| 0:12 | It never checks whether the caller is that owner. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 0:15 | YieldCore lost $399K on 28 April 2026 to this mistake. | "YieldCore, 28 April 2026, $399K." (`src/explain.ts`) |
| 0:23 | vaultlint reads the Solidity behind a vault and reports the line that drains it. | "vaultlint audit src/Vault.sol" (`README.md`) |
| 0:29 | The rule asks the one question the vault forgot: who is calling. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 0:36 | The withdraw function looks like any other, and its signature hides nothing. | "4626-AUTH: nobody asks who is calling." (`fixtures/HackedPatterns.sol`) |
| 0:41 | Under the line it pays out the owner's shares to the receiver. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 0:45 | A share price that follows the raw token balance can be pushed by a direct transfer. | "totalAssets() returns asset.balanceOf(address(this)), so a direct transfer to the vault changes the share price." (`src/detectors.ts`) |
| 0:53 | The rule's own help says what to add: a check that msg.sender is the owner. | "EIP-4626 allows this only for the owner, or for a caller the owner approved." (`src/detectors.ts`) |
| 1:01 | Here is the real program at work, with its findings on the right. | "totalAssets() returns asset.balanceOf(address(this)), so a direct transfer to the vault changes the share price." (`src/detectors.ts`) |
| 1:06 | The backtest ran on 28 vaults that were robbed between 2020 and 2026. | "vaultlint was run on the exact source of 28 vaults that were robbed between 2020 and 2026, and on 22 that were not." (`README.md`) |
| 1:12 | 22 of 28 robbed vaults are caught by today's rules. | "**22 of 28**" (`README.md`) |
| 1:16 | Anyone can run the backtest again with one command. | "`npm run backtest` repeats it." (`README.md`) |
| 1:21 | Vyper contracts are not read at all. | "Vyper contracts are not read at all." (`README.md`) |
| 1:27 | It writes several output formats, from plain text to SARIF and HTML. | "Formats: `text` (default), `compact` (one line per finding, for editors and grep)" (`README.md`) |
| 1:32 | It can also write Foundry property tests for a vault. | "vaultlint invariants --vault MyVault --import ../src/MyVault.sol" (`README.md`) |
| 1:40 | Start with one line: vaultlint audit src/Vault.sol. | "vaultlint audit src/Vault.sol" (`README.md`) |

## What it does not do
- Findings are review prompts, not proofs. (`README.md`)
- It does not generate exploits and does not replace an audit. (`README.md`)
- Vyper contracts are not read at all. (`README.md`)
- It does no symbolic execution or economic simulation. (`README.md`)

## The look
The real signature of the withdraw function in fixtures/HackedPatterns.sol, line 22, which the rule reads., on its way
A gate with no guard in it, and a stranger walking out with a depositor's card.
Materials: printing ink, paper. Fonts: Alfa Slab One, Jost, JetBrains Mono. Music in A minor, 122 beats a minute, played by pluck, rhodes, marimba, reed, kalimba, organ, flute.

## The scenes
- 0:00 **padlock** (open): A padlock as tall as a tower against the sun: closed. It springs open at the second sentence One thing as tall as a tower, and something happens to it at sentence 2
- 0:09 **gap** (break): The traveller stays behind on the platform; a paper beside it says PAYS OUT against NONE The wrong one stays behind
- 0:23 **name** (name): It travels through open country past the signs VAULTLINT Along with it, out in the open; 0 to 3 signs come up and go by
- 0:29 **lever** (turn): A lever as tall as a tower against the sun: a switch as tall as a house. It is thrown at the second sentence One thing as tall as a tower, and something happens to it at sentence 2
- 0:36 **line** (part): The page stands in the sea like an iceberg; then the lens dives and the real lines lie below the surface Something stands on the water; at sentence 2 the lens dives, and below the line lies what is really in it
- 0:45 **coin** (turn): A magnet as tall as a tower against the sun: a horseshoe. From the second sentence on small things fly to it One thing as tall as a tower, and something happens to it at sentence 2
- 0:53 **stamp** (turn): A stamp as tall as a tower against the sun, on it "--fix": a rubber stamp. It comes down at the second sentence and leaves the words One thing as tall as a tower, and something happens to it at sentence 2
- 1:00 **page** (proof): The real program at work behind the brass counter: playground-light.png The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences
- 1:06 **city** (proof): A skyline at dusk whose towers are real numbers: ROBBED, CAUGHT A town that grows out of the ground
- 1:21 **pass** (turn): Through a window VYPER, EXPLOITS go by without a stop From a window: 1 to 3 places go by where it does not stop
- 1:27 **ways** (whole): The way splits: from one line run coloured lines to TEXT, SARIF, HTML, MARKDOWN, and one departs on each One line becomes many: the points are set at sentence 2 and the lines run on in their colours to 2 to 7 signs; at sentence 3 everything drives off
- 1:39 **depart** (return): It leaves along its way into the sun under fireworks, and the name stands large above it The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A vault's source travels to a reviewer's desk past rule checkpoints, and comes back with a list of what to fix.
- A coin dropped straight into a vault sinks down to the share price, and a buoy reads the new depth.

## Weak places that are left
- ways: The format labels are too small to read on a phone.
- page: The code on the playground screen is too small to read in the picture.
- pass: The VYPER and EXPLOITS signs are plain text on a stage.

## Let through
- padlock: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- gap: 2 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- name: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- lever: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- line: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- coin: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- stamp: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- letter: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- city: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- pass: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- ways: 2 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- depart: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- page: 1 measured faults. Reason: The title of each scene fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on, the titles read clearly on the sheets I looked at.
- gap: 2 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- line: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- coin: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- stamp: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- page: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- city: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- pass: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.
- lever: 1 measured faults. Reason: Each scene's title fades in over its first second, so the 1.0 s moment is measured mid-fade; from two seconds on the titles read clearly. The red PAYS OUT value on cream measures 4.07 to 1 and is the scene's warning colour; it reads clearly in the sheets I looked at.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
