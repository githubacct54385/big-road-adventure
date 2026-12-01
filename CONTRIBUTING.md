# Working on The Big Road Adventure

## Run it

There is no build step. Open `index.html` in a browser, change a file, and reload the page.

## Where things are

| Path | What is in it |
| --- | --- |
| `js/engine.js` | The rules, jobs, homes, pals, action cards and trophies, and the names of each map. No screen code. |
| `js/ui.js` | Screens, the map pictures (one road and scenery for each map), spinner, sound, music and keys |
| `js/art.js` | Home pictures, drawn with code |
| `css/style.css` | Looks and layout |
| `tests/rules/` | Rule checks that run in Node |
| `tests/browser/` | Full games played in a real browser |
| `tools/balance.js` | Shows how fair the choices are |
| `tools/build.js` | Makes a single HTML file of the whole game (optional) |

The engine is a generator. Each time it needs a player, it yields a question; the screen sends the answer back with `flow.next(id)`. That is why the tests can play thousands of games without a screen.

## Set up the tests

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npx playwright install chromium
npm test
```

`npm install` creates `package-lock.json`. Commit that file.

| Command | What it checks | Rough time |
| --- | --- | --- |
| `npm run test:rules` | Card and road lists, then 7,200 whole games (both maps) | Under a minute |
| `GAMES=6000 npm run test:rules` | The same with 72,000 games. Run before a release. | A few minutes |
| `npm run test:browser` | Keyboard games on both maps, Quick and Calm turns, and that cards and the first screen fit the window | A few minutes |
| `npm run balance` | Not pass or fail. Prints how money and wins differ between choices. Add a map: `node tools/balance.js 20000 snow` | About a minute |

To try the Safari engine: `npx playwright install webkit`, then `BROWSER=webkit npm run test:browser`. Passing that is a good sign, but it is not the same as testing Safari on a Mac.

A failing rules test prints a `seed` number. The same seed plays the same game again, as long as the rules have not changed.

## Adding a map

Every map has the same rules and the same spots. A map changes the words and the pictures only.

1. In `js/engine.js`, add an entry to `MAPS`: a `name`, an `emoji`, a name for each of the nine parts of the road (`names`), and the words for the six road choices (`labels`). Use short words a 6-year-old can read. `tests/rules/maps.test.js` checks this.
2. In `js/ui.js`, add the road: a hand-placed list of points like `SNOW`, and the scenery in `buildWorld()`. Add a small picture in `mapThumb()` and a key in `MAPKEY` for the first screen.
3. Check the first screen still fits at 1280 × 720 (`tests/browser/layout.test.js`).
4. The first map must draw and play exactly as before: its seeded games and its board picture must not change.

## Before you send a change

1. If you changed a rule, add or change a test for it, and update `docs/rules.md`.
2. Run `npm test`.
3. If money changed, run `npm run balance` before and after, and put both in your pull request.
4. Play a few turns by hand. Tests cannot tell you whether something is fun or clear.
5. Add a line to `CHANGELOG.md`.

## House rules for content

- Use your own words and pictures. Do not copy names, cards, art, music or text from other games, shows or books.
- The game is for young children. Keep stories kind and words short.
- No ads, tracking, accounts or loading things from other websites. A test fails if the game asks the internet for anything.
- Never put a real child's name, photo, voice or saved game in the repository, including in tests, screenshots and issues.

## The checks on GitHub

`.github/workflows/test.yml` runs on each pull request and each push to `main`. It has two jobs, because a screen that works in one browser engine can break in another.

| | `test` | `webkit` |
| --- | --- | --- |
| Purpose | The main check | An extra check for Safari-related problems |
| Rules tests | Yes | No |
| Browser tests | Chromium, the base for Chrome and Edge | WebKit, the base for Safari |
| If it fails | The whole run fails | The job fails, but does not fail the whole run |

### What gets tested

**Rules tests** run in Node.js without a browser. They check the game's data and play 3,600 simulated games (2 to 4 players, short and long). They check things such as money, tickets, trophies and the number of contests. Only `test` runs them, because they do not use a browser.

**Browser tests** use [Playwright](https://playwright.dev) to open the game and control it. They check that:

- sample games can be finished with the keyboard
- Quick turns, Calm turns, and how pause and Read aloud affect the message timer work as expected
- action cards, and the screens reached during those checks, fit in 1280 × 720 and 1280 × 780 windows

They also fail on page errors in most of these tests, and if the game asks the internet for anything.

### Why `webkit` does not block the run

The job has `continue-on-error: true`, so it works as a warning. It can still show a red X, so **check both jobs**. To make a WebKit failure fail the whole run, remove that line.

### What the checks do not tell you

- WebKit on GitHub's Linux machine is not the same as Safari on a Mac. The Chromium used here is also not the same as an installed Chrome or Edge.
- They cannot tell whether the game sounds good, looks right or is fun. Play it yourself too.
- Passing does not publish the game. The **Publish web link** workflow is started by hand and does not wait for these checks.

## Publishing

For the repository owner.

**Checks on every change.** See [The checks on GitHub](#the-checks-on-github).

**Web link.** In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**. Then open **Actions → Publish web link → Run workflow**. Run it again whenever you want the link to get the latest `main`. Finally, replace `OWNER` in `README.md` with your GitHub user name.

**ZIP release.** Set the version in `package.json` (for example `0.1.0`), add it to `CHANGELOG.md`, and merge. Then push a matching tag:

```sh
git tag v0.1.0
git push origin v0.1.0
```

`.github/workflows/release.yml` runs the tests, builds `big-road-adventure.zip` and attaches it to a new release.
