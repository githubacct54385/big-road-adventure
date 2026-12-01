# Plan: a second map, "Snow Hills"

Status: **draft, waiting for the owner's OK.** Nothing is built yet.

## Answers from the interview

| Question | Answer |
| --- | --- |
| Theme and name | Snowy mountains. Button name: **Snow Hills**. |
| Who is it for | Both the 6-year-old and the parent. |
| Look | New colors, new scenery **and a new road shape**. Hand-placed road points, like the first map. |
| Cars, stop signs, spot pictures | Cars and spot icons stay the same. **Stop signs get a snowy look.** |
| Road length | Same 6 legs and 5 stop signs. |
| Forks | Same 3 forks in the same places, with **themed names**. |
| Spot mix | Same patterns as the first map (Long and Short). |
| Lengths | Both Long and Short. |
| Twist | None. Same rules. |
| Map picker | Two big picture buttons on the setup screen, with key hints (1 and 2). |
| Default | The original map. Nothing is remembered (no saving). |
| Cards, jobs, pals, contests | Identical on both maps. |
| Game time | Same as the first map. |
| First map | Must play exactly as before. Nothing else is fixed. |
| Delivery | Screenshots, README, changelog section **0.2.0**. I do not bump `package.json` or tag. |

## What changes for the player

- The setup screen gets a "Map" row with two big buttons: the first map (name unchanged) and **Snow Hills**. Each shows a small preview picture. Keys `1` and `2` are shown on the buttons. The row sits with the other setup choices and must still fit 1280 by 720.
- On Snow Hills the world is white and blue: snowy hills, pines with snow, a frozen lake, a zigzag road up a mountain. Stop signs are snow-covered. Spots, cars and cards look the same.
- Road names change on Snow Hills. Proposed names (short words, to confirm):

| Place | First map | Snow Hills (proposed) |
| --- | --- | --- |
| Fork 1 | School Road / Work Road | Ski School / Snow Work |
| Leg 2 | Big Town | Snow Town |
| Leg 3 | Green Hills | Ice Lake |
| Fork 2 | Family Road / Action Road | Cabin Road / Slope Road |
| Fork 3 | Fast Lane / Long Way | Tunnel / Ridge |
| Leg 6 | Sun Land | Star Peak |

## Sketch of the Snow Hills road

A zigzag that climbs: it starts low on the left, switches back across the screen three times, and ends at the peak on the right. This is clearly different from the first map's winding loop. Final points are hand-placed during the build and checked on a screenshot.

```
 START                                    END (peak)
   o--.                                   .--o
       '--._          _.--._         _.--'
            '--.__.--'      '--.__.--'
```

## Technical plan

1. **Map data** in a new file `js/maps.js` (plain data, no screen code, loaded before the engine and UI):
   `id`, `name`, `emoji`, themed road and fork names, road points, palette. The first map's values are copied exactly from today's constants.
2. **Engine** keeps all rules. `create()` takes an optional `map` id (default: the first map). Patterns, stops and forks positions are **not** changed, because both maps use the same ones. Only names and fork labels come from the map. `FORKS` positions stay in one place in the engine, and the UI reads them instead of keeping the second copy (`FORKED`).
3. **UI**: `buildWorld()` takes the map's palette, road points and scenery set. The first map's drawing code path stays as it is, so its pictures do not change. Snow scenery (snow hills, snowy pines, frozen lake, cabins, a few animals) is code-drawn or emoji. No new assets.
4. **Setup screen**: the map row, keyboard keys `1` and `2`, layout fit. `index.html` gets the row, `ui.js` the logic, `style.css` the look.
5. **Not touched**: money, jobs, homes, pals, babies, lucky numbers, tickets, bumps, contests, awards, winning.

## Tests

- Data checks for every map: pattern lengths, exactly one payday per leg, paydays still ahead of stop 4, every name filled in and short.
- **First map unchanged**: the seeded simulation gives identical results before and after the change (compare outputs from `main` and the branch).
- Simulated games on both maps for every player count and both lengths, using `games.test.js`, with `GAMES=6000` before finishing. Because the patterns are the same, results should match between maps.
- Browser test: each map starts and finishes a game, and the map picker works by mouse and by keys `1` and `2`.
- Layout test: setup screen with the picker fits 1280 by 720 and 1280 by 780 on Chromium and WebKit. I keep the new WebKit checks small.
- `tools/balance.js` takes a map argument.

## Docs and delivery

- Screenshots in `docs/screenshots/` updated (setup screen, plus one of Snow Hills), taken with the default names.
- README section, `CHANGELOG.md` section "0.2.0", and `CONTRIBUTING.md` if the process changes. `docs/rules.md` stays the same because no rules change.
- Separate commits for code, tests, docs and screenshots, on branch `claude/laughing-fermi-4aqlzv`. A pull request against `main`, **not merged**. Version is not bumped and no tag is made.

## Risks and things I cannot test

- Real Safari. WebKit in CI is the closest stand-in.
- Whether the road shape looks good is a taste call. I will show screenshots first.
- A 6-year-old reading the new names. I picked short words, but the owner knows the child best.
