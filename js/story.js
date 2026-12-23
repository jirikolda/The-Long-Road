// The story of a journey's beginning (item 25). Pure: everything follows from the seed, so nothing is saved.

import { hashString, hash2 } from './rng.js';
import { STORY_WHY, STORY_LOAD, STORY_SEND } from './data/story-data.js';
import { ONBOARDING } from './data/onboarding-data.js';

// The story stays on the visit screen for the first day; the journal keeps it for good.
export const storyFresh = (s) => !s.arrived && s.step < ONBOARDING.STEPS_PER_DAY;

export function storyOf(seed, from, to) {
  const n = hashString(`${seed}:story`);
  return [STORY_WHY, STORY_LOAD, STORY_SEND]
    .map((list, i) => list[Math.floor(hash2(i, 1, n) * list.length)].replaceAll('{from}', from).replaceAll('{to}', to));
}
