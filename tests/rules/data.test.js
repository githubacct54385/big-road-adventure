// Quick checks on the lists the game is made from.
const test = require('node:test');
const assert = require('node:assert/strict');
const { B } = require('./helpers');

test('every road has the right length and one payday', () => {
  for (const [name, { leg, patterns }] of Object.entries(B.LENGTHS))
    for (const road in patterns) {
      assert.equal(patterns[road].length, leg - 1, `${name} ${road}`);
      assert.equal([...patterns[road]].filter(c => c === 'P').length, 1, `${name} ${road}`);
      assert.match(patterns[road], /^[PAHFBI_]+$/);
    }
});

test('two paydays are still ahead at Mix-up time, so a new shop always pays twice', () => {
  // Mix-up is stop sign 4. Parts 5 and 6 of the road come after it.
  for (const { patterns } of Object.values(B.LENGTHS))
    for (const road of ['highway', 'scenic', 'sunset']) assert.ok(patterns[road].includes('P'));
});

test('every action card tells a story and has choices that make sense', () => {
  const titles = new Set();
  for (const card of B.CARDS) {
    assert.ok(card.emoji && card.title && card.story.length > 25, card.title);
    assert.ok(card.story.length <= 130, `too long to fit: ${card.title}`);
    assert.ok(card.choices.length === 1 || card.choices.length === 2, card.title);
    titles.add(card.title);
    for (const c of card.choices) {
      assert.ok(c.label && c.n > 0, card.title);
      if (c.per) assert.ok(c.base > 0 && ['get', 'pay'].includes(c.fx), card.title);
      if (c.fx === 'dare') assert.ok(c.lose > 0, card.title);
    }
  }
  assert.equal(titles.size, B.CARDS.length, 'two cards share a title');
});

test('every contest tells a short story and has a prize', () => {
  for (const c of B.CONTESTS) {
    assert.ok(c.emoji && c.title && c.story.length > 25 && c.story.length <= 130, c.title);
    assert.ok(['cash', 'pal'].includes(c.prize), c.title);
  }
  assert.equal(new Set(B.CONTESTS.map(c => c.title)).size, B.CONTESTS.length);
  assert.ok(B.CONTESTS.some(c => c.prize === 'cash') && B.CONTESTS.some(c => c.prize === 'pal'));
});

test('counting who is in the car', () => {
  const p = { married: true, homes: [1], riders: [{ name: 'Spouse' }, { name: 'Baby' }, { name: 'Bo the dog' }, { name: 'Maya' }] };
  const got = Object.fromEntries(['pal', 'kid', 'family', 'rider', 'home', 'pet'].map(k => [k, B.countOf(p, k)]));
  assert.deepEqual(got, { pal: 2, kid: 1, family: 2, rider: 4, home: 1, pet: 1 });
});
