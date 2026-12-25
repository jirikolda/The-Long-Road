import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, replay } from '../js/sim.js';
import { parse, serialize } from '../js/state.js';
import { endingOf, heirOptions } from '../js/ending.js';
import { addTrophy, loadShelf, LEGACY_KEY } from '../js/legacy.js';
import { sceneSpec } from '../js/visit.js';
import { KEEPSAKE } from '../js/scene.js';
import { ITEMS } from '../js/data/items-data.js';
import { ITEM_EPILOGUE } from '../js/data/ending-data.js';

const w = generateWorld('long-road');
const g = buildGraph(w);
const town = (id) => w.towns[id].name;
const done = advanceTo(g, newGame(g, 0), 600 * 144);
const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test('every keepsake has an epilogue and a picture', () => {
  for (const id of Object.keys(ITEMS)) assert.ok(ITEM_EPILOGUE[id] && KEEPSAKE[id], id);
});

test('ending: none on the road; on arrival it names who made it, who did not and what they carried', () => {
  assert.equal(endingOf(newGame(g, 0), town), null);
  assert.deepEqual(heirOptions(newGame(g, 0)), []);
  const s = structuredClone(done);
  s.crew.forEach((m) => delete m.gone);
  s.items = ['dog'];
  s.res.morale = 80;
  const e = endingOf(s, town);
  assert.equal(e.id, 'together');
  assert.ok(e.lines.includes(ITEM_EPILOGUE.dog));
  s.crew[0].gone = 100;
  const f = endingOf(s, town);
  assert.equal(f.id, 'one-less');
  assert.deepEqual(f.missing, [s.crew[0].name]);
  assert.ok(!f.here.includes(s.crew[0].name));
  const spec = sceneSpec(g, s);
  assert.deepEqual([spec.mode, spec.party.length, spec.items, spec.complete], ['end', f.here.length, ['dog'], false]);
});

test('inheritance: a veteran, a keepsake or a purse starts the next journey, and replays agree', () => {
  const s = structuredClone(done);
  s.items = ['rope'];
  const opts = heirOptions(s);
  for (const type of ['crew', 'item', 'coin']) {
    const { heir } = opts.find((o) => o.heir.type === type);
    const n = newGame(g, 0, heir);
    if (type === 'item') assert.deepEqual(n.items, ['rope']);
    if (type === 'coin') assert.equal(n.res.coin, 50 + heir.n);
    if (type === 'crew') {
      const v = n.crew.find((m) => m.veteran);
      assert.equal(v.name, heir.member.name);
      assert.deepEqual(v.traits, heir.member.traits);
      assert.equal(new Set(n.crew.map((m) => m.name)).size, n.crew.length);
      assert.equal(new Set(n.crew.map((m) => m.id)).size, n.crew.length);
      for (const a of n.crew) for (const b of n.crew) if (a !== b) assert.equal(a.rel[b.id], b.rel[a.id]);
    }
    assert.deepEqual(replay(g, [], 2000, heir).crew, advanceTo(g, n, 2000).crew);
    assert.ok(parse(serialize(n)).ok);
  }
});

test('shelf: each journey once, newest first, bad data set aside', () => {
  const st = store(), e = endingOf(done, town);
  assert.equal(addTrophy(done, e, st), true);
  assert.equal(addTrophy(done, e, st), false);
  assert.equal(addTrophy({ ...done, createdAt: 5 }, e, st), true);
  assert.equal(loadShelf(st).length, 2);
  assert.equal(loadShelf(st)[0].key, 'long-road:5');
  st.setItem(LEGACY_KEY, '{oops');
  assert.deepEqual(loadShelf(st), []);
  assert.equal(st.getItem(LEGACY_KEY + '.bad'), '{oops');
});

test('save: a v8 save migrates with no heir', () => {
  const old = { ...newGame(g, 0), v: 8 };
  delete old.heir;
  const r = parse(JSON.stringify(old));
  assert.ok(r.ok && r.migrated);
  assert.equal(r.state.heir, null);
});

test('chronicle: supplies once, people every time; an older save rebuilds it and leaves dry days out', () => {
  const s = structuredClone(done);
  const id = s.crew[0].id;
  s.chron = [[0, 'low', 'water'], [144, 'low', 'water'], [288, 'hurt', id], [432, 'hurt', id]];
  s.dry = { food: 0, water: 216 };
  const e = endingOf(s, town);
  assert.equal(e.chron.length, 3);
  assert.deepEqual([e.stats.waterLow, e.stats.hurts, e.stats.waterDry], [2, 2, 1.5]);
  const old = { ...structuredClone(s), v: 12, journal: [{ s: 5, t: 'out', n: 'food' }] };
  delete old.chron;
  delete old.dry;
  const r = parse(JSON.stringify(old));
  assert.ok(r.ok);
  assert.deepEqual(r.state.chron, [[5, 'out', 'food']]);
  assert.ok(!('foodDry' in endingOf(r.state, town).stats));
});
