import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, forkOptions, townDo, townLeave, replay, roll, TUNING } from '../js/sim.js';
import { townInfo, canTown, applyTown, crewPlan, makeRumour, rumourText, candidate, tradeGain } from '../js/town.js';
import { generateCrew, generateRecruit } from '../js/crew.js';
import { makeFog, revealHeard, isSeen } from '../js/fog.js';
import { parse, serialize, SAVE_VERSION, MIGRATIONS } from '../js/state.js';
import { TOWN, SIZES, RUMOURS, TOWN_TEXT, ACTIONS } from '../js/data/town-data.js';

const SEEDS = ['long-road', 'a', 'b', 'c'];
const cache = new Map();
const world = (seed) => {
  if (!cache.has(seed)) { const w = generateWorld(seed); cache.set(seed, [w, buildGraph(w)]); }
  return cache.get(seed);
};

// Advance in small chunks until the caravan stands in a town (choosing roads by a hash at forks). Returns the state or null.
function toTown(g, limit = 40000) {
  let s = newGame(g, 0);
  for (let t = 0; t < limit; t += 20) {
    s = advanceTo(g, s, t);
    if (s.town) return s;
    if (s.arrived) return null;
    if (s.wait) { const o = forkOptions(g, s); const p = o[Math.floor(roll(g.seedInt, s.step, 7) * o.length)]; s = choose(g, s, p.edge, p.dir); }
  }
  return null;
}

test('data: sizes add up, every action and text is Czech text, prices are positive', () => {
  assert.ok(Math.abs(SIZES.reduce((a, z) => a + z.w, 0) - 1) < 1e-9);
  for (const z of SIZES) assert.ok(z.cs && z.wealth > 0 && z.price > 0 && z.recruit >= 0 && z.recruit <= 1);
  for (const k of Object.keys(TOWN.PRICE)) assert.ok(TOWN.PRICE[k] > 0);
  assert.ok(TOWN.SELL_RATE < 1, 'selling never beats buying');
  for (const a of ACTIONS) assert.ok(a.id && a.cs && a.sub);
  for (const v of Object.values(TOWN_TEXT)) assert.ok(typeof v === 'string' && v.length > 0);
  for (const tpl of [...RUMOURS.town, ...RUMOURS.dest]) assert.equal((tpl.match(/\{/g) || []).length, (tpl.match(/\}/g) || []).length);
});

test('sim: the caravan stops at a town, waits for the player, and the crew moves it on after the delay', () => {
  for (const seed of SEEDS) {
    const [, g] = world(seed);
    const s = toTown(g);
    assert.ok(s, seed + ': a town stop happens');
    assert.equal(s.pos.k, 'node');
    assert.equal(g.nodes[s.pos.node].kind, 'town');
    assert.notEqual(s.pos.node, s.dest);
    assert.equal(s.town.node, s.pos.node);
    assert.equal(s.towns[s.town.node].v, 1);
    // Waiting costs nothing and moves nothing.
    const wait = advanceTo(g, s, s.town.since + TUNING.TOWN_DELAY_STEPS); // the crew acts when step - since reaches the delay, i.e. while stepping from this step
    assert.deepEqual({ ...wait, step: s.step, clock: s.clock }, { ...s, step: s.step });
    // Then the crew does its errands once and moves on.
    const after = advanceTo(g, s, s.town.since + TUNING.TOWN_DELAY_STEPS + 1);
    assert.equal(after.town, null);
    const d = after.decisions.filter((x) => x.tw !== undefined);
    assert.equal(d.length, 1);
    assert.equal(d[0].by, 'c');
    assert.ok(d[0].w >= 0, 'names who spoke');
    assert.ok(after.pos.k === 'edge' || after.wait, 'on the road or at a fork');
  }
});

test('sim: the start and the destination never stop the caravan', () => {
  const [, g] = world('long-road');
  const s = newGame(g, 0);
  assert.equal(s.town, null);
  let t = advanceTo(g, s, 1);
  assert.equal(t.town, null);
  // Walk the whole way on crew picks: it must arrive, and never be in a town at arrival.
  for (let i = 0; i < 1500 && !t.arrived; i++) t = advanceTo(g, t, t.step + 144);
  assert.ok(t.arrived, 'the journey still ends');
  assert.equal(t.town, null);
});

test('sim: chunked catch-up and one big jump agree, with and without a player in the town', () => {
  const [, g] = world('long-road');
  const s = toTown(g);
  let a = s;
  for (let i = 0; i < 20; i++) a = advanceTo(g, a, a.step + 37);
  assert.deepEqual(a, advanceTo(g, s, s.step + 20 * 37));
});

test('player: actions change stores and coin, are recorded, and leaving moves the caravan on', () => {
  const [, g] = world('long-road');
  let s = toTown(g);
  s = { ...s, res: { ...s.res, coin: 100, food: 40, water: 40, cart: 50 } };
  const info = townInfo(g, s.town.node, s.crew);
  const buy = townDo(g, s, { a: 'buy', i: 'food' });
  assert.equal(buy.res.food, 40 + TOWN.BUNDLE);
  assert.equal(buy.res.coin, 100 - info.price.food);
  assert.deepEqual(s.res, { ...s.res }, 'the input is never modified');
  assert.equal(s.res.food, 40);
  const last = buy.decisions[buy.decisions.length - 1];
  assert.deepEqual({ a: last.a, i: last.i, by: last.by, tw: last.tw }, { a: 'buy', i: 'food', by: 'p', tw: s.town.node });
  const trade = townDo(g, buy, { a: 'trade' });
  assert.ok(trade.res.coin > buy.res.coin);
  assert.equal(townDo(g, trade, { a: 'trade' }), null, 'one trading session per visit');
  const camp = townDo(g, trade, { a: 'camp' });
  assert.ok(camp.res.morale >= trade.res.morale);
  assert.equal(townDo(g, camp, { a: 'inn' }), null, 'one rest per visit');
  const left = townLeave(g, camp);
  assert.equal(left.town, null);
  assert.ok(left.pos.k === 'edge' || left.wait);
  assert.equal(townLeave(g, left), null);
  assert.equal(townDo(g, left, { a: 'buy', i: 'food' }), null, 'no shop on the road');
});

test('market: no free money, caps respected, sale price below buy price', () => {
  for (const seed of SEEDS) {
    const [, g] = world(seed);
    const crew = generateCrew(seed);
    for (let id = 0; id < 52; id++) {
      const i = townInfo(g, id, crew);
      for (const k of ['food', 'water']) assert.ok(i.sell[k] < i.price[k], `${seed}/${id}/${k}: selling pays less than buying costs`);
      assert.ok(i.price.food >= 1 && i.price.water >= 1 && i.price.cart >= 1);
    }
  }
  const [, g] = world('long-road');
  let s = toTown(g);
  s = { ...s, res: { ...s.res, coin: 0, food: 100 } };
  assert.equal(canTown(g, s, { a: 'buy', i: 'food' }).why, 'full');
  assert.equal(canTown(g, s, { a: 'buy', i: 'water' }).ok || canTown(g, s, { a: 'buy', i: 'water' }).why, s.res.water > 95 ? 'full' : 'coin');
  assert.equal(canTown(g, s, { a: 'inn' }).why, 'coin');
  assert.equal(canTown(g, s, { a: 'nonsense' }).why, 'bad');
  assert.equal(canTown(g, s, { a: 'buy', i: 'gold' }).why, 'bad');
  s = { ...s, res: { ...s.res, food: 10 } };
  assert.equal(canTown(g, s, { a: 'sell', i: 'food' }).why, 'empty', 'cannot sell what is not there');
});

test('trade skill lowers prices (at most 20 %) and raises trade income', () => {
  const [, g] = world('long-road');
  const crew = generateCrew('long-road');
  const lo = crew.map((m) => ({ ...m, skills: { ...m.skills, trade: 0 } }));
  const hi = crew.map((m) => ({ ...m, skills: { ...m.skills, trade: 5 } }));
  const a = townInfo(g, 3, lo), b = townInfo(g, 3, hi);
  for (const k of Object.keys(a.price)) assert.ok(b.price[k] <= a.price[k] && b.price[k] >= Math.floor(a.price[k] * 0.8));
  const s = toTown(g);
  assert.ok(tradeGain(g, { ...s, crew: hi }, s.town.node) >= tradeGain(g, { ...s, crew: lo }, s.town.node));
});

test('recruit: deterministic, joins the crew once, rel is symmetric, the crew never grows past the maximum', () => {
  const [, g] = world('long-road');
  const crew = generateCrew('long-road');
  assert.deepEqual(generateRecruit('long-road', 4, crew), generateRecruit('long-road', 4, crew));
  const r = generateRecruit('long-road', 4, crew);
  assert.equal(r.id, 5);
  assert.ok(!crew.some((m) => m.name === r.name), 'name is new');
  // Find a town stop with someone looking for work.
  let s = null, id = -1;
  for (const seed of ['long-road', 'a', 'b', 'c', 'd', 'e']) {
    const [, gg] = world(seed);
    const t = toTown(gg);
    if (t && candidate(gg, t, t.town.node)) { s = t; id = seed; break; }
  }
  assert.ok(s, 'some town has a recruit');
  const [, gr] = world(id);
  s = { ...s, res: { ...s.res, coin: 500 } };
  const n = townDo(gr, s, { a: 'recruit' });
  assert.ok(n);
  assert.equal(n.crew.length, s.crew.length + 1);
  const m = n.crew[n.crew.length - 1];
  for (const c of n.crew.slice(0, -1)) assert.equal(c.rel[m.id], m.rel[c.id]);
  assert.equal(n.towns[s.town.node].rec, true);
  assert.equal(townDo(gr, n, { a: 'recruit' }), null, 'only one hire per town');
  const full = { ...s, crew: Array.from({ length: TOWN.CREW_MAX }, (_, i) => ({ ...s.crew[0], id: i })) };
  assert.equal(canTown(gr, full, { a: 'recruit' }).why, 'crowded');
});

test('rumours: deterministic, compact, Czech text without leftover placeholders, towns heard of are marked', () => {
  for (const seed of SEEDS) {
    const [w, g] = world(seed);
    const s = toTown(g);
    const name = (id) => w.towns[id].name;
    const r = makeRumour(g, s, s.town.node);
    assert.deepEqual(r, makeRumour(g, s, s.town.node));
    assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
    const text = rumourText(g, r, s.town.node, name);
    assert.ok(text.length > 10 && !/[{}]/.test(text), text);
    const n = townDo(g, { ...s }, { a: 'rumour' });
    assert.ok(n.town.rum);
    assert.equal(townDo(g, n, { a: 'rumour' }), null, 'one rumour per visit');
    if (n.town.rum.k === 'town') assert.ok(n.heard.includes(g.nodes[n.town.rum.to].tile));
  }
  // Every kind renders, and a rumour about a town never names the town we stand in.
  const [w, g] = world('long-road');
  const name = (id) => w.towns[id].name;
  const s = toTown(g);
  const kinds = new Set();
  for (let v = 0; v < 400; v++) {
    const r = makeRumour(g, { ...s, towns: { [s.town.node]: { v } }, heard: [] }, s.town.node);
    kinds.add(r.k);
    assert.ok(!/[{}]/.test(rumourText(g, r, s.town.node, name)));
    if (r.k === 'town') assert.notEqual(r.to, s.town.node);
  }
  assert.deepEqual([...kinds].sort(), ['dest', 'tale', 'town']);
});

test('fog: heard-of towns are lifted incrementally and idempotently', () => {
  const [w, g] = world('long-road');
  const fog = makeFog(w.size);
  const tile = g.nodes[10].tile;
  assert.ok(!isSeen(fog, tile));
  assert.equal(revealHeard(fog, [tile]), true);
  assert.ok(isSeen(fog, tile));
  assert.equal(revealHeard(fog, [tile]), false);
  assert.equal(revealHeard(fog, [tile, g.nodes[20].tile]), true);
});

test('crew plan: traits only, always shops, never recruits, different people plan differently', () => {
  const crew = generateCrew('long-road');
  const plans = new Set();
  for (let i = 0; i < 100; i++) {
    const { who, plan } = crewPlan(crew, i / 100);
    assert.ok(who >= 0);
    assert.ok(plan.some((p) => p.a === 'buy' && p.i === 'food'));
    assert.ok(!plan.some((p) => p.a === 'recruit' || p.a === 'sell'));
    plans.add(JSON.stringify(plan));
  }
  assert.ok(plans.size >= 2, 'the speaker matters');
  assert.deepEqual(crewPlan([], 0.5).who, -1);
});

test('replay: a journey with player errands in towns replays to the same state', () => {
  const [, g] = world('long-road');
  let s = toTown(g);
  s = townDo(g, s, { a: 'trade' });
  s = townDo(g, s, { a: 'buy', i: 'food' }) || s;
  s = townDo(g, s, { a: 'rumour' });
  s = townLeave(g, s);
  const end = s.step + 3000;
  let live = advanceTo(g, s, end);
  const again = replay(g, live.decisions, end);
  assert.deepEqual(again.res, live.res);
  assert.deepEqual(again.pos, live.pos);
  assert.deepEqual(again.trail, live.trail);
  assert.deepEqual(again.towns, live.towns);
  assert.deepEqual(again.heard, live.heard);
  assert.deepEqual(again.crew, live.crew);
});

test('save: v3 saves migrate with no town pending, bad town data is refused', () => {
  assert.ok(SAVE_VERSION >= 4);
  const [, g] = world('long-road');
  const s = advanceTo(g, newGame(g, 0), 500);
  const v3 = { ...s, v: 3 };
  delete v3.town; delete v3.towns; delete v3.heard; delete v3.seen;
  const r = parse(JSON.stringify(v3));
  assert.ok(r.ok && r.migrated);
  assert.equal(r.state.town, null);
  assert.deepEqual(r.state.towns, {});
  assert.deepEqual(r.state.heard, []);
  assert.ok(MIGRATIONS[3]);
  const at = toTown(g);
  assert.ok(parse(serialize(at)).ok, 'a save made in a town loads');
  assert.equal(parse(JSON.stringify({ ...at, town: { node: 'x' } })).error, 'invalid');
  assert.equal(parse(JSON.stringify({ ...at, heard: 5 })).error, 'invalid');
});

test('rumours: 100+ lines, no duplicates, town and destination lines use only their own placeholders', () => {
  const tales = Object.values(RUMOURS.tale).flat();
  const all = [...RUMOURS.town, ...RUMOURS.dest, ...tales];
  assert.ok(all.length >= 100 + 14, 'the starter 14 plus 100 new ones');
  assert.equal(new Set(all).size, all.length, 'no duplicate rumour');
  for (const t of RUMOURS.town) for (const k of ['town', 'dir', 'km', 'terrain']) assert.ok(t.includes(`{${k}}`), `${k} in "${t}"`);
  for (const t of RUMOURS.dest) for (const k of ['dest', 'dir', 'km']) assert.ok(t.includes(`{${k}}`), `${k} in "${t}"`);
  for (const t of tales) assert.ok(!/[{}]/.test(t) && t.trim().length > 15, `tale: "${t}"`);
  for (const b of [2, 3, 4, 5, 6, 7, 8, 9]) assert.ok(RUMOURS.tale[b] && RUMOURS.tale[b].length >= 2, `biome ${b} has tales`);
});
