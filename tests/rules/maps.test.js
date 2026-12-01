// The maps share every rule. Only their names, and the pictures in ui.js, differ.
const test = require('node:test');
const assert = require('node:assert/strict');
const { B, play } = require('./helpers');

const SECTIONS = ['college', 'career', 'town', 'hills', 'family', 'venture', 'scenic', 'highway', 'sunset'];

test('there is a first map and the Snow Hills map', () => {
  assert.deepEqual(B.MAP_IDS, ['classic', 'snow']);
  assert.equal(B.MAPS.snow.name, 'Snow Hills');
  assert.equal(B.layout('long').map, 'classic', 'the first map is the default');
  assert.equal(B.layout('long', 'nonsense').map, 'classic', 'an unknown map falls back to the first');
});

test('every map names every part of the road, in words a 6-year-old can read', () => {
  for (const [id, map] of Object.entries(B.MAPS)) {
    assert.deepEqual(Object.keys(map.names).sort(), [...SECTIONS].sort(), id);
    assert.equal(new Set(Object.values(map.names)).size, SECTIONS.length, `${id}: two parts share a name`);
    for (const name of [map.name, ...Object.values(map.names)]) {
      assert.ok(name.length <= 11, `${id}: ${name} is long`);
      for (const word of name.split(' ')) assert.ok(word.length <= 6, `${id}: ${word} is a long word`);
    }
  }
});

test('the three road splits sit in the same places on every map, with the map\'s own names', () => {
  for (const id of B.MAP_IDS) {
    const M = B.layout('long', id), forks = M.forks;
    assert.deepEqual(Object.keys(forks), ['0', '3', '4'], id);
    assert.deepEqual(Object.values(forks).map(f => f.opts.map(o => o[0])), [['college', 'career'], ['family', 'venture'], ['highway', 'scenic']]);
    for (const f of Object.values(forks)) for (const [road, emoji, label, sub] of f.opts) {
      assert.ok(emoji && label && sub, `${id} ${road}`);
      assert.ok(label.length <= 11, `${id}: ${label}`);
      assert.equal(label, B.MAPS[id].labels[road]);
    }
  }
});

test('both maps use the same spots', () => {
  for (const length of ['short', 'long']) {
    const a = B.layout(length, 'classic'), b = B.layout(length, 'snow');
    assert.deepEqual([a.leg, a.end, a.stops, a.patterns], [b.leg, b.end, b.stops, b.patterns]);
  }
});

test('Snow Hills plays the very same game as the first map, apart from the words', () => {
  // Same seed, same choices: money, places, ranks, and every question must match.
  const run = (map, length, n, seed) => {
    const kinds = [];
    const S = play({ n, length, seed, map, watch: item => { if (item.ask) kinds.push(item.ask.kind + ':' + item.ask.options.map(o => o.id).join(',')); } });
    return { kinds, end: S.players.map(p => [p.money, p.pos, p.rank, p.homes.length, p.riders.length, p.branch]), winner: S.winner };
  };
  for (const length of ['short', 'long'])
    for (const n of [2, 3, 4])
      for (let seed = 1; seed <= 40; seed++)
        assert.deepEqual(run('snow', length, n, seed), run('classic', length, n, seed), `${length} ${n} seed ${seed}`);
});

test('the story names the road a driver takes, using the map\'s name', () => {
  for (const [id, expected] of [['classic', 'School Road'], ['snow', 'Ski School']]) {
    let said = '';
    play({ n: 2, length: 'short', map: id, seed: 3, choose: q => q.kind === 'path' && q.options.some(o => o.id === 'college') ? 'college' : q.options.filter(o => !o.disabled)[0].id,
      watch: (item, S) => { said += S.log.join('\n'); } });
    assert.ok(said.includes(`takes ${expected}`), `${id}: ${expected}`);
    if (id === 'snow') assert.ok(!said.includes('School Road'));
  }
});
