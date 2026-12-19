// Lazy deterministic simulation. Pure functions: no clock, no Math.random, no globals.
// The caravan's state after step N depends only on the seed, the player's choices and N.
// All randomness is hash(seed, step); catch-up just runs the missing steps.

import { hash2 } from './rng.js';
import { legTile } from './roadgraph.js';
import { blankState } from './state.js';
import { generateCrew, crewChoice } from './crew.js';

export const TUNING = {
  STEP_MS: 10 * 60 * 1000,        // one step = 10 real minutes
  CATCHUP_CAP_STEPS: 3 * 144,     // at most 3 days are simulated on one open; the rest is dropped
  CREW_DELAY_STEPS: 144,          // the crew picks a road after 24 h of waiting
  BASE_SPEED: 0.075,              // tiles per step on open plains (calibrated in Node, see item 18)
  // Speed multiplier by biome tile: DEEP, WATER (ford), SAND, PLAINS, FOREST, DESERT, HILLS, MARSH, MOUNTAIN, SNOW.
  BIOME_SPEED: [0, 0.45, 0.9, 1, 0.75, 0.7, 0.6, 0.5, 0.35, 0.3],
  JOURNAL_MAX: 300,
};

// Stateless roll in [0,1) for a given step and salt.
export const roll = (seedInt, step, salt = 0) => hash2(step, salt, seedInt);

const same = (a, b) => a && b && a.edge === b.edge && a.dir === b.dir;

function log(s, k, t, n, extra) {
  s.journal.push({ s: k, t, n, ...extra });
  if (s.journal.length > TUNING.JOURNAL_MAX) s.journal.splice(0, s.journal.length - TUNING.JOURNAL_MAX);
}

export function newGame(g, nowMs) {
  const s = blankState(g.seed, nowMs);
  s.start = g.startNode;
  s.dest = g.destNode;
  s.crew = generateCrew(s.seed);
  enterNode(g, s, g.startNode, null, 0);
  return s;
}

// Roads the caravan may take from the fork it is waiting at (never straight back, unless it is a dead end).
export function forkOptions(g, s) {
  if (!s.wait) return [];
  const node = g.nodes[s.wait.node];
  let opts = node.out.filter((o) => !same(o, s.wait.back));
  if (!opts.length) opts = node.out.slice();
  return opts.map((o) => ({ ...o, length: g.edges[o.edge].length, mix: g.edges[o.edge].mix }));
}

function mark(s, tile) {
  if (s.trail[s.trail.length - 1] !== tile) s.trail.push(tile);
}

function startLeg(s, o) {
  s.pos = { k: 'edge', edge: o.edge, dir: o.dir, t: 0 };
  s.wait = null;
}

function enterNode(g, s, nodeId, came, k) {
  const node = g.nodes[nodeId];
  s.pos = { k: 'node', node: nodeId };
  mark(s, node.tile);
  if (nodeId === s.dest) { s.arrived = true; s.wait = null; log(s, k, 'end', nodeId); return; }
  if (node.kind === 'town' && k > 0) log(s, k, 'town', nodeId);
  const back = came ? { edge: came.edge, dir: -came.dir } : null;
  let opts = node.out.filter((o) => !same(o, back));
  if (!opts.length) { opts = node.out.slice(); if (came) log(s, k, 'turn', nodeId); }
  if (opts.length === 1) startLeg(s, opts[0]);
  else if (opts.length > 1) { s.wait = { node: nodeId, since: k, back }; log(s, k, 'fork', nodeId, { o: opts.length }); }
  else s.wait = null; // isolated node: nowhere to go
}

function applyChoice(g, s, o, k, by) {
  s.decisions.push(by === 'c' ? { s: k, n: s.wait.node, e: o.edge, d: o.dir, by, w: o.who } : { s: k, n: s.wait.node, e: o.edge, d: o.dir, by });
  startLeg(s, o);
}

// Crew choice: one member speaks up (weighted by voice) and picks by their traits (see crew.js).
// Uses only traits and hash(seed, step), never morale or resources, so replays always agree.
// The returned option carries `who`, the id of the member who decided (-1 if the crew is empty).
export function crewPick(g, s) {
  const opts = forkOptions(g, s);
  const score = opts.map((o) => o.length + g.distToDest[o.to]);
  let best = 0;
  for (let i = 1; i < opts.length; i++) if (score[i] < score[best]) best = i;
  const { index, who } = crewChoice(s.crew, opts, best, roll(g.seedInt, s.wait.since, s.wait.node + 100000), roll(g.seedInt, s.wait.since, s.wait.node));
  return { ...opts[index], who };
}

function stepOnce(g, s) {
  const k = s.step;
  if (s.wait && k - s.wait.since >= TUNING.CREW_DELAY_STEPS) applyChoice(g, s, crewPick(g, s), k, 'c');
  if (s.pos.k === 'edge') {
    const e = g.edges[s.pos.edge];
    const tile = legTile(e, s.pos.dir, s.pos.t);
    const cart = 0.6 + 0.4 * (s.res.cart / 100);
    s.pos.t += TUNING.BASE_SPEED * TUNING.BIOME_SPEED[g.biome[tile]] * cart;
    if (s.pos.t >= e.length) enterNode(g, s, s.pos.dir === 1 ? e.b : e.a, { edge: s.pos.edge, dir: s.pos.dir }, k);
    else mark(s, legTile(e, s.pos.dir, s.pos.t));
  }
  s.step = k + 1;
}

// Returns a new state advanced to targetStep. The input is never modified.
export function advanceTo(g, s, targetStep) {
  const n = structuredClone(s);
  while (n.step < targetStep) {
    if (n.arrived) { n.step = targetStep; break; }
    stepOnce(g, n);
  }
  return n;
}

// The player's pick at the current fork. Returns a new state, or null if it is not a valid choice right now.
export function choose(g, s, edge, dir) {
  const o = forkOptions(g, s).find((x) => x.edge === edge && x.dir === dir);
  if (!o) return null;
  const n = structuredClone(s);
  applyChoice(g, n, o, n.step, 'p');
  return n;
}

// Catch up to the real time `nowMs`. A clock that went backwards adds no steps and just re-anchors;
// a long absence is capped, and the surplus is dropped rather than banked.
export function tick(g, s, nowMs) {
  let steps = 0, carry = s.clock.carryMs, capped = false;
  const elapsed = nowMs - s.clock.lastMs;
  if (Number.isFinite(nowMs) && Number.isFinite(elapsed) && elapsed > 0) {
    const total = elapsed + carry;
    steps = Math.floor(total / TUNING.STEP_MS);
    carry = total - steps * TUNING.STEP_MS;
    if (steps > TUNING.CATCHUP_CAP_STEPS) { steps = TUNING.CATCHUP_CAP_STEPS; carry = 0; capped = true; }
  } else if (!Number.isFinite(nowMs)) {
    return { state: s, steps: 0, capped: false };
  }
  const n = advanceTo(g, s, s.step + steps);
  n.clock = { lastMs: nowMs, carryMs: carry };
  return { state: n, steps, capped };
}

// Rebuild a journey from nothing: only the player's decisions are needed (crew picks re-derive themselves).
export function replay(g, decisions, toStep) {
  let s = newGame(g, 0);
  for (const d of decisions) {
    if (d.by !== 'p') continue;
    s = advanceTo(g, s, d.s);
    const c = choose(g, s, d.e, d.d);
    if (c) s = c;
  }
  return advanceTo(g, s, toStep);
}

// Where the caravan is, for the map marker.
export function caravanXY(g, s) {
  let tile;
  if (s.pos.k === 'node') tile = g.nodes[s.pos.node].tile;
  else tile = legTile(g.edges[s.pos.edge], s.pos.dir, s.pos.t);
  return { tile, x: tile % g.size, y: (tile / g.size) | 0 };
}

// Road tiles still to go by the shortest road, and 0..1 progress against the start's distance.
export function remaining(g, s) {
  if (s.pos.k === 'node') return g.distToDest[s.pos.node];
  const e = g.edges[s.pos.edge];
  const [ahead, behind] = s.pos.dir === 1 ? [e.b, e.a] : [e.a, e.b];
  return Math.min(e.length - s.pos.t + g.distToDest[ahead], s.pos.t + g.distToDest[behind]);
}
export const progress = (g, s) => Math.max(0, Math.min(1, 1 - remaining(g, s) / g.distToDest[s.start]));
