# Why this film looks the way it does

**One Page Through the Gate**, 113 seconds, 16:9. The product is Wicketgate: github.com/Keerthivasan-Venkitajalam/Wicketgate

## The idea
One person's request for one commit rides through a night town so full of crawler traffic that every road is jammed, until an arched gate lets traffic in by what it costs.

- A road packed with identical traffic up to a small house with two lit windows: A small site can only work on a couple of pages at once; expensive pages from crawlers fill that time
- A guard counting number plates and finding every plate new: A limit per address never triggers when each address appears once or twice
- A barrier that hands out puzzles: A CAPTCHA or proof of work asks visitors to solve something, and real browsers solve it too
- An arched gate with a scale: what does your page cost: Each request is charged what its kind of page usually costs
- A short lit waiting bay, four seconds: A stranger who has to wait gets a plain page that continues by itself
- The open road to the house: Returning visitors and cheap pages keep flowing

The picture to remember: A single lit card at a great arched gate with a long line of identical grey ones waiting beside the road
The rule for the eye: One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.
Where the comparison ends: Requests are not cars: nobody drives them one by one, and a waiting request is sent away with a page that asks again, not parked.

## The rule it shows
The site has only so many seconds of work each second; every page is charged what it usually costs, so when time runs short the dear pages from strangers wait and cheap pages and returning visitors pass. See `wicketgate-core/src/gate.rs:1`.

## What is said, and what it rests on
| When | Words | Evidence |
|---|---|---|
| 0:00 | Someone wants to read one commit on a small code site. |  |
| 0:04 | It is late, and they are not alone on the road. |  |
| 0:08 | A small mirror got 745,104 requests in one day. | "745,104 requests and 175 GB of traffic in 24 hours" (`README.md`) |
| 0:14 | Each address came once or twice, | "745,104 requests and 175 GB of traffic in 24 hours" (`README.md`) |
| 0:17 | so a limit per address never noticed. | "Each address appeared once or twice, so a limit per address never triggered." (`README.md`) |
| 0:21 | Wicketgate is a small gate that stands in front of your site. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:25 | It learns what each page costs and makes the expensive ones take turns. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:29 | It never asks you to prove you are human. | "No CAPTCHA, no JavaScript, no account, no cloud." (`README.md`) |
| 0:32 | Here a page gets weighed by the time it takes your server. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:36 | All those commit addresses are one kind of page, with one price. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:41 | Someone already browsing goes first. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:44 | A cheap page keeps flowing for everybody. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:46 | A stranger asking for a dear one is told to wait a little. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 0:51 | Waiting is one plain page, with no puzzle and no script. | "No CAPTCHA, no JavaScript, no account, no cloud." (`README.md`) |
| 0:55 | It opens by itself, usually after about four seconds. | "**Someone new can wait while the site is under load,** usually about four seconds and sometimes longer." (`README.md`) |
| 1:01 | A false Googlebot is refused when the gate is protecting. | "When protecting, a false Googlebot is refused." (`README.md`) |
| 1:04 | A git clone or push never waits. | "`robots.txt`, `/.well-known/`, git clone, fetch and push, and Git LFS never wait." (`README.md`) |
| 1:08 | This is the page a stranger sees. |  |
| 1:10 | The owner sees what is being held back, | "visitors who are already browsing go first, strangers wait a few seconds on a plain HTML page, and cheap pages keep flowing for everybody." (`README.md`) |
| 1:12 | and the price of each kind of page. | "Wicketgate is a reverse proxy that **learns what each kind of page costs** your server." (`README.md`) |
| 1:17 | In the demo, a typical page took ten seconds without the gate. | "People: a typical page takes 10.0 s 241 ms" (`film/research/demo.txt`) |
| 1:21 | With it, 241 milliseconds. | "People: a typical page takes 10.0 s 241 ms" (`film/research/demo.txt`) |
| 1:26 | Try it on an old access log first. | "It reads nginx, Apache and Caddy logs and reports which pages cost the most, how much work would have been saved" (`README.md`) |
| 1:29 | Then let it only watch, or look for leaked secrets. | "Wicketgate starts in **observe** mode: everything passes, and the dashboard shows who *would* have waited." (`README.md`) |
| 1:33 | An app can also carry the gate inside itself. | "Middleware for Express, Fastify, Koa and `node:http`, for apps that cannot have a proxy in front" (`README.md`) |
| 1:38 | It does not stop crawlers from reading your site. | "**It does not stop crawlers from reading your site.** It limits how much of your server they can use." (`README.md`) |
| 1:42 | So the one commit arrives, and the crowd gets the time left over. |  |
| 1:46 | Start by letting it watch. | "Wicketgate starts in **observe** mode: everything passes, and the dashboard shows who *would* have waited." (`README.md`) |

## What it does not do
- It does not stop crawlers from reading the site; it limits how much of the server they use. (`README.md`)
- It is new and has been tested with simulated crowds, not on a busy public site. (`README.md`)
- Someone new can wait while the site is under load. (`README.md`)
- The slowest pages barely improve under heavy load. (`README.md`)

## The look
the request of one reader for one commit page, on its way
A single lit card at a great arched gate with a long line of identical grey ones waiting beside the road
Materials: printing ink, paper. Fonts: Big Shoulders, Jost, Courier Prime. Music in A minor, 122 beats a minute, played by pluck, rhodes, marimba, reed, kalimba, organ, flute.

## The scenes
- 0:00 **open** (open): A letter as tall as a tower against the sun: an envelope. It opens at the second sentence One thing as tall as a tower, and something happens to it at sentence 2
- 0:08 **flood** (break): A luggage cart under a lamp; REQUESTS, PER ADDRESS, LIMIT fall onto it one after the other A luggage cart
- 0:21 **name** (name): The way over the border under the sign WICKETGATE: people pass, then the barrier falls in front of the traveller A border
- 0:32 **cost** (part): A scales as tall as a tower against the sun: a balance. It tips at the second sentence One thing as tall as a tower, and something happens to it at sentence 2
- 0:41 **turns** (part): A departure board high above the travellers, its tiles turn until REGULARS, CHEAP PAGES, STRANGERS stand there A departure board
- 0:51 **wait** (part): A hourglass as tall as a tower against the sun: the sand runs One thing as tall as a tower, and something happens to it at sentence 2
- 1:00 **bots** (part): A glass as tall as a tower against the sun, on it "GOOGLEBOT?": a magnifying glass, the words is seen through it One thing as tall as a tower, and something happens to it at sentence 2
- 1:07 **proof** (proof): The real program at work behind the brass counter: waiting.png, dashboard-light.png, price-card@4x.png The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences
- 1:16 **typical** (proof): A skyline at dusk whose towers are real numbers: WITHOUT, WITH GATE A town that grows out of the ground
- 1:26 **whole** (whole): The way splits: from one line run coloured lines to REPLAY, OBSERVE, AUDIT, ADAPTERS, and one departs on each One line becomes many: the points are set at sentence 2 and the lines run on in their colours to 2 to 7 signs; at sentence 3 everything drives off
- 1:37 **limit** (turn): Through a window BLOCKING go by without a stop From a window: 1 to 3 places go by where it does not stop
- 1:42 **end** (return): It leaves along its way into the sun under fireworks, and the name stands large above it The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address

## Ideas that lost
Never judged in pairs: the idea was picked by hand.
- A bakery with two ovens serves the neighbour who wants one roll while a thousand masked customers each order a wedding cake, one cake each.
- A harbour with two berths lets the small ferry in while the heavy freighters, each under a new flag, lie off and take turns.

## Weak places that are left
- flood: The request card hides the cart for the first seconds.
- wait: Looks like the other giant scenes.
- limit: One sign with a terse line.

Made with lanternist. `film/` holds everything it was made of: `script.json`, `look.json`, `world.mjs`, `shots/`, `score.json`, `voice/`.
