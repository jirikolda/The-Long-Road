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
