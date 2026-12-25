// The trophy shelf (item 19): finished journeys, kept under their own key so a new world never erases them.

import { getStorage } from './state.js';

export const LEGACY_KEY = 'dlouha-cesta.legacy';
export const SHELF_MAX = 30;

const names = (x) => Array.isArray(x) && x.every((n) => typeof n === 'string');
const valid = (t) => !!t && typeof t.key === 'string' && typeof t.title === 'string' && typeof t.from === 'string' &&
  typeof t.to === 'string' && typeof t.day === 'number' && names(t.here) && names(t.missing) && names(t.items);

// Newest first. Unreadable data is set aside, never thrown away.
export function loadShelf(storage = getStorage()) {
  let text = null;
  try {
    text = storage.getItem(LEGACY_KEY);
    if (text == null) return [];
    const list = JSON.parse(text);
    if (Array.isArray(list)) return list.filter(valid);
  } catch { /* fall through */ }
  try { if (text != null) storage.setItem(LEGACY_KEY + '.bad', text); } catch { /* ignore */ }
  return [];
}

export const journeyKey = (s) => `${s.seed}:${s.createdAt}`;

// Puts a finished journey on the shelf once. `ending` comes from ending.js. Returns true if it was added.
export function addTrophy(s, ending, storage = getStorage()) {
  const list = loadShelf(storage), key = journeyKey(s);
  if (!ending || list.some((t) => t.key === key)) return false;
  const { id, title, day, from, to, here, missing, items, stats, chron } = ending;
  list.unshift({ key, id, title, day, from, to, here, missing, items, stats, chron });
  try { storage.setItem(LEGACY_KEY, JSON.stringify(list.slice(0, SHELF_MAX))); return true; } catch { return false; }
}

// Achievements, kept like the shelf so a new world never erases them: [{ id, title, name }], each id once.
export const AWARDS_KEY = 'dlouha-cesta.awards';
const isAward = (a) => !!a && typeof a.id === 'string' && typeof a.title === 'string' && typeof a.name === 'string';

export function loadAwards(storage = getStorage()) {
  try {
    const list = JSON.parse(storage.getItem(AWARDS_KEY));
    return Array.isArray(list) ? list.filter(isAward) : [];
  } catch { return []; }
}

// Adds the ones not held yet; returns true if anything was new.
export function addAwards(awards, storage = getStorage()) {
  const list = loadAwards(storage), have = new Set(list.map((a) => a.id));
  const add = awards.filter((a) => isAward(a) && !have.has(a.id) && have.add(a.id));
  if (!add.length) return false;
  try { storage.setItem(AWARDS_KEY, JSON.stringify([...list, ...add])); return true; } catch { return false; }
}
