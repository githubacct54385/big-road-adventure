// How fair is the game? Plays many games and prints averages: node tools/balance.js [games] [map]
// map is classic (the default) or snow.
// The pretend players take the best paid job and choose almost everything else at random.
const { B, play, random } = require('../tests/rules/helpers');
const GAMES = Number(process.argv[2]) || 20000;
const MAP = process.argv[3] || 'classic';
if (!B.MAP_IDS.includes(MAP)) throw new Error(`unknown map ${MAP}. Use one of: ${B.MAP_IDS.join(', ')}`);

const pay = o => Number((o.sub || '').match(/\$(\d+)/)?.[1] || 0);
function run(length, n, forced) {
  const total = { school: [0, 0, 0], work: [0, 0, 0] }, options = {};
  let presses = 0, owe = 0, tickets = 0, trophies = 0;
  for (let g = 0; g < GAMES; g++) {
    const rng = random(g * 31 + n);
    let mine = null;
    const S = play({
      n, length, map: MAP, seed: g * 7 + n, bump: true,
      choose: q => {
        presses++;
        const open = q.options.filter(o => !o.disabled);
        if (q.kind === 'job') return open.slice().sort((a, b) => pay(b) - pay(a))[0].id;
        if (forced && q.player === 0 && q.title.includes(forced.title)) {
          const want = open.find(o => o.id === forced.id);
          if (want) { mine = true; return want.id; }
          mine = false;
        }
        return open[Math.floor(rng() * open.length)].id;
      },
    });
    for (const p of S.players) {
      const t = p.branch[0] === 'college' ? total.school : total.work;
      t[0] += p.money; t[1]++; if (S.winner === p.i) t[2]++;
      if (p.money < 0) owe++;
      tickets += p.iou;
    }
    trophies += S.awards.reduce((s, a) => s + a.list.length, 0);
    if (forced && mine !== false && mine) { options.money = (options.money || 0) + S.players[0].money; options.wins = (options.wins || 0) + (S.winner === 0); options.games = (options.games || 0) + 1; }
  }
  return { total, options, presses: presses / GAMES, owe: owe / (GAMES * n), tickets: tickets / (GAMES * n), trophies: trophies / (GAMES * n) };
}

const one = x => (Math.round(x * 10) / 10).toFixed(1);
console.log(`${GAMES} games in each row, on the ${MAP} map\n`);
for (const length of ['long', 'short'])
  for (const n of [2, 3, 4]) {
    const r = run(length, n), avg = t => one(t[0] / t[1]), wins = t => one(100 * t[2] / t[1]);
    console.log(`${length} ${n}p: school $${avg(r.total.school)} (wins ${wins(r.total.school)}%)  work $${avg(r.total.work)} (wins ${wins(r.total.work)}%)  answers per game ${Math.round(r.presses)}  end below $0: ${one(100 * r.owe)}%  trophies each ${one(r.trophies)}`);
  }
for (const [title, ids] of [['Mix-up', ['toy', 'shop', 'fix', 'trip', 'job']], ['Wed or not', ['yes', 'no']]]) {
  console.log(`\n${title}: player 1 always picks one thing (only games where they could)`);
  for (const n of [2, 3, 4])
    for (const id of ids) {
      const o = run('long', n, { title, id }).options;
      console.log(`  ${n}p ${id.padEnd(5)} $${one(o.money / o.games)}  wins ${one(100 * o.wins / o.games)}%  (${o.games} games)`);
    }
}
