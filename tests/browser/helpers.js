const path = require('node:path');
const { pathToFileURL } = require('node:url');
const playwright = require('playwright');

// BROWSER=webkit runs the same tests with the engine that Safari is built on.
const engine = playwright[process.env.BROWSER || 'chromium'];

const GAME = pathToFileURL(path.join(__dirname, '..', '..', 'index.html')).href;

// Opens the game from the file, the same way a player does. fast skips the waiting and animation.
// auto is how long, in milliseconds, a message waits before closing itself in a fast test.
async function open(browser, { width = 1280, height = 720, fast = true, auto = 0 } = {}) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('request', r => /^https?:/.test(r.url()) && errors.push('the game asked the internet for ' + r.url()));
  await page.addInitScript(([f, a]) => { window.BRA_FAST = f; window.BRA_AUTO = a; }, [fast, auto]);
  await page.goto(GAME);
  return { page, errors };
}

// What is on screen right now, in a small form the tests can use.
const look = page => page.evaluate(() => {
  const q = window.__bra.question, c = window.__bra.ceremony;
  return {
    ceremony: c && (c.ready ? 'ready' : 'busy'),
    over: !!window.__bra.game && window.__bra.game.state.over,
    menu: getComputedStyle(document.getElementById('overlay')).display !== 'none',
    q: q && { kind: q.kind, title: q.title, player: q.player, options: q.options.map(o => ({ id: o.id, num: !!o.num, off: !!o.disabled })) },
  };
});

// Answers one question with the keyboard only.
async function press(page, q, pickIndex) {
  const open = q.options.map((o, k) => ({ ...o, k })).filter(o => !o.off);
  const want = open[pickIndex % open.length];
  if (q.options.length === 1) return page.keyboard.press(q.kind === 'roll' || q.kind === 'spin' ? 'Space' : 'Enter');
  // Arrow keys reach every choice, including ones past number 9.
  for (let i = 0; i < q.options.length + 1; i++) {
    const at = await page.evaluate(() => document.querySelector('.sel')?.dataset.id);
    if (at === want.id) return page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
  }
  throw new Error(`could not reach choice ${want.id} on ${q.title}`);
}

// Plays until the score card shows. each(state) runs on every new question.
async function playToEnd(page, { each, seed = 1 } = {}) {
  let s = seed, steps = 0, idle = Date.now();
  while (true) {
    const now = await look(page);
    if (now.over && now.menu && !now.ceremony) return steps;
    if (now.ceremony === 'ready') { await page.keyboard.press('Enter'); await page.waitForTimeout(20); continue; }
    if (now.ceremony === 'busy') { await page.waitForTimeout(100); continue; }
    if (!now.q) { if (Date.now() - idle > 20000) throw new Error('the game is stuck'); await page.waitForTimeout(5); continue; }
    idle = Date.now();
    if (each) await each(now);
    s = (s * 48271) % 2147483647;
    await press(page, now.q, s);
    if (++steps > 3000) throw new Error('the game never ended');
  }
}

module.exports = { engine, open, look, press, playToEnd };
