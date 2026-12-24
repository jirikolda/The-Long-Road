import test from 'node:test';
import assert from 'node:assert/strict';
import { storyOf, storyFresh } from '../js/story.js';

test('story: same seed, same story, with the town names filled in', () => {
  const a = storyOf('jantar', 'Oakford', 'Ashby');
  assert.deepEqual(a, storyOf('jantar', 'Oakford', 'Ashby'));
  assert.equal(a.length, 3);
  assert.doesNotMatch(a.join(' '), /[{}]/);
});

test('story: seeds give different beginnings', () => {
  const all = new Set(Array.from({ length: 100 }, (_, i) => storyOf(`s${i}`, 'A', 'B').join()));
  assert.ok(all.size > 60);
});

test('story: on the visit screen once, at the start', () => {
  assert.ok(storyFresh({ arrived: false, step: 0, tips: [] }));
  assert.ok(!storyFresh({ arrived: false, step: 144, tips: [] }));
  assert.ok(!storyFresh({ arrived: false, step: 0, tips: ['story'] }));
});
