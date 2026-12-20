import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, crewPick, TUNING } from '../js/sim.js';
import { generateCrew, crewChoice, profile, CREW_SIZE, TRAIT_BY_ID } from '../js/crew.js';
import { NAMES, ROLES, TRAITS, SKILLS } from '../js/data/crew-data.js';
import { parse, loadState, saveState, SAVE_VERSION, SAVE_KEY } from '../js/state.js';

const SEEDS = ['long-road', 'a', 'b', 'c', 'd', 'e', 'f', 'g'];
const fakeStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test('data: about 30 traits, all with Czech text, unique ids, valid biome keys', () => {
  assert.ok(TRAITS.length >= 30);
  assert.equal(new Set(TRAITS.map((t) => t.id)).size, TRAITS.length);
  for (const t of TRAITS) {
    assert.ok(t.cs.length === 2 && t.cs.every((x) => x.length > 0) && t.desc.length > 0 && t.group, t.id);
    for (const b of Object.keys(t.like || {})) assert.ok(b >= 3 && b <= 8, t.id + ' biome key');
    for (const k of Object.keys(t.skill || {})) assert.ok(k in SKILLS, t.id + ' skill key');
  }
  for (const r of Object.values(ROLES)) assert.ok(r.skill in SKILLS && r.cs.length === 2);
  assert.equal(new Set([...NAMES.m, ...NAMES.f]).size, NAMES.m.length + NAMES.f.length, 'names are unique');
});

test('crew: same seed gives the same crew, different seeds differ, survives JSON', () => {
  assert.deepEqual(generateCrew('long-road'), generateCrew('long-road'));
  assert.deepEqual(JSON.parse(JSON.stringify(generateCrew('long-road'))), generateCrew('long-road'));
  const sigs = new Set(SEEDS.map((s) => JSON.stringify(generateCrew(s))));
  assert.equal(sigs.size, SEEDS.length);
});

test('crew: shape, unique names and roles, mixed trait groups, sane numbers, symmetric relations', () => {
  for (let n = 0; n < 200; n++) {
    const crew = generateCrew('seed-' + n);
    assert.equal(crew.length, CREW_SIZE);
    assert.equal(new Set(crew.map((c) => c.name)).size, CREW_SIZE);
    assert.equal(new Set(crew.map((c) => c.role)).size, CREW_SIZE);
    crew.forEach((c, i) => {
      assert.equal(c.id, i);
      assert.ok(NAMES[c.g].includes(c.name), 'name matches gender');
      assert.ok(c.role in ROLES);
      assert.ok(c.traits.length >= 2 && c.traits.length <= 3);
      const groups = c.traits.map((id) => TRAIT_BY_ID.get(id).group);
      assert.equal(new Set(groups).size, groups.length, 'traits come from different groups');
      for (const k of Object.keys(SKILLS)) assert.ok(c.skills[k] >= 0 && c.skills[k] <= 5);
      assert.ok(c.skills[ROLES[c.role].skill] >= 2, 'role skill is at least 2');
      assert.ok(c.morale >= 0 && c.morale <= 100);
      for (let j = 0; j < CREW_SIZE; j++) {
        if (j === i) assert.equal(c.rel[j], undefined);
        else { assert.ok(c.rel[j] >= -2 && c.rel[j] <= 2); assert.equal(c.rel[j], crew[j].rel[i]); }
      }
    });
  }
});

// Fork options fabricated just for the choice logic: road 0 looks shortest, road 1 is easy, road 2 is hard.
const mixOf = (b, n = 20) => { const m = new Array(10).fill(0); m[b] = n; return m; };
const FORK = [{ mix: mixOf(3) }, { mix: mixOf(3) }, { mix: mixOf(8) }];
const crewOf = (...traits) => [{ id: 0, name: 'T', g: 'm', role: 'scout', traits, skills: {}, morale: 70, rel: {} }];
function share(crew, opts, best, n = 4000) {
  const c = new Array(opts.length).fill(0);
  for (let i = 0; i < n; i++) c[crewChoice(crew, opts, best, (i * 0.618) % 1, ((i * 0.381) + 0.1) % 1).index]++;
  return c.map((x) => x / n);
}

test('choice: default member reproduces the old 4:1:1 weights', () => {
  const p = share([], FORK, 0);
  assert.ok(Math.abs(p[0] - 4 / 6) < 0.02 && Math.abs(p[1] - 1 / 6) < 0.02 && Math.abs(p[2] - 1 / 6) < 0.02, p.join());
});

test('choice: traits move the odds in the expected direction', () => {
  const base = share([], FORK, 0);
  assert.ok(share(crewOf('stubborn'), FORK, 0)[0] > base[0], 'stubborn takes the direct road more');
  assert.ok(share(crewOf('lazy'), FORK, 0)[0] < base[0], 'lazy drifts from the direct road');
  assert.ok(share(crewOf('cautious'), FORK, 0)[2] < base[2], 'cautious avoids the mountain road');
  assert.ok(share(crewOf('bold'), FORK, 0)[2] > base[2], 'bold likes the mountain road');
  assert.ok(share(crewOf('highlander'), FORK, 0)[2] > base[2], 'highlander likes mountains');
  assert.ok(share(crewOf('superstitious'), FORK, 0)[2] < base[2], 'superstitious avoids mountains');
  const marsh = [{ mix: mixOf(3) }, { mix: mixOf(7) }];
  assert.ok(share(crewOf('marshwise'), marsh, 0)[1] > share([], marsh, 0)[1], 'marsh expert takes the marsh');
});

test('choice: every weight stays positive, and the voice is the weighted member', () => {
  for (const t of TRAITS) {
    const p = share(crewOf(t.id), FORK, 0, 500);
    assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  }
  const crew = [...crewOf('quiet'), ...crewOf('talkative')].map((m, i) => ({ ...m, id: i }));
  let loud = 0;
  for (let i = 0; i < 3000; i++) if (crewChoice(crew, FORK, 0, i / 3000, 0.5).who === 1) loud++;
  assert.ok(loud / 3000 > 0.75, 'talkative (voice 2) outspeaks quiet (0.5): 80%');
  assert.deepEqual(profile(null), { direct: 1, hard: 0, like: {}, voice: 1 });
});

test('sim: new game has a crew; crew picks are deterministic and name who decided', () => {
  for (const seed of SEEDS.slice(0, 4)) {
    const g = buildGraph(generateWorld(seed));
    const s = newGame(g, 0);
    assert.equal(s.crew.length, CREW_SIZE);
    assert.deepEqual(s.crew, generateCrew(seed));
    if (!s.wait) continue;
    const a = advanceTo(g, s, TUNING.CREW_DELAY_STEPS + 5);
    const b = advanceTo(g, advanceTo(g, s, 50), TUNING.CREW_DELAY_STEPS + 5);
    assert.deepEqual(a, b);
    const d = a.decisions[0];
    assert.equal(d.by, 'c');
    assert.ok(d.w >= 0 && d.w < CREW_SIZE, 'decision names a crew member');
    assert.equal(crewPick(g, s).who, d.w);
  }
});

test('sim: different crews pick different roads somewhere', () => {
  const g = buildGraph(generateWorld('long-road'));
  let s = newGame(g, 0);
  for (let t = 0; !s.wait && t < 5000; t += 10) s = advanceTo(g, s, t);
  const picks = new Set();
  // The voice and choice rolls depend on the step the wait began, so try a few; the crew must matter somewhere.
  for (let d = 0; d < 10; d++) {
    for (let n = 0; n < 60; n++) picks.add(crewPick(g, { ...s, wait: { ...s.wait, since: s.wait.since + d }, crew: generateCrew('x' + n) }).edge);
  }
  assert.ok(picks.size > 1, 'the crew matters');
});

test('save: v1 save gets a crew by migration, loads, and stays valid', () => {
  const g = buildGraph(generateWorld('long-road'));
  const s = advanceTo(g, newGame(g, 1e12), 300);
  const v1 = { ...s, v: 1, crew: [] };
  const r = parse(JSON.stringify(v1));
  assert.ok(r.ok && r.migrated, r.error);
  assert.equal(r.state.v, SAVE_VERSION);
  assert.deepEqual(r.state.crew, generateCrew('long-road'));
  const st = fakeStorage(); st.setItem(SAVE_KEY, JSON.stringify(v1));
  const l = loadState(st);
  assert.ok(l.ok && l.migrated);
  assert.equal(JSON.parse(st.getItem(SAVE_KEY)).v, SAVE_VERSION);
  assert.ok(st.getItem(SAVE_KEY + '.pre-migration'), 'old save kept');
  assert.equal(parse(JSON.stringify({ ...s, crew: [{ id: 'x' }] })).error, 'invalid');
  assert.ok(saveState(s, st) && loadState(st).ok);
});
