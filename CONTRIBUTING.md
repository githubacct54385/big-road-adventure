# Working on The Big Road Adventure

## Run it

There is no build step. Open `index.html` in a browser, change a file, and reload the page.

## Where things are

| Path | What is in it |
| --- | --- |
| `js/engine.js` | The rules, jobs, homes, pals, action cards and trophies. No screen code. |
| `js/ui.js` | Screens, map, spinner, sound, music and keys |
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
| `npm run test:rules` | Card and road lists, then 3,600 whole games | Under a minute |
| `GAMES=6000 npm run test:rules` | The same with 36,000 games. Run before a release. | About a minute |
| `npm run test:browser` | Keyboard games, Quick and Calm turns, and that cards fit the window | A few minutes |
| `npm run balance` | Not pass or fail. Prints how money and wins differ between choices. | About a minute |

To try the Safari engine: `npx playwright install webkit`, then `BROWSER=webkit npm run test:browser`. Passing that is a good sign, but it is not the same as testing Safari on a Mac.

A failing rules test prints a `seed` number. The same seed plays the same game again, as long as the rules have not changed.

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

## Publishing

For the repository owner.

**Checks on every change.** `.github/workflows/test.yml` runs the tests on each pull request and on `main`.

**Web link.** In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**. Then open **Actions → Publish web link → Run workflow**. Run it again whenever you want the link to get the latest `main`. Finally, replace `OWNER` in `README.md` with your GitHub user name.

**ZIP release.** Set the version in `package.json` (for example `0.1.0`), add it to `CHANGELOG.md`, and merge. Then push a matching tag:

```sh
git tag v0.1.0
git push origin v0.1.0
```

`.github/workflows/release.yml` runs the tests, builds `big-road-adventure.zip` and attaches it to a new release.
