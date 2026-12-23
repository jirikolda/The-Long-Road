// Road graph for gameplay: nodes are towns plus junction clusters, edges are the road stretches between them.
// Pure logic, built from the world's routed paths (so it is exactly the roads that were generated).
// Node ids 0..towns-1 equal town ids; junction nodes follow.

export function buildGraph(world, destTown = world.dest, startTown = world.start) {
  const { towns, edges: wEdges, biome, roadMask, size } = world;
  const N = size * size;

  // 1. Tile links: only steps that some routed path really takes.
  const links = new Map();
  const link = (a, b) => {
    let s = links.get(a);
    if (!s) links.set(a, (s = new Set()));
    s.add(b);
  };
  for (const e of wEdges)
    for (let i = 1; i < e.path.length; i++) { link(e.path[i - 1], e.path[i]); link(e.path[i], e.path[i - 1]); }

  const isTown = new Map(towns.map((t) => [t.idx, t.id]));
  const isJunc = (t) => !isTown.has(t) && links.has(t) && links.get(t).size >= 3;

  // 2. Nodes. Towns first, then junction tiles merged into clusters so one crossroads is one decision.
  const nodes = towns.map((t) => ({ id: t.id, kind: 'town', townId: t.id, tile: t.idx, x: t.x, y: t.y, tiles: [t.idx], out: [] }));
  const nodeOf = new Map(towns.map((t) => [t.idx, t.id]));
  for (const t of links.keys()) {
    if (!isJunc(t) || nodeOf.has(t)) continue;
    const id = nodes.length;
    const members = [t];
    nodeOf.set(t, id);
    for (let i = 0; i < members.length; i++)
      for (const n of links.get(members[i])) if (!nodeOf.has(n) && isJunc(n)) { nodeOf.set(n, id); members.push(n); }
    let cx = 0, cy = 0;
    for (const m of members) { cx += m % size; cy += (m / size) | 0; }
    cx /= members.length; cy /= members.length;
    let rep = members[0], bd = Infinity;
    for (const m of members) {
      const d = Math.hypot((m % size) - cx, ((m / size) | 0) - cy);
      if (d < bd) { bd = d; rep = m; }
    }
    nodes.push({ id, kind: 'junction', tile: rep, x: rep % size, y: (rep / size) | 0, tiles: members, out: [] });
  }

  // 3. Edges: walk from every node tile along degree-2 chains until the next node.
  const done = new Set();
  const edges = [];
  for (const node of nodes)
    for (const t0 of node.tiles) {
      const nb = links.get(t0);
      if (!nb) continue;
      for (const first of nb) {
        if (nodeOf.get(first) === node.id) continue; // step inside the same cluster
        if (done.has(t0 * N + first)) continue;
        const tiles = [t0];
        let prev = t0, cur = first;
        while (!nodeOf.has(cur)) {
          tiles.push(cur);
          let next = -1;
          for (const n of links.get(cur)) if (n !== prev) { next = n; break; }
          if (next === -1) throw new Error('road chain ends outside a node at tile ' + cur);
          prev = cur; cur = next;
        }
        tiles.push(cur);
        done.add(t0 * N + first);
        done.add(cur * N + prev);
        const mix = new Array(10).fill(0);
        let fords = 0;
        for (const t of tiles) { mix[biome[t]]++; if (roadMask[t] === 2) fords++; }
        edges.push({ id: edges.length, a: node.id, b: nodeOf.get(cur), tiles, length: tiles.length - 1, mix, fords });
      }
    }
  for (const e of edges) {
    nodes[e.a].out.push({ edge: e.id, dir: 1, to: e.b });
    nodes[e.b].out.push({ edge: e.id, dir: -1, to: e.a });
  }

  // 4. Shortest road distance (in tiles) from every node to the destination.
  const dist = new Float64Array(nodes.length).fill(Infinity);
  const seen = new Uint8Array(nodes.length);
  dist[destTown] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < nodes.length; i++) if (!seen[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) break;
    seen[u] = 1;
    for (const o of nodes[u].out) {
      const nd = dist[u] + edges[o.edge].length;
      if (nd < dist[o.to]) dist[o.to] = nd;
    }
  }

  return {
    seed: world.seed, seedInt: world.seedInt, size, biome,
    nodes, edges, startNode: startTown, destNode: destTown, distToDest: dist,
  };
}

// Tiles per biome among the first `radius` tiles of an edge walked in direction `dir`.
export function aheadMix(g, edge, dir, radius) {
  const cnt = new Array(10).fill(0);
  for (let k = 1; k <= Math.min(radius, edge.length); k++) cnt[g.biome[legTile(edge, dir, k)]]++;
  return cnt;
}

// Tile reached after travelling t tiles along an edge in direction dir (1 = a to b, -1 = b to a).
export function legTile(edge, dir, t) {
  const i = Math.min(edge.length, Math.max(0, Math.floor(t)));
  return dir === 1 ? edge.tiles[i] : edge.tiles[edge.length - i];
}
