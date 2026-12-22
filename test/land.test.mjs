import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo } from '../js/sim.js';
import { drawEvent } from '../js/events.js';
import { parse, blankState } from '../js/state.js';
import { landStep, roadHint, MILESTONE_BY_ID } from '../js/land.js';
import { MILESTONES, ROAD_HINTS } from '../js/data/land-data.js';
import { LINE_ICONS } from '../js/data/visit-data.js';
import { journalLines } from '../js/visit.js';

const w = generateWorld('long-road');
const g = buildGraph(w);

test('data: unique ids, one trigger each, known icons, every hinted land has a text', () => {
  assert.equal(MILESTONE_BY_ID.size, MILESTONES.length);
  for (const m of MILESTONES) {
    assert.equal(['enter', 'cross', 'progress'].filter((k) => m[k] !== undefined).length, 1, m.id);
    assert.ok(m.cs.length > 10 && LINE_ICONS[m.icon], m.id);
  }
  for (const b of ROAD_HINTS.order) assert.ok(ROAD_HINTS.cs[b], 'biome ' + b);
});

test('milestones: a land counts its steps and fires once, with its mood lift', () => {
  const s = blankState('x', 0);
  const m = MILESTONE_BY_ID.get('cross-snow');
  const got = [];
  for (let i = 0; i < m.steps + 50; i++) got.push(...landStep(s, 9, 0, 0));
  assert.deepEqual(got, ['enter-snow', 'cross-snow']);
  assert.equal(s.ground[9], m.steps + 50);
  assert.equal(s.res.morale, 70 + m.morale);
});

test('milestones: progress fires only when passed, so an old save far along stays quiet', () => {
  const s = blankState('x', 0);
  assert.deepEqual(landStep(s, 3, 0.6, 0.61), []);
  assert.deepEqual(landStep(s, 3, 0.74, 0.76), ['three-quarters']);
  assert.deepEqual(landStep(s, 3, 0.74, 0.76), [], 'never twice, even after a detour');
});

test('journey: milestones reach the journal and the visit lines; chunked play agrees', () => {
  const a = advanceTo(g, newGame(g, 0), 40 * 144);
  let b = newGame(g, 0);
  for (let t = 100; t < 40 * 144; t += 100) b = advanceTo(g, b, t);
  b = advanceTo(g, b, 40 * 144);
  assert.deepEqual(a.marks, b.marks);
  assert.deepEqual(a.ground, b.ground);
  const end = advanceTo(g, a, 600 * 144);
  assert.ok(end.marks.half !== undefined);
  const lines = journalLines(g, a, (id) => w.towns[id].name);
  assert.equal(lines.some((l) => l.kind === 'mark'), a.journal.some((j) => j.t === 'mark'));
});

test('localWeight favours events tied to the land', () => {
  const deck = [{ id: 'any', cs: 'a' }, { id: 'here', cs: 'b', when: { biome: [5] } }];
  const ctx = { step: 0, biome: 5, progress: 0, res: {}, crew: [], localWeight: 3 };
  let n = 0;
  for (let i = 0; i < 1000; i++) if (drawEvent(deck, ctx, {}, (i + 0.5) / 1000, 0).id === 'here') n++;
  assert.equal(n, 750);
});

test('road hint: names the hardest visible land, nothing for plains', () => {
  const fake = (biomes) => ({ biome: biomes, edges: [{ tiles: biomes.map((_, i) => i), length: biomes.length - 1 }] });
  const o = { edge: 0, dir: 1 };
  assert.equal(roadHint(fake([3, 3, 3, 3]), o, 7), '');
  assert.equal(roadHint(fake([3, 4, 4, 8, 8]), o, 7), ROAD_HINTS.cs[8]);
  assert.equal(roadHint(fake([3, 3, 3, 8, 8]), o, 2), '', 'not past the fog radius');
});

test('save: a v7 save migrates with empty counters', () => {
  const s = advanceTo(g, newGame(g, 0), 300);
  const old = { ...s, v: 7 };
  delete old.ground;
  delete old.marks;
  const r = parse(JSON.stringify(old));
  assert.ok(r.ok && r.migrated);
  assert.deepEqual([r.state.ground, r.state.marks], [{}, {}]);
});
