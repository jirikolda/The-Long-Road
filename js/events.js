// Event engine. Pure: no DOM, no clock, no Math.random. The deck is data (js/data/events.js); this file only
// decides which event fits the moment, who it happens to, what a choice does, and how the text reads.
//
// Event shape (all strings are Czech, see ROADMAP "Czech grammar with English names"):
//   id        unique kebab-case string, stored in saves and the journal
//   cs        the text; placeholders below
//   when      conditions, all optional, all must hold:
//               biome:    [ids]            biome id under the caravan (3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow)
//               progress: [lo, hi]         journey progress 0..1
//               res:      { food: [lo, hi] }   resource range (food, water, morale, cart, coin)
//               weather:  [ids]            in-game weather id at the caravan (js/data/weather-data.js: clear cloud rain storm fog wind heat sandstorm snow blizzard frost)
//               trait:    'id'             someone with this trait; they become {who}
//               skill:    { fix: 4 }       someone with at least this skill; they become {who}
//               pair:     { rel: [lo, hi] }  two people whose relationship is in range: {who}, {who2}
//               has: 'item'        the caravan carries it (js/data/items-data.js);  lacks: 'item'  it does not
//               flag: 'id'         an earlier effect set it;  unflag: 'id'  none did
//               after: days        with flag: at least this long ago
//               same: true         with flag: {who}, {who2} are the people named when it was set (both still travelling)
//               hurt: true         someone injured; they become {who}
//   weight    relative chance among the events that fit (default 1)
//   once      true: at most once per run
//   cooldown  steps before it may happen again (a day is 144)
//   effect    applied at once when the event has no choices
//   choices   [{ cs, out, effect, pref, weight }] label, outcome text, effect, trait leanings for the crew's pick
//             (pref: { bold: 3, cautious: 0.3 } multiplies the weight when the speaker has that trait)
// Effect: { res: { food: -5 }, crew: { who: { morale: -5 }, who2: {...}, all: { morale: 2 } }, rel: [['who', 'who2', -1]] }
//         item: 'id' gained · drop: 'id' used up · flag: 'id' remembered · hurt: { who: days } · heal: 'who'|'who2'|'all'
//         leave: 'who'|'who2' cannot go on (kept in the crew with `gone`). Events that can do this wait for more than MIN_CREW people.
// Placeholders: {who} {who2} name · {who|zeptal|zeptala} masculine|feminine · {who.role} role noun (Kuchař / Kuchařka).
// Names never decline, so write them only in the nominative.

import { TRAIT_BY_ID, pickSpeaker, active, MIN_CREW } from './crew.js';
import { STEPS_PER_DAY } from './state.js';
import { ITEMS } from './data/items-data.js';
import { ROLES, SKILLS } from './data/crew-data.js';

export const RES_KEYS = ['food', 'water', 'morale', 'cart', 'coin'];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const memberOf = (crew, id) => crew.find((m) => m.id === id) || null;

// ---- Deck lookup ---------------------------------------------------------------------------

const indexes = new WeakMap();
export function findEvent(deck, id) {
  let m = indexes.get(deck);
  if (!m) { m = new Map(deck.map((e) => [e.id, e])); indexes.set(deck, m); }
  return m.get(id) || null;
}

// Whether the text or effects name {who} / {who2}. Decides who the engine has to find.
function usage(ev) {
  const blob = JSON.stringify([ev.cs, ev.choices, ev.effect]);
  return { who2: blob.includes('who2'), who: blob.includes('who') };
}

// ---- Choosing an event ---------------------------------------------------------------------

function matches(w, m) {
  if (w.trait && !m.traits.includes(w.trait)) return false;
  if (w.hurt && !m.hurt) return false;
  if (w.skill && m.hurt) return false;
  if (w.skill) for (const k of Object.keys(w.skill)) if ((m.skills[k] || 0) < w.skill[k]) return false;
  return true;
}

// Possible [who, who2] bindings, ids or -1 when nobody is named. Empty list: the event cannot happen now.
function bindings(ev, everyone, flags) {
  const w = ev.when || {}, u = usage(ev), crew = active(everyone);
  if (w.same) {
    const f = flags[w.flag], here = (id) => crew.some((m) => m.id === id);
    return f && here(f.w) && (!u.who2 || here(f.w2)) ? [[f.w, u.who2 ? f.w2 : -1]] : [];
  }
  if (!(u.who || u.who2 || w.trait || w.skill || w.pair || w.hurt)) return [[-1, -1]];
  if (!crew.length) return [];
  if (w.pair) {
    const [lo, hi] = w.pair.rel, out = [];
    for (let i = 0; i < crew.length; i++) for (let j = i + 1; j < crew.length; j++) {
      const r = crew[i].rel[crew[j].id];
      if (r >= lo && r <= hi) out.push([crew[i].id, crew[j].id]);
    }
    return out;
  }
  const ok = crew.filter((m) => matches(w, m));
  if (!u.who2) return ok.map((m) => [m.id, -1]);
  const out = [];
  for (const a of ok) for (const b of crew) if (b.id !== a.id) out.push([a.id, b.id]);
  return out;
}

const inRange = (v, r) => v >= r[0] && v <= r[1];

const canLeave = (ev) => !!(ev.effect && ev.effect.leave) || (ev.choices || []).some((c) => c.effect && c.effect.leave);

function remembered(w, ctx) {
  const items = ctx.items || [], flags = ctx.flags || {};
  if (w.has && !items.includes(w.has)) return false;
  if (w.lacks && items.includes(w.lacks)) return false;
  if (w.unflag && flags[w.unflag]) return false;
  if (w.flag && !(flags[w.flag] && ctx.step - flags[w.flag].s >= (w.after || 0) * STEPS_PER_DAY * (ctx.cooldownScale ?? 1))) return false;
  return true;
}

// ctx: { step, biome, progress, res, weather, crew, items, flags }. evs: { [id]: [lastStep, count] } from the save.
export function eligible(deck, ctx, evs) {
  const out = [];
  for (const ev of deck) {
    const w = ev.when || {}, used = evs[ev.id];
    if (ev.once && used && used[1] > 0) continue;
    if (ev.cooldown && used && ctx.step - used[0] < ev.cooldown * (ctx.cooldownScale ?? 1)) continue;
    if (w.biome && !w.biome.includes(ctx.biome)) continue;
    if (w.progress && !inRange(ctx.progress, w.progress)) continue;
    if (w.res && Object.keys(w.res).some((k) => !inRange(ctx.res[k], w.res[k]))) continue;
    if (w.weather && !(ctx.weather && w.weather.includes(ctx.weather))) continue;
    if (!remembered(w, ctx)) continue;
    if (canLeave(ev) && active(ctx.crew).length <= MIN_CREW) continue;
    const cands = bindings(ev, ctx.crew, ctx.flags || {});
    if (cands.length) out.push({ ev, cands });
  }
  return out;
}

// ctx.choiceWeight (default 1) scales the weight of events with choices, which are the ones that halt the caravan.
// ctx.localWeight (default 1) scales the weight of events tied to a biome, so the land underfoot is felt.
// rPick and rBind are rolls in [0,1). Returns { id, who, who2 } or null when nothing fits.
export function drawEvent(deck, ctx, evs, rPick, rBind) {
  const list = eligible(deck, ctx, evs);
  if (!list.length) return null;
  const share = typeof ctx.choiceWeight === 'number' ? ctx.choiceWeight : 1;
  const local = typeof ctx.localWeight === 'number' ? ctx.localWeight : 1;
  const wt = (x) => (typeof x.ev.weight === 'number' ? x.ev.weight : 1) * (x.ev.choices ? share : 1) * (x.ev.when && x.ev.when.biome ? local : 1);
  let r = rPick * list.reduce((a, x) => a + wt(x), 0), hit = list[list.length - 1];
  for (const x of list) { r -= wt(x); if (r < 0) { hit = x; break; } }
  const [who, who2] = hit.cands[Math.min(hit.cands.length - 1, Math.floor(rBind * hit.cands.length))];
  return { id: hit.ev.id, who, who2 };
}

// The crew's pick when nobody answers in time: a speaker (by voice), then a choice by their traits only,
// never morale or resources, so replays always agree. Returns { index, who }.
export function crewEventChoice(crew, ev, rVoice, rPick) {
  const member = pickSpeaker(crew, rVoice);
  const traits = member ? member.traits : [];
  const w = ev.choices.map((c) => {
    let x = typeof c.weight === 'number' ? c.weight : 1;
    for (const t of traits) if (c.pref && typeof c.pref[t] === 'number') x *= c.pref[t];
    return Math.max(0.05, x);
  });
  let r = rPick * w.reduce((a, b) => a + b, 0), idx = w.length - 1;
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) { idx = i; break; } }
  return { index: idx, who: member ? member.id : -1 };
}

// ---- Effects -------------------------------------------------------------------------------

// Changes the state in place (callers pass a clone). bind: { who, who2 } member ids.
// Returns what happened to people, for the journal: [['left'|'hurt'|'well', memberId]].
export function applyEffect(s, eff, bind) {
  const marks = [];
  if (!eff) return marks;
  if (eff.res) for (const k of RES_KEYS) if (typeof eff.res[k] === 'number') s.res[k] = clamp(s.res[k] + eff.res[k], 0, k === 'coin' ? Infinity : 100);
  const who = (name) => (name === 'who' ? bind.who : name === 'who2' ? bind.who2 : -1);
  if (eff.crew) {
    for (const name of Object.keys(eff.crew)) {
      const targets = name === 'all' ? active(s.crew) : [memberOf(s.crew, who(name))].filter(Boolean);
      for (const m of targets) if (typeof eff.crew[name].morale === 'number') m.morale = clamp(m.morale + eff.crew[name].morale, 0, 100);
    }
  }
  if (eff.rel) {
    for (const [an, bn, d] of eff.rel) {
      const a = memberOf(s.crew, who(an)), b = memberOf(s.crew, who(bn));
      if (!a || !b || a === b) continue;
      const v = clamp((a.rel[b.id] || 0) + d, -2, 2);
      a.rel[b.id] = v;
      b.rel[a.id] = v;
    }
  }
  if (eff.item && !s.items.includes(eff.item)) s.items.push(eff.item);
  if (eff.drop) s.items = s.items.filter((x) => x !== eff.drop);
  if (eff.flag) s.flags[eff.flag] = { s: s.step, w: bind.who, w2: bind.who2 };
  if (eff.heal) {
    for (const m of eff.heal === 'all' ? active(s.crew) : [memberOf(s.crew, who(eff.heal))]) if (m && m.hurt) { delete m.hurt; marks.push(['well', m.id]); }
  }
  for (const [name, days] of Object.entries(eff.hurt || {})) {
    const m = memberOf(s.crew, who(name));
    if (m && m.gone === undefined) { m.hurt = s.step + days * STEPS_PER_DAY; marks.push(['hurt', m.id]); }
  }
  if (eff.leave) {
    const m = memberOf(s.crew, who(eff.leave));
    if (m && m.gone === undefined && active(s.crew).length > MIN_CREW) { m.gone = s.step; delete m.hurt; marks.push(['left', m.id]); }
  }
  return marks;
}

// ---- Text ----------------------------------------------------------------------------------

export function renderText(tpl, crew, bind) {
  return tpl.replace(/\{([^{}]*)\}/g, (all, body) => {
    const [head, ...alts] = body.split('|');
    const [key, prop] = head.split('.');
    if (key !== 'who' && key !== 'who2') return all;
    const m = memberOf(crew, key === 'who' ? bind.who : bind.who2);
    const gi = m && m.g === 'f' ? 1 : 0;
    if (prop === 'role') return m && ROLES[m.role] ? ROLES[m.role].cs[gi] : 'někdo';
    if (alts.length === 2) return alts[gi];
    if (!prop && !alts.length) return m ? m.name : 'někdo';
    return all;
  });
}

// What the screen needs for a pending event or a journal line: { text, choices: [label] }.
export function describeEvent(ev, crew, bind) {
  return { text: renderText(ev.cs, crew, bind), choices: (ev.choices || []).map((c) => renderText(c.cs, crew, bind)) };
}
export const describeOutcome = (ev, i, crew, bind) => renderText(ev.choices[i].out, crew, bind);

// ---- Deck check (dev time: item 13 will add hundreds of events) ------------------------------

const PLACEHOLDER = /^(who2?)(\.role|\|[^|]+\|[^|]+)?$/;
const isRange = (r, lo, hi) => Array.isArray(r) && r.length === 2 && r.every((x) => typeof x === 'number') && r[0] >= lo && r[1] <= hi && r[0] <= r[1];

function checkText(where, text, errs) {
  if (typeof text !== 'string' || !text.trim()) { errs.push(`${where}: text is missing`); return; }
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) if (!PLACEHOLDER.test(m[1])) errs.push(`${where}: bad placeholder {${m[1]}}`);
  const open = (text.match(/\{/g) || []).length, close = (text.match(/\}/g) || []).length;
  if (open !== close) errs.push(`${where}: unbalanced braces`);
}

function checkEffect(where, eff, errs) {
  if (eff === undefined) return;
  const names = ['who', 'who2'];
  for (const k of Object.keys(eff)) if (!['res', 'crew', 'rel', 'item', 'drop', 'flag', 'hurt', 'heal', 'leave'].includes(k)) errs.push(`${where}: unknown effect key ${k}`);
  for (const [k, v] of Object.entries(eff.res || {})) if (!RES_KEYS.includes(k) || typeof v !== 'number') errs.push(`${where}: bad res effect ${k}`);
  for (const [k, v] of Object.entries(eff.crew || {})) {
    if (k !== 'all' && !names.includes(k)) errs.push(`${where}: bad crew target ${k}`);
    if (!v || Object.keys(v).some((x) => x !== 'morale' || typeof v[x] !== 'number')) errs.push(`${where}: crew effect only supports numeric morale`);
  }
  for (const r of eff.rel || []) if (!Array.isArray(r) || r.length !== 3 || !names.includes(r[0]) || !names.includes(r[1]) || typeof r[2] !== 'number') errs.push(`${where}: bad rel effect`);
  for (const k of ['item', 'drop']) if (eff[k] !== undefined && !(eff[k] in ITEMS)) errs.push(`${where}: unknown item ${eff[k]}`);
  if (eff.leave !== undefined && !names.includes(eff.leave)) errs.push(`${where}: bad leave target`);
  if (eff.heal !== undefined && eff.heal !== 'all' && !names.includes(eff.heal)) errs.push(`${where}: bad heal target`);
  for (const [k, v] of Object.entries(eff.hurt || {})) if (!names.includes(k) || !(v > 0)) errs.push(`${where}: bad hurt effect`);
}

// Returns a list of problems (empty when the deck is fine).
export function validateDeck(deck) {
  const errs = [], ids = new Set();
  for (const ev of deck) {
    const at = `event ${ev && ev.id}`;
    if (!ev || typeof ev.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(ev.id)) { errs.push(`${at}: id must be kebab-case`); continue; }
    if (ids.has(ev.id)) errs.push(`${at}: duplicate id`);
    ids.add(ev.id);
    checkText(at, ev.cs, errs);
    for (const k of ['weight', 'cooldown']) if (ev[k] !== undefined && !(typeof ev[k] === 'number' && ev[k] > 0)) errs.push(`${at}: ${k} must be a positive number`);
    if (ev.once !== undefined && typeof ev.once !== 'boolean') errs.push(`${at}: once must be true or false`);
    const w = ev.when || {};
    for (const k of Object.keys(w)) if (!['biome', 'progress', 'res', 'weather', 'trait', 'skill', 'pair', 'has', 'lacks', 'flag', 'unflag', 'after', 'same', 'hurt'].includes(k)) errs.push(`${at}: unknown condition ${k}`);
    for (const k of ['has', 'lacks']) if (w[k] !== undefined && !(w[k] in ITEMS)) errs.push(`${at}: unknown item ${w[k]}`);
    if ((w.after !== undefined || w.same) && !w.flag) errs.push(`${at}: after and same need flag`);
    if (w.biome && !(Array.isArray(w.biome) && w.biome.length && w.biome.every((b) => Number.isInteger(b) && b >= 0 && b <= 9))) errs.push(`${at}: bad biome list`);
    if (w.progress && !isRange(w.progress, 0, 1)) errs.push(`${at}: progress must be [lo, hi] within 0..1`);
    for (const [k, r] of Object.entries(w.res || {})) if (!RES_KEYS.includes(k) || !isRange(r, 0, 1e9)) errs.push(`${at}: bad res condition ${k}`);
    if (w.weather && !(Array.isArray(w.weather) && w.weather.length && w.weather.every((x) => typeof x === 'string'))) errs.push(`${at}: bad weather list`);
    if (w.trait && !TRAIT_BY_ID.has(w.trait)) errs.push(`${at}: unknown trait ${w.trait}`);
    for (const [k, v] of Object.entries(w.skill || {})) if (!(k in SKILLS) || !Number.isInteger(v) || v < 1 || v > 5) errs.push(`${at}: bad skill condition ${k}`);
    if (w.pair && (!isRange(w.pair.rel, -2, 2) || w.trait || w.skill)) errs.push(`${at}: pair needs rel [lo, hi] and cannot combine with trait or skill`);
    if (ev.choices !== undefined) {
      if (!Array.isArray(ev.choices) || ev.choices.length < 2) errs.push(`${at}: choices needs at least two entries`);
      if (ev.effect !== undefined) errs.push(`${at}: put effects on the choices, not on the event`);
      (ev.choices || []).forEach((c, i) => {
        checkText(`${at} choice ${i} label`, c.cs, errs);
        checkText(`${at} choice ${i} outcome`, c.out, errs);
        checkEffect(`${at} choice ${i}`, c.effect, errs);
        for (const [t, x] of Object.entries(c.pref || {})) if (!TRAIT_BY_ID.has(t) || typeof x !== 'number' || x <= 0) errs.push(`${at} choice ${i}: bad pref ${t}`);
      });
    } else checkEffect(at, ev.effect, errs);
  }
  return errs;
}
