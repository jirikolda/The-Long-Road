import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, forkOptions, townDo, townLeave, roll } from '../js/sim.js';
import { parse, serialize, MIGRATIONS } from '../js/state.js';
import { VISIT, PHASES, LOOK, TACT_TEXT, LINE_TEXT, KIND, LINE_ICONS, VISIT_TEXT } from '../js/data/visit-data.js';
import { hourAt, phaseAt, shouldOpen, sceneSpec, sceneCaption, sceneLabel, journalLines, digest, byDay } from '../js/visit.js';
import { drawScene, sizeScene, createSceneAnimator } from '../js/scene.js';

const w = generateWorld('long-road');
const g = buildGraph(w);
const townName = (id) => w.towns[id].name;

// Walk the journey in small chunks, choosing roads by a hash, and hand every state to `visit`; stops when `visit` returns something.
function walk(visit, limit = 60000) {
  let s = newGame(g, 0);
  for (let t = 0; t < limit; t += 20) {
    s = advanceTo(g, s, t);
    const r = visit(s);
    if (r) return r;
    if (s.arrived) return null;
    if (s.wait) { const o = forkOptions(g, s); const p = o[Math.floor(roll(g.seedInt, s.step, 7) * o.length)]; s = choose(g, s, p.edge, p.dir); }
    if (s.town) s = townLeave(g, s) || s;
  }
  return null;
}

test('time of day: derived from the step, wraps every day, every hour has a phase', () => {
  assert.equal(hourAt(0), VISIT.START_HOUR);
  assert.equal(hourAt(144), VISIT.START_HOUR, 'one day later it is the same hour');
  assert.ok(Math.abs(hourAt(36) - ((VISIT.START_HOUR + 6) % 24)) < 1e-9);
  const seen = new Set();
  for (let h = 0; h < 24; h += 0.25) { const p = phaseAt(h); assert.ok(p && p.sky.length === 2); seen.add(p.id); }
  assert.equal(seen.size, PHASES.length, 'all phases occur in a day');
  assert.equal(phaseAt(3).id, 'night');
  assert.equal(phaseAt(23).id, 'night');
  assert.equal(phaseAt(8).id, 'morning');
});

test('data: every biome has a look, every action has both texts, every line kind is ranked', () => {
  for (let b = 1; b <= 9; b++) assert.ok(LOOK[b] && LOOK[b].ground.length === 2, 'biome ' + b);
  for (const [k, v] of Object.entries(TACT_TEXT)) assert.ok(v.length === 2 && v.every((t) => t.length > 5), k);
  for (const k of ['event', 'end', 'town', 'low', 'out', 'act', 'road']) assert.ok(KIND[k].rank > 0 && KIND[k].color);
  for (const t of Object.values(LINE_TEXT)) assert.ok(typeof t === 'string' && t.length > 5);
  assert.ok(VISIT_TEXT.toMap && VISIT_TEXT.button);
});

test('save: a v4 save migrates with seen = its step, and a save without seen is refused', () => {
  const s = advanceTo(g, newGame(g, 0), 700);
  const v4 = { ...s, v: 4 };
  delete v4.seen;
  const r = parse(JSON.stringify(v4));
  assert.ok(r.ok && r.migrated);
  assert.equal(r.state.seen, 700);
  assert.ok(MIGRATIONS[4]);
  assert.equal(parse(JSON.stringify({ ...s, seen: 'x' })).error, 'invalid');
  assert.equal(parse(serialize({ ...s, seen: 12 })).state.seen, 12);
});

test('shouldOpen: waiting decisions and long absences open the visit screen, short quiet ones do not', () => {
  const s = newGame(g, 0);
  assert.equal(shouldOpen({ ...s, step: 10, seen: 10 }), false);
  assert.equal(shouldOpen({ ...s, step: 10 + VISIT.AWAY_STEPS, seen: 10 }), true);
  assert.equal(shouldOpen({ ...s, step: 10, seen: 10, wait: { node: 1, since: 5 } }), true);
  assert.equal(shouldOpen({ ...s, step: 10, seen: 10, event: { id: 'x', since: 5 } }), true);
  assert.equal(shouldOpen({ ...s, step: 10, seen: 10, town: { node: 1, since: 5, done: [] } }), true);
  assert.equal(shouldOpen({ ...s, step: 10, seen: 10, arrived: true }), false, 'arrived and already seen');
});

test('scene spec: biome in 1..9, a phase, a weather id, a mode that matches the state', () => {
  const modes = new Set();
  walk((s) => {
    const sp = sceneSpec(g, s);
    assert.ok(sp.biome >= 1 && sp.biome <= 9);
    assert.ok(PHASES.some((p) => p.id === sp.phase));
    assert.ok(typeof sp.weather === 'string');
    modes.add(sp.mode);
    assert.equal(sp.mode === 'town', !!s.town);
    assert.equal(sp.mode === 'fork', !!s.wait && !s.town);
    return null;
  }, 20000);
  assert.ok(modes.has('road') && modes.has('town'), [...modes].join());
});

test('scene captions and labels are Czech text with no leftover braces', () => {
  const s = advanceTo(g, newGame(g, 0), 300), sp = sceneSpec(g, s);
  const cap = sceneCaption(sp, townName(g.startNode)), lab = sceneLabel(sp, 'Déšť', townName(g.startNode));
  assert.ok(cap.includes('·') && !/[{}]/.test(cap));
  assert.ok(lab.length > 10 && !/undefined|[{}]/.test(lab), lab);
});

test('journal lines: town arrivals, events and crew errands become text, newest first, nothing undefined', () => {
  const kinds = new Set();
  const s = walk((st) => (st.journal.length > 60 && st.decisions.length > 5 ? st : null), 80000);
  assert.ok(s, 'a long enough journey');
  const lines = journalLines(g, s, townName, 0);
  assert.ok(lines.length > 10);
  for (let i = 1; i < lines.length; i++) assert.ok(lines[i - 1].s >= lines[i].s, 'newest first');
  for (const l of lines) {
    assert.ok(l.text.length > 5 && !/undefined|\[object|[{}]/.test(l.text), l.text);
    assert.ok(KIND[l.kind], l.kind);
    assert.ok(LINE_ICONS[l.icon], l.icon);
    assert.equal(l.day, Math.floor(l.s / 144) + 1);
    kinds.add(l.kind);
  }
  assert.ok(kinds.has('event') || kinds.has('town'), [...kinds].join());
  // `from` cuts the list.
  const recent = journalLines(g, s, townName, s.step - 100);
  assert.ok(recent.length < lines.length && recent.every((l) => l.s >= s.step - 100));
});

test('journal lines: a pending event or fork is left to the decision card, not repeated', () => {
  const s = walk((st) => (st.event ? st : null), 80000);
  if (!s) return; // some routes never stop for an event choice; the rule is checked where one does
  const evLines = journalLines(g, s, townName, s.event.since).filter((l) => l.s === s.event.since && l.kind === 'event');
  assert.equal(evLines.length, 0);
});

test('digest: the most notable line leads, at most DIGEST_MAX are shown, the count of the rest is right', () => {
  const mk = (kind, s, text = kind) => ({ s, day: 1, kind, text });
  const lines = [mk('act', 90), mk('low', 80), mk('town', 70), mk('road', 60), mk('event', 50), mk('road', 40), mk('act', 30)];
  const d = digest(lines);
  assert.equal(d.lead.kind, 'event', 'event beats a newer town and supply line');
  assert.equal(d.rest.length, VISIT.DIGEST_MAX - 1);
  assert.equal(d.rest.length + d.more + 1, lines.length);
  assert.ok(!d.rest.includes(d.lead));
  assert.deepEqual(digest([]), { lead: null, rest: [], more: 0 });
  const eq = digest([mk('event', 9), mk('event', 5)]);
  assert.equal(eq.lead.s, 9, 'the latest among equals leads');
});

test('byDay groups newest first and caps the number of days', () => {
  const lines = [3, 3, 2, 1, 1].map((day, i) => ({ s: 100 - i, day, kind: 'act', text: 'x' }));
  const grp = byDay(lines);
  assert.deepEqual(grp.map((x) => [x.day, x.lines.length]), [[3, 2], [2, 1], [1, 2]]);
  assert.equal(byDay(lines, 2).length, 2);
});

// A fake canvas that only records what is painted.
function fakeCanvas(w = 120, h = 60) {
  const rects = [];
  const c = { fillStyle: '', fillRect: (x, y, ww, hh) => rects.push([x, y, ww, hh, c.fillStyle]), clearRect: () => rects.splice(0) };
  return { width: w, height: h, rects, getContext: () => c };
}

test('scene: every biome, phase, weather and mode paints without error, inside the canvas, and differs by biome', () => {
  const bio = {};
  for (let biome = 1; biome <= 9; biome++) {
    for (const phase of PHASES) for (const weather of ['clear', 'rain', 'fog', 'snow']) for (const mode of ['road', 'town', 'fork', 'event', 'end']) {
      const cv = fakeCanvas();
      drawScene(cv, { biome, hour: phase.from + 1, phase: phase.id, night: !!phase.night, weather, mode, size: 'city', seed: 12345, step: 10 });
      assert.ok(cv.rects.length > 50, 'something is painted');
      for (const [x, y, ww, hh] of cv.rects) assert.ok(Number.isFinite(x + y + ww + hh) && ww >= 0 && hh >= 0);
    }
    const cv = fakeCanvas();
    drawScene(cv, { biome, hour: 12, phase: 'noon', night: false, weather: 'clear', mode: 'road', size: 'town', seed: 7, step: 0 });
    bio[biome] = JSON.stringify(cv.rects);
  }
  assert.equal(new Set(Object.values(bio)).size, 9, 'each biome paints its own picture');
});

test('scene: the same moment paints the same picture; sizeScene snaps to the pixel grid', () => {
  const sp = { biome: 4, hour: 22, phase: 'night', night: true, weather: 'clear', mode: 'road', size: 'town', seed: 99, step: 5 };
  const a = fakeCanvas(), b = fakeCanvas();
  drawScene(a, sp); drawScene(b, sp);
  assert.deepEqual(a.rects, b.rects);
  const cv = { width: 0, height: 0 };
  assert.equal(sizeScene(cv, 360, 180), true);
  assert.deepEqual([cv.width, cv.height], [120, 60]);
  assert.equal(sizeScene(cv, 360, 180), false);
});

// ---- Painted art -------------------------------------------------------------------------------------

import { setSceneAssets } from '../js/scene.js';
import { ART } from '../js/data/visit-data.js';

// A canvas that records drawImage, save, translate, scale and restore calls too.
function artCanvas(w = 120, h = 60) {
  const cv = fakeCanvas(w, h), c = cv.getContext(), calls = [];
  c.drawImage = (img, ...a) => calls.push({ img, a });
  c.save = () => calls.push({ op: 'save' }); c.restore = () => calls.push({ op: 'restore' });
  c.translate = () => {}; c.scale = () => {};
  cv.calls = calls;
  return cv;
}
const SKY = { name: 'sky', width: 128, height: 31 * 6 }, BIO = { name: 'biomes', width: 128, height: 22 * 9 }, WAG = { name: 'wagon', width: 360, height: 58 };
const spec = (o) => ({ biome: 4, hour: 12, phase: 'noon', night: false, weather: 'clear', mode: 'road', size: 'town', seed: 5, step: 1, ...o });

test('art: sky strip follows the phase, the biome strip follows the biome, both bottom-aligned on the horizon', () => {
  setSceneAssets({ sky: SKY, biomes: BIO, wagon: WAG });
  try {
    for (const [i, phase] of ART.SKY_ORDER.entries()) {
      const cv = artCanvas();
      drawScene(cv, spec({ phase, night: phase === 'night', hour: 12 }));
      const sky = cv.calls.filter((x) => x.img === SKY);
      assert.ok(sky.length >= 1, phase);
      const main = sky[sky.length - 1].a;                       // [sx, sy, sw, sh, dx, dy, dw, dh]
      assert.equal(main[1], i * 31 + 1, 'strip of ' + phase + ' (the sky is 30 rows, the strip 31: its top row is cut)');
      assert.equal(main[5] + main[7], 30, 'bottom row on the horizon (hor = 30)');
    }
    for (let b = 1; b <= 9; b++) {
      const cv = artCanvas();
      drawScene(cv, spec({ biome: b }));
      const bio = cv.calls.filter((x) => x.img === BIO);
      assert.equal(bio.length, 1);
      assert.equal(bio[0].a[1], (b - 1) * 22, 'strip of biome ' + b);
      assert.equal(bio[0].a[5] + bio[0].a[7], 30);
    }
  } finally { setSceneAssets({ sky: null, biomes: null, wagon: null }); }
});

test('art: wagon frame shows the lit lantern at dusk and night only; every drawImage stays finite and non-negative', () => {
  setSceneAssets({ sky: SKY, biomes: BIO, wagon: WAG });
  try {
    for (const phase of ART.SKY_ORDER) for (const mode of ['road', 'town', 'fork']) for (const W of [90, 120, 300]) {
      const cv = artCanvas(W, 60);
      drawScene(cv, spec({ phase, night: phase === 'night', mode, size: 'city' }));
      const wag = cv.calls.find((x) => x.img === WAG);
      assert.ok(wag, 'wagon drawn');
      assert.equal(wag.a[1], ART.LANTERN_PHASES.includes(phase) ? 29 : 0, phase);
      for (const call of cv.calls.filter((x) => x.img)) for (const v of call.a) assert.ok(Number.isFinite(v) && v >= 0, JSON.stringify(call.a));
    }
  } finally { setSceneAssets({ sky: null, biomes: null, wagon: null }); }
});

test('art: a canvas wider than the picture is filled by mirrored copies; a narrower one shows the centre', () => {
  setSceneAssets({ sky: SKY, biomes: BIO, wagon: WAG });
  try {
    const wide = artCanvas(300, 60);
    drawScene(wide, spec({}));
    const parts = wide.calls.filter((x) => x.img === BIO);
    assert.equal(parts.length, 3, '128 + 128 + 44');
    assert.equal(wide.calls.filter((x) => x.op === 'save').length > 0, true, 'odd copies are mirrored');
    assert.equal(parts.reduce((s, p) => s + p.a[6], 0), 300);
    // The odd (mirrored) copy is cut from the picture's last columns and placed in the flipped space where they end up on screen.
    const mir = parts[1].a;
    assert.equal(mir[0], 0); assert.equal(mir[4], 0);
    const tail = parts[2].a;                                            // 44 px left: copy index 2 is not mirrored
    assert.equal(tail[0], 0); assert.equal(tail[4], 256);
    const w2 = artCanvas(160, 60);                                      // 128 + 32: the partial copy is mirrored
    drawScene(w2, spec({}));
    const part = w2.calls.filter((x) => x.img === BIO)[1].a;
    assert.equal(part[2], 32); assert.equal(part[0], 128 - 32); assert.equal(part[4], 128 - 32);
    const narrow = artCanvas(100, 60);
    drawScene(narrow, spec({}));
    assert.equal(narrow.calls.find((x) => x.img === BIO).a[0], 14, 'centre crop: (128 - 100) / 2');
  } finally { setSceneAssets({ sky: null, biomes: null, wagon: null }); }
});

test('art: without pictures the code-drawn scene is used (no drawImage needed)', () => {
  setSceneAssets({ sky: null, biomes: null, wagon: null });
  const cv = fakeCanvas();
  drawScene(cv, spec({}));
  assert.ok(cv.rects.length > 50);
});

test('art: the painted town replaces the code-drawn houses in town and end scenes, on the right and on the ground', () => {
  const TOWN = { name: 'town', width: 64, height: 28 };
  setSceneAssets({ town: TOWN });
  try {
    for (const mode of ['town', 'end']) for (const size of ['village', 'town', 'city']) for (const W of [90, 120, 300]) {
      const cv = artCanvas(W, 60);
      drawScene(cv, spec({ mode, size }));
      const t = cv.calls.filter((x) => x.img === TOWN);
      assert.equal(t.length, 1, `${mode} ${size} ${W}`);
      const [, , sw, sh, dx, dy, dw, dh] = t[0].a;
      assert.deepEqual([sw, sh, dw, dh], [64, 28, 64, 28]);
      assert.equal(dx, Math.max(0, W - 64 - 3), 'right-aligned');
      assert.equal(dy + dh, 30 + 9, 'feet 9 rows below the horizon (hor = 30)');
    }
    const road = artCanvas();
    drawScene(road, spec({ mode: 'road' }));
    assert.equal(road.calls.filter((x) => x.img === TOWN).length, 0, 'no town on the open road');
  } finally { setSceneAssets({ town: null }); }
});

test('animation: the wagon rolls in, then walks on the road and only idles elsewhere; reduced motion holds it still', () => {
  setSceneAssets({ sky: SKY, biomes: BIO, wagon: WAG });
  const frames = [], saved = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame];
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  globalThis.cancelAnimationFrame = () => frames.splice(0);
  try {
    const run = (mode, still) => {
      const cv = artCanvas(130, 80), a = createSceneAnimator(cv, { still: () => still, layer: () => artCanvas(130, 80) });
      a.enter(); a.set(spec({ mode }));
      const seen = [];
      for (let now = 1000; now < 6000 && frames.length; now += ART.TICK_MS) {
        cv.calls.length = 0;
        frames.shift()(now);
        const w = cv.calls.find((x) => x.img === WAG);
        if (w) seen.push({ col: Math.floor(w.a[0] / 60), x: w.a[4] });
      }
      a.stop();
      return seen;
    };
    const road = run('road', false), fork = run('fork', false), calm = run('road', true);
    assert.equal(road[0].x, 0, 'starts at the left edge');
    assert.ok(road.at(-1).x > 20 && road.slice(-8).every((f) => f.col >= 2), 'keeps walking');
    assert.ok(fork.slice(-8).every((f) => f.col < 2), 'idles at the crossroads');
    assert.equal(calm.length, 1);
    assert.equal(frames.length, 0, 'stopped');
  } finally {
    [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = saved;
    setSceneAssets({ sky: null, biomes: null, wagon: null });
  }
});
