# Why this film looks the way it does

**Ask who is calling**, 95 seconds, 16:9. The product is vaultlint: npmjs.com/package/vaultlint-fhe

## The idea
The withdraw function is a bank withdrawal slip, because both pay out only when the caller is asked whether they are the owner of the shares

- the blank AMOUNT: assets
- the blank PAY TO: receiver
- the blank FROM THE ACCOUNT OF: owner
- the empty signature line that nobody looks at: no check of msg.sender
- the PAID stamp: safeTransfer to the receiver

The picture to remember: The lamp passes down the slip and the paper splits open along the line that is not there: a gap glows where the signature should be, and one typed line slides in and closes it
The rule for the eye: What is taken is red, what is asked is green
Where the comparison ends: A real slip is checked by a clerk at the moment; the tool reads the code beforehand

## The rule it shows
if a function burns the shares of an owner and never asks whether the caller is that owner or was allowed by them, it is reported See `src/vaults.ts:131`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | In April, one vault lost $399K. | "\| 2026-04-28 \| [YieldCore, RWAVault](https://www.darknavy.org/web3/exploits/yieldcore-rwavault-unauthorized-withdrawal/) \| $399K \|" (`docs/BACKTEST.md`) |
| 0:05 | Its code never asked who was calling. | "withdraw() and redeem() never asked whether the caller may spend the owner's shares." (`backtest/cases.json`) |
| 0:07 | Priya writes a vault, and Sam saves in it. |  |
| 0:11 | A stranger fills in a slip: pay me, from Sam. |  |
| 0:14 | It never asks, and the money is gone. | "withdraw() and redeem() never asked whether the caller may spend the owner's shares." (`backtest/cases.json`) |
| 0:19 | vaultlint reads the code before anyone else. | "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:24 | It reads the function line by line. | "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:32 | Anyone can withdraw anyone's deposit. | "Anyone can withdraw anyone's deposit to themselves." (`film/research/before.txt`); "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:37 | This is its real report on that code. | "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:41 | One critical finding, on the withdraw line. | "Anyone can withdraw anyone's deposit to themselves." (`film/research/before.txt`); "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:46 | So Priya adds one line that asks. |  |
| 0:50 | It runs again and finds nothing. | "$ node dist/cli.mjs audit film/research/case/VaultFixed.sol No findings." (`film/research/after.txt`); "Reads the Solidity behind a vault and reports the line that drains it: ERC-4626, ERC-7540 and Zama fhEVM contracts" (`README.md`) |
| 0:57 | It also checks vaults that are already deployed. | "# a deployed vault, from its verified source" (`README.md`) |
| 1:01 | It runs as a GitHub action on every change. | "uses: Keerthivasan-Venkitajalam/vaultlint@v1.5.0" (`README.md`) |
| 1:04 | Some findings come with a patch. | "Where the repair is mechanical, a finding comes with a patch" (`README.md`) |
| 1:07 | And it writes property tests for your vault. | "### Property tests for your vault" (`README.md`) |
| 1:09 | Encrypted and delayed vaults too. | "ERC-4626, ERC-7540 and Zama fhEVM contracts, in your repository or already deployed" (`README.md`) |
| 1:12 | On robbed vaults it knows, it catches 22 of 28. | "\| All hacks, with the rules as they are today and the chain read at the block before each \| **22 of 28** \|" (`README.md`) |
| 1:17 | On ones it had never seen: two of nineteen. | "\| Hacks the rules had never seen, rules frozen beforehand \| **2 of 19** \|" (`README.md`) |
| 1:21 | So read it as a warning, not a proof. | "Treat findings as review prompts, not proofs." (`README.md`) |
| 1:25 | Priya ships, and Sam keeps the money. |  |
| 1:29 | Ask who is calling. |  |

## What it does not do
- It does not replace an audit (`README.md`)
- Findings are review prompts, not proofs (`README.md`)
- Vyper contracts are not read (`README.md`)

## The look
A bank withdrawal slip, about 20 by 11 cm, pale mint security paper with a perforated counterfoil on the left, slightly curled at the right corner and lying a few degrees askew; printed with the real lines of withdraw() and three filled blanks, with a brass lamp's light on it
What is taken is red, what is asked is green
Materials: perforated slip paper, dark counter wood, brass. Fonts: Rokkitt, Atkinson Hyperlegible Next, IBM Plex Mono. Music in D dorian, 96 beats a minute, played by pluck, felt.

## The scenes
- 0:00 **open** (open): A blank withdrawal slip lies on a dark counter under a brass lamp, seen from fairly near, the words standing left The camera comes slowly nearer
- 0:07 **ask** (break): The same slip, seen from above; its blanks fill in: pay to a stranger, from the account of Sam; a red PAID stamp comes down The blanks fill and the stamp falls
- 0:18 **name** (name): The slip with its PAID stamp at rest under the lamp; a brass lamp head moves over it The lamp comes to the top of the slip
- 0:23 **tear** (turn): The slip with the real lines of withdraw printed on it; a band of lamp light goes down it line by line, the paper splits open where the check should be and a red gap glows The paper splits at line 15 and the gap glows red
- 0:37 **report** (proof): A tablet lies beside the slip with the real report on it; the camera goes close to the screen and then the finding alone fills the picture The camera goes from the tablet into the one finding
- 0:46 **fix** (proof): The slip with the gap; a typed paper strip with the added line slides into the gap, the gap closes, the red stamp turns into a green one, then the tablet shows the empty report The typed strip slides in and the red turns green
- 0:57 **whole** (whole): Out of the slip come more slips of the same paper, one after another, each with its name and real lines: a deployed address, a GitHub action, a patch, a property test, three vault standards Slips slide out one by one and lie in a row
- 1:12 **trust** (proof): Twenty eight small slip stubs lie in rows on the counter; a green stamp comes down on twenty two of them and six stay blank The stubs are stamped one after another
- 1:25 **return** (return): The first slip at rest, now with the typed line and a green stamp, on the right; on the left the shield mark, the name, one line and the address The name and the address come one after another

## Ideas that lost
- A saver who trusts what is written needs their deposit to stay theirs, and a vault that never asks who is calling stands in the way
- The audit report is the film, because its highlighted line is exactly the line that lets the stranger in
- A silent film of a teller who never looks up, because both pay whoever pushes a slip through without asking who they are
- The vault call is a cheque that the bank cashes unsigned, because both pay out only when the caller is asked whether they are the owner of the shares
- The source file is a ticket strip that pays a stranger, because both pay out only when the caller is asked whether they are the owner of the shares
- A developer who deploys tonight needs to know the vault pays only its owners, and one forgotten line stands in the way
- A vault is a cloakroom, because both hand back what was left there and must ask whose ticket it is
- A vault is a freight yard that hands goods to whoever is named, because both pay out only when the caller is asked whether they are the owner of the shares

## Weak places that are left
- trust: The stubs are too small to read
- name: Only the name arrives while the slip rests
- ask: The filled blanks are small on a phone

## Let through
- tear: The camera stands where it stood in "ask" and "fix". Reason: none was given
- report, "The real report": At 1.8 s these words lie on the object. Reason: In the frame at 1.8 s the headline stands alone at the top left over bare wood; the sheet is well below it and nothing is covered
- fix at 4.5 s: 56 % of it is full of small detail, most of it middle centre. Reason: The close-up is full of code because the added line is the point of the scene and must be readable; the headline at 2.3 s stands over the table above the slip
- fix at 6.7 s: 58 % of it is full of small detail, most of it middle left. Reason: The close-up is full of code because the added line is the point of the scene and must be readable; the headline at 2.3 s stands over the table above the slip
- fix, "One line asks first": At 2.3 s these words lie on the object. Reason: The close-up is full of code because the added line is the point of the scene and must be readable; the headline at 2.3 s stands over the table above the slip

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
