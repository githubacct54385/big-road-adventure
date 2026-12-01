// The map picker on the setup screen, and a whole game on each map.
const test = require('node:test');
const assert = require('node:assert/strict');
const { engine, open, playToEnd } = require('./helpers');

let browser;
test.before(async () => { browser = await engine.launch(); });
test.after(async () => { await browser.close(); });

const pressed = async page => page.evaluate(() => [...document.querySelectorAll('#maps button')].map(b => [b.textContent.trim(), b.getAttribute('aria-pressed')]));
const mapOf = page => page.evaluate(() => window.__bra.game.state.map.map);

test('the picker has two big buttons and the first map is chosen', async () => {
  const { page, errors } = await open(browser);
  assert.deepEqual(await pressed(page), [['Big Road B', 'true'], ['Snow Hills H', 'false']]);
  await page.locator('#start').click();
  assert.equal(await mapOf(page), 'classic');
  assert.deepEqual(errors, []);
  await page.close();
});

test('a map can be picked with the mouse or with the B and H keys', async () => {
  const { page, errors } = await open(browser);
  await page.getByRole('button', { name: /Snow Hills/ }).click();
  assert.deepEqual((await pressed(page)).map(x => x[1]), ['false', 'true']);
  await page.keyboard.press('b');
  assert.deepEqual((await pressed(page)).map(x => x[1]), ['true', 'false']);
  await page.keyboard.press('h');
  assert.deepEqual((await pressed(page)).map(x => x[1]), ['false', 'true']);
  // The player count keys still work, and the choice of map stays.
  await page.keyboard.press('3');
  assert.equal(await page.locator('#players .maker').count(), 3);
  assert.deepEqual((await pressed(page)).map(x => x[1]), ['false', 'true']);
  await page.locator('#start').click();
  assert.equal(await mapOf(page), 'snow');
  assert.deepEqual(errors, []);
  await page.close();
});

for (const [key, id, road, other] of [['b', 'classic', 'Sun Land', 'Star Peak'], ['h', 'snow', 'Star Peak', 'Sun Land']])
  test(`a Short game on the ${id} map draws its own road names and plays to the end`, { timeout: 240000 }, async () => {
    const { page, errors } = await open(browser);
    await page.keyboard.press(key);
    await page.getByRole('button', { name: /Short game/ }).click();
    await page.locator('#start').click();
    const board = await page.locator('#board').textContent();
    assert.ok(board.includes(road), `${road} is on the board`);
    assert.ok(!board.includes(other), `${other} is not on the board`);
    const roads = new Set();
    await playToEnd(page, {
      seed: 5,
      each: async ({ q }) => {
        if (q.kind === 'path') {
          const labels = await page.locator('#stageopts button').allTextContents();
          roads.add(labels.join('|'));
          assert.ok(labels.length === 2 && labels.every(Boolean));
        }
      },
    });
    assert.ok(roads.size >= 1, 'no road split came up');
    const text = [...roads].join(' ');
    if (id === 'snow') assert.ok(/Ski School|Snow Work|Cabin Road|Slope Road|Tunnel|Ridge/.test(text) && !/Fast Lane|Family Road|School Road/.test(text), text);
    else assert.ok(/School|Work|Family Road|Action Road|Fast Lane|Long Way/.test(text) && !/Ski|Cabin|Tunnel|Ridge/.test(text), text);
    assert.equal(await page.locator('#menu.score .pl').count(), 2);
    // Play again goes back to the picker.
    await page.locator('#menu .primary').click();
    assert.ok(await page.locator('#maps').isVisible());
    assert.deepEqual(errors, []);
    await page.close();
  });
