// Supplies: food, water, morale, cart condition (coin is only moved by events and, later, towns).
// Pure: no DOM, no clock, no Math.random. Called once per travelling step by sim.js, so the result is a
// function of the step sequence alone and any replay or catch-up agrees. Crew choices never read these numbers.
// Trade-offs, no game over: low stores slow the caravan and sour the mood, but the pace never reaches zero.

import { active, bestSkill as best } from './crew.js';
import { SUPPLY, FORAGE_FOOD, WATER_FIND, THIRST, WEAR, WEATHER_SUPPLY } from './data/supplies-data.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const at = (table, biome) => (typeof table[biome] === 'number' ? table[biome] : table[3]); // unknown biome: plains

// What the crew's skills and the land do per day, before the step is applied. Exported so the UI and the tests
// can show "per day" numbers without running the sim. Returns { eat, forage, drink, find, wear, repair }.
export function dailyRates(crew, biome, wx = {}) {
  const w = WEATHER_SUPPLY[wx.id] || {};
  const heads = active(crew).length;
  return {
    eat: SUPPLY.FOOD_PER_HEAD * heads * (1 - SUPPLY.COOK_SAVING * best(crew, 'cook')),
    forage: at(FORAGE_FOOD, biome) * (SUPPLY.FORAGE_NAV[0] + SUPPLY.FORAGE_NAV[1] * best(crew, 'nav')),
    drink: SUPPLY.WATER_PER_HEAD * heads * at(THIRST, biome) * (w.thirst || 1),
    find: at(WATER_FIND, biome) + (w.water || 0),
    wear: at(WEAR, biome) + (w.wear || 0),
    repair: SUPPLY.REPAIR_BASE + SUPPLY.REPAIR_PER_FIX * best(crew, 'fix'),
  };
}

// Pace multiplier from the stores, 1 when they are fine, never under SPEED_FLOOR.
export function pace(res) {
  const low = SUPPLY.LOW;
  const f = 1 - (1 - SUPPLY.PACE_AT_ZERO.food) * (1 - Math.min(1, res.food / low));
  const w = 1 - (1 - SUPPLY.PACE_AT_ZERO.water) * (1 - Math.min(1, res.water / low));
  const [m0, m1] = SUPPLY.MORALE_PACE;
  const m = m0 + (1 - m0) * Math.min(1, res.morale / m1);
  return Math.max(SUPPLY.SPEED_FLOOR, f * w * m);
}

// One travelling step: changes s.res in place (callers pass a clone). `biome` is the tile under the caravan,
// `wx` the weather record there. Returns { speed, marks }: the pace multiplier to apply to this step's movement and a
// list of [kind, resource] pairs for stores that fell below LOW ('low') or ran out ('out') during the step.
export function supplyStep(s, biome, wx) {
  const r = s.res, before = { food: r.food, water: r.water, cart: r.cart, morale: r.morale };
  const d = dailyRates(s.crew, biome, wx), day = SUPPLY.DAY, low = SUPPLY.LOW;

  r.food = clamp(r.food + (d.forage - d.eat) / day, 0, 100);
  r.water = clamp(r.water + (d.find - d.drink) / day, 0, 100);
  r.cart = clamp(r.cart - Math.max(0, d.wear - d.repair) / day, 0, 100);

  // Mood: hardship grows as a store runs down; a well-supplied caravan slowly recovers.
  const short = (v) => Math.max(0, 1 - v / low);
  let loss = SUPPLY.HUNGER_MORALE * short(r.food) + SUPPLY.THIRST_MORALE * short(r.water) + SUPPLY.CART_MORALE * short(r.cart);
  loss *= 1 - Math.min(0.9, SUPPLY.HEAL_EASE * best(s.crew, 'heal'));
  let gain = 0;
  if (r.food >= SUPPLY.COMFORT_AT && r.water >= SUPPLY.COMFORT_AT && r.morale < SUPPLY.COMFORT_CAP) gain = SUPPLY.COMFORT_MORALE;
  if (r.morale > SUPPLY.COMFORT_CAP) loss += SUPPLY.WEARINESS;
  r.morale = clamp(r.morale + (gain - loss) / day, 0, 100);

  const marks = [];
  for (const k of ['food', 'water', 'cart', 'morale']) {
    if (before[k] >= low && r[k] < low) marks.push(['low', k]);
    if ((k === 'food' || k === 'water') && before[k] > 0 && r[k] <= 0) marks.push(['out', k]);
  }
  return { speed: pace(r), marks };
}
