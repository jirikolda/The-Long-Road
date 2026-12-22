// Fog of war: a persistent bitmap of tiles the caravan has seen. Pure logic, no DOM.
// The save keeps only the trail (tiles walked); the bitmap is rebuilt from it, so it can never disagree with the journey.

export const FOG_RADIUS = 7;

const discCache = new Map();
function disc(r) {
  if (!discCache.has(r)) {
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * 0.5) o.push([dx, dy]);
    discCache.set(r, o);
  }
  return discCache.get(r);
}

export function makeFog(size) {
  return { size, bits: new Uint8Array(size * size), upto: 0, count: 0 };
}

export function revealAt(fog, x, y, r = FOG_RADIUS) {
  const { size, bits } = fog;
  let added = 0;
  for (const [dx, dy] of disc(r)) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
    const i = ny * size + nx;
    if (!bits[i]) { bits[i] = 1; added++; }
  }
  fog.count += added;
  return added > 0;
}

// Reveals around every trail tile not yet processed. Returns true if anything new became visible.
export function revealTrail(fog, trail, r = FOG_RADIUS) {
  let changed = false;
  for (; fog.upto < trail.length; fog.upto++) {
    const t = trail[fog.upto];
    if (revealAt(fog, t % fog.size, (t / fog.size) | 0, r)) changed = true;
  }
  return changed;
}

// Lifts the fog around towns the caravan has only heard of (rumours). `fog.heardUpto` counts the list entries already done.
export function revealHeard(fog, heard, r = 4) {
  let changed = false;
  for (; (fog.heardUpto || 0) < heard.length; fog.heardUpto = (fog.heardUpto || 0) + 1) {
    const t = heard[fog.heardUpto || 0];
    if (revealAt(fog, t % fog.size, (t / fog.size) | 0, r)) changed = true;
  }
  return changed;
}

// The journey's goal is known from the start, so the town and its surroundings are never under fog.
export function revealDest(fog, tile, r = FOG_RADIUS) {
  return revealAt(fog, tile % fog.size, (tile / fog.size) | 0, r);
}

export const isSeen = (fog, tile) => fog.bits[tile] === 1;

// Writes an RGBA image (one pixel per tile): clear where seen, a soft two-tile edge, then thick fog.
export function fogImage(fog, data) {
  const { size, bits } = fog;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x, p = i * 4;
      let a = 0;
      if (!bits[i]) {
        a = 255;
        for (let d = 1; d <= 2 && a === 255; d++) {
          let near = false;
          for (let dy = -d; dy <= d && !near; dy++)
            for (let dx = -d; dx <= d; dx++) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < size && ny < size && bits[ny * size + nx]) { near = true; break; }
            }
          if (near) a = d === 1 ? 120 : 196;
        }
      }
      data[p] = 12; data[p + 1] = 22; data[p + 2] = 40; data[p + 3] = a;
    }
}
