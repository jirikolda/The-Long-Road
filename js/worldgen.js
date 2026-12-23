// World generator: seeded terrain, biomes, towns, and a maze of roads between them.
// Pure logic, no DOM, so it runs the same in the browser and in Node tests.

import { hashString, mulberry32, hash2, fbm } from './rng.js';

export const B = { DEEP: 0, WATER: 1, SAND: 2, PLAINS: 3, FOREST: 4, DESERT: 5, HILLS: 6, MARSH: 7, MOUNTAIN: 8, SNOW: 9 };
export const BIOME_LABEL = ['Moře', 'Jezero', 'Pláž', 'Pláně', 'Les', 'Poušť', 'Kopce', 'Bažina', 'Hory', 'Sněhové pole'];

// The biome as something a road leads through: shallow water on a road is a ford.
export const terrainName = (b) => (b === B.WATER ? 'Brod' : BIOME_LABEL[b]);

// Cost of walking onto a tile. Shallow water is a ford or bridge; deep water is impassable.
const STEP_COST = [Infinity, 14, 1.2, 1, 1.7, 1.5, 2.4, 3.2, 8, 12];
const TOWN_BIOMES = new Set([B.SAND, B.PLAINS, B.FOREST, B.DESERT, B.HILLS, B.MARSH]);
const ROAD_DISCOUNT = 0.55;

function rankNormalize(a) {
  const n = a.length;
  const idx = new Uint32Array(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  idx.sort((p, q) => a[p] - a[q]);
  const out = new Float32Array(n);
  for (let r = 0; r < n; r++) out[idx[r]] = r / (n - 1);
  return out;
}

class MinHeap {
  constructor() { this.n = []; this.f = []; }
  get size() { return this.n.length; }
  clear() { this.n.length = 0; this.f.length = 0; }
  push(node, f) {
    const N = this.n, F = this.f;
    let i = N.length;
    N.push(node); F.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (F[p] <= f) break;
      N[i] = N[p]; F[i] = F[p];
      i = p;
    }
    N[i] = node; F[i] = f;
  }
  pop() {
    const N = this.n, F = this.f;
    const top = N[0];
    const ln = N.pop(), lf = F.pop();
    const len = N.length;
    if (len > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= len) break;
        if (c + 1 < len && F[c + 1] < F[c]) c++;
        if (F[c] >= lf) break;
        N[i] = N[c]; F[i] = F[c];
        i = c;
      }
      N[i] = ln; F[i] = lf;
    }
    return top;
  }
}

function makePathfinder(size, minStep) {
  const N = size * size;
  const g = new Float32Array(N);
  const from = new Int32Array(N);
  const closed = new Uint8Array(N);
  const heap = new MinHeap();
  const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
  return function find(start, goal, costFn) {
    g.fill(Infinity); closed.fill(0); heap.clear();
    const gx = goal % size, gy = (goal / size) | 0;
    g[start] = 0; from[start] = -1;
    heap.push(start, 0);
    while (heap.size) {
      const cur = heap.pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === goal) break;
      const cx = cur % size, cy = (cur / size) | 0;
      for (let k = 0; k < 4; k++) {
        const nx = cx + DX[k], ny = cy + DY[k];
        if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
        const ni = ny * size + nx;
        if (closed[ni]) continue;
        const c = costFn(ni);
        if (c === Infinity) continue;
        const ng = g[cur] + c;
        if (ng < g[ni]) {
          g[ni] = ng; from[ni] = cur;
          heap.push(ni, ng + (Math.abs(nx - gx) + Math.abs(ny - gy)) * minStep);
        }
      }
    }
    if (g[goal] === Infinity) return null;
    const path = [];
    for (let c = goal; c !== -1; c = from[c]) path.push(c);
    path.reverse();
    return { path, cost: g[goal] };
  };
}

const NAME_PRE = ['Ash', 'Bram', 'Cor', 'Dun', 'El', 'Fen', 'Gal', 'Hol', 'Ir', 'Kes', 'Lor', 'Mar', 'Nor', 'Oak', 'Pen', 'Quill', 'Rav', 'Sil', 'Tor', 'Ul', 'Vel', 'Wyn', 'Yar', 'Zan', 'Alder', 'Bex', 'Cal', 'Dar', 'Esk', 'Frost', 'Grim', 'Hawk', 'Ink', 'Jun', 'Kell', 'Lin', 'Mist', 'Nes', 'Orr', 'Pike', 'Rook', 'Sed', 'Thorn', 'Vint', 'Wick'];
const NAME_MID = ['a', 'e', 'o', 'en', 'ar', 'il', 'or', 'an'];
const NAME_SUF = {
  default: ['ford', 'wick', 'ton', 'stead', 'dale', 'burg', 'field', 'by', 'worth'],
  water: ['mere', 'haven', 'water', 'bridge', 'wharf', 'ford'],
  mountain: ['crest', 'gate', 'fall', 'peak', 'hold', 'pass'],
  desert: ['well', 'dune', 'rest', 'stone', 'oasis'],
  forest: ['wood', 'hollow', 'glen', 'grove', 'shaw', 'den'],
  marsh: ['fen', 'moor', 'mire', 'reed', 'marsh'],
  hills: ['barrow', 'down', 'knoll', 'cairn', 'hill'],
};

function biomeNear(biome, size, x, y, r, set) {
  for (let yy = Math.max(0, y - r); yy <= Math.min(size - 1, y + r); yy++)
    for (let xx = Math.max(0, x - r); xx <= Math.min(size - 1, x + r); xx++)
      if (set.has(biome[yy * size + xx])) return true;
  return false;
}

export function generateWorld(seedStr, { size = 192, townCount = 52 } = {}) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const seedInt = hashString(String(seedStr));
  const rng = mulberry32(seedInt ^ 0xa5a5a5a5);
  const N = size * size;

  // 1. Raw fields: elevation (broad shapes plus ridges), moisture, temperature.
  const elevRaw = new Float32Array(N), moistRaw = new Float32Array(N), tempRaw = new Float32Array(N);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const base = fbm(x / 46, y / 46, seedInt, 6);
      let ridge = 1 - Math.abs(2 * fbm(x / 52, y / 52, seedInt + 977, 5) - 1);
      ridge = ridge * ridge;
      const dx = x / size - 0.5, dy = y / size - 0.5;
      const d = Math.sqrt(dx * dx + dy * dy) * 2;
      elevRaw[i] = 0.5 * base + 0.5 * ridge - 0.09 * d * d;
      moistRaw[i] = fbm(x / 60 + 31, y / 60 + 17, seedInt + 313, 4);
      tempRaw[i] = 0.55 * fbm(x / 90, y / 90, seedInt + 619, 3) + 0.45 * (y / size);
    }
  }
  // Rank-normalise so biome shares stay stable from seed to seed.
  const elev = rankNormalize(elevRaw), moist = rankNormalize(moistRaw), temp = rankNormalize(tempRaw);

  // 2. Biomes.
  const SEA = 0.27;
  const biome = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const e = elev[i], m = moist[i], t = temp[i];
    let b;
    if (e < SEA - 0.1) b = B.DEEP;
    else if (e < SEA) b = B.WATER;
    else if (e < SEA + 0.022) b = B.SAND;
    else if (e > 0.975 || (e > 0.935 && t < 0.3)) b = B.SNOW;
    else if (e > 0.925) b = B.MOUNTAIN;
    else if (e > 0.81) b = B.HILLS;
    else if (m < 0.22 && t > 0.45) b = B.DESERT;
    else if (m > 0.85 && e < 0.45) b = B.MARSH;
    else if (m > 0.5) b = B.FOREST;
    else b = B.PLAINS;
    biome[i] = b;
  }

  // 3. Largest connected landmass (towns only go there, so every road is walkable).
  const comp = new Int32Array(N).fill(-1);
  const compSize = [];
  const stack = [];
  const isLand = (i) => biome[i] !== B.DEEP && biome[i] !== B.WATER;
  for (let s = 0; s < N; s++) {
    if (comp[s] !== -1 || !isLand(s)) continue;
    const id = compSize.length;
    let count = 0;
    stack.push(s); comp[s] = id;
    while (stack.length) {
      const c = stack.pop();
      count++;
      const cx = c % size, cy = (c / size) | 0;
      if (cx > 0 && comp[c - 1] === -1 && isLand(c - 1)) { comp[c - 1] = id; stack.push(c - 1); }
      if (cx < size - 1 && comp[c + 1] === -1 && isLand(c + 1)) { comp[c + 1] = id; stack.push(c + 1); }
      if (cy > 0 && comp[c - size] === -1 && isLand(c - size)) { comp[c - size] = id; stack.push(c - size); }
      if (cy < size - 1 && comp[c + size] === -1 && isLand(c + size)) { comp[c + size] = id; stack.push(c + size); }
    }
    compSize.push(count);
  }
  let mainComp = 0;
  for (let c = 1; c < compSize.length; c++) if (compSize[c] > compSize[mainComp]) mainComp = c;

  // 4. Towns by best-candidate sampling: evenly spread, never clumped.
  const cand = [];
  for (let y = 3; y < size - 3; y++)
    for (let x = 3; x < size - 3; x++) {
      const i = y * size + x;
      if (comp[i] === mainComp && TOWN_BIOMES.has(biome[i])) cand.push(i);
    }
  const towns = [];
  const MIN_DIST = 10;
  let fails = 0;
  while (towns.length < townCount && cand.length && fails < 40) {
    let best = -1, bestD = -1;
    for (let k = 0; k < 28; k++) {
      const c = cand[(rng() * cand.length) | 0];
      const cx = c % size, cy = (c / size) | 0;
      let md = 1e9;
      for (const t of towns) {
        const dd = Math.hypot(t.x - cx, t.y - cy);
        if (dd < md) md = dd;
      }
      if (md > bestD) { bestD = md; best = c; }
    }
    if (towns.length > 0 && bestD < MIN_DIST) { fails++; continue; }
    towns.push({ idx: best, x: best % size, y: (best / size) | 0 });
  }

  // 5. Names that echo the surroundings.
  const used = new Set();
  const WATER = new Set([B.WATER, B.DEEP]), MOUNT = new Set([B.MOUNTAIN, B.SNOW]);
  towns.forEach((t, n) => {
    const b = biome[t.idx];
    t.biome = b;
    let group = 'default';
    if (biomeNear(biome, size, t.x, t.y, 3, WATER)) group = 'water';
    else if (biomeNear(biome, size, t.x, t.y, 5, MOUNT)) group = 'mountain';
    else if (b === B.DESERT) group = 'desert';
    else if (b === B.FOREST) group = 'forest';
    else if (b === B.MARSH) group = 'marsh';
    else if (b === B.HILLS) group = 'hills';
    const pick = (arr) => arr[(rng() * arr.length) | 0];
    let name = '';
    for (let tries = 0; tries < 30; tries++) {
      name = pick(NAME_PRE) + (rng() < 0.3 ? pick(NAME_MID) : '') + pick(NAME_SUF[group]);
      if (!used.has(name)) break;
      name = '';
    }
    if (!name) name = pick(NAME_PRE) + pick(NAME_SUF.default) + ' ' + (n + 1);
    used.add(name);
    t.name = name;
    t.id = n;
  });

  // 6. Road network. Pick links, then route each one over the terrain.
  const tileCost = new Float32Array(N);
  for (let i = 0; i < N; i++) tileCost[i] = STEP_COST[biome[i]] * (1 + 0.35 * hash2(i % size, (i / size) | 0, seedInt ^ 0x51ed));
  const roadMask = new Uint8Array(N); // 0 none, 1 road, 2 bridge or ford
  const find = makePathfinder(size, 0.3);
  const costFn = (ni) => (roadMask[ni] ? tileCost[ni] * ROAD_DISCOUNT : tileCost[ni]);

  const nT = towns.length;
  const pairs = [];
  for (let i = 0; i < nT; i++)
    for (let j = i + 1; j < nT; j++)
      pairs.push({ i, j, d: Math.hypot(towns[i].x - towns[j].x, towns[i].y - towns[j].y), tree: false });
  pairs.sort((a, b) => a.d - b.d);

  const parent = Array.from({ length: nT }, (_, i) => i);
  const root = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  const key = (i, j) => i * 1000 + j;
  const treeSet = new Set();
  for (const p of pairs) {
    const ra = root(p.i), rb = root(p.j);
    if (ra !== rb) { parent[ra] = rb; p.tree = true; treeSet.add(key(p.i, p.j)); }
  }
  // Extra links to near neighbours create the loops that make the map a maze.
  const knn = new Set();
  for (let i = 0; i < nT; i++) {
    const near = pairs.filter((p) => p.i === i || p.j === i).slice(0, 4);
    for (const p of near) knn.add(key(p.i, p.j));
  }
  const chosen = pairs.filter((p) => p.tree || (knn.has(key(p.i, p.j)) && rng() < 0.55));

  const edges = [];
  for (const p of chosen) {
    const a = towns[p.i], b = towns[p.j];
    const r = find(a.idx, b.idx, costFn);
    if (!r) continue;
    if (!p.tree) {
      let already = 0;
      for (const t of r.path) if (roadMask[t]) already++;
      if (already > 0.6 * r.path.length) continue; // adds nothing new
      if (r.path.length > 2.4 * (Math.abs(a.x - b.x) + Math.abs(a.y - b.y))) continue; // absurd detour
    }
    for (const t of r.path) roadMask[t] = biome[t] === B.WATER ? 2 : 1;
    edges.push({ a: p.i, b: p.j, path: r.path, length: r.path.length, tree: p.tree });
  }

  const adj = towns.map(() => []);
  for (const e of edges) {
    adj[e.a].push({ to: e.b, length: e.length });
    adj[e.b].push({ to: e.a, length: e.length });
  }

  // 7. Junctions: road tiles with three or more road neighbours, merged into clusters.
  const isRoad = (i) => roadMask[i] > 0;
  const jMark = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    if (!isRoad(i)) continue;
    const x = i % size, y = (i / size) | 0;
    let n = 0;
    if (x > 0 && isRoad(i - 1)) n++;
    if (x < size - 1 && isRoad(i + 1)) n++;
    if (y > 0 && isRoad(i - size)) n++;
    if (y < size - 1 && isRoad(i + size)) n++;
    if (n >= 3) jMark[i] = 1;
  }
  const junctions = [];
  const seen = new Uint8Array(N);
  for (let s = 0; s < N; s++) {
    if (!jMark[s] || seen[s]) continue;
    let sx = 0, sy = 0, c = 0;
    const st = [s]; seen[s] = 1;
    while (st.length) {
      const cur = st.pop();
      const cx = cur % size, cy = (cur / size) | 0;
      sx += cx; sy += cy; c++;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
          const ni = ny * size + nx;
          if (jMark[ni] && !seen[ni]) { seen[ni] = 1; st.push(ni); }
        }
    }
    const jx = Math.round(sx / c), jy = Math.round(sy / c);
    if (towns.some((t) => Math.hypot(t.x - jx, t.y - jy) < 3)) continue;
    junctions.push({ x: jx, y: jy });
  }

  // 8. A sample journey: the two farthest towns, joined by the shortest road route.
  let start = 0, dest = 0, far = -1;
  for (let i = 0; i < nT; i++)
    for (let j = i + 1; j < nT; j++) {
      const d = Math.hypot(towns[i].x - towns[j].x, towns[i].y - towns[j].y);
      if (d > far) { far = d; start = i; dest = j; }
    }
  const routeResult = find(towns[start].idx, towns[dest].idx, (ni) => (roadMask[ni] ? tileCost[ni] : Infinity));
  const route = routeResult ? { from: start, to: dest, path: routeResult.path, length: routeResult.path.length } : null;

  let roadTiles = 0;
  for (let i = 0; i < N; i++) if (roadMask[i]) roadTiles++;
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    seed: String(seedStr), seedInt, size, N,
    biome, elev, roadMask, towns, edges, adj, junctions, route, start, dest,
    stats: {
      towns: nT,
      roads: edges.length,
      junctions: junctions.length,
      deadEnds: adj.filter((a) => a.length === 1).length,
      roadTiles,
      routeLength: route ? route.length : 0,
      ms: Math.round(t1 - t0),
    },
  };
}
