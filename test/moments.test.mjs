import test from 'node:test';
import assert from 'node:assert/strict';
import { MOMENTS } from '../js/data/moments-data.js';
import { pickMoment, MOMENT_GAP_MS } from '../js/moments.js';
import { validateDeck } from '../js/events.js';
import { generateCrew } from '../js/crew.js';

const ctx = (o = {}) => ({ step: 0, biome: 3, progress: 0.5, res: { food: 80, water: 80, morale: 70, cart: 100, coin: 50 }, weather: 'clear', crew: generateCrew('long-road'), items: [], flags: {}, moving: true, ...o });

test('250 moments, all valid, none with choices or effects', () => {
  assert.equal(MOMENTS.length, 250);
  assert.deepEqual(validateDeck(MOMENTS), []);
  assert.ok(MOMENTS.every((m) => !m.choices && !m.effect));
  assert.equal(new Set(MOMENTS.map((m) => m.cs)).size, 250);
});

test('at most one moment an hour, without early repeats', () => {
  let memo = null, now = 1e12;
  const first = pickMoment(MOMENTS, ctx(), memo, now, 0.5, 0.5);
  assert.ok(first.pick);
  memo = first.memo;
  assert.equal(pickMoment(MOMENTS, ctx(), memo, now + MOMENT_GAP_MS - 1, 0.5, 0.5).pick, null);
  const next = pickMoment(MOMENTS, ctx(), memo, now + MOMENT_GAP_MS, 0.5, 0.5);
  assert.ok(next.pick && next.pick.id !== first.pick.id);
});

test('standing still gets no rolling-wagon texts; a used-up pool starts over', () => {
  const seen = MOMENTS.map((m) => m.id);
  for (let i = 0; i < 20; i++) {
    const r = pickMoment(MOMENTS, ctx({ moving: false }), { at: 0, seen }, 1e12, 0.3, i / 20);
    assert.ok(r.pick && !r.pick.id.startsWith('m-road-'));
  }
});
