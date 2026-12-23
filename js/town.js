// Towns as places: market, rest, recruit, rumours. Pure: no DOM, no clock, no Math.random.
// Everything a town offers is a function of (seed, town id, visit count, the caravan's crew and stores), so replays agree.
// The caravan stops in every town (sim.js sets `s.town`); the player picks what to do here, or the crew does it after
// a while. Actions are instant: they change stores and coin, never the clock.
//
// Save shape, all in sim state:
//   s.town   { node, since, back, done: ['rest'|'trade'|'rumour'], rum: null | rumour }  while the caravan stands in a town
//   s.towns  { [townId]: { v: visits, rec: true once someone was hired here } }
//   s.heard  [tile]  towns the caravan heard of in rumours (fog reveals around them)
// Actions: { a: 'buy', i: 'food'|'water'|'cart' } { a: 'sell', i: 'food'|'water' } { a: 'trade' } { a: 'camp' } { a: 'inn' }
//          { a: 'recruit' } { a: 'rumour' }

import { hash2 } from './rng.js';
import { pickSpeaker, generateRecruit, active, bestSkill as best, CREW_SIZE } from './crew.js';
import { BIOME_LABEL, B } from './worldgen.js';
import { TOWN, SIZES, PRICE_BIOME, RUMOURS, COMPASS } from './data/town-data.js';

const SALT = { size: 41001, price: 41002, trade: 41003, recruit: 41004, kind: 41005, pick: 41006, tale: 41007 };
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const visits = (s, id) => (s.towns && s.towns[id] ? s.towns[id].v : 0);

export const compassIndex = (dx, dy) => (Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) + 8) % 8;

// What a town is and what it charges. `crew` gives the trade discount. Same seed and town, same answer.
export function townInfo(g, townId, crew = []) {
  const node = g.nodes[townId];
  let r = hash2(townId, SALT.size, g.seedInt), acc = 0, size = SIZES[SIZES.length - 1];
  for (const z of SIZES) { acc += z.w; if (r < acc) { size = z; break; } }
  const mul = (0.8 + 0.4 * hash2(townId, SALT.price, g.seedInt)) * size.price;
  const biome = PRICE_BIOME[g.biome[node.tile]] || {};
  const disc = 1 - Math.min(0.2, TOWN.TRADE_DISCOUNT * best(crew, 'trade'));
  const price = {};
  for (const k of Object.keys(TOWN.PRICE)) price[k] = Math.max(1, Math.ceil(TOWN.PRICE[k] * mul * (biome[k] || 1) * disc));
  const sell = { food: Math.floor(price.food * TOWN.SELL_RATE), water: Math.floor(price.water * TOWN.SELL_RATE) };
  const recruit = hash2(townId, SALT.recruit, g.seedInt) < size.recruit;
  return {
    id: townId, size, price, sell,
    inn: TOWN.INN_PER_HEAD * Math.max(1, active(crew).length),
    hirePrice: Math.round(TOWN.RECRUIT_BASE * size.price),
    hasRecruit: recruit,
  };
}

// Coins one trading session brings in this visit.
export function tradeGain(g, s, townId) {
  const info = townInfo(g, townId, s.crew);
  const roll = hash2(townId * 7 + visits(s, townId), SALT.trade, g.seedInt);
  return Math.max(1, Math.round(TOWN.TRADE_BASE * info.size.wealth * (1 + TOWN.TRADE_PER_SKILL * best(s.crew, 'trade')) * (0.8 + 0.4 * roll)));
}

// The person waiting for work here, or null: nobody, already hired, or the caravan is full. Not added to the crew.
export function candidate(g, s, townId) {
  const rec = s.towns && s.towns[townId];
  if (rec && rec.rec) return null;
  if (!townInfo(g, townId, s.crew).hasRecruit) return null;
  return generateRecruit(g.seed, townId, s.crew);
}

// Can this action be done right now? Returns { ok: true } or { ok: false, why } with why one of
// 'none' (not in a town) 'coin' 'full' 'empty' 'done' 'nobody' 'crowded' 'bad'.
export function canTown(g, s, act) {
  const t = s.town;
  if (!t) return { ok: false, why: 'none' };
  const info = townInfo(g, t.node, s.crew), res = s.res, coin = res.coin;
  const no = (why) => ({ ok: false, why });
  // Departure day: the wagon is only being loaded, so there is nothing to trade, rest at or hire.
  if (t.depart && !['buy', 'sell', 'rumour', 'pick'].includes(act && act.a)) return no('bad');
  switch (act && act.a) {
    case 'buy':
      if (!(act.i in TOWN.PRICE)) return no('bad');
      if (res[act.i] > 100 - TOWN.BUNDLE / 4) return no('full');
      return coin >= info.price[act.i] ? { ok: true } : no('coin');
    case 'sell':
      if (!(act.i in info.sell)) return no('bad');
      return res[act.i] >= TOWN.BUNDLE && info.sell[act.i] >= 1 ? { ok: true } : no('empty');
    case 'trade': return t.done.includes('trade') ? no('done') : { ok: true };
    case 'camp': return t.done.includes('rest') ? no('done') : { ok: true };
    case 'inn':
      if (t.done.includes('rest')) return no('done');
      return coin >= info.inn ? { ok: true } : no('coin');
    case 'recruit':
      if (active(s.crew).length >= TOWN.CREW_MAX) return no('crowded');
      if (!candidate(g, s, t.node)) return no('nobody');
      return coin >= info.hirePrice ? { ok: true } : no('coin');
    case 'rumour': return t.done.includes('rumour') ? no('done') : { ok: true };
    case 'pick': { // put someone on the wagon, or take them off; a veteran stays
      const m = t.depart && (s.pool || []).find((x) => x.id === act.i);
      if (!m) return no('bad');
      if (s.crew.some((c) => c.id === m.id)) return m.veteran ? no('bad') : { ok: true };
      return s.crew.length < CREW_SIZE ? { ok: true } : no('crowded');
    }
    default: return no('bad');
  }
}

// Does the action in place (callers pass a clone). Returns { ok } or { ok: false, why }.
export function applyTown(g, s, act) {
  const c = canTown(g, s, act);
  if (!c.ok) return c;
  const t = s.town, info = townInfo(g, t.node, s.crew), res = s.res;
  switch (act.a) {
    case 'pick': {
      const on = s.crew.some((c) => c.id === act.i);
      s.crew = on ? s.crew.filter((c) => c.id !== act.i) : [...s.crew, structuredClone(s.pool.find((m) => m.id === act.i))];
      break;
    }
    case 'buy':
      res.coin -= info.price[act.i];
      res[act.i] = Math.min(100, res[act.i] + TOWN.BUNDLE);
      break;
    case 'sell':
      res[act.i] -= TOWN.BUNDLE;
      res.coin += info.sell[act.i];
      break;
    case 'trade':
      res.coin += tradeGain(g, s, t.node);
      t.done.push('trade');
      break;
    case 'camp':
      res.morale = clamp(res.morale + TOWN.CAMP_MORALE, 0, 100);
      for (const m of active(s.crew)) m.morale = clamp(m.morale + TOWN.CAMP_MORALE, 0, 100);
      t.done.push('rest');
      break;
    case 'inn':
      res.coin -= info.inn;
      res.morale = clamp(res.morale + TOWN.INN_MORALE, 0, 100);
      for (const m of active(s.crew)) { m.morale = clamp(m.morale + TOWN.INN_CREW_MORALE, 0, 100); delete m.hurt; } // a proper bed mends injuries
      t.done.push('rest');
      break;
    case 'recruit': {
      const m = candidate(g, s, t.node);
      res.coin -= info.hirePrice;
      for (const c2 of s.crew) c2.rel[m.id] = m.rel[c2.id];
      s.crew.push(m);
      s.towns[t.node] = { ...(s.towns[t.node] || { v: 1 }), rec: true };
      break;
    }
    case 'rumour':
      t.rum = makeRumour(g, s, t.node);
      if (t.rum.k === 'town') {
        const tile = g.nodes[t.rum.to].tile;
        if (!s.heard.includes(tile)) s.heard.push(tile);
      }
      t.done.push('rumour');
      break;
  }
  return { ok: true };
}

// The crew's own errands when nobody is there to ask: one speaker (by voice) shapes the shopping list from their traits only.
// Never reads stores; applyTown simply skips what the purse or the stores do not allow.
export function crewPlan(crew, rVoice) {
  const m = pickSpeaker(crew, rVoice), has = (...ids) => !!m && ids.some((id) => m.traits.includes(id));
  const plan = [];
  if (has('thrifty', 'greedy', 'ambitious') || (m && m.skills.trade >= 4)) plan.push({ a: 'trade' });
  plan.push({ a: 'buy', i: 'food' }, { a: 'buy', i: 'water' });
  plan.push({ a: 'buy', i: 'cart' });
  plan.push({ a: has('cheerful', 'generous', 'lazy', 'talkative') ? 'inn' : 'camp' });
  if (has('curious', 'talkative', 'distrustful', 'wanderer')) plan.push({ a: 'rumour' });
  return { who: m ? m.id : -1, plan };
}

// ---- Rumours ---------------------------------------------------------------------------------

// The towns nearest to `from` by road, not passing through other towns: [{ id, dist, mix }], mix = tiles per biome on the way.
function nearTowns(g, from, max = 4) {
  const dist = new Map([[from, 0]]), mix = new Map([[from, new Array(10).fill(0)]]), seen = new Set(), found = [];
  for (;;) {
    let u = -1;
    for (const [n, d] of dist) if (!seen.has(n) && (u < 0 || d < dist.get(u))) u = n;
    if (u < 0) break;
    seen.add(u);
    if (u !== from && g.nodes[u].kind === 'town') { found.push({ id: u, dist: dist.get(u), mix: mix.get(u) }); if (found.length >= max) break; continue; }
    for (const o of g.nodes[u].out) {
      const e = g.edges[o.edge], nd = dist.get(u) + e.length;
      if (!dist.has(o.to) || nd < dist.get(o.to)) {
        dist.set(o.to, nd);
        mix.set(o.to, mix.get(u).map((v, b) => v + e.mix[b]));
      }
    }
  }
  return found;
}

const dirBetween = (g, a, b) => {
  const ta = g.nodes[a].tile, tb = g.nodes[b].tile;
  return compassIndex((tb % g.size) - (ta % g.size), ((tb / g.size) | 0) - ((ta / g.size) | 0));
};

// One rumour, chosen by the seed, the town and how often the caravan has been here. Compact, so it can live in the save:
//   { k: 'town', to, d: compass index, n: km, ter: [biome ids] }  { k: 'dest', d, n }  { k: 'tale', i }
export function makeRumour(g, s, townId) {
  const key = townId * 7 + visits(s, townId);
  const kind = hash2(key, SALT.kind, g.seedInt), pick = hash2(key, SALT.pick, g.seedInt);
  if (kind < 0.5) {
    const heard = new Set(s.heard);
    let list = nearTowns(g, townId).filter((x) => !heard.has(g.nodes[x.id].tile));
    if (list.length) {
      const x = list[Math.min(list.length - 1, Math.floor(pick * list.length))];
      const ter = x.mix.map((c, b) => [c, b]).filter((q) => q[0] > 0).sort((p, q) => q[0] - p[0]).slice(0, 2).map((q) => q[1]);
      return { k: 'town', to: x.id, d: dirBetween(g, townId, x.id), n: Math.round(x.dist), ter };
    }
  } else if (kind < 0.7 && townId !== g.destNode) {
    return { k: 'dest', d: dirBetween(g, townId, g.destNode), n: Math.max(5, Math.round(g.distToDest[townId] / 10) * 10) };
  }
  return { k: 'tale', i: Math.floor(hash2(key, SALT.tale, g.seedInt) * 1000) };
}

const fill = (tpl, vals) => tpl.replace(/\{(\w+)\}/g, (all, k) => (k in vals ? vals[k] : all));

// The text of a rumour. `townName(id)` gives the English name of a town (never declined).
export function rumourText(g, r, townId, townName) {
  if (!r) return '';
  const pickOf = (list) => list[(r.i !== undefined ? r.i : r.n) % list.length];
  if (r.k === 'town') {
    const ter = r.ter.map((b) => (b === B.WATER ? 'Brod' : BIOME_LABEL[b])).join(', ');
    return fill(pickOf(RUMOURS.town), { town: townName(r.to), dir: COMPASS[r.d], km: `${r.n} km`, terrain: ter });
  }
  if (r.k === 'dest') return fill(pickOf(RUMOURS.dest), { dest: townName(g.destNode), dir: COMPASS[r.d], km: `${r.n} km` });
  const b = g.biome[g.nodes[townId].tile];
  const pool = [...(RUMOURS.tale[b] || []), ...RUMOURS.tale.default];
  return pool[r.i % pool.length];
}
