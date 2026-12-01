const assert = require('node:assert/strict');
const B = require('../../js/engine.js');

// The same seed always gives the same game, so a failing game can be played again.
function random(seed) {
  let s = (seed % 2147483646) + 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

const players = n => Array.from({ length: n }, (_, i) => ({ name: 'p' + i, token: String(i) }));

// Plays a whole game. choose(question, state) returns an option id.
// watch(item, state) sees each thing the engine yields, and may return a check to run after the answer.
function play({ n = 2, length = 'long', map = 'classic', seed = 1, bump = true, choose, watch } = {}) {
  const rng = random(seed);
  const game = B.create({ players: players(n), bump, first: seed % n, length, map }, rng);
  const pick = choose || (q => { const open = q.options.filter(o => !o.disabled); return open[Math.floor(rng() * open.length)].id; });
  let step = game.flow.next(), steps = 0;
  while (!step.done) {
    assert.ok(++steps < 30000, `game ${seed} never ended`);
    const question = step.value.ask;
    const check = watch && watch(step.value, game.state);
    step = game.flow.next(question ? pick(question, game.state) : undefined);
    if (typeof check === 'function') check(step);
  }
  assert.ok(game.state.over);
  return game.state;
}

module.exports = { B, play, players, random };
