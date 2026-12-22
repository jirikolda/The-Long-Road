import test from 'node:test';
import assert from 'node:assert/strict';
import { blankState, parse, serialize } from '../js/state.js';
import { coaching, nextTip, tipText, hintFor, markTip } from '../js/onboarding.js';
import { TIPS, HINTS, ONBOARDING } from '../js/data/onboarding-data.js';

const END = ONBOARDING.DAYS * ONBOARDING.STEPS_PER_DAY;
const at = (step) => ({ ...blankState('x', 0), step });

test('cards come in order, one for each unseen topic whose time has come', () => {
  const s = at(0);
  assert.equal(nextTip(s).id, 'start');
  markTip(s, 'start');
  assert.equal(nextTip(s), null, 'nothing else is due at the very start');
  s.step = 300;
  const seen = [];
  for (let t = nextTip(s); t; t = nextTip(s)) { seen.push(t.id); markTip(s, t.id); }
  assert.deepEqual(seen, TIPS.slice(1).map((t) => t.id));
  assert.ok(TIPS.every((t) => t.from < END), 'every card can appear');
});

test('one visit a day is enough to see every card', () => {
  const s = at(0), seen = [];
  for (let step = 0; step < END; step += ONBOARDING.STEPS_PER_DAY) {
    s.step = step;
    const t = nextTip(s);
    if (t) { seen.push(t.id); markTip(s, t.id); }
  }
  assert.deepEqual(seen, TIPS.map((t) => t.id));
});

test('nothing is taught after the third day or after arrival', () => {
  assert.equal(coaching(at(END - 1)), true);
  assert.equal(nextTip(at(END)), null);
  assert.equal(hintFor(at(END), 'fork'), '');
  assert.equal(nextTip({ ...at(10), arrived: true }), null);
});

test('a decision hint goes away after the first such decision', () => {
  const s = at(5);
  assert.equal(hintFor(s, 'fork'), HINTS.fork);
  markTip(s, 'fork');
  markTip(s, 'fork');
  assert.deepEqual(s.tips, ['fork']);
  assert.equal(hintFor(s, 'fork'), '');
  assert.equal(hintFor(s, 'town'), HINTS.town);
});

test('names are filled into the welcome card', () => {
  const t = tipText(TIPS[0], 'Hawkwood', 'Wynford');
  assert.ok(t.includes('Hawkwood') && t.includes('Wynford') && !/[{}]/.test(t));
});

test('a version 5 save gets an empty tip list', () => {
  const old = { ...at(20), v: 5, start: 0, dest: 1 };
  delete old.tips;
  const r = parse(serialize(old));
  assert.equal(r.ok, true);
  assert.deepEqual(r.state.tips, []);
});
