import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, tick, replay, forkOptions, roll, caravanXY, progress, TUNING } from '../js/sim.js';
import { makeFog, revealTrail, isSeen, fogImage, FOG_RADIUS } from '../js/fog.js';
import { serialize, parse, loadState, saveState, SAVE_KEY, BAD_KEY, SAVE_VERSION } from '../js/state.js';

const SEEDS = ['long-road', 'a', 'b', 'c', 'd', 'e'];
const cache = new Map();
const world = (seed) => {
  if (!cache.has(seed)) { const w = generateWorld(seed); cache.set(seed, [w, buildGraph(w)]); }
  return cache.get(seed);
};
const fakeStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

// A scripted "player": at every fork it picks option (hash of step) mod count, at a fixed visiting rhythm.
function play(g, visitEvery, totalSteps, salt = 7) {
  let s = newGame(g, 0);
  for (let next = 0; next <= totalSteps; next += visitEvery) {
    s = advanceTo(g, s, Math.min(next, totalSteps));
    if (s.wait) {
      const o = forkOptions(g, s);
      const pick = o[Math.floor(roll(g.seedInt, s.step, salt) * o.length)];
      s = choose(g, s, pick.edge, pick.dir);
    }
  }
  return advanceTo(g, s, totalSteps);
}

test('graph: connected, edges are real road chains between nodes', () => {
  for (const seed of SEEDS) {
    const [w, g] = world(seed);
    for (const e of g.edges) {
      assert.equal(e.tiles[0] === g.nodes[e.a].tiles.find((t) => t === e.tiles[0]), true, 'edge starts on its node');
      assert.ok(g.nodes[e.b].tiles.includes(e.tiles[e.tiles.length - 1]), 'edge ends on its node');
      for (let i = 1; i < e.tiles.length; i++) {
        const d = Math.abs((e.tiles[i] % w.size) - (e.tiles[i - 1] % w.size)) + Math.abs(((e.tiles[i] / w.size) | 0) - ((e.tiles[i - 1] / w.size) | 0));
        assert.equal(d, 1);
      }
      assert.equal(e.mix.reduce((a, b) => a + b, 0), e.tiles.length);
    }
    for (const n of g.nodes) if (n.kind === 'junction') assert.ok(n.out.length >= 3);
    assert.ok(Number.isFinite(g.distToDest[g.startNode]), 'start connects to destination');
    for (const n of g.nodes) if (n.out.length) assert.ok(Number.isFinite(g.distToDest[n.id]), 'every road node connects to the destination');
  }
});

test('determinism: chunking never changes the journey', () => {
  for (const seed of SEEDS) {
    const [, g] = world(seed);
    const whole = play(g, 100000, 6000); // choices only at step 0
    let s = newGame(g, 0);
    let t = 0, i = 0;
    const sizes = [1, 7, 144, 500, 33, 1000];
    while (t < 6000) { t = Math.min(6000, t + sizes[i++ % sizes.length]); s = advanceTo(g, s, t); }
    // same (empty) player choices: crew decides; start fork is waiting the same way
    assert.deepEqual(s, advanceTo(g, newGame(g, 0), 6000));
    assert.ok(whole.step === 6000);
  }
});

test('determinism: live play with player choices equals replay from decisions', () => {
  for (const seed of SEEDS) {
    const [, g] = world(seed);
    for (const every of [37, 200, 777]) {
      const live = play(g, every, 8000);
      const re = replay(g, live.decisions, 8000);
      assert.deepEqual(re.pos, live.pos);
      assert.deepEqual(re.decisions, live.decisions);
      assert.deepEqual(re.journal, live.journal);
      assert.equal(re.arrived, live.arrived);
    }
  }
});

function toFork(g) {
  let s = newGame(g, 0);
  for (let t = 0; !s.wait && t < 5000; t += 10) s = advanceTo(g, s, t);
  assert.ok(s.wait, 'reaches a fork');
  return s;
}

test('input state is never mutated', () => {
  const [, g] = world('long-road');
  const s = toFork(g);
  const before = JSON.stringify(s);
  advanceTo(g, s, s.step + 3000); choose(g, s, forkOptions(g, s)[0].edge, forkOptions(g, s)[0].dir);
  assert.equal(JSON.stringify(s), before);
});

test('invalid choices are refused', () => {
  const [, g] = world('long-road');
  let s = toFork(g);
  assert.equal(choose(g, s, 99999, 1), null);
  s = choose(g, s, forkOptions(g, s)[0].edge, forkOptions(g, s)[0].dir);
  assert.equal(choose(g, s, 0, 1), null, 'not at a fork');
});

test('crew decides after about a day, and a journey reaches the destination', () => {
  for (const seed of SEEDS) {
    const [, g] = world(seed);
    let s = newGame(g, 0);
    if (!s.wait) continue;
    s = advanceTo(g, s, TUNING.CREW_DELAY_STEPS - 1);
    assert.ok(s.wait, 'still waiting just before 24 h');
    s = advanceTo(g, s, TUNING.CREW_DELAY_STEPS + 1);
    assert.ok(!s.wait && s.decisions[0].by === 'c');
    s = advanceTo(g, s, 400000);
    assert.ok(s.arrived, 'crew alone gets there (soft failure only)');
  }
});

test('clock: backwards, cap, remainder', () => {
  const [, g] = world('long-road');
  const T = 1_800_000_000_000, M = TUNING.STEP_MS;
  let s = newGame(g, T);
  let r = tick(g, s, T + 5 * M + 1234);
  assert.equal(r.steps, 5); assert.equal(r.state.clock.carryMs, 1234);
  r = tick(g, r.state, T + 5 * M); // clock jumped back
  assert.equal(r.steps, 0); assert.equal(r.state.step, 5); assert.equal(r.state.clock.lastMs, T + 5 * M);
  r = tick(g, r.state, T + 5 * M + M); // and resumes normally from the new anchor
  assert.equal(r.steps, 1);
  r = tick(g, r.state, T + 100 * 86400000);
  assert.equal(r.steps, TUNING.CATCHUP_CAP_STEPS); assert.ok(r.capped); assert.equal(r.state.clock.carryMs, 0);
  assert.equal(tick(g, r.state, NaN).steps, 0);
  // opening often or rarely gives the same journey for the same number of steps
  const a = tick(g, tick(g, s, T + 3 * M).state, T + 10 * M).state;
  const b = tick(g, s, T + 10 * M).state;
  assert.deepEqual({ ...a, clock: 0 }, { ...b, clock: 0 });
});

test('marker position and progress stay sane', () => {
  const [, g] = world('long-road');
  const s = play(g, 50, 5000);
  const p = caravanXY(g, s);
  assert.ok(p.x >= 0 && p.x < g.size && p.y >= 0 && p.y < g.size);
  const pr = progress(g, s);
  assert.ok(pr >= 0 && pr <= 1);
});

test('save: round trip, corrupt, newer, migration hook, backup of bad save', () => {
  const [, g] = world('long-road');
  const s = play(g, 100, 3000);
  const st = fakeStorage();
  assert.ok(saveState(s, st));
  const l = loadState(st);
  assert.ok(l.ok); assert.deepEqual(l.state, s);
  assert.equal(parse('{nope').error, 'corrupt');
  assert.equal(parse(JSON.stringify({ ...s, v: SAVE_VERSION + 1 })).error, 'newer');
  assert.equal(parse(JSON.stringify({ ...s, step: 'x' })).error, 'invalid');
  assert.equal(parse(JSON.stringify({ ...s, worldVer: 99 })).error, 'world');
  const old = { ...s, v: SAVE_VERSION - 1 };
  if (SAVE_VERSION > 1) assert.ok(parse(JSON.stringify(old), { [SAVE_VERSION - 1]: (r) => ({ ...r, v: SAVE_VERSION }) }).migrated);
  st.setItem(SAVE_KEY, '{broken');
  assert.equal(loadState(st).error, 'corrupt'); assert.equal(st.getItem(BAD_KEY), '{broken');
  assert.equal(loadState(fakeStorage()).error, 'none');
  assert.equal(saveState(s, null), false);
});

test('fog: trail is contiguous, reveal is incremental, persistent and matches a rebuild', () => {
  const [w, g] = world('long-road');
  const s = play(g, 60, 4000);
  assert.ok(s.trail.length > 50);
  for (let i = 1; i < s.trail.length; i++) {
    const a = s.trail[i - 1], b = s.trail[i];
    const d = Math.abs((a % w.size) - (b % w.size)) + Math.abs(((a / w.size) | 0) - ((b / w.size) | 0));
    assert.ok(d >= 1 && d <= 4, 'steps between trail tiles are short (cluster hops at most)');
    assert.notEqual(a, b);
  }
  const early = advanceTo(g, newGame(g, 0), 500);
  const fog = makeFog(w.size);
  revealTrail(fog, early.trail);
  const countEarly = fog.count;
  assert.ok(isSeen(fog, g.nodes[g.startNode].tile));
  assert.equal(revealTrail(fog, early.trail), false, 'idempotent');
  revealTrail(fog, s.trail);
  assert.ok(fog.count >= countEarly);
  const fresh = makeFog(w.size); revealTrail(fresh, s.trail);
  assert.deepEqual(fresh.bits, fog.bits, 'incremental equals rebuild');
  const far = g.nodes[g.destNode].tile;
  assert.ok(!isSeen(fog, far), 'destination is still hidden');
  const img = new Uint8ClampedArray(w.size * w.size * 4); fogImage(fog, img);
  assert.equal(img[g.nodes[g.startNode].tile * 4 + 3], 0);
  assert.equal(img[far * 4 + 3], 255);
  // a fork preview (first FOG_RADIUS tiles of every option) lies inside the revealed area
  let t = newGame(g, 0); for (let i = 0; !t.wait && i < 5000; i += 10) t = advanceTo(g, t, i);
  const f2 = makeFog(w.size); revealTrail(f2, t.trail);
  for (const o of forkOptions(g, t)) for (let k = 0; k <= Math.min(FOG_RADIUS, g.edges[o.edge].length); k++) {
    const e = g.edges[o.edge]; const tile = o.dir === 1 ? e.tiles[k] : e.tiles[e.length - k];
    assert.ok(isSeen(f2, tile), 'preview tile visible');
  }
});
