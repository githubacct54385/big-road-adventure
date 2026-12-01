# The Big Road Adventure

[![test](https://img.shields.io/github/check-runs/githubacct54385/big-road-adventure/main?nameFilter=test&label=test)](https://github.com/githubacct54385/big-road-adventure/actions/workflows/test.yml?query=branch%3Amain)
[![webkit](https://img.shields.io/github/check-runs/githubacct54385/big-road-adventure/main?nameFilter=webkit&label=webkit)](https://github.com/githubacct54385/big-road-adventure/actions/workflows/test.yml?query=branch%3Amain)

A family board game that runs in a web browser. Two to four players take turns on one computer. Spin, drive down a winding road, get a job, make pals, buy homes, and see who has the most cash at the end. It was made for playing with young children: lots of pictures, short words where possible, and a button that reads the screen aloud.

## Screenshots

| Drive down the winding road | Make your own driver and car |
| --- | --- |
| ![Cars on a winding road with colorful spaces. A side panel shows the spinner and each player's cash.](docs/screenshots/road.png) | ![The setup screen with four players, each choosing a driver, hat and car.](docs/screenshots/setup.png) |
| **Snow Hills: a snowy map with its own road** | |
| ![Cars on a snowy road with snow-covered trees and a stop sign. The same side panel shows the spinner and each player's cash.](docs/screenshots/snow.png) | |
| **Buy a home** | **Everybody spins in a contest** |
| ![A choice between a castle and a log cabin, showing what each can sell for.](docs/screenshots/homes.png) | ![The result of a seed spit contest, with a spin for each player and the winner in gold.](docs/screenshots/contest.png) |

Emoji pictures look a little different from one computer to another.

## What you need

- A current web browser. The automated tests use Chromium, the engine inside Chrome and Edge. **Safari and Firefox have not been fully tested yet.**
- A keyboard. A mouse or trackpad works too.
- A window of at least 1280 × 720.
- 2 to 4 players. There are no computer players and no online play.
- Sound is optional. Read aloud uses the voice built into your browser.

You do not need to install anything or make an account.

## How to play it

### Option 1: play in your browser

**[Play The Big Road Adventure](https://githubacct54385.github.io/big-road-adventure/)**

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

On the first screen you can pick a **map**, a **Long** or **Short** game, and **Quick** or **Calm** turns. In Quick turns, short messages close by themselves after a few seconds. In Calm turns, every message waits.

### The maps

There are two maps. They have the same rules, the same spots and the same cards. Only the look of the road and the names of its parts are different.

| Map | Key on the first screen | What it is like |
| --- | --- | --- |
| **Big Road** (the first one) | B | A winding road through green hills, past a river |
| **Snow Hills** | H | A road that climbs in rings around a snowy mountain, with a frozen lake and snowy stop signs |

Big Road is chosen when the game opens. The game does not remember your choice, because it does not save anything.

The full rules are in [docs/rules.md](docs/rules.md).

## Privacy

The game has no accounts, ads or tracking, and it sends nothing over the internet. It does not save your game: closing or reloading the page ends it. If you play through the web link, GitHub hosts the page and has its own rules about visitor data.

## Work on the game

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and how to send a change. It also explains [the checks that run on GitHub](CONTRIBUTING.md#the-checks-on-github).

## License

[MIT](LICENSE). See [CREDITS.md](CREDITS.md).
