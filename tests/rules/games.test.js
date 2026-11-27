// Plays many whole games with random choices and checks the rules after every step.
// Set GAMES to play more of them: GAMES=6000 npm run test:rules
const test = require('node:test');
const assert = require('node:assert/strict');
const { B, play } = require('./helpers');

const GAMES = Number(process.env.GAMES) || 600;
const seen = { payday: 0, lucky: 0, summary: 0, borrowed: 0, repaid: 0, cards: new Set(), perCards: 0, dares: 0, trophies: {}, several: 0, tie: 0, owedByBills: 0 };

function check(n, length, seed) {
  // What each player got this turn, to compare with the turn summary.
  let paydays = [], answer;
  let unreported = [0, 0, 0, 0];
  const S = play({
    n, length, seed, bump: seed % 2 === 0,
    choose: (q, state) => { const open = q.options.filter(o => !o.disabled); answer = open[(seed * 31 + state.players[q.player].turns * 7 + state.players[q.player].pos + open.length) % open.length]; return answer.id; },
    watch(item, S) {
      const before = S.players.map(p => ({ money: p.money, iou: p.iou, homes: p.homes.length }));
      if (item.payday) { seen.payday++; assert.equal(item.payday.total, item.payday.pay + item.payday.bonus + item.payday.shop); paydays.push(item.payday); unreported[item.payday.i] += item.payday.total; }
      if (item.lucky) seen.lucky++;
      const q = item.ask;
      for (const p of S.players) {
        assert.ok(Number.isFinite(p.money) && p.iou >= 0 && p.iou <= B.MAX_BORROW);
        assert.ok(p.pos >= p.lastStop && p.pos <= S.map.end);
        assert.ok(p.homes.length <= 2 && p.riders.length <= 6 + (p.married ? 1 : 0));
        assert.ok(p.shop >= 0 && p.shop <= 2);
        // A worker never paid for school, so only bills can have put them below zero.
        if (p.money < 0 && p.branch[0] === 'career') seen.owedByBills++;
      }
      if (!q) return;
      assert.doesNotMatch(q.title + q.text + q.options.map(o => o.label + (o.sub || '')).join(), /undefined|NaN/);
      assert.ok(q.options.some(o => !o.disabled), q.kind);
      assert.notEqual(q.kind, 'done', 'the old All done screen is back');
      const p = S.players[q.player];
      if (p.money < 0) for (const o of q.options) {
        if (o.house) assert.ok(o.borrow > 0, 'a home with no ticket while in debt');
        else if (o.num || ['toy', 'shop', 'fix'].includes(o.id)) assert.ok(o.disabled, 'bought something while in debt: ' + q.title);
      }
      if (q.kind === 'summary') {
        seen.summary++;
        assert.ok(q.items.length > 0);
        for (const x of q.items) assert.ok(Number.isFinite(x.n) && x.label && x.emoji);
        for (const d of paydays.splice(0)) { assert.ok(q.items.some(x => x.i === d.i && x.emoji === '💰' && x.n === d.total), 'a payday is missing from the summary'); unreported[d.i] -= d.total; }
      }
      // A lone driver has no summary: the next spin screen tells them instead.
      if (q.kind === 'roll' && q.text.includes('Payday: $'))
        for (const d of paydays.splice(0)) { assert.ok(q.text.includes(`Payday: $${d.total}.`), q.text); unreported[d.i] -= d.total; }
      if (q.kind === 'action' && q.action) {
        const card = B.CARDS.find(c => c.title === q.action.title);
        seen.cards.add(card.title);
        for (const c of card.choices) if (c.per) assert.ok(B.countOf(p, c.per) > 0, `${card.title} came up with no ${c.per}`);
        const only = q.options.length === 1 && q.action.choices && q.action.choices[0];
        if (only && only.per) { seen.perCards++; const total = only.base + only.n * B.countOf(p, only.per); assert.equal(q.math.at(-1)[1], (only.fx === 'pay' ? '−$' : '+$') + total); }
        if (only && (only.fx === 'get' || only.fx === 'pay')) {
          const total = only.per ? only.base + only.n * B.countOf(p, only.per) : only.n;
          return () => assert.equal(p.money, before[p.i].money + (only.fx === 'pay' ? -total : total), card.title);
        }
      }
      return step => {
        if (answer.fx === 'dare') seen.dares++;
        // Only borrowing for a home may add a ticket.
        S.players.forEach((other, i) => {
          if (other.iou > before[i].iou) { assert.equal(q.kind, 'house', 'a ticket came from: ' + q.kind + ' ' + q.title); assert.equal(i, q.player); }
        });
        if (q.kind === 'house' && answer.house) {
          assert.equal(p.iou, before[p.i].iou + answer.borrow);
          assert.equal(p.money, before[p.i].money + B.TICKET * answer.borrow - answer.house.price);
          assert.equal(p.homes.length, before[p.i].homes + 1);
          if (answer.borrow) seen.borrowed++;
        }
        if (q.kind === 'repay') {
          const k = answer.id === 'later' ? 0 : Number(answer.id);
          assert.equal(p.iou, before[p.i].iou - k);
          assert.equal(p.money, before[p.i].money - B.REPAY * k);
          seen.repaid += k;
        }
      };
    },
  });

  assert.deepEqual(unreported, [0, 0, 0, 0], 'a payday was never reported');
  const best = Math.max(...S.players.map(p => p.money));
  assert.equal(S.players[S.winner].money, best, 'the winner has the most money');
  assert.equal(Boolean(S.tie), S.players.filter(p => p.money === best).length > 1);
  if (S.tie) seen.tie++;
  for (const p of S.players) {
    assert.equal(p.paid.size, 6);
    assert.ok(p.job);
    assert.equal(p.shop, 0, 'a shop did not pay twice');
    for (const s of p.sales) assert.equal(s.value, B.saleValue(s.house, s.spin) + (p.fixed.includes(s.house) ? B.FIX.more : 0));
  }
  // Trophies: everyone gets at least one, nobody more than five, and every "most" is true.
  assert.equal(S.awards.length, n);
  for (const [i, a] of S.awards.entries()) {
    assert.equal(a.i, i);
    assert.ok(a.list.length >= 1 && a.list.length <= B.MAX_TROPHIES);
    if (a.list.length > 1) seen.several++;
    assert.equal(new Set(a.list.map(t => t.id)).size, a.list.length);
    for (const t of a.list) {
      assert.doesNotMatch(t.title + t.why, /undefined|NaN/);
      seen.trophies[t.id] = (seen.trophies[t.id] || 0) + 1;
      const rule = B.AWARDS.find(x => x.id === t.id);
      if (rule) { const scores = S.players.map(rule.score); assert.ok(scores[i] > 0 && scores[i] === Math.max(...scores), 'false trophy ' + t.id); }
    }
  }
}

for (const length of ['short', 'long'])
  for (const n of [2, 3, 4])
    test(`${GAMES} ${length} games with ${n} players keep the rules`, () => {
      for (let g = 0; g < GAMES; g++) {
        const seed = g * 97 + n * 13 + (length === 'long' ? 1 : 2);
        try { check(n, length, seed); } catch (e) { e.message = `seed ${seed}: ${e.message}`; throw e; }
      }
    });

test('the games reached the parts we care about', () => {
  for (const key of ['payday', 'lucky', 'summary', 'borrowed', 'repaid', 'perCards', 'dares', 'several', 'owedByBills'])
    assert.ok(seen[key] > 0, key + ' never happened');
  assert.equal(seen.cards.size, B.CARDS.length, 'some cards never came up');
  for (const a of B.AWARDS) assert.ok(seen.trophies[a.id], `nobody ever won ${a.id}`);
});
