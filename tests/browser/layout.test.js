// Checks that the busiest screens fit a small laptop window without scrolling.
const test = require('node:test');
const assert = require('node:assert/strict');
const { engine, open, playToEnd } = require('./helpers');

let browser;
test.before(async () => { browser = await engine.launch(); });
test.after(async () => { await browser.close(); });

// How far the middle pop-up has to scroll, and how far any button sticks out of the window.
const overflow = page => page.evaluate(() => {
  const stage = document.getElementById('stage');
  if (getComputedStyle(stage).display === 'none') return { scroll: 0, out: 0 };
  const buttons = [...stage.querySelectorAll('button')].map(b => b.getBoundingClientRect().bottom - innerHeight);
  return { scroll: stage.scrollHeight - stage.clientHeight, out: Math.max(0, ...buttons) };
});

for (const height of [720, 780])
  test(`every story card and turn summary fits at 1280 x ${height}`, { timeout: 480000 }, async () => {
    const { page, errors } = await open(browser, { height });
    const cards = await page.evaluate(() => BRA.CARDS.map(c => c.title));
    const seen = new Set(), bad = new Map();
    for (let game = 1; game <= 8 && seen.size < cards.length; game++) {
      await page.keyboard.press('4');
      await page.locator('#start').click();
      // Some cards only come up with a pet, a kid or a home. Give every driver one of each,
      // so that any card can be shown and the test does not depend on luck.
      await page.evaluate(() => {
        for (const p of window.__bra.game.state.players) {
          p.riders.push({ name: 'Baby', emoji: '👶', perk: 'end', n: 12 }, { ...BRA.FRIENDS.find(f => f.name === 'Bo the dog') });
          p.homes.push(BRA.HOMES[0]);
        }
      });
      await playToEnd(page, {
        seed: game * 977 + height,
        each: async ({ q }) => {
          const o = await overflow(page);
          if (o.scroll > 2 || o.out > 0) bad.set(`${q.kind}: ${q.title}`, o);
          // Put a card nobody has seen yet on top of the pile.
          const title = await page.evaluate(done => {
            const shown = window.__bra.question?.action?.title;
            // Mix up the order, so that each run pairs cards with different drivers.
            const left = BRA.CARDS.filter(c => !done.includes(c.title) && c.title !== shown);
            const next = left[Math.floor(Math.random() * left.length)];
            const deck = window.__bra.game.state.deck;
            if (next) deck.push(next);
            return window.__bra.question?.kind === 'action' ? shown : null;
          }, [...seen]);
          if (title) seen.add(title);
        },
      });
      await page.locator('#menu .primary').click();
    }
    assert.deepEqual(cards.filter(c => !seen.has(c)), [], 'cards the test never showed');
    assert.deepEqual([...bad], [], 'screens that do not fit');
    assert.deepEqual(errors, []);
    await page.close();
  });

// The setup screen, with the map picker, must not need scrolling.
for (const height of [720, 780])
  for (const key of ['b', 'h'])
    test(`the setup screen fits at 1280 x ${height} with the ${key === 'b' ? 'first' : 'Snow Hills'} map picked`, async () => {
      const { page, errors } = await open(browser, { height });
      await page.keyboard.press(key);
      await page.keyboard.press('4');
      const fit = await page.evaluate(() => ({
        down: document.documentElement.scrollHeight - innerHeight,
        across: document.documentElement.scrollWidth - innerWidth,
        start: document.getElementById('start').getBoundingClientRect().bottom - innerHeight,
        picker: [...document.querySelectorAll('#maps button')].map(b => b.getBoundingClientRect().right - innerWidth),
      }));
      assert.ok(fit.down <= 0 && fit.across <= 0 && fit.start <= 0 && fit.picker.every(x => x <= 0), JSON.stringify(fit));
      assert.deepEqual(errors, []);
      await page.close();
    });

// The road split names are the longest labels on a Snow Hills screen. They must fit too.
for (const height of [720, 780])
  test(`the first road split on the Snow Hills map fits at 1280 x ${height}`, async () => {
    const { page, errors } = await open(browser, { height });
    await page.keyboard.press('h');
    await page.locator('#start').click();
    await page.waitForFunction(() => window.__bra.question?.kind === 'path');
    const o = await overflow(page);
    assert.ok(o.scroll <= 2 && o.out <= 0, JSON.stringify(o));
    assert.ok((await page.locator('#stageopts').textContent()).includes('Ski School'));
    assert.deepEqual(errors, []);
    await page.close();
  });
