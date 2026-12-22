// Onboarding (item 16): the first three days teach the loop one short line at a time. Pure functions, no DOM, no clock.
// What has been taught is kept in the save as `tips`, a list of ids of the cards and hints that are done.

import { ONBOARDING, TIPS, HINTS } from './data/onboarding-data.js';

export const coaching = (s) => !s.arrived && s.step < ONBOARDING.DAYS * ONBOARDING.STEPS_PER_DAY;

// The card to show on this visit (the earliest one not yet seen whose time has come), or null.
export function nextTip(s) {
  if (!coaching(s)) return null;
  return TIPS.find((t) => s.step >= t.from && !s.tips.includes(t.id)) || null;
}

export const tipText = (tip, from, to) => tip.text.replace('{from}', from).replace('{to}', to);

// The line for a decision panel ('fork' | 'event' | 'town'), or '' once the player knows how it works.
export const hintFor = (s, kind) => (coaching(s) && !s.tips.includes(kind) ? HINTS[kind] : '');

export function markTip(s, id) {
  if (!s.tips.includes(id)) s.tips.push(id);
}
