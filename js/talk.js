// Campfire talk: which memory or opinion a crew member shares. Pure: the caller passes the clock.
// Nothing here touches supplies, morale or the sim; `s.talk` only records what was already heard.

import { hash2 } from './rng.js';
import { active } from './crew.js';
import { TALK_GAP_HOURS, ROLE_STORIES, TRAIT_STORIES, OPINIONS, WEATHER_TALK, BIOME_TALK } from './data/talk-data.js';

export const TALK_GAP_MS = TALK_GAP_HOURS * 3600 * 1000;

export const voiced = (text, g) => text.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => (g === 'f' ? f : m));

// Role stories in order, with one trait line after every second one.
export function storiesOf(m) {
  const role = (ROLE_STORIES[m.role] || []).slice(), traits = m.traits.map((t) => TRAIT_STORIES[t]).filter(Boolean), out = [];
  while (role.length || traits.length) out.push(...role.splice(0, 2), ...traits.splice(0, 1));
  return out.map((t) => voiced(t, m.g));
}

export const heardOf = (s, m) => storiesOf(m).slice(0, s.talk.n[m.id] || 0);
export const hasMore = (s, m) => (s.talk.n[m.id] || 0) < storiesOf(m).length;

// Milliseconds until the next new memory; 0 = now. A clock set backwards never makes the wait longer than one gap.
export const waitMs = (s, now) => (s.talk.at ? Math.max(0, Math.min(TALK_GAP_MS, s.talk.at + TALK_GAP_MS - now)) : 0);

function opinion(s, m, ctx, turn) {
  const here = active(s.crew), groups = [];
  const add = (key, on) => { if (on) groups.push(...OPINIONS[key]); };
  add('selfHurt', m.hurt);
  add('hurt', !m.hurt && here.some((x) => x.hurt));
  add('food', s.res.food < 25);
  add('water', s.res.water < 25);
  add('cart', s.res.cart < 30);
  add('low', m.morale < 35);
  add('high', m.morale >= 80);
  add('near', ctx.progress > 0.85);
  const around = [WEATHER_TALK[ctx.weather], BIOME_TALK[ctx.biome]].filter(Boolean);
  // Every third remark is about the land, so worries never drown out everything else.
  const pool = groups.length && turn % 3 !== 2 ? groups : around;
  const list = pool.length ? pool : OPINIONS.high;
  return voiced(list[(Math.floor(hash2(m.id, 7, ctx.seed) * list.length) + turn) % list.length], m.g);
}

// The player asks member `id`. ctx: { weather, biome, progress 0..1, seed, turn } where turn counts earlier taps.
// Returns { kind: 'memory' | 'now', text } or null; a memory is recorded in s.talk.
export function ask(s, id, now, ctx) {
  const m = active(s.crew).find((x) => x.id === id);
  if (!m) return null;
  if (!waitMs(s, now) && hasMore(s, m)) {
    const i = s.talk.n[m.id] || 0;
    s.talk = { at: now, n: { ...s.talk.n, [m.id]: i + 1 } };
    return { kind: 'memory', text: storiesOf(m)[i] };
  }
  return { kind: 'now', text: opinion(s, m, ctx, ctx.turn || 0) };
}
