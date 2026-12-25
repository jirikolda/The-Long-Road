// Game state shape and versioned local save. No DOM, no clock reads: callers pass storage and time in.

import { generateCrew } from './crew.js';
import { pack, unpack } from './pack.js';

export const SAVE_VERSION = 14;
export const WORLD_VERSION = 1; // bump when worldgen output changes; old saves would no longer match their map
export const STEPS_PER_DAY = 144; // one step is 10 minutes
export const SAVE_KEY = 'dlouha-cesta.save';
export const BAD_KEY = 'dlouha-cesta.save.bad';
export const PREV_KEY = 'dlouha-cesta.save.prev'; // the last save that loaded fine

export function blankState(seed, nowMs) {
  return {
    v: SAVE_VERSION,
    worldVer: WORLD_VERSION,
    seed: String(seed),
    createdAt: nowMs, // informational only, nothing is keyed to it
    clock: { lastMs: nowMs, carryMs: 0 },
    step: 0, // steps simulated so far; all randomness is hash(seed, step)
    start: -1, dest: -1,
    pos: { k: 'node', node: -1 }, // or { k: 'edge', edge, dir, t }
    wait: null, // { node, since, back } while the caravan waits at a fork
    arrived: false,
    crew: [], // filled by newGame: { id, name, g, role, traits, skills, morale, rel } (see crew.js)
    res: { food: 100, water: 100, morale: 70, cart: 100, coin: 50 },
    trail: [], // tiles walked, in order (consecutive repeats dropped); fog of war is rebuilt from it
    journal: [], // compact records, text is made later from data files
    chron: [], // [step, type, id] of the important events; unlike the journal it is never trimmed (ending.js)
    dry: { food: 0, water: 0 }, // travelling steps with an empty store; null on journeys begun before this was counted
    decisions: [], // road: { s: step, n: node, e: edge, d: dir, by: 'p' player | 'c' crew }; event: { s, ev: id, i: choice, by }
    event: null, // { id, since, w, w2 } while the caravan waits on an event choice (w, w2: crew ids named in the text)
    items: [], // keepsakes collected from events (js/data/items-data.js)
    heir: null, // what was brought from the last journey (js/ending.js `heirOptions`)
    ground: {}, // travelling steps per biome id: { [biome]: steps }
    marks: {}, // milestones reached: { [id]: step } (js/data/land-data.js)
    flags: {}, // choices events remember: { [id]: { s: step, w, w2 } }
    evs: {}, // events seen: { [id]: [lastStep, count] }, drives cooldowns and once-per-run
    // pool: [member] only on departure day (town.depart), the people to pick the crew from
    town: null, // { node, since, back, done, rum, depart } while the caravan stands in a town and waits for what to do there (see town.js)
    towns: {}, // towns visited: { [townId]: { v: visits, rec: true once someone was hired there } }
    heard: [], // tiles of towns the caravan heard of in rumours; the fog is lifted around them
    seen: 0, // step at which the player last closed the visit screen; the journal digest shows what happened after it
    tips: [], // onboarding cards and hints already done (see onboarding.js)
    talk: { at: 0, n: {} }, // campfire memories: when the last new one was told (ms), how many each member told (talk.js)
  };
}

// Journal types that also go to the chronicle.
export const CHRON_TYPES = ['low', 'out', 'left', 'hurt'];

// MIGRATIONS[n] turns a version-n save into version n+1. Add one whenever SAVE_VERSION is bumped.
export const MIGRATIONS = {
  // 1 -> 2: crews exist now. Saves from before get the crew their seed produces.
  1: (r) => ({ ...r, v: 2, crew: Array.isArray(r.crew) && r.crew.length ? r.crew : generateCrew(r.seed) }),
  // 2 -> 3: events exist now. Old saves start with none pending and none seen.
  2: (r) => ({ ...r, v: 3, event: null, evs: {} }),
  // 3 -> 4: towns are places now. Old saves are on the road or at a fork, so no town is pending and none was visited.
  3: (r) => ({ ...r, v: 4, town: null, towns: {}, heard: [] }),
  // 4 -> 5: the visit screen remembers what the player has seen. Old saves count everything so far as seen.
  4: (r) => ({ ...r, v: 5, seen: isNum(r.step) ? r.step : 0 }),
  // 5 -> 6: onboarding. Nothing is marked done: it only shows during the first three days of a journey anyway.
  5: (r) => ({ ...r, v: 6, tips: [] }),
  // 6 -> 7: long-term outcomes. Nothing collected or remembered yet; everyone in the crew is still travelling.
  6: (r) => ({ ...r, v: 7, items: [], flags: {} }),
  // 7 -> 8: milestones. Land is counted from now on; progress milestones already passed stay silent.
  7: (r) => ({ ...r, v: 8, ground: {}, marks: {} }),
  // 8 -> 9: inheritance. Journeys already under way brought nothing.
  8: (r) => ({ ...r, v: 9, heir: null }),
  // 9 -> 10: departure day (`town.depart`, `pool`). Journeys already under way have set out.
  9: (r) => ({ ...r, v: 10 }),
  // 10 -> 11: the stored form is packed (pack.js). The state itself did not change.
  10: (r) => ({ ...r, v: 11 }),
  // 11 -> 12: campfire talk. Nothing heard yet.
  11: (r) => ({ ...r, v: 12, talk: { at: 0, n: {} } }),
  // 12 -> 13: journey chronicle. Rebuilt from what the journal still holds; time without stores was not counted.
  12: (r) => ({ ...r, v: 13, dry: null, chron: (r.journal || []).filter((j) => CHRON_TYPES.includes(j.t)).map((j) => [j.s, j.t, j.n]) }),
  // 13 -> 14: memories are told in chapters now, so the counts start again.
  13: (r) => ({ ...r, v: 14, talk: { at: r.talk?.at || 0, n: {} } }),
};

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);

const validMember = (m) => !!m && isNum(m.id) && typeof m.name === 'string' && Array.isArray(m.traits) && isNum(m.morale) &&
  !!m.skills && typeof m.skills === 'object' && !!m.rel && typeof m.rel === 'object';

export function validate(s) {
  return !!s && typeof s === 'object' &&
    typeof s.seed === 'string' && isNum(s.step) && s.step >= 0 && isNum(s.start) && isNum(s.dest) &&
    s.clock && isNum(s.clock.lastMs) && isNum(s.clock.carryMs) &&
    s.pos && (s.pos.k === 'node' ? isNum(s.pos.node) : s.pos.k === 'edge' && isNum(s.pos.edge) && isNum(s.pos.dir) && isNum(s.pos.t)) &&
    (s.wait === null || (s.wait && isNum(s.wait.node) && isNum(s.wait.since))) &&
    typeof s.arrived === 'boolean' &&
    (s.event === null || (s.event && typeof s.event.id === 'string' && isNum(s.event.since))) && !!s.evs && typeof s.evs === 'object' &&
    (s.town === null || (s.town && isNum(s.town.node) && isNum(s.town.since) && Array.isArray(s.town.done) && (!s.town.depart || (Array.isArray(s.pool) && s.pool.every(validMember))))) &&
    !!s.towns && typeof s.towns === 'object' && Array.isArray(s.heard) && isNum(s.seen) && Array.isArray(s.tips) && Array.isArray(s.items) && !!s.flags && typeof s.flags === 'object' && !!s.ground && typeof s.ground === 'object' && !!s.marks && typeof s.marks === 'object' && typeof s.heir === 'object' && !!s.talk && isNum(s.talk.at) && !!s.talk.n && typeof s.talk.n === 'object' &&
    Array.isArray(s.crew) && s.crew.every(validMember) && Array.isArray(s.trail) && Array.isArray(s.journal) && Array.isArray(s.decisions) &&
    Array.isArray(s.chron) && (s.dry === null || (!!s.dry && isNum(s.dry.food) && isNum(s.dry.water))) &&
    s.res && ['food', 'water', 'morale', 'cart', 'coin'].every((k) => isNum(s.res[k]));
}

export const serialize = (state) => JSON.stringify(pack(state));

// Returns { ok: true, state, migrated } or { ok: false, error: 'corrupt' | 'newer' | 'world' | 'invalid' }.
export function parse(text, migrations = MIGRATIONS) {
  let raw;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'corrupt' }; }
  if (!raw || typeof raw !== 'object' || !isNum(raw.v)) return { ok: false, error: 'corrupt' };
  if (raw.v > SAVE_VERSION) return { ok: false, error: 'newer' };
  let migrated = false;
  try { raw = unpack(raw); } catch { return { ok: false, error: 'invalid' }; }
  while (raw.v < SAVE_VERSION) {
    const f = migrations[raw.v];
    if (!f) return { ok: false, error: 'invalid' };
    const from = raw.v;
    try { raw = f(raw); } catch { return { ok: false, error: 'invalid' }; }
    if (!raw || raw.v !== from + 1) return { ok: false, error: 'invalid' };
    migrated = true;
  }
  if (raw.worldVer !== WORLD_VERSION) return { ok: false, error: 'world' };
  if (!validate(raw)) return { ok: false, error: 'invalid' };
  return { ok: true, state: raw, migrated };
}

export function getStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function saveState(state, storage = getStorage()) {
  try { storage.setItem(SAVE_KEY, serialize(state)); return true; } catch { return false; }
}

// A bad or unreadable save is kept under BAD_KEY (never silently thrown away) so it can be offered for export.
// Every save that loads fine is copied to PREV_KEY; a corrupt or missing save falls back to that copy (`restored`).
export function loadState(storage = getStorage(), migrations = MIGRATIONS) {
  let text, prev;
  try { text = storage && storage.getItem(SAVE_KEY); prev = storage && storage.getItem(PREV_KEY); } catch { return { ok: false, error: 'storage' }; }
  const fallback = (error) => {
    const r = prev == null ? null : parse(prev, migrations);
    return r && r.ok ? { ...r, restored: error } : { ok: false, error };
  };
  if (text == null) return fallback('none');
  const r = parse(text, migrations);
  if (!r.ok) {
    try { if (r.error !== 'newer') storage.setItem(BAD_KEY, text); } catch { /* ignore */ }
    return r.error === 'newer' ? r : fallback(r.error);
  }
  try {
    if (r.migrated) {
      storage.setItem(SAVE_KEY + '.pre-migration', text);
      storage.setItem(SAVE_KEY, serialize(r.state));
    }
    storage.setItem(PREV_KEY, serialize(r.state));
  } catch { /* ignore */ }
  return r;
}

export function clearSave(storage = getStorage()) {
  try { storage.removeItem(SAVE_KEY); storage.removeItem(PREV_KEY); return true; } catch { return false; }
}
