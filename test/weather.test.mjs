import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, weatherNow, TUNING } from '../js/sim.js';
import { weatherId, weatherAt, WEATHER_BLOCK } from '../js/weather.js';
import { WEATHER, BIOME_WEATHER, FX } from '../js/data/weather-data.js';
import { ICONS } from '../js/icons.js';
import { EVENTS } from '../js/data/events.js';

const g = buildGraph(generateWorld('long-road'));
const SEED = g.seedInt;
const count = (biome, n = 4000) => {
  const c = {};
  for (let b = 0; b < n; b++) { const id = weatherId(SEED, b * WEATHER_BLOCK, biome); c[id] = (c[id] || 0) + 1; }
  return c;
};

test('weather data is consistent: tables point at real weather, icons exist, numbers are sane', () => {
  for (const [id, w] of Object.entries(WEATHER)) {
    assert.ok(typeof w.cs === 'string' && w.cs.length, `${id}: label`);
    assert.ok(ICONS[w.icon], `${id}: icon ${w.icon} exists`);
    assert.ok(w.speed > 0 && w.speed <= 1, `${id}: speed`);
    assert.ok(Math.abs(w.mood) <= 5, `${id}: mood`);
  }
  for (const [biome, table] of Object.entries(BIOME_WEATHER)) {
    for (const [id, wt] of table) { assert.ok(WEATHER[id], `biome ${biome}: ${id}`); assert.ok(wt > 0); }
  }
  for (const e of EVENTS) for (const id of (e.when && e.when.weather) || []) assert.ok(WEATHER[id], `event ${e.id}: weather ${id}`);
});

test('weather is stateless: same inputs give the same sky, and it holds for a whole block', () => {
  for (let b = 0; b < 30; b++) {
    const first = weatherId(SEED, b * WEATHER_BLOCK, 4);
    for (let i = 0; i < WEATHER_BLOCK; i++) assert.equal(weatherId(SEED, b * WEATHER_BLOCK + i, 4), first);
  }
  assert.deepEqual(weatherAt(SEED, 500, 7), weatherAt(SEED, 500, 7));
  const other = Array.from({ length: 60 }, (_, b) => weatherId(SEED + 1, b * WEATHER_BLOCK, 3)).join();
  const mine = Array.from({ length: 60 }, (_, b) => weatherId(SEED, b * WEATHER_BLOCK, 3)).join();
  assert.notEqual(mine, other, 'a different seed has a different sky');
});

test('biomes set the mood: each gets its own weather and never another biome\'s', () => {
  const desert = count(5), snow = count(9), marsh = count(7), plains = count(3);
  assert.ok(desert.sandstorm > 0 && desert.heat > desert.sandstorm);
  assert.ok(!desert.snow && !desert.blizzard && !desert.fog);
  assert.ok(snow.blizzard > 0 && snow.frost > 0 && !snow.sandstorm && !snow.heat);
  assert.ok(marsh.fog > marsh.rain && marsh.fog > (marsh.clear || 0), 'marsh is mostly fog');
  assert.ok(!plains.sandstorm && !plains.blizzard);
  for (const [biome, table] of Object.entries(BIOME_WEATHER)) {
    const c = count(Number(biome));
    for (const id of Object.keys(c)) assert.ok(table.some(([x]) => x === id), `biome ${biome} produced ${id}`);
  }
});

test('frequencies follow the table weights', () => {
  const c = count(5, 20000), total = Object.values(c).reduce((a, b) => a + b, 0);
  const wsum = BIOME_WEATHER[5].reduce((a, [, w]) => a + w, 0);
  for (const [id, w] of BIOME_WEATHER[5]) assert.ok(Math.abs(c[id] / total - w / wsum) < 0.02, `${id}: ${c[id] / total}`);
});

test('an unknown biome falls back to a plains sky instead of breaking', () => {
  assert.ok(WEATHER[weatherId(SEED, 100, 0)]);
  assert.ok(BIOME_WEATHER[3].some(([id]) => id === weatherId(SEED, 100, 99)));
});

test('sim: weatherNow follows the biome under the caravan and the step; morale stays in range', () => {
  let s = newGame(g, 0);
  const seen = new Set();
  for (let t = 0; t <= 4000; t += 25) {
    s = advanceTo(g, s, t);
    const w = weatherNow(g, s);
    seen.add(w.id);
    assert.ok(WEATHER[w.id]);
    assert.ok(s.res.morale >= 0 && s.res.morale <= 100);
  }
  assert.ok(seen.size >= 3, `a few kinds of weather in 4000 steps: ${[...seen]}`);
});

test('sim: the weather slows the caravan (a journey in all-clear sky would be longer)', () => {
  const saved = Object.fromEntries(Object.entries(WEATHER).map(([k, v]) => [k, v.speed]));
  // No events (they halt the caravan differently in each run); summed over moments, as both may stand at one fork.
  const quiet = { ...g, deck: [] };
  const run = () => [100, 200, 300, 400, 500, 600].reduce((n, t) => n + advanceTo(quiet, newGame(quiet, 0), t).trail.length, 0);
  const withWeather = run();
  for (const k of Object.keys(WEATHER)) WEATHER[k].speed = 1;
  const clearAll = run();
  for (const k of Object.keys(WEATHER)) WEATHER[k].speed = saved[k];
  assert.ok(clearAll > withWeather, `${clearAll} vs ${withWeather}`);
});

test('events: when.weather now matches the sky the caravan is in', () => {
  const only = (id, extra) => ({ id, cs: 'Text.', cooldown: 0, ...extra });
  const deck = [only('foggy', { when: { weather: ['fog'] } })];
  const gg = { ...g, deck };
  const s = advanceTo(gg, newGame(gg, 0), 8000);
  const fog = s.journal.filter((j) => j.t === 'ev');
  assert.ok(fog.length > 0, 'a fog-only event happened at least once');
  for (const j of fog) {
    // The journal step is the slot step; the caravan was in fog then, on whatever tile it stood.
    // Rebuild that moment to check: advance to the slot and read the weather.
    const at = advanceTo(gg, newGame(gg, 0), j.s);
    assert.equal(weatherNow(gg, at).id, 'fog', `step ${j.s}`);
  }
});

test('TUNING keeps the mood switch', () => {
  assert.equal(typeof TUNING.MOOD_PER_DAY_SCALE, 'number');
});

test('fx: every weather has a particle entry (or null) with a known kind', () => {
  const kinds = new Set(['rain', 'flake', 'dust', 'streak', 'mist', 'glint']);
  for (const id of Object.keys(WEATHER)) {
    assert.ok(id in FX, `${id} has an fx entry`);
    const f = FX[id];
    if (f) { assert.ok(kinds.has(f.kind), `${id}: kind`); assert.ok(f.n > 0 && f.color.length === 4, `${id}: n and color`); }
  }
  for (const id of Object.keys(FX)) assert.ok(WEATHER[id], `fx for unknown weather ${id}`);
});
