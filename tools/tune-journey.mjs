// Journey tuning (roadmap item 18): plays many seeds to the end and reports how long a crossing takes and how busy the days are.
//   node tools/tune-journey.mjs [seeds=60] [KEY=value ...]     e.g. node tools/tune-journey.mjs 100 BASE_SPEED=0.08
// Players: 'away' never decides (the crew does everything); 'daily', 'twice' and 'four' open 1, 2 or 4 times a day and settle
// whatever is waiting. Their fork picks are the shortest road 70 % of the time, otherwise random; event picks are random.

import { generateWorld } from '../js/worldgen.js';
import { buildGraph } from '../js/roadgraph.js';
import { newGame, advanceTo, choose, chooseEvent, townDo, townLeave, forkOptions, deckOf, roll, TUNING } from '../js/sim.js';
import { findEvent } from '../js/events.js';

const DAY = 144;
const MAX_DAYS = 600;
const args = process.argv.slice(2);
const seeds = Number(args.find((a) => /^\d+$/.test(a)) || 60);
for (const a of args.filter((x) => x.includes('='))) {
  const [k, v] = a.split('=');
  if (!(k in TUNING)) throw new Error('unknown TUNING key ' + k);
  TUNING[k] = Number(v);
}

const PLAYERS = { away: 0, daily: DAY, twice: DAY / 2, four: DAY / 4 };

function visit(g, s) {
  const r = (salt) => roll(g.seedInt, s.step, salt);
  if (s.event) {
    const n = findEvent(deckOf(g), s.event.id).choices.length;
    return chooseEvent(g, s, Math.floor(r(901) * n));
  }
  if (s.town && s.town.depart) {
    for (const i of ['food', 'water', 'food', 'water']) s = townDo(g, s, { a: 'buy', i }) || s;
    return townLeave(g, s);
  }
  if (s.town) {
    for (const act of [{ a: 'trade' }, { a: 'buy', i: 'food' }, { a: 'buy', i: 'water' }, { a: 'buy', i: 'cart' }, { a: 'camp' }]) s = townDo(g, s, act) || s;
    return townLeave(g, s);
  }
  if (s.wait) {
    const opts = forkOptions(g, s);
    const score = (o) => o.length + g.distToDest[o.to];
    const o = r(902) < 0.7 ? opts.reduce((a, b) => (score(b) < score(a) ? b : a)) : opts[Math.floor(r(903) * opts.length)];
    return choose(g, s, o.edge, o.dir);
  }
  return s;
}

function journey(g, every) {
  let s = newGame(g, 0, null, true);
  const n = { ev: 0, evr: 0, fork: 0, town: 0, left: 0, hurt: 0 };
  let last = -1;
  const count = () => {
    // The journal is trimmed to JOURNAL_MAX, so count it as it grows.
    for (const j of s.journal) if (j.s > last && j.t in n) n[j.t]++;
    last = s.step - 1;
  };
  const chunk = every || DAY;
  while (!s.arrived && s.step < MAX_DAYS * DAY) {
    if (every) s = visit(g, s);
    s = advanceTo(g, s, s.step + chunk);
    count();
  }
  const end = s.journal.find((j) => j.t === 'end');
  n.gone = s.crew.filter((m) => m.gone !== undefined).length;
  n.fate = s.journal.length && s.decisions.filter((d) => String(d.ev).startsWith('ft-')).length;
  return { days: end ? end.s / DAY : MAX_DAYS, arrived: s.arrived, ...n };
}

const worlds = [];
for (let i = 0; i < seeds; i++) worlds.push(buildGraph(generateWorld(i ? 'tune-' + i : 'long-road')));
const road = worlds.map((g) => g.distToDest[g.startNode]).sort((a, b) => a - b);
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
console.log(`${seeds} seeds, shortest road start to destination: min ${q(road, 0)} median ${q(road, 0.5)} max ${q(road, 1)} tiles`);
console.log('player   days: min   p5  p25  med  p75  p95  max  | in 10-20  | per day: events choices forks towns');
for (const [name, every] of Object.entries(PLAYERS)) {
  const runs = worlds.map((g) => journey(g, every));
  const d = runs.map((r) => r.days).sort((a, b) => a - b);
  const total = d.reduce((a, b) => a + b, 0);
  const per = (k) => (runs.reduce((a, r) => a + r[k], 0) / total).toFixed(2);
  const inside = d.filter((x) => x >= 10 && x <= 20).length / d.length;
  console.log(name.padEnd(8), '         ', [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1].map((p) => String(Math.round(q(d, p))).padStart(4)).join(' '),
    ` | ${String(Math.round(inside * 100)).padStart(7)} % |          ${per('ev')}   ${per('evr')}    ${per('fork')}  ${per('town')}`);
  const avg = (k) => (runs.reduce((a, r) => a + r[k], 0) / runs.length).toFixed(2);
  const some = Math.round((100 * runs.filter((r) => r.gone).length) / runs.length);
  console.log(`           per journey: injuries ${avg('hurt')}, departures ${avg('left')} (${some} % of journeys lose someone), long-term choices ${avg('fate')}`);
}
