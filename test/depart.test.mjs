import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, townDo, townLeave, replay, TUNING } from '../js/sim.js';
import { serialize, parse } from '../js/state.js';
import { CREW_SIZE } from '../js/crew.js';

const g = buildGraph(generateWorld('long-road'));
const ids = (s) => s.crew.map((m) => m.id);

test('departure: the caravan waits while the player picks the crew and loads the wagon', () => {
  let s = newGame(g, 0, null, true);
  assert.equal(advanceTo(g, s, 10).pos.k, 'node');
  assert.ok(parse(serialize(s)).ok);
  s = townDo(g, s, { a: 'pick', i: 0 });
  assert.equal(townLeave(g, s), null, 'a seat is empty');
  s = townDo(g, s, { a: 'pick', i: 7 });
  s = townDo(g, s, { a: 'buy', i: 'food' });
  assert.equal(townDo(g, s, { a: 'trade' }), null);
  s = townLeave(g, s);
  assert.deepEqual(ids(s), [1, 2, 3, 4, 7]);
  assert.equal(s.pool, undefined);
  for (const m of s.crew) for (const id of Object.keys(m.rel)) assert.ok(ids(s).includes(Number(id)));
  assert.deepEqual(replay(g, s.decisions, 300, null, true), advanceTo(g, s, 300));
});

test('departure: a veteran stays, and an absent player is covered by the crew', () => {
  const member = newGame(g, 0).crew[0];
  const s = newGame(g, 0, { type: 'crew', member }, true);
  const v = s.crew.find((m) => m.veteran);
  assert.equal(v.name, member.name);
  assert.equal(townDo(g, s, { a: 'pick', i: v.id }), null);
  const gone = advanceTo(g, townDo(g, s, { a: 'pick', i: s.crew.find((m) => !m.veteran).id }), TUNING.TOWN_DELAY_STEPS + 1);
  assert.equal(gone.pool, undefined);
  assert.equal(gone.crew.length, CREW_SIZE);
  assert.ok(gone.crew.some((m) => m.veteran));
});
