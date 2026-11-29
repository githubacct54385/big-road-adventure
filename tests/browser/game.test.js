// Plays the real game in a real browser, using the keyboard.
const test = require('node:test');
const assert = require('node:assert/strict');
const { engine, open, look, press, playToEnd } = require('./helpers');

let browser;
test.before(async () => { browser = await engine.launch(); });
test.after(async () => { await browser.close(); });

for (const [players, length] of [[2, 'Long'], [4, 'Short'], [4, 'Long']])
  test(`${players} players can finish a ${length} game with the keyboard, then play again`, { timeout: 240000 }, async () => {
    const { page, errors } = await open(browser);
    await page.keyboard.press(String(players));
    await page.getByRole('button', { name: new RegExp(`${length} game`) }).click();
    await page.locator('#start').click();
    const kinds = new Set();
    // Count the "oof" sounds. There is one when each contest ends.
    await page.evaluate(() => { window.oofs = 0; const S = window.__bra.SFX, real = S.oof; S.oof = () => { window.oofs++; real(); }; });
    let splashes = 0, turn = '', contests = 0;
    await playToEnd(page, {
      seed: players * 11 + length.length,
      each: async ({ q }) => {
        kinds.add(q.kind);
        if (q.kind === 'contest') {
          assert.equal(await page.locator('#stage .spinbox').count(), players, 'a box for every driver');
          // The result screen is the one with a gold winner box.
          if (await page.locator('#stage .spinbox.champ').count()) contests++;
        }
        const state = await page.evaluate(() => { const S = window.__bra.game.state, p = S.players[S.current]; return { key: p.i + ':' + p.turns, name: p.name, left: S.players.filter(x => !x.rank).length, splash: document.getElementById('turnsplash')?.textContent || '' }; });
        // A big name shows when the turn passes to the next player.
        if (state.key !== turn && state.left > 1 && ['roll', 'path', 'job'].includes(q.kind)) { turn = state.key; assert.ok(state.splash.includes(`${state.name}'s turn!`), 'no name for ' + state.name); splashes++; }
      },
    });
    assert.ok(splashes > 10);
    const [fewest, most] = players === 2 ? [1, 2] : [3, 4];
    assert.ok(contests >= fewest && contests <= most, `${contests} contests in one game`);
    assert.equal(await page.evaluate(() => window.oofs), contests, 'one oof for every contest');
    // The game is random here, so only ask for screens that cannot be missed. A Pal or Home screen
    // can be missing from a smaller or shorter game. A long 4-player game has so many turns that
    // both of them show up.
    const always = ['roll', 'summary'], busy = players === 4 && length === 'Long' ? ['house', 'friend'] : [];
    for (const kind of [...always, ...busy]) assert.ok(kinds.has(kind), kind);
    assert.ok(!kinds.has('done'));
    assert.equal(await page.locator('#menu.score .pl').count(), players);
    assert.ok(await page.locator('#menu.score .award-line span').count() >= players);
    await page.locator('#menu .primary').click();
    assert.ok(await page.locator('#setup').isVisible());
    await page.locator('#start').click();
    assert.equal((await look(page)).over, false);
    assert.deepEqual(errors, []);
    await page.close();
  });

test('the recorded sound clips can be read by the browser', async () => {
  const { page, errors } = await open(browser);
  const names = await page.evaluate(() => Object.keys(window.BRA_CLIPS));
  assert.equal(names.length, 6);
  await page.keyboard.press('2'); // any key lets the browser turn on sound
  await page.waitForFunction(n => window.__bra.clips.length === n, names.length, { timeout: 10000 });
  assert.deepEqual(await page.evaluate(() => window.__bra.clips.sort()), names.sort());
  assert.deepEqual(errors, []);
  await page.close();
});

// Walks into a screen where only one button is possible and returns it.
async function reachMessage(page) {
  for (let i = 0; i < 600; i++) {
    const { q } = await look(page);
    if (q && q.options.length === 1 && ['note', 'event', 'action'].includes(q.kind)) return q;
    if (q) await press(page, q, i); else await page.waitForTimeout(5);
  }
  throw new Error('no message came up');
}
const same = (page, title) => page.evaluate(t => window.__bra.question?.title === t, title);

test('in Quick turns a message closes by itself, but not while paused', async () => {
  const { page, errors } = await open(browser, { auto: 1500 });
  await page.locator('#start').click();
  const q = await reachMessage(page);
  assert.equal(await page.locator('.autobar').count(), 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(2200);
  assert.ok(await same(page, q.title), 'it closed during the break');
  await page.keyboard.press('Escape');
  await page.waitForFunction(t => window.__bra.question?.title !== t, q.title, { timeout: 4000 });
  assert.deepEqual(errors, []);
  await page.close();
});

test('Read aloud stops the clock', async () => {
  const { page } = await open(browser, { auto: 800 });
  await page.locator('#start').click();
  const q = await reachMessage(page);
  await page.keyboard.press('r');
  await page.waitForTimeout(1800);
  assert.ok(await same(page, q.title));
  assert.equal(await page.locator('.autobar').count(), 0);
  await page.close();
});

test('in Calm turns a message waits for the player', async () => {
  const { page } = await open(browser, { auto: 500 });
  await page.getByRole('button', { name: /Calm turns/ }).click();
  await page.locator('#start').click();
  const q = await reachMessage(page);
  await page.waitForTimeout(1500);
  assert.ok(await same(page, q.title));
  assert.equal(await page.locator('.autobar').count(), 0);
  await page.close();
});
