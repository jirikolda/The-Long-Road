import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo } from '../js/sim.js';
import { generateCrew, generateRecruit, active, bestSkill, pickSpeaker, MIN_CREW } from '../js/crew.js';
import { eligible, applyEffect, renderText } from '../js/events.js';
import { dailyRates } from '../js/supplies.js';
import { journalLines } from '../js/visit.js';
import { blankState, parse, serialize, MIGRATIONS, SAVE_VERSION } from '../js/state.js';
import { EVENTS } from '../js/data/events.js';

const fresh = () => ({ ...blankState('x', 0), crew: generateCrew('x') });
const ctx = (s, extra = {}) => ({ step: 2000, biome: 3, progress: 0.5, res: s.res, weather: 'clear', crew: s.crew, items: s.items, flags: s.flags, ...extra });

test('someone who leaves stays in the crew, keeps their name, and no longer counts', () => {
  const s = fresh(), heads = dailyRates(s.crew, 3).eat;
  const id = s.crew[1].id, name = s.crew[1].name;
  assert.deepEqual(applyEffect(s, { leave: 'who' }, { who: id, who2: -1 }), [['left', id]]);
  assert.equal(s.crew.length, 5);
  assert.equal(active(s.crew).length, 4);
  assert.equal(renderText('{who}', s.crew, { who: id }), name);
  assert.ok(dailyRates(s.crew, 3).eat < heads);
  for (let i = 0; i < 50; i++) assert.notEqual(pickSpeaker(s.crew, i / 50).id, id);
  const morale = s.crew[1].morale;
  applyEffect(s, { crew: { all: { morale: 5 } } }, {});
  assert.equal(s.crew[1].morale, morale);
  const recruit = generateRecruit('x', 3, s.crew);
  assert.ok(!s.crew.some((m) => m.id === recruit.id || m.name === recruit.name));
});

test('the caravan never drops below MIN_CREW', () => {
  const s = fresh();
  for (const m of s.crew) applyEffect(s, { leave: 'who' }, { who: m.id });
  assert.equal(active(s.crew).length, MIN_CREW);
  const deck = [{ id: 'go', cs: '{who}', effect: { leave: 'who' } }];
  assert.equal(eligible(deck, ctx(s), {}).length, 0);
});

test('an injury takes the skills away until it heals', () => {
  const s = fresh();
  for (const m of s.crew) applyEffect(s, { hurt: { who: 2 } }, { who: m.id });
  assert.equal(bestSkill(s.crew, 'cook'), 0);
  assert.equal(eligible([{ id: 'a', cs: '{who}', when: { skill: { nav: 1 } } }], ctx(s), {}).length, 0);
  assert.equal(applyEffect(s, { heal: 'all' }, {}).length, 5);
  assert.ok(bestSkill(s.crew, 'cook') > 0);
});

test('an injury ends on its own and is written in the journal', () => {
  const g = buildGraph(generateWorld('long-road'));
  g.deck = [];
  const s = newGame(g, 0);
  applyEffect(s, { hurt: { who: 1 } }, { who: s.crew[0].id });
  const n = advanceTo(g, s, 200);
  assert.equal(n.crew[0].hurt, undefined);
  assert.ok(n.journal.some((j) => j.t === 'well' && j.n === n.crew[0].id));
  assert.ok(journalLines(g, n, String).some((l) => l.kind === 'well' && l.text.includes(n.crew[0].name)));
});

test('items and remembered choices gate follow-up events', () => {
  const s = fresh();
  const can = (id, extra) => eligible(EVENTS.filter((e) => e.id === id), ctx(s, extra), {}).length > 0;
  assert.ok(!can('ft-letter-give'));
  applyEffect(s, { item: 'letter' }, {});
  assert.ok(can('ft-letter-give'));
  applyEffect(s, { drop: 'letter', flag: 'letter-done' }, {});
  assert.ok(!can('ft-letter-give') && !can('ft-letter-find'));
  s.step = 100;
  applyEffect(s, { flag: 'brawl' }, { who: s.crew[2].id, who2: s.crew[3].id });
  assert.ok(!can('ft-brawl-end', { step: 200 }), 'too soon');
  const [hit] = eligible(EVENTS.filter((e) => e.id === 'ft-brawl-end'), ctx(s), {});
  assert.deepEqual(hit.cands, [[s.crew[2].id, s.crew[3].id]]);
});

test('a version 6 save gets empty items and flags', () => {
  const old = { ...fresh(), v: 6 };
  delete old.items; delete old.flags;
  old.pos = { k: 'node', node: 0 };
  const r = parse(serialize(old), MIGRATIONS);
  assert.ok(r.ok);
  assert.equal(r.state.v, SAVE_VERSION);
  assert.deepEqual([r.state.items, r.state.flags], [[], {}]);
});
