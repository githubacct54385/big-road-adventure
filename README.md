# The Big Road Adventure

A family board game that runs in a web browser. Two to four players take turns on one computer. Spin, drive down a winding road, get a job, make pals, buy homes, and see who has the most cash at the end. It was made for playing with young children: lots of pictures, short words where possible, and a button that reads the screen aloud.

## What you need

- A current web browser. The automated tests use Chromium, the engine inside Chrome and Edge. **Safari and Firefox have not been fully tested yet.**
- A keyboard. A mouse or trackpad works too.
- A window of at least 1280 × 720.
- 2 to 4 players. There are no computer players and no online play.
- Sound is optional. Read aloud uses the voice built into your browser.

You do not need to install anything or make an account.

## How to play it

### Option 1: play in your browser

Open `https://githubacct54385.github.io/big-road-adventure/`

(This link works after the owner of the repository turns it on. See [Publishing](CONTRIBUTING.md#publishing).)

### Option 2: download it and play without the internet

1. Open the **Releases** page of this repository and download `big-road-adventure.zip`.
2. Unzip it. On a Mac, double-click the ZIP file.
3. Open the `big-road-adventure` folder and double-click `index.html`.

Keep the files together: `index.html` needs the `css` and `js` folders beside it.

### Keys

| Key | What it does |
| --- | --- |
| Space | Spin, or close a message with one button |
| 1 to 9 | Pick a choice (big choices then need Return) |
| Arrow keys, then Return | Move between choices and pick one |
| R | Read the screen aloud |
| M | Show the whole map, or zoom back in |
| N | Music on or off |
| S | All sound on or off |
| Esc | Take a break |

On the first screen you can pick a **Long** or **Short** game, and **Quick** or **Calm** turns. In Quick turns, short messages close by themselves after a few seconds. In Calm turns, every message waits.

The full rules are in [docs/rules.md](docs/rules.md).

## Privacy

The game has no accounts, ads or tracking, and it sends nothing over the internet. It does not save your game: closing or reloading the page ends it. If you play through the web link, GitHub hosts the page and has its own rules about visitor data.

## Work on the game

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and how to send a change. It also explains [the checks that run on GitHub](CONTRIBUTING.md#the-checks-on-github).

## License

[MIT](LICENSE). See [CREDITS.md](CREDITS.md).
