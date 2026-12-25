import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, chooseEvent, forkOptions, replay, roll, TUNING } from '../js/sim.js';
import { generateCrew } from '../js/crew.js';
import { eligible, drawEvent, crewEventChoice, applyEffect, renderText, describeEvent, validateDeck, findEvent } from '../js/events.js';
import { EVENTS } from '../js/data/events.js';
import { parse, serialize } from '../js/state.js';

const w = generateWorld('long-road');
const base = buildGraph(w);
const ev = (id, extra = {}) => ({ id, cs: 'Text.', ...extra });
const two = (id, extra = {}) => ev(id, { choices: [{ cs: 'A', out: 'a', effect: { res: { food: -10 } } }, { cs: 'B', out: 'b' }], ...extra });
const ctx = (o = {}) => ({ step: 1000, biome: 3, progress: 0.5, res: { food: 80, water: 80, morale: 70, cart: 100, coin: 50 }, weather: null, crew: generateCrew('long-road'), ...o });
const ids = (list) => list.map((x) => x.ev.id);

test('the shipped deck passes the deck check', () => {
  assert.deepEqual(validateDeck(EVENTS), []);
  assert.ok(EVENTS.length >= 10);
});

test('the deck check catches typical mistakes', () => {
  const bad = [
    ev('Bad_Id'), ev('dup'), ev('dup'), ev('no-text', { cs: '' }), ev('braces', { cs: 'Ahoj {who' }), ev('ph', { cs: '{nobody} jde.' }),
    ev('biome', { when: { biome: [12] } }), ev('trait', { when: { trait: 'nope' } }), ev('rng', { when: { progress: [0.8, 0.2] } }),
    ev('one-choice', { choices: [{ cs: 'A', out: 'a' }] }), two('fx', { choices: [{ cs: 'A', out: 'a', effect: { res: { gold: 3 } } }, { cs: 'B', out: 'b' }] }),
    two('pref', { choices: [{ cs: 'A', out: 'a', pref: { nope: 2 } }, { cs: 'B', out: 'b' }] }), two('both', { effect: { res: { food: 1 } } }),
    ev('pair', { when: { pair: { rel: [-2, -1] }, trait: 'bold' } }),
  ];
  const errs = validateDeck(bad).join('\n');
  for (const part of ['Bad_Id', 'duplicate id', 'no-text: text is missing', 'unbalanced', '{nobody}', 'biome list', 'unknown trait', 'progress must', 'at least two',
    'bad res effect gold', 'bad pref nope', 'not on the event', 'cannot combine']) assert.ok(errs.includes(part), part);
});

test('text: names, gender forms, roles, and a second person', () => {
  const crew = [{ id: 0, name: 'Bram', g: 'm', role: 'cook' }, { id: 1, name: 'Edda', g: 'f', role: 'healer' }];
  const b = { who: 0, who2: 1 };
  assert.equal(renderText('{who} {who|zeptal|zeptala} se, kde je {who2}.', crew, b), 'Bram zeptal se, kde je Edda.');
  assert.equal(renderText('{who2} {who2|zeptal|zeptala} se.', crew, b), 'Edda zeptala se.');
  assert.equal(renderText('{who.role} {who} a {who2.role} {who2}', crew, b), 'Kuchař Bram a Léčitelka Edda');
  assert.equal(renderText('{what}', crew, b), '{what}');
  assert.equal(renderText('{who}', [], { who: -1, who2: -1 }), 'někdo');
  const d = describeEvent(two('x', { cs: '{who} jde.' }), crew, b);
  assert.deepEqual(d, { text: 'Bram jde.', choices: ['A', 'B'] });
});

test('conditions: biome, progress, resources, weather, once and cooldown', () => {
  const deck = [
    ev('plains', { when: { biome: [3] } }), ev('desert', { when: { biome: [5] } }),
    ev('late', { when: { progress: [0.7, 1] } }), ev('hungry', { when: { res: { food: [0, 30] } } }),
    ev('storm', { when: { weather: ['sandstorm'] } }), ev('rare', { once: true }), ev('cool', { cooldown: 100 }),
  ];
  assert.deepEqual(ids(eligible(deck, ctx(), {})).sort(), ['cool', 'plains', 'rare']);
  assert.deepEqual(ids(eligible(deck, ctx({ biome: 5, progress: 0.9, res: { ...ctx().res, food: 10 } }), {})).sort(), ['cool', 'desert', 'hungry', 'late', 'rare']);
  assert.ok(ids(eligible(deck, ctx({ weather: 'sandstorm' }), {})).includes('storm'));
  assert.ok(!ids(eligible(deck, ctx({ weather: 'fog' }), {})).includes('storm'));
  const evs = { rare: [10, 1], cool: [950, 1] };
  assert.ok(!ids(eligible(deck, ctx(), evs)).includes('rare'), 'once means once');
  assert.ok(!ids(eligible(deck, ctx({ step: 1000 }), evs)).includes('cool'), 'still cooling down');
  assert.ok(ids(eligible(deck, ctx({ step: 1050 }), evs)).includes('cool'), 'cooldown over');
});

test('conditions: traits, skills and pairs bind the right people', () => {
  const crew = generateCrew('long-road');
  crew[0].traits = ['cheerful']; crew[1].traits = ['gloomy']; crew[2].traits = ['cheerful'];
  crew[3].skills.fix = 5; crew[0].skills.fix = 0; crew[1].skills.fix = 0; crew[2].skills.fix = 0; crew[4].skills.fix = 0;
  const deck = [ev('joy', { cs: '{who}', when: { trait: 'cheerful' } }), ev('fix', { cs: '{who}', when: { skill: { fix: 5 } } })];
  const list = eligible(deck, ctx({ crew }), {});
  assert.deepEqual(list.find((x) => x.ev.id === 'joy').cands, [[0, -1], [2, -1]]);
  assert.deepEqual(list.find((x) => x.ev.id === 'fix').cands, [[3, -1]]);
  for (let i = 1; i < 5; i++) { crew[0].rel[i] = crew[i].rel[0] = 0; }
  crew[0].rel[1] = crew[1].rel[0] = -2;
  const pairs = eligible([ev('row', { cs: '{who} {who2}', when: { pair: { rel: [-2, -1] } } })], ctx({ crew }), {});
  assert.ok(pairs[0].cands.every(([a, b]) => crew[a].rel[b] <= -1));
  assert.ok(pairs[0].cands.some(([a, b]) => a === 0 && b === 1));
  // a named-person event never fires with nobody to name; a plain one still can
  assert.equal(eligible([ev('joy', { cs: '{who}' })], ctx({ crew: [] }), {}).length, 0);
  assert.equal(eligible([ev('plain')], ctx({ crew: [] }), {}).length, 1);
});

test('drawing: deterministic, honours weights, binds a person from the candidates', () => {
  const deck = [ev('a', { weight: 1 }), ev('b', { weight: 3 })];
  const counts = { a: 0, b: 0 };
  for (let i = 0; i < 4000; i++) counts[drawEvent(deck, ctx(), {}, (i + 0.5) / 4000, 0.5).id]++;
  assert.ok(counts.b / counts.a > 2.7 && counts.b / counts.a < 3.3, JSON.stringify(counts));
  assert.deepEqual(drawEvent(deck, ctx(), {}, 0.3, 0.2), drawEvent(deck, ctx(), {}, 0.3, 0.2));
  assert.equal(drawEvent([], ctx(), {}, 0.5, 0.5), null);
  const who = drawEvent([ev('w', { cs: '{who}' })], ctx(), {}, 0.5, 0.999).who;
  assert.ok(who >= 0 && who < 5);
});

test('crew event pick: only traits and rolls matter, and traits move the odds', () => {
  const crew = generateCrew('long-road').map((m) => ({ ...m, traits: ['calm'] }));
  const e = two('c', { choices: [{ cs: 'A', out: 'a', pref: { bold: 5 } }, { cs: 'B', out: 'b' }] });
  const share = (trait) => {
    const c = crew.map((m) => ({ ...m, traits: [trait] }));
    let a = 0;
    for (let i = 0; i < 2000; i++) if (crewEventChoice(c, e, 0.5, (i + 0.5) / 2000).index === 0) a++;
    return a / 2000;
  };
  assert.ok(share('bold') > 0.8 && share('calm') < 0.6);
  const m = crew.map((x) => ({ ...x, morale: 5 }));
  assert.deepEqual(crewEventChoice(m, e, 0.3, 0.3), crewEventChoice(crew, e, 0.3, 0.3), 'morale is ignored');
});

test('effects: resources clamp, crew morale, symmetric relationships', () => {
  const s = { res: { food: 95, water: 3, morale: 50, cart: 100, coin: 4 }, crew: generateCrew('long-road') };
  s.crew[0].morale = 99; s.crew[1].rel[2] = s.crew[2].rel[1] = 2;
  applyEffect(s, { res: { food: 20, water: -10, coin: -9, cart: -5 }, crew: { who: { morale: 5 }, all: { morale: -1 } }, rel: [['who', 'who2', 1], ['who2', 'who', -1]] }, { who: 1, who2: 2 }); // 2 -> clamped 2 -> 1
  assert.deepEqual(s.res, { food: 100, water: 0, morale: 50, cart: 95, coin: 0 });
  assert.equal(s.crew[0].morale, 98);
  assert.equal(s.crew[1].rel[2], 1); assert.equal(s.crew[2].rel[1], 1);
  applyEffect(s, { rel: [['who', 'who2', -3]], crew: { who2: { morale: -200 } } }, { who: 1, who2: 2 });
  assert.equal(s.crew[1].rel[2], -2); assert.equal(s.crew[2].rel[1], -2);
  assert.equal(s.crew[2].morale, 0);
  applyEffect(s, { res: { food: 1 }, crew: { who: { morale: 1 } } }, { who: -1, who2: -1 }); // nobody named: no crash
});

// ---- In the simulation ---------------------------------------------------------------------

const withDeck = (deck) => ({ ...base, deck });
const firstPending = (g, from = newGame(g, 0)) => {
  let s = from;
  for (let t = s.step; !s.event && t < 20000; t += 12) s = advanceTo(g, s, t);
  assert.ok(s.event, 'an event with choices comes up');
  return s;
};

test('the real deck brings events on a normal journey, and they land in the journal', () => {
  let s = newGame(base, 0);
  s = advanceTo(base, s, 6000);
  const evs = s.journal.filter((j) => j.t === 'ev');
  assert.ok(evs.length >= 5, `events so far: ${evs.length}`);
  for (const j of evs) assert.ok(findEvent(EVENTS, j.n));
  assert.ok(Object.keys(s.evs).length >= 3);
});

test('an event with choices halts the caravan; the player can choose; effects apply', () => {
  const g = withDeck([two('t')]);
  let s = firstPending(g);
  assert.equal(s.event.id, 't');
  const pos = JSON.stringify(s.pos), res = s.res.food;
  const later = advanceTo(g, s, s.step + 50);
  assert.equal(JSON.stringify(later.pos), pos, 'standing still while it waits');
  assert.equal(chooseEvent(g, s, 5), null);
  const n = chooseEvent(g, s, 0);
  assert.equal(n.res.food, res - 10);
  assert.equal(n.event, null);
  assert.deepEqual(n.decisions.at(-1), { s: s.step, ev: 't', i: 0, by: 'p' });
  assert.deepEqual(n.journal.at(-1), { s: s.step, t: 'evr', n: 't', c: 0, by: 'p', w: -1, w2: -1 });
  assert.equal(chooseEvent(g, n, 0), null, 'nothing left to choose');
  assert.equal(s.event.id, 't', 'input untouched');
  assert.notDeepEqual(advanceTo(g, n, n.step + 50).pos, n.pos, 'and the road goes on');
});

test('the crew decides an unanswered event after about half a day, by traits and the same on every replay', () => {
  const g = withDeck([two('t')]);
  const s = firstPending(g), since = s.event.since;
  assert.ok(advanceTo(g, s, since + TUNING.CREW_DELAY_STEPS - 1).event, 'still waiting just before 12 h');
  const done = advanceTo(g, s, since + TUNING.CREW_DELAY_STEPS + 1);
  const d = done.decisions.find((x) => x.ev === 't');
  assert.ok(d && d.by === 'c' && d.w >= 0);
  assert.deepEqual(advanceTo(g, s, since + 400).decisions, advanceTo(g, advanceTo(g, s, since + 100), since + 400).decisions);
});

test('auto events apply at once and never stop the caravan; they respect once and cooldown', () => {
  const g = withDeck([ev('boon', { effect: { res: { morale: 5 } }, cooldown: 144 }), ev('rare', { once: true, effect: { res: { coin: 1 } } })]);
  const s = advanceTo(g, newGame(g, 0), 3000);
  assert.equal(s.event, null);
  const boons = s.journal.filter((j) => j.n === 'boon'), rare = s.journal.filter((j) => j.n === 'rare');
  assert.ok(boons.length >= 3);
  assert.ok(rare.length <= 1);
  for (let i = 1; i < boons.length; i++) assert.ok(boons[i].s - boons[i - 1].s >= 144 * TUNING.COOLDOWN_SCALE, 'cooldown');
});

test('determinism: any visiting rhythm, player event choices included, replays to the same journey', () => {
  const g = withDeck(EVENTS);
  const play = (every, total) => {
    let s = newGame(g, 0);
    for (let next = 0; next <= total; next += every) {
      s = advanceTo(g, s, Math.min(next, total));
      if (s.event) s = chooseEvent(g, s, Math.floor(roll(g.seedInt, s.step, 9) * findEvent(EVENTS, s.event.id).choices.length));
      if (s.wait) { const o = forkOptions(g, s); const p = o[Math.floor(roll(g.seedInt, s.step, 7) * o.length)]; s = choose(g, s, p.edge, p.dir); }
    }
    return advanceTo(g, s, total);
  };
  for (const every of [23, 150, 600]) {
    const live = play(every, 9000);
    assert.ok(live.decisions.some((d) => d.ev && d.by === 'p'), 'the player did decide events');
    const re = replay(g, live.decisions, 9000);
    for (const k of ['pos', 'res', 'evs', 'event', 'journal', 'decisions', 'crew']) assert.deepEqual(re[k], live[k], k);
  }
});

test('an old save waiting on an event the deck no longer has is not stuck', () => {
  const g = withDeck([two('t')]);
  const s = firstPending(g);
  const after = advanceTo({ ...base, deck: [] }, s, s.step + 5);
  assert.equal(after.event, null);
  assert.equal(chooseEvent({ ...base, deck: [] }, s, 0), null);
});

test('save: a version-2 save migrates to version 3 and old saves have no pending event', () => {
  const s = newGame(base, 0);
  const old = JSON.parse(serialize(s));
  old.v = 2; delete old.event; delete old.evs;
  const r = parse(JSON.stringify(old));
  assert.ok(r.ok && r.migrated, JSON.stringify(r));
  assert.equal(r.state.event, null);
  assert.deepEqual(r.state.evs, {});
  assert.equal(parse(JSON.stringify({ ...s, event: { id: 5 } })).error, 'invalid');
});

test('item 13 deck: 100+ events, every text renders for real crews, every biome and weather has events', () => {
  assert.ok(EVENTS.length >= 312);
  const crews = ['long-road', 'a', 'b', 'c', 'd', 'e'].map((s) => generateCrew(s));
  for (const e of EVENTS) {
    let seen = false;
    for (const crew of crews) {
      for (const [who, who2] of (e.when || {}).pair || (e.cs + JSON.stringify(e.choices || '')).includes('who') ? [[crew[0].id, crew[1].id], [crew[1].id, crew[0].id]] : [[-1, -1]]) {
        const d = describeEvent(e, crew, { who, who2 });
        const all = [d.text, ...d.choices, ...(e.choices || []).map((c, i) => renderText(c.out, crew, { who, who2 }))];
        for (const t of all) assert.ok(!/[{}]/.test(t) && t.trim(), `${e.id}: leftover braces in "${t}"`);
        seen = true;
      }
    }
    assert.ok(seen, e.id);
  }
  const biomes = new Set(), weathers = new Set();
  for (const e of EVENTS) { for (const b of (e.when && e.when.biome) || []) biomes.add(b); for (const x of (e.when && e.when.weather) || []) weathers.add(x); }
  for (const b of [1, 2, 3, 4, 5, 6, 7, 8, 9]) assert.ok(biomes.has(b), `biome ${b} has events`);
  for (const x of ['clear', 'cloud', 'rain', 'storm', 'fog', 'wind', 'heat', 'sandstorm', 'snow', 'blizzard', 'frost']) assert.ok(weathers.has(x), `weather ${x} has events`);
});

test('item 13 deck: every event can fire for some crew in some situation', () => {
  const crews = Array.from({ length: 30 }, (_, i) => generateCrew(`seed-${i}`));
  const res = { food: 50, water: 50, morale: 50, cart: 50, coin: 80 };
  const never = EVENTS.filter((e) => {
    const w = e.when || {};
    const biomes = w.biome || [3], weathers = w.weather || [null];
    for (const crew of crews) for (const biome of biomes) for (const weather of weathers) {
      const r = { ...res };
      for (const [k, [lo, hi]] of Object.entries(w.res || {})) r[k] = Math.min(hi, Math.max(lo, 50));
      const progress = w.progress ? (w.progress[0] + w.progress[1]) / 2 : 0.5;
      // Whatever the event remembers or needs: the item in hand, the flag set long ago, someone injured.
      const items = w.has ? [w.has] : [], flags = w.flag ? { [w.flag]: { s: 0, w: crew[0].id, w2: crew[1].id } } : {};
      const people = w.hurt ? crew.map((m) => ({ ...m, hurt: 20000 })) : crew;
      if (eligible([e], { step: 9999, biome, progress, res: r, weather, crew: people, items, flags }, {}).length) return false;
    }
    return true;
  });
  assert.deepEqual(never.map((e) => e.id), []);
});
