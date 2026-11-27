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
      await playToEnd(page, {
        seed: game * 977 + height,
        each: async ({ q }) => {
          const o = await overflow(page);
          if (o.scroll > 2 || o.out > 0) bad.set(`${q.kind}: ${q.title}`, o);
          // Put a card nobody has seen yet on top of the pile.
          const title = await page.evaluate(done => {
            const shown = window.__bra.question?.action?.title;
            // Some cards only come up for players with a pet, a home and so on, so mix up the order.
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
