// Land variety (item 20): what a road ahead is like, and the journey's milestones. Pure: no DOM, no clock, no random.

import { legTile } from './roadgraph.js';
import { MILESTONES, ROAD_HINTS } from './data/land-data.js';

export const MILESTONE_BY_ID = new Map(MILESTONES.map((m) => [m.id, m]));

// One line about the hardest (or most generous) land among the first `radius` tiles of road option `o`, or ''.
// Looks no further than the fog lets the player see.
export function roadHint(g, o, radius) {
  const e = g.edges[o.edge], cnt = new Array(10).fill(0);
  for (let k = 1; k <= Math.min(radius, e.length); k++) cnt[g.biome[legTile(e, o.dir, k)]]++;
  const b = ROAD_HINTS.order.find((x) => cnt[x] >= ROAD_HINTS.MIN_TILES);
  return b === undefined ? '' : ROAD_HINTS.cs[b];
}

// One travelling step on `biome`, with progress going from `before` to `after`. Changes s (callers pass a clone):
// counts the step, records any milestone reached and lifts the mood. Returns the ids reached now.
export function landStep(s, biome, before, after) {
  const n = (s.ground[biome] = (s.ground[biome] || 0) + 1);
  const out = [];
  for (const m of MILESTONES) {
    if (s.marks[m.id] !== undefined) continue;
    const hit = m.progress !== undefined ? before < m.progress && after >= m.progress : (m.enter ?? m.cross) === biome && n >= m.steps;
    if (!hit) continue;
    s.marks[m.id] = s.step;
    if (m.morale) s.res.morale = Math.min(100, s.res.morale + m.morale);
    out.push(m.id);
  }
  return out;
}
