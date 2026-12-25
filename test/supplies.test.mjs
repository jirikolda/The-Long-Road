import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, forkOptions, roll } from '../js/sim.js';
import { generateCrew } from '../js/crew.js';
import { dailyRates, pace, supplyStep } from '../js/supplies.js';
import { SUPPLY, FORAGE_FOOD, WATER_FIND, THIRST, WEAR, WEATHER_SUPPLY, SUPPLY_NOTE } from '../js/data/supplies-data.js';
import { WEATHER } from '../js/data/weather-data.js';

const SEED = 'long-road';
const crew = generateCrew(SEED);
const mk = (res = {}, c = crew) => ({ crew: c, res: { food: 80, water: 80, morale: 70, cart: 90, coin: 5, ...res } });
const clear = { id: 'clear' };
const [PLAINS, DESERT, FORD, MARSH, MOUNTAIN] = [3, 5, 1, 7, 8];
const withSkill = (k, v) => crew.map((m) => ({ ...m, skills: { ...m.skills, [k]: v } }));

test('data: every biome and weather has numbers, notes exist for what the sim can log', () => {
  for (const t of [FORAGE_FOOD, WATER_FIND, THIRST, WEAR]) { assert.equal(t.length, 10); assert.ok(t.every((x) => Number.isFinite(x) && x >= 0)); }
  for (const id of Object.keys(WEATHER)) assert.ok(id in WEATHER_SUPPLY, `${id} has a supply entry`);
  for (const id of Object.keys(WEATHER_SUPPLY)) assert.ok(WEATHER[id], `supply entry for unknown weather ${id}`);
  for (const k of ['food', 'water', 'cart', 'morale']) assert.ok(SUPPLY_NOTE.low[k], `low note for ${k}`);
  for (const k of ['food', 'water']) assert.ok(SUPPLY_NOTE.out[k], `out note for ${k}`);
});

test('rates: the land and the sky matter', () => {
  const p = dailyRates(crew, PLAINS, clear);
  assert.ok(dailyRates(crew, DESERT, clear).drink > p.drink, 'desert is thirstier');
  assert.ok(dailyRates(crew, DESERT, { id: 'heat' }).drink > dailyRates(crew, DESERT, clear).drink, 'heat is thirstier still');
  assert.ok(dailyRates(crew, FORD, clear).find > dailyRates(crew, DESERT, clear).find, 'a ford has water, the desert not');
  assert.ok(dailyRates(crew, PLAINS, { id: 'rain' }).find > p.find, 'rain fills the barrels');
  assert.ok(dailyRates(crew, MOUNTAIN, clear).wear > p.wear, 'mountains are hard on the cart');
  assert.ok(dailyRates(crew, PLAINS, { id: 'storm' }).wear > p.wear, 'storms too');
  assert.ok(dailyRates(crew, 99, clear).forage === p.forage, 'unknown biome behaves like plains');
});

test('rates: skills help (cook saves food, nav forages more, fix mends faster)', () => {
  const base = dailyRates(withSkill('cook', 0), PLAINS, clear).eat, good = dailyRates(withSkill('cook', 5), PLAINS, clear).eat;
  assert.ok(good < base);
  assert.ok(dailyRates(withSkill('nav', 5), PLAINS, clear).forage > dailyRates(withSkill('nav', 0), PLAINS, clear).forage);
  assert.ok(dailyRates(withSkill('fix', 5), PLAINS, clear).repair > dailyRates(withSkill('fix', 0), PLAINS, clear).repair);
  assert.equal(dailyRates([], PLAINS, clear).eat, 0, 'an empty crew eats nothing and does not crash');
});

test('supplyStep: a day in the desert drains water faster than a day on the plains, fords refill it', () => {
  const day = (biome, res) => { const s = mk(res); for (let i = 0; i < 144; i++) supplyStep(s, biome, clear); return s.res; };
  assert.ok(day(DESERT, {}).water < day(PLAINS, {}).water);
  assert.ok(day(FORD, { water: 30 }).water > 30);
  assert.ok(day(MARSH, { water: 30 }).water > 30);
  assert.ok(day(PLAINS, { food: 50 }).food < 50, 'eating outpaces foraging on open plains');
});

test('supplyStep: clamps to 0..100 and never produces NaN, whatever the weather and biome', () => {
  for (const biome of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 99]) for (const id of Object.keys(WEATHER)) {
    for (const start of [0, 50, 100]) {
      const s = mk({ food: start, water: start, cart: start, morale: start });
      for (let i = 0; i < 300; i++) supplyStep(s, biome, { id });
      for (const k of ['food', 'water', 'cart', 'morale']) assert.ok(s.res[k] >= 0 && s.res[k] <= 100 && Number.isFinite(s.res[k]), `${k} ${s.res[k]} (biome ${biome}, ${id})`);
      assert.equal(s.res.coin, 5, 'coin is never touched here');
    }
  }
});

test('pace: full at healthy stores, slower when empty, never stops', () => {
  assert.equal(pace({ food: 100, water: 100, morale: 100 }), 1);
  assert.equal(pace({ food: SUPPLY.LOW, water: SUPPLY.LOW, morale: 50 }), 1);
  const hungry = pace({ food: 0, water: 100, morale: 100 }), thirsty = pace({ food: 100, water: 0, morale: 100 });
  assert.ok(hungry < 1 && thirsty < hungry, 'thirst bites harder than hunger');
  const worst = pace({ food: 0, water: 0, morale: 0 });
  assert.ok(worst >= SUPPLY.SPEED_FLOOR && worst > 0);
  assert.ok(pace({ food: 10, water: 100, morale: 100 }) > hungry, 'between low and empty is in between');
});

test('supplyStep: hardship sours the mood, comfort lifts it, healers ease it', () => {
  const run = (res, c = crew, n = SUPPLY.DAY) => { const s = mk(res, c); for (let i = 0; i < n; i++) supplyStep(s, DESERT, clear); return s.res.morale; };
  assert.ok(run({ food: 0, water: 0, cart: 0 }) < 70, 'everything empty: mood falls');
  assert.ok(run({ food: 100, water: 100, morale: 40 }) > 40, 'well supplied: mood recovers');
  assert.ok(run({ food: 0, water: 0, cart: 0 }, withSkill('heal', 5)) > run({ food: 0, water: 0, cart: 0 }, withSkill('heal', 0)));
});

test('supplyStep: marks fire once when a store drops below LOW, and once more when it runs out', () => {
  const s = mk({ food: SUPPLY.LOW + 0.0005, water: 100 });
  const seen = [];
  for (let i = 0; i < 400 && seen.length < 3; i++) for (const m of supplyStep(s, DESERT, clear).marks) seen.push(m.join(':'));
  assert.ok(seen.includes('low:food'));
  assert.equal(seen.filter((x) => x === 'low:food').length, 1);
  const t = mk({ food: 0.0001, water: 100 });
  assert.ok(supplyStep(t, DESERT, clear).marks.some((m) => m[0] === 'out' && m[1] === 'food'));
  assert.equal(supplyStep(t, DESERT, clear).marks.filter((m) => m[0] === 'out').length, 0, 'already empty: no second mark');
});

// ---- Through the simulation ----

const cache = new Map();
const world = (seed) => { if (!cache.has(seed)) cache.set(seed, buildGraph(generateWorld(seed))); return cache.get(seed); };
function walk(g, s, days, salt = 7) {
  for (let d = 1; d <= days; d++) {
    s = advanceTo(g, s, d * 144);
    if (s.wait) { const o = forkOptions(g, s); const p = o[Math.floor(roll(g.seedInt, s.step, salt) * o.length)]; s = choose(g, s, p.edge, p.dir); }
  }
  return s;
}

test('sim: stores stay in range over a long journey and the journal notes the lows', () => {
  for (const seed of [SEED, 'a', 'b', 'c']) {
    const g = world(seed), s = walk(g, newGame(g, 0), 90);
    for (const k of ['food', 'water', 'cart', 'morale']) assert.ok(s.res[k] >= 0 && s.res[k] <= 100 && Number.isFinite(s.res[k]), `${seed} ${k}`);
    for (const j of s.journal.filter((x) => x.t === 'low' || x.t === 'out')) assert.ok(SUPPLY_NOTE[j.t][j.n], `${seed}: ${j.t}:${j.n}`);
  }
});

test('sim: no game over. Empty stores slow the caravan but it keeps moving and nothing is lost', () => {
  const g = world(SEED), fresh = walk(g, newGame(g, 0), 4);
  const broke = newGame(g, 0);
  broke.res = { food: 0, water: 0, morale: 0, cart: 0, coin: 0 };
  const slow = walk(g, broke, 4);
  assert.ok(slow.trail.length > 1, 'it still walked');
  assert.ok(slow.trail.length < fresh.trail.length, 'but slower than a well-supplied caravan');
  assert.equal(slow.crew.length, fresh.crew.length, 'nobody is lost');
});

test('sim: the same journey however it is chunked (supplies included)', () => {
  const g = world('b');
  const a = advanceTo(g, newGame(g, 0), 5000);
  let b = newGame(g, 0);
  for (let t = 0; t <= 5000; t += 137) b = advanceTo(g, b, Math.min(t, 5000));
  b = advanceTo(g, b, 5000);
  assert.deepEqual(a.res, b.res);
  assert.deepEqual(a.journal, b.journal);
});

test('sim: a rough road wears the cart and a smooth one does not (hills and mountains vs plains)', () => {
  const s = mk({ cart: 100 });
  for (let i = 0; i < 144 * 10; i++) supplyStep(s, MOUNTAIN, clear);
  const m = s.res.cart;
  const t = mk({ cart: 100 });
  for (let i = 0; i < 144 * 10; i++) supplyStep(t, PLAINS, clear);
  assert.ok(m < 100 && t.res.cart === 100);
});
