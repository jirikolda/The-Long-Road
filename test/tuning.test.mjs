import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo } from '../js/sim.js';
import { drawEvent } from '../js/events.js';

test('pacing: even when the crew decides everything, a typical crossing is within 60-150 days', () => {
  const days = [];
  for (let i = 0; i < 9; i++) {
    const g = buildGraph(generateWorld('pace-' + i));
    const s = advanceTo(g, newGame(g, 0), 600 * 144);
    assert.ok(s.arrived);
    days.push(s.journal.find((j) => j.t === 'end').s / 144);
  }
  const median = days.sort((a, b) => a - b)[4];
  assert.ok(median >= 60 && median <= 150, `median ${median}`);
});

test('choiceWeight scales only events with choices', () => {
  const deck = [{ id: 'plain', cs: 'a' }, { id: 'pick', cs: 'b', choices: [{}, {}] }];
  const ctx = { step: 0, biome: 3, progress: 0, res: {}, crew: [], choiceWeight: 0.25 };
  let picks = 0;
  for (let i = 0; i < 1000; i++) if (drawEvent(deck, ctx, {}, (i + 0.5) / 1000, 0).id === 'pick') picks++;
  assert.equal(picks, 200);
});
