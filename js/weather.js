// Biome weather. Pure: no clock, no Math.random. Weather is not stored in saves: it is a function of
// (seed, step block, biome under the caravan), so any replay or catch-up agrees with what the player saw.
// The real calendar and real weather play no part (ROADMAP: "Biomes, not the real world, set the mood").

import { hash2 } from './rng.js';
import { WEATHER, BIOME_WEATHER } from './data/weather-data.js';

export const WEATHER_BLOCK = 18;   // weather holds for 18 steps (3 h), then rolls again
export const WEATHER_SALT = 200006; // sim.js keeps its other salts at 2000xx; this one never collides with them
const FALLBACK = 3;                // plains: used for any biome without a table (open sea never carries a road)

export const weatherBlock = (step) => Math.floor(step / WEATHER_BLOCK);

// The weather id for a biome during the block that holds `step`.
export function weatherId(seedInt, step, biome) {
  const table = BIOME_WEATHER[biome] || BIOME_WEATHER[FALLBACK];
  let total = 0;
  for (const [, w] of table) total += w;
  let r = hash2(weatherBlock(step), WEATHER_SALT, seedInt) * total;
  for (const [id, w] of table) { if ((r -= w) < 0) return id; }
  return table[table.length - 1][0];
}

// The full weather record ({ id, cs, icon, speed, mood, tint, note }) for a step and biome.
export function weatherAt(seedInt, step, biome) {
  const id = weatherId(seedInt, step, biome);
  return { id, ...WEATHER[id] };
}
